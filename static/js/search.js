/* Elysia Algolia search — provider for search-core.js.
 * Loaded as an ES module when [extra.search] provider = "algolia" and
 * algoliasearch is configured. The sidebar dropdown and the header overlay are
 * wired by search-core.js; this file only queries Algolia and renders hits,
 * plus the dedicated search page (search.html) which has no Pagefind equivalent.
 */
import { qs, escapeHtml, debounce, bindOverlay, i18n, format } from './search-core.js';

const ROOT_ID = 'searchRoot';
const PAGE_INPUT_ID = 'searchPageInput';
const PAGE_RESULTS_ID = 'searchPageResults';
const PAGE_STATS_ID = 'searchPageStats';

function getConfig() {
  const root = qs(ROOT_ID);
  if (!root) return null;
  const appId = root.getAttribute('data-app-id') || '';
  const apiKey = root.getAttribute('data-api-key') || '';
  const indexName = root.getAttribute('data-index-name') || '';
  const hitsPerPage = parseInt(root.getAttribute('data-hits-per-page') || '8', 10);
  const placeholder = root.getAttribute('data-placeholder') || i18n('search_placeholder', 'Search...');
  const powered = root.getAttribute('data-powered');
  if (!appId || !apiKey || !indexName) return null;
  return { appId, apiKey, indexName, hitsPerPage, placeholder, powered: powered !== 'false' };
}

/* The dedicated search page carries its own copy of the credentials. */
function getPageConfig() {
  const pageRoot = document.querySelector('[data-algolia-page]');
  if (!pageRoot) return null;
  return {
    appId: pageRoot.getAttribute('data-app-id') || '',
    apiKey: pageRoot.getAttribute('data-api-key') || '',
    indexName: pageRoot.getAttribute('data-index-name') || '',
    hitsPerPage: parseInt(pageRoot.getAttribute('data-hits-per-page') || '12', 10),
  };
}

let client = null;
let index = null;
let lastQuery = '';
let lastHits = [];

function getHighlight(hit, attr, fallback) {
  if (hit._highlightResult && hit._highlightResult[attr] && hit._highlightResult[attr].value) {
    return hit._highlightResult[attr].value; // already <mark>
  }
  if (hit._snippetResult && hit._snippetResult[attr] && hit._snippetResult[attr].value) {
    return hit._snippetResult[attr].value;
  }
  return escapeHtml(fallback || hit[attr] || '');
}

function getCrawlerTitle(hit) {
  // Algolia Crawler (DocSearch) stores the title in hierarchy.lvl0..lvl6
  if (hit.hierarchy) {
    for (const lvl of ['lvl1', 'lvl2', 'lvl3', 'lvl0', 'lvl4', 'lvl5', 'lvl6']) {
      if (hit.hierarchy[lvl]) return hit.hierarchy[lvl];
    }
  }
  return hit.title || hit.objectID || i18n('search_untitled', 'Untitled');
}

function getCrawlerHighlight(hit) {
  if (hit._highlightResult && hit._highlightResult.hierarchy) {
    for (const lvl of ['lvl1', 'lvl2', 'lvl3', 'lvl0', 'lvl4', 'lvl5', 'lvl6']) {
      const h = hit._highlightResult.hierarchy[lvl];
      if (h && h.value && h.value.indexOf('<mark>') !== -1) return h.value;
    }
  }
  return null;
}

function getCrawlerBreadcrumb(hit) {
  if (!hit.hierarchy) return '';
  const parts = [];
  for (const lvl of ['lvl0', 'lvl1', 'lvl2', 'lvl3']) {
    if (hit.hierarchy[lvl]) parts.push(hit.hierarchy[lvl]);
  }
  const uniq = [...new Set(parts)];
  return uniq.slice(0, 3).join(' › ');
}

/* Algolia highlight/snippet values may contain the provider's <mark> tags.
   Keep those, escape everything else so indexed content cannot inject HTML. */
function sanitizeHighlight(html) {
  return String(html || '').replace(/<[^>]*>/g, tag => {
    return /^<\/?mark>$/i.test(tag) ? tag.toLowerCase() : escapeHtml(tag);
  });
}

