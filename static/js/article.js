/* Article features: expiry, code blocks, tabs, encryption, table of contents. */
import { initAudioPlayers, initVideo } from './media.js';

const html = document.documentElement;

function t(key, fallback) {
  return html.dataset['i18n' + key] || fallback;
}

export function initExpiry() {
  const el = document.getElementById('articleExpiry');
  if (!el) return;
  try {
    let days = parseInt(el.getAttribute('data-expiry-days'), 10);
    if (isNaN(days) || days < 0) days = 90;
    const ts = parseInt(el.getAttribute('data-expiry-ts'), 10);
    if (isNaN(ts)) return;
    const diff = Math.max(0, Math.floor((Math.floor(Date.now() / 1000) - ts) / 86400));
    const raw = el.getAttribute('data-expiry-text') || '';
    const dateStr = el.getAttribute('data-expiry-date') || '';
    const body = el.querySelector('.article-expiry__body');
    if (diff >= days) {
      if (body && raw) {
        body.textContent = raw
          .split('{days}').join(String(days))
          .split('{date}').join(dateStr)
          .split('{diff}').join(String(diff));
      } else if (body) {
        const cur = body.textContent || '';
        if (cur.indexOf('{diff}') !== -1) body.textContent = cur.split('{diff}').join(String(diff));
      }
      el.hidden = false;
      el.style.display = '';
      el.removeAttribute('hidden');
    } else {
      el.hidden = true;
      el.style.display = 'none';
    }
  } catch (e) {
    console.warn('expiry init failed', e);
  }
}

