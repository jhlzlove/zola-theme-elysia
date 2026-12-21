/* Elysia Pagefind local search — provider for search-core.js.
 * Loaded as an ES module from <head> when [extra.search] provider = "pagefind".
 * The dedicated search page uses Pagefind's own UI instead (see search.html).
 * Result URLs are rebased onto the deployment subpath (e.g. /repo/) when needed.
 *
 * Interaction code (sidebar dropdown, overlay, keyboard, a11y) lives in
 * search-core.js; this file only knows how to query Pagefind and render hits.
 */
import { qs, escapeHtml, bindOverlay, i18n, format } from './search-core.js';

/* "/repo/" style base path derived from the absolute site root rendered by Tera. */
function basePathOf(siteRoot) {
  try {
    let p = new URL(siteRoot || '/', window.location.href).pathname;
    if (p.charAt(p.length - 1) !== '/') p += '/';
    return p;
  } catch (_) {
    return '/';
  }
}

/* Pagefind records root-absolute URLs (/wiki/...); rebase them under a subpath deploy. */
function fixUrl(url, basePath) {
  if (!url) return '#';
  if (/^(https?:)?\/\//i.test(url) || url.charAt(0) === '#') return url;
  if (basePath && basePath !== '/' && url.indexOf(basePath) !== 0 && url.charAt(0) === '/') {
    return basePath.replace(/\/$/, '') + url;
  }
  return url;
}

function searchCtx() {
  const root = qs('searchRoot');
  if (!root || root.getAttribute('data-provider') !== 'pagefind') return null;
  const basePath = basePathOf(root.getAttribute('data-site-root') || '/');
  return {
    bundle: root.getAttribute('data-bundle') || 'pagefind/pagefind.js',
    basePath: basePath,
    limit: parseInt(root.getAttribute('data-hits-per-page') || '8', 10) || 8
  };
}

let pfModule = null;
let pfFailed = false;

async function pf(bundle) {
  if (pfModule) return pfModule;
  if (pfFailed) return null;
  try {
    pfModule = await import(bundle);
    try { await pfModule.init(); } catch (_) { /* init is optional */ }
    return pfModule;
  } catch (e) {
    pfFailed = true;
    console.warn('[elysia] pagefind bundle not found — run `pagefind_extended --site public` after build (Chinese sites must use extended)', e);
    return null;
  }
}

function missingNotice() {
  return '<div class="search__empty">' + escapeHtml(i18n('search_index_missing', 'The local search index is missing. Run pagefind_extended --site public after the build.')) + '</div>';
}

function renderHits(items, container, basePath, query) {
  if (!container) return;
  if (!items || items.length === 0) {
    container.innerHTML = query
      ? '<div class="search__empty">' + escapeHtml(format(i18n('search_no_results', 'No results for “{query}”'), { query: query })) + '</div>'
      : '<div class="search__empty">' + escapeHtml(i18n('search_empty_hint', 'Type a keyword to search posts and wiki pages')) + '</div>';
    return;
  }
  container.innerHTML = items.map(function (d) {
    const pageUrl = fixUrl(d.url || '#', basePath);
    const title = (d.meta && d.meta.title) || (d.sub_results && d.sub_results[0] && d.sub_results[0].title) || d.url || i18n('search_untitled', 'Untitled');
    // 主链接直达最匹配的小节锚点（sub_results 按相关度排序），无锚点时回退页面顶部
    let url = pageUrl;
    let excerpt = d.excerpt;
    const subs = (d.sub_results || []).filter(function (s) {
      return s && s.url && fixUrl(s.url, basePath) !== pageUrl;
    });
    if (subs.length > 0) {
      url = fixUrl(subs[0].url, basePath);
      if (subs[0].excerpt) excerpt = subs[0].excerpt;
    }
    return '<a class="search__hit" href="' + escapeHtml(url) + '" role="option">'
      + '<div class="search__hit-title">' + escapeHtml(title) + '</div>'
      + (excerpt ? '<div class="search__hit-desc">' + excerpt + '</div>' : '')
      + '<div class="search__hit-url">' + escapeHtml(url) + '</div>'
      + '</a>';
  }).join('');
}

async function runSearch(query, ctx, container, opts) {
  if (!container) return;
  const loading = !!(opts && opts.loading);
  if (loading) {
    container.innerHTML = '<div class="search__empty">' + escapeHtml(i18n('search_loading', 'Searching…')) + '</div>';
    container.hidden = false;
  }
  const mod = await pf(ctx.bundle);
  if (!mod) {
    container.innerHTML = missingNotice();
    container.hidden = false;
    return;
  }
  try {
    const res = await mod.search(query);
    const items = await Promise.all(((res && res.results) || []).slice(0, ctx.limit).map(function (r) { return r.data(); }));
    renderHits(items, container, ctx.basePath, query);
    container.hidden = false;
  } catch (e) {
    console.error('[elysia] pagefind search error', e);
    container.innerHTML = '<div class="search__empty">' + escapeHtml(i18n('search_error', 'Search failed, please try again.')) + '</div>';
    container.hidden = false;
  }
}

const ctx = searchCtx();
if (ctx) {
  const overlayResults = qs('searchOverlayResults');
  bindOverlay({
    overlay: qs('searchOverlay'),
    input: qs('searchOverlayInput'),
    results: overlayResults,
    // Opening the overlay lists everything (empty query is allowed there).
    onOpen: function () { runSearch('', ctx, overlayResults, { loading: true }); },
    onSearch: function (q) { runSearch(q, ctx, overlayResults); }
  });
}