function formatUrl(hit) {
  let url = hit.url || hit.permalink || hit.path || hit.slug || '#';
  if (hit.anchor && url.indexOf('#') === -1) url += '#' + hit.anchor;
  return url;
}

function renderHits(hits, container) {
  if (!container) return;
  if (!hits || hits.length === 0) {
    container.innerHTML = '<div class="search__empty">' + escapeHtml(format(i18n('search_no_results', 'No results for “{query}”'), { query: lastQuery })) + '</div>';
    return;
  }
  container.innerHTML = hits.map(function (hit) {
    const isCrawler = !!hit.hierarchy;
    const url = formatUrl(hit);
    let titleHtml;
    let summaryHtml;
    let breadcrumb = '';

    if (isCrawler) {
      titleHtml = getCrawlerHighlight(hit) || escapeHtml(getCrawlerTitle(hit));
      const rawContent = hit.content || (hit._snippetResult && hit._snippetResult.content && hit._snippetResult.content.value) || '';
      const hlContent = (hit._highlightResult && hit._highlightResult.content && hit._highlightResult.content.value)
        || (hit._snippetResult && hit._snippetResult.content && hit._snippetResult.content.value)
        || escapeHtml(rawContent);
      summaryHtml = hlContent;
      breadcrumb = getCrawlerBreadcrumb(hit);
      // content may already contain <mark>, so only escape plain text
      if (summaryHtml && summaryHtml.indexOf('<mark>') === -1) summaryHtml = escapeHtml(summaryHtml);
    } else {
      // Manual push records: expects title + content/summary
      const titleRaw = hit.title || i18n('search_untitled', 'Untitled');
      titleHtml = getHighlight(hit, 'title', titleRaw);
      summaryHtml = getHighlight(hit, 'content', hit.summary || hit.description || hit.excerpt || hit.content || '');
    }

    const cleanSummary = summaryHtml ? (summaryHtml.length > 180 ? summaryHtml.slice(0, 180) + '…' : summaryHtml) : '';
    const cleanTitle = sanitizeHighlight(titleHtml);
    const cleanSummarySafe = sanitizeHighlight(cleanSummary);
    const date = hit.date ? new Date(hit.date * 1000).toISOString().slice(0, 10) : (hit.year || hit.date_str || '');
    const typeBadge = isCrawler && hit.type && hit.type !== 'content'
      ? '<span style="font-size:10px;padding:1px 5px;border:1px solid var(--border);border-radius:999px;background:var(--bg-muted);margin-left:6px">' + escapeHtml(hit.type) + '</span>'
      : '';

    return '<a class="search__hit" href="' + escapeHtml(url) + '" role="option">'
      + '<div class="search__hit-title">' + cleanTitle + typeBadge + '</div>'
      + (breadcrumb ? '<div class="search__hit-desc" style="font-size:11px;opacity:.8">' + escapeHtml(breadcrumb) + '</div>' : '')
      + (cleanSummarySafe ? '<div class="search__hit-desc">' + cleanSummarySafe + '</div>' : '')
      + '<div class="search__hit-url">' + escapeHtml(url) + '</div>'
      + (date ? '<div class="search__hit-meta">' + escapeHtml(date) + '</div>' : '')
      + '</a>';
  }).join('');
}

function showResults(container) {
  if (container) container.hidden = false;
}

function hideResults(container, statsEl) {
  if (container) {
    container.hidden = true;
    container.innerHTML = '';
  }
  if (statsEl) statsEl.textContent = '';
}

const SEARCH_PARAMS = {
  attributesToSnippet: ['content:35', 'hierarchy.lvl1:20', 'hierarchy.lvl0:20', 'title:20'],
  attributesToHighlight: ['title', 'content', 'hierarchy.lvl1', 'hierarchy.lvl0', 'hierarchy.lvl2'],
  snippetEllipsisText: '…',
  highlightPreTag: '<mark>',
  highlightPostTag: '</mark>'
};

