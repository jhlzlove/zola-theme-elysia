/* Elysia search core — the provider-agnostic half of the search UI.
 *
 * Both providers (Pagefind local index, Algolia) share the same UI:
 *   the global search overlay opened from the header/sidebar search buttons,
 *   "/" or Ctrl/Cmd+K.
 * That interaction code used to be copy-pasted into search.js and
 * pagefind-search.js (12 functions existed twice). It lives here once.
 *
 * A provider only supplies:
 *   onSearch(query)  — run the query and paint `results`
 *   onOpen()         — optional: paint the empty-query state when the overlay opens
 *   onShow()/onHide()— optional: e.g. toggle the Algolia "powered by" badge
 *
 * Everything in this file is DOM-only, no provider knowledge.
 */

export function qs(id) {
  return document.getElementById(id);
}

export function escapeHtml(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* UI strings are rendered into window.ELYSIA_I18N by partials/scripts.html. */
export function i18n(key, fallback) {
  const dict = window.ELYSIA_I18N || {};
  return typeof dict[key] === 'string' && dict[key] ? dict[key] : fallback;
}

export function format(str, vars) {
  return String(str || '').replace(/\{(\w+)\}/g, function (_, key) {
    return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : '{' + key + '}';
  });
}

export function debounce(fn, wait) {
  let t;
  return function () {
    const args = arguments;
    clearTimeout(t);
    t = setTimeout(function () { fn.apply(null, args); }, wait);
  };
}

/* Highlight the active hit row; -1 clears it. */
export function setActive(container, index) {
  if (!container) return;
  container.querySelectorAll('.search__hit').forEach(function (el, i) {
    el.classList.toggle('is-active', i === index);
    if (i === index) el.scrollIntoView({ block: 'nearest' });
  });
}

function isTyping(el) {
  return !!el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
}

/* Keep the input's aria-expanded in sync with the results panel. */
function observeResults(input, results) {
  if (!input || !results) return;
  new MutationObserver(function () {
    input.setAttribute('aria-expanded', String(!results.hidden && results.innerHTML !== ''));
  }).observe(results, { childList: true, attributes: true, attributeFilter: ['hidden'] });
}

/* ── Header overlay ── */
export function bindOverlay(opts) {
  const overlay = opts.overlay;
  const input = opts.input;
  const results = opts.results;
  if (!overlay || !input || !results) return;
  let activeIndex = -1;
  let lastFocus = null;
  let pointerMode = false;

  /* Only return focus visibly after keyboard interaction. Restoring it after a
     pointer-driven close made the trigger keep its focus ring once the overlay
     was dismissed. */
  document.addEventListener('pointerdown', function () { pointerMode = true; }, true);
  document.addEventListener('keydown', function () { pointerMode = false; }, true);

  function closeOverlay() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('is-search-open');
    input.setAttribute('aria-expanded', 'false');
    const target = pointerMode ? null : lastFocus;
    lastFocus = null;
    if (target && typeof target.focus === 'function') {
      /* Return focus for keyboard users without flashing the trigger's focus
         ring after the overlay closes. The next real keyboard focus still gets
         its normal ring once the trigger loses and regains focus. */
      target.classList.add('is-focus-return');
      const clearReturn = function () {
        target.removeEventListener('blur', clearReturn);
        target.classList.remove('is-focus-return');
      };
      target.addEventListener('blur', clearReturn);
      try { target.focus({ preventScroll: true }); } catch (err) {
        try { target.focus(); } catch (err2) { target.classList.remove('is-focus-return'); }
      }
    }
  }

  function openOverlay(trigger) {
    if (!overlay.hidden) {
      input.focus();
      input.select();
      return;
    }
    lastFocus = trigger || document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('is-search-open');
    input.value = '';
    results.innerHTML = '';
    results.hidden = true;
    activeIndex = -1;
    input.setAttribute('aria-expanded', 'false');
    input.focus();
    if (opts.onOpen) opts.onOpen();
    else opts.onSearch('');
  }

  const run = debounce(function () {
    activeIndex = -1;
    opts.onSearch(input.value.trim());
  }, opts.delay || 180);

  input.addEventListener('input', run);

  input.addEventListener('keydown', function (e) {
    const hits = results.querySelectorAll('.search__hit');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!hits.length) return;
      activeIndex = Math.min(activeIndex + 1, hits.length - 1);
      setActive(results, activeIndex);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!hits.length) return;
      activeIndex = Math.max(activeIndex - 1, 0);
      setActive(results, activeIndex);
    } else if (e.key === 'Enter') {
      const target = hits[activeIndex >= 0 ? activeIndex : 0];
      if (target) {
        e.preventDefault();
        target.click();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeOverlay();
    }
  });

  overlay.addEventListener('click', function (e) {
    if (e.target.closest('[data-search-close]')) {
      e.preventDefault();
      closeOverlay();
    }
  });

  /* Trap Tab inside the modal. */
  overlay.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    const focusables = overlay.querySelectorAll('input, button, a[href]');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.querySelectorAll('.js-search-open').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openOverlay(btn);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented) return;
    const key = (e.key || '').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && key === 'k') {
      e.preventDefault();
      openOverlay(document.activeElement);
      return;
    }
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(document.activeElement)) {
      e.preventDefault();
      openOverlay(document.activeElement);
    }
  });

  observeResults(input, results);

  return { open: openOverlay, close: closeOverlay };
}