export function initCodeBlocks() {
  const lineNumbersEnabled = html.getAttribute('data-code-line-numbers') !== 'false';
  const pres = document.querySelectorAll('#articleContent pre, .article__content pre, .tabs__panel pre, .col-card pre');
  const copyLabel = t('CopyCode', 'Copy');
  const copiedLabel = t('CopiedCode', 'Copied');

  pres.forEach(pre => {
    if (pre.closest('.code-wrap')) return;
    const code = pre.querySelector('code');
    if (!code) return;

    let lang = pre.getAttribute('data-lang') || code.getAttribute('data-lang') || pre.dataset.lang || code.dataset.lang || pre.getAttribute('data-language') || code.getAttribute('data-language') || '';
    let name = pre.getAttribute('data-name') || code.getAttribute('data-name') || pre.getAttribute('data-filename') || code.getAttribute('data-filename') || pre.dataset.name || code.dataset.name || pre.dataset.filename || code.dataset.filename || '';
    if (!lang) {
      const cls = (code.className || '') + ' ' + (pre.className || '');
      const m = cls.match(/language-([a-z0-9+#-]+)/i) || cls.match(/lang-([a-z0-9+#-]+)/i);
      if (m) lang = m[1];
    }
    lang = (lang || 'text').toLowerCase();

    const hasGialloLn = !!code.querySelector('.giallo-ln');
    const text = code.textContent || '';
    if (code.querySelectorAll('.giallo-l').length) {
      Array.from(code.childNodes).forEach(n => {
        if (n.nodeType === 3 && /^\s*$/.test(n.textContent || '')) n.remove();
      });
    }

    let gutter = null;
    if (lineNumbersEnabled && !hasGialloLn) {
      const gialloLines = code.querySelectorAll('.giallo-l');
      let lineCount = 0;
      if (gialloLines.length) lineCount = gialloLines.length;
      else lineCount = text === '' ? 1 : text.split('\n').length;
      gutter = document.createElement('div');
      gutter.className = 'code-wrap__gutter';
      gutter.setAttribute('aria-hidden', 'true');
      gutter.innerHTML = Array.from({ length: lineCount }, (_, i) => `<span class="gutter-line">${i + 1}</span>`).join('');
    }

    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    const header = document.createElement('div');
    header.className = 'code-wrap__header';
    const left = document.createElement('span');
    left.className = 'code-wrap__lang';
    left.textContent = lang;
    const fname = document.createElement('span');
    fname.className = 'code-wrap__filename';
    if (name) {
      fname.textContent = name;
      fname.title = name;
    } else {
      fname.style.display = 'none';
    }
    const copy = document.createElement('button');
    copy.className = 'code-wrap__copy';
    copy.type = 'button';
    copy.setAttribute('aria-label', copyLabel);
    copy.title = copyLabel;

    const spriteUrl = (() => {
      if (window.ELYSIA_ICONS_URL) return window.ELYSIA_ICONS_URL;
      const u = document.querySelector('use[href*="icons.svg"]');
      if (u) {
        const h = u.getAttribute('href') || '';
        if (h) return h.split('#')[0];
      }
      return 'icons.svg';
    })();
    const iconCopy = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="' + spriteUrl + '#i-copy"></use></svg>';
    const iconDone = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="' + spriteUrl + '#i-check"></use></svg>';
    copy.innerHTML = iconCopy;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text);
        copy.innerHTML = iconDone;
        copy.setAttribute('aria-label', copiedLabel);
        setTimeout(() => {
          copy.innerHTML = iconCopy;
          copy.setAttribute('aria-label', copyLabel);
        }, 1500);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        copy.innerHTML = iconDone;
        setTimeout(() => { copy.innerHTML = iconCopy; }, 1500);
      }
    });

    header.appendChild(left);
    header.appendChild(fname);
    header.appendChild(copy);

    const body = document.createElement('div');
    body.className = 'code-wrap__body';
    body.tabIndex = 0;
    pre.classList.add('code-wrap__pre');
    if (code.querySelector('.giallo-l')) pre.classList.add('has-giallo');
    if (gutter) body.appendChild(gutter);
    wrap.appendChild(header);
    wrap.appendChild(body);
    pre.parentNode.insertBefore(wrap, pre);
    body.appendChild(pre);

    try {
      const hlNodes = code.querySelectorAll('.giallo-l.z-hl, .giallo-l.z-l-hl, .giallo-l.z-d-hl, .giallo-l.hll, .z-hl, .z-l-hl, .z-d-hl');
      if (hlNodes.length && gutter) {
        const gutterLines = gutter.querySelectorAll('.gutter-line');
        const codeLines = code.querySelectorAll('.giallo-l');
        if (codeLines.length === gutterLines.length) {
          codeLines.forEach((ln, idx) => {
            if (ln.classList.contains('z-hl') || ln.classList.contains('z-l-hl') || ln.classList.contains('z-d-hl') || ln.classList.contains('hll')) {
              if (gutterLines[idx]) gutterLines[idx].classList.add('hl');
            }
          });
        } else {
          const all = Array.from(code.querySelectorAll('.giallo-l'));
          hlNodes.forEach(n => {
            const idx = all.indexOf(n);
            if (idx >= 0 && gutterLines[idx]) gutterLines[idx].classList.add('hl');
          });
        }
      }

      const hlAttr = pre.getAttribute('data-hl-lines') || code.getAttribute('data-hl-lines') || pre.getAttribute('hl_lines') || code.getAttribute('hl_lines');
      if (hlAttr && gutter) {
        const set = new Set();
        hlAttr.split(/[\s,]+/).forEach(tok => {
          if (!tok) return;
          if (tok.includes('-')) {
            const [a, b] = tok.split('-').map(x => parseInt(x, 10));
            if (!isNaN(a) && !isNaN(b)) for (let i = Math.min(a, b); i <= Math.max(a, b); i++) set.add(i);
          } else {
            const n = parseInt(tok, 10);
            if (!isNaN(n)) set.add(n);
          }
        });
        const gutterLines = gutter.querySelectorAll('.gutter-line');
        const codeLines = code.querySelectorAll('.giallo-l');
        codeLines.forEach((ln, idx) => {
          if (set.has(idx + 1)) ln.classList.add('z-hl', 'z-l-hl', 'z-d-hl');
        });
        gutterLines.forEach((gl, idx) => {
          if (set.has(idx + 1)) gl.classList.add('hl');
        });
      }
    } catch (_) {}
  });
}