async function doSearch(query, hitsPerPage, container, statsEl) {
  lastQuery = query;
  if (!index) {
    console.warn('[elysia] Algolia index not ready');
    return;
  }
  if (!query || query.trim().length < 1) {
    hideResults(container, statsEl);
    return;
  }
  try {
    const res = await index.search(query, Object.assign({ hitsPerPage: hitsPerPage || 8 }, SEARCH_PARAMS));
    lastHits = res.hits || [];
    renderHits(lastHits, container);
    showResults(container);
    if (statsEl) {
      const nb = res.nbHits || lastHits.length;
      const ms = res.processingTimeMS || 0;
      statsEl.textContent = format(i18n('search_results_count', '{count} results · {ms}ms'), { count: nb, ms: ms });
    }
  } catch (e) {
    console.error('[elysia] Algolia search error', e);
    if (container) container.innerHTML = '<div class="search__empty">' + escapeHtml(i18n('search_error', 'Search failed, please try again.')) + '</div>';
    showResults(container);
  }
}

function initAlgolia() {
  const cfg = getConfig() || getPageConfig();
  if (!cfg || !cfg.appId || !cfg.apiKey || !cfg.indexName) {
    const root = qs(ROOT_ID);
    if (root) root.style.display = 'none';
    return null;
  }
  if (typeof algoliasearch === 'undefined') {
    console.warn('[elysia] algoliasearch not loaded');
    const root = qs(ROOT_ID);
    if (root) root.style.display = 'none';
    return null;
  }
  client = algoliasearch(cfg.appId, cfg.apiKey);
  index = client.initIndex(cfg.indexName);
  return cfg;
}

function wireOverlay(cfg) {
  const overlay = qs('searchOverlay');
  const input = qs('searchOverlayInput');
  const results = qs('searchOverlayResults');
  if (!overlay || !input || !results || !index) return;
  const hitsPerPage = (cfg && cfg.hitsPerPage) ? cfg.hitsPerPage : 8;

  async function run(query) {
    lastQuery = query;
    try {
      const res = await index.search(query, Object.assign({ hitsPerPage: hitsPerPage }, SEARCH_PARAMS));
      renderHits(res.hits || [], results);
      results.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    } catch (e) {
      console.error('[elysia] Algolia overlay search error', e);
      results.innerHTML = '<div class="search__empty">' + escapeHtml(i18n('search_error', 'Search failed, please try again.')) + '</div>';
      results.hidden = false;
    }
  }

  bindOverlay({
    overlay: overlay,
    input: input,
    results: results,
    delay: 180,
    onOpen: function () { run(''); },
    onSearch: function (q) { run(q); }
  });
}

/* Dedicated search page (search.html) — Algolia only. */
function bindPage(cfg) {
  const input = qs(PAGE_INPUT_ID);
  const results = qs(PAGE_RESULTS_ID);
  const stats = qs(PAGE_STATS_ID);
  if (!input || !results) return;
  const pageCfg = getPageConfig() || cfg;
  const hitsPerPage = (pageCfg && pageCfg.hitsPerPage) ? pageCfg.hitsPerPage : 12;

  const debounced = debounce(function () {
    const q = input.value.trim();
    try {
      const url = new URL(window.location.href);
      if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
      history.replaceState(null, '', url.toString());
    } catch (_) {}
    doSearch(q, hitsPerPage, results, stats);
  }, 280);

  input.addEventListener('input', debounced);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      input.value = '';
      results.innerHTML = '';
      if (stats) stats.textContent = '';
    }
  });

  // Deep link: ?q=…
  try {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
      input.value = q;
      doSearch(q, hitsPerPage, results, stats);
    }
  } catch (_) {}
}

// kept for debugging in the console
window.ElysiaSearch = { getConfig, doSearch };

function ready() {
  const cfg = initAlgolia();
  if (!cfg) return;
  wireOverlay(cfg);
  bindPage(cfg);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', ready);
} else {
  ready();
}

// algoliasearch is a deferred UMD script; retry until it defines its global.
let retry = 0;
const timer = setInterval(function () {
  if (typeof algoliasearch !== 'undefined') {
    clearInterval(timer);
    if (!client) ready();
  }
  retry++;
  if (retry > 20) clearInterval(timer);
}, 500);
