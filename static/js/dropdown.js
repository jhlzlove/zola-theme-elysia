/* Settings popovers / dropdown panels. */
export function closeDropdown(wrap) {
  if (!wrap) return;
  const panel = wrap.querySelector('.js-dropdown-panel');
  const toggles = wrap.querySelectorAll('.js-dropdown-toggle');
  if (panel) {
    panel.hidden = true;
    panel.style.maxHeight = '';
  }
  wrap.classList.remove('is-open', 'is-flipped');
  toggles.forEach(t => t.setAttribute('aria-expanded', 'false'));
}

function positionFlipPanel(wrap) {
  const panel = wrap.querySelector('.js-dropdown-panel[data-dropdown-flip]');
  const toggle = wrap.querySelector('.js-dropdown-toggle');
  if (!panel || !toggle) return;
  const scroller = panel.closest('.sidebar__scroll');
  const bounds = (scroller || document.documentElement).getBoundingClientRect();
  const btn = toggle.getBoundingClientRect();
  const cssMax = parseFloat(getComputedStyle(panel).maxHeight);
  const cap = Number.isFinite(cssMax) ? cssMax : Infinity;
  const desired = Math.min(panel.scrollHeight, cap);
  const below = bounds.bottom - btn.bottom - 8;
  const above = btn.top - bounds.top - 8;
  const flip = below < desired && above > below;
  wrap.classList.toggle('is-flipped', flip);
  const room = Math.min(flip ? above : below, cap);
  panel.style.maxHeight = Math.max(140, Math.floor(room)) + 'px';
}

export function closeAllDropdowns() {
  document.querySelectorAll('.js-dropdown.is-open').forEach(wrap => closeDropdown(wrap));
}

let bound = false;

export function initDropdowns() {
  if (bound) return;
  const wraps = document.querySelectorAll('.js-dropdown');
  if (!wraps.length) return;
  bound = true;
  wraps.forEach(wrap => {
    const toggles = wrap.querySelectorAll('.js-dropdown-toggle');
    const panel = wrap.querySelector('.js-dropdown-panel');
    if (!toggles.length || !panel) return;
    toggles.forEach(toggle => toggle.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = panel.hidden;
      document.querySelectorAll('.js-dropdown').forEach(other => {
        if (other !== wrap) closeDropdown(other);
      });
      panel.hidden = !willOpen;
      wrap.classList.toggle('is-open', willOpen);
      toggles.forEach(t => t.setAttribute('aria-expanded', String(willOpen)));
      if (willOpen) positionFlipPanel(wrap);
    }));
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.js-dropdown')) closeAllDropdowns();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllDropdowns();
  });
  window.addEventListener('resize', () => {
    document.querySelectorAll('.js-dropdown.is-open').forEach(positionFlipPanel);
  });
  document.querySelectorAll('.sidebar__scroll').forEach(sc => {
    sc.addEventListener('scroll', () => {
      if (sc.querySelector('.js-dropdown.is-open [data-dropdown-flip]')) closeAllDropdowns();
    }, { passive: true });
  });
}