export function initTabs() {
  document.querySelectorAll('[data-component="tabs"]').forEach(root => {
    if (root.dataset.tabsInit === '1') return;
    const nav = root.querySelector(':scope > .tabs__nav');
    const panelsEl = root.querySelector(':scope > .tabs__panels');
    if (!nav || !panelsEl) return;
    const panels = Array.from(panelsEl.querySelectorAll(':scope > .tabs__panel'));
    if (!panels.length) return;

    function activateTab(idx) {
      const btns = Array.from(nav.children);
      btns.forEach((b, i) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
        b.setAttribute('tabindex', i === idx ? '0' : '-1');
      });
      panels.forEach(p => p.classList.remove('is-active'));
      if (btns[idx]) {
        btns[idx].classList.add('is-active');
        btns[idx].setAttribute('aria-selected', 'true');
      }
      const ap = panels[idx];
      if (ap) {
        ap.classList.add('is-active');
        ap.querySelectorAll('.code-wrap').forEach(w => {
          void w.offsetHeight;
          const body = w.querySelector('.code-wrap__body');
          if (body) {
            body.style.overflow = 'auto';
            void body.offsetWidth;
          }
        });
        initCodeBlocks();
      }
    }

    nav.innerHTML = '';
    const tabsId = root.dataset.tabsId || ('tabs-' + Math.random().toString(36).slice(2, 8));
    root.dataset.tabsId = tabsId;
    panels.forEach((p, idx) => {
      const label = ((p.getAttribute('data-title') || 'Tab').trim() || 'Tab').toLowerCase();
      const btn = document.createElement('button');
      const panelId = tabsId + '-panel-' + idx;
      const btnId = tabsId + '-tab-' + idx;
      btn.className = 'tabs__btn' + (idx === 0 ? ' is-active' : '');
      btn.type = 'button';
      btn.textContent = label;
      btn.id = btnId;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === 0));
      btn.setAttribute('aria-controls', panelId);
      btn.setAttribute('tabindex', idx === 0 ? '0' : '-1');
      p.id = panelId;
      p.setAttribute('aria-labelledby', btnId);
      p.setAttribute('tabindex', '0');
      btn.addEventListener('click', () => activateTab(idx));
      nav.appendChild(btn);
      if (idx === 0) p.classList.add('is-active');
    });
    nav.addEventListener('keydown', e => {
      const btns = Array.from(nav.children);
      const current = btns.indexOf(document.activeElement);
      let next = -1;
      if (e.key === 'ArrowRight') next = (current + 1) % btns.length;
      else if (e.key === 'ArrowLeft') next = (current - 1 + btns.length) % btns.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = btns.length - 1;
      if (next < 0 || !btns[next]) return;
      e.preventDefault();
      activateTab(next);
      btns[next].focus();
    });
    root.classList.add('has-nav');
    root.dataset.tabsInit = '1';
  });
}

export function initEncryption() {
  const box = document.getElementById('encryptedBox');
  const content = document.getElementById('articleContent');
  if (box && !box.hasAttribute('data-site-encrypt')) {
    box.style.display = 'none';
    if (content) content.hidden = false;
  }
  try {
    const legacyKey = 'elysia-pwd-' + location.pathname;
    localStorage.removeItem(legacyKey);
    sessionStorage.removeItem(legacyKey);
  } catch (_) {}

  document.addEventListener('site-encrypt:unlocked', e => {
    try {
      const target = e && e.detail && e.detail.target;
      if (target && content && target === content) {
        initCodeBlocks();
        initTabs();
        try { initVideo(); } catch (_) {}
        try { initAudioPlayers(); } catch (_) {}
      }
    } catch (_) {}
  });
}

export function initFloatingToc() {
  const btn = document.getElementById('tocFloatBtn');
  const panel = document.getElementById('tocFloatPanel');
  const nav = document.getElementById('tocFloatNav');
  if (!btn || !panel || !nav || !nav.querySelector('a')) return;
  const narrow = window.matchMedia('(max-width: 1023px)');
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    const first = nav.querySelector('a');
    if (first) {
      try { first.focus({ preventScroll: true }); } catch (_) { first.focus(); }
    }
  }
  function close(restoreFocus) {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (restoreFocus && lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (_) {}
    }
    lastFocus = null;
    sync();
  }
  function sync() {
    if (!narrow.matches) {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.hidden = false;
    btn.classList.toggle('is-visible', narrow.matches);
  }

  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (panel.hidden) open();
    else close(true);
  });
  nav.addEventListener('click', e => {
    if (e.target && e.target.closest && e.target.closest('a')) close(false);
  });
  document.addEventListener('click', e => {
    if (panel.hidden) return;
    if (panel.contains(e.target) || btn.contains(e.target)) return;
    close(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) close(true);
  });
  /* Keep Tab inside the dialog while it is open. */
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const links = Array.from(panel.querySelectorAll('a[href]'));
    if (!links.length) return;
    const first = links[0];
    const last = links[links.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  if (narrow.addEventListener) narrow.addEventListener('change', sync);
  else if (narrow.addListener) narrow.addListener(sync);
  sync();
}

function scrollTocLinkIntoView(link) {
  if (!link || link.offsetParent === null) return;
  const scroller = link.closest('.toc-aside, .toc-float-panel');
  if (!scroller) return;
  const sr = scroller.getBoundingClientRect();
  const lr = link.getBoundingClientRect();
  const pad = 12;
  let delta = 0;
  if (lr.top < sr.top + pad) delta = lr.top - sr.top - pad;
  else if (lr.bottom > sr.bottom - pad) delta = lr.bottom - sr.bottom + pad;
  if (!delta) return;
  const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const top = Math.min(Math.max(0, scroller.scrollTop + delta), max);
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (typeof scroller.scrollTo === 'function') scroller.scrollTo({ top, behavior });
  else scroller.scrollTop = top;
}

export function initTOC() {
  const toc = document.getElementById('toc');
  const nav = document.querySelector('#tocFloatNav');
  if ((!toc || !toc.querySelector('a')) && (!nav || !nav.querySelector('a'))) return;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headings = document.querySelectorAll('#articleContent h1, #articleContent h2, #articleContent h3, #articleContent h4');
  if (!headings.length) return;
  const allLinks = [];
  if (toc) allLinks.push(...toc.querySelectorAll('a'));
  if (nav) allLinks.push(...nav.querySelectorAll('a'));
  if (!allLinks.length) return;

  const map = new Map();
  allLinks.forEach(a => {
    const href = a.getAttribute('href') || '';
    const id = href.split('#')[1];
    if (!id) return;
    const did = decodeURIComponent(id);
    if (!map.has(did)) map.set(did, []);
    map.get(did).push(a);
  });

  const setActive = id => {
    const links = map.get(id);
    if (!links || !links.length) return;
    if (links.every(l => l.classList.contains('is-active'))) return;
    allLinks.forEach(l => {
      l.classList.remove('is-active', 'is-parent');
      l.removeAttribute('aria-current');
    });
    links.forEach(l => {
      l.classList.add('is-active');
      l.setAttribute('aria-current', 'location');
      let ol = l.closest('ol');
      while (ol) {
        const parentLi = ol.parentElement && ol.parentElement.closest('li');
        if (!parentLi) break;
        const parentLink = parentLi.querySelector(':scope > a');
        if (parentLink) parentLink.classList.add('is-parent');
        ol = parentLi.parentElement && parentLi.parentElement.closest('ol');
      }
      scrollTocLinkIntoView(l);
    });
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      setActive(entry.target.id);
    });
  }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

  headings.forEach(h => { if (h.id) observer.observe(h); });
  allLinks.forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href') || '';
      const id = href.split('#')[1];
      if (!id) return;
      const target = document.getElementById(decodeURIComponent(id));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        history.pushState(null, '', '#' + id);
      }
    });
  });
}
