/* Theme, palette, layout and font preferences. */
import { closeAllDropdowns, closeDropdown } from './dropdown.js';

const html = document.documentElement;
const LS_THEME = 'elysia-theme';
const LS_PALETTE = 'elysia-palette';
const LS_ACCENT = 'elysia-accent';
const LS_LAYOUT = 'elysia-layout';
const LS_FONT = 'elysia-font';
const CUSTOM_ACCENT_FALLBACK = '#0ea5e9';

const t = (key, fallback) => html.dataset['i18n' + key] || fallback;

function syncThemeIcon() {
  const cur = localStorage.getItem(LS_THEME) || 'light';
  const normalized = cur === 'dark' ? 'dark' : 'light';
  const suns = document.querySelectorAll('.js-icon-sun');
  const moons = document.querySelectorAll('.js-icon-moon');
  suns.forEach(el => { el.style.display = normalized === 'dark' ? 'block' : 'none'; });
  moons.forEach(el => { el.style.display = normalized === 'light' ? 'block' : 'none'; });
  const label = normalized === 'dark'
    ? t('ThemeLight', 'Dark mode - click to switch to light')
    : t('ThemeDark', 'Light mode - click to switch to dark');
  document.querySelectorAll('.js-theme-toggle').forEach(btn => {
    btn.title = label;
    btn.setAttribute('aria-label', label);
  });
}

function getIsDark() {
  return html.getAttribute('data-theme') === 'dark';
}

function syncGialloTheme() {
  try {
    const isDark = getIsDark();
    const l = document.getElementById('giallo-light');
    const d = document.getElementById('giallo-dark');
    if (l) l.disabled = isDark;
    if (d) d.disabled = !isDark;
  } catch (_) {}
}

function notifyThemeChange() {
  try {
    document.dispatchEvent(new CustomEvent('elysia:theme-change', { detail: { isDark: getIsDark() } }));
  } catch (_) {}
}

let themeBound = false;

export function initTheme() {
  let saved = localStorage.getItem(LS_THEME);
  if (saved === 'auto' || (saved !== 'light' && saved !== 'dark')) {
    saved = 'light';
    localStorage.setItem(LS_THEME, saved);
  }
  html.setAttribute('data-theme', saved);
  syncThemeIcon();
  syncGialloTheme();
  setTimeout(notifyThemeChange, 300);
  setTimeout(notifyThemeChange, 1000);
  if (themeBound) return;
  const btns = document.querySelectorAll('.js-theme-toggle');
  if (!btns.length) return;
  themeBound = true;
  btns.forEach(btn => btn.addEventListener('click', () => {
    const cur = localStorage.getItem(LS_THEME) === 'dark' ? 'dark' : 'light';
    const next = cur === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem(LS_THEME, next);
    syncThemeIcon();
    syncGialloTheme();
    notifyThemeChange();
    setTimeout(notifyThemeChange, 250);
    setTimeout(notifyThemeChange, 900);
  }));
}

function normalizeAccent(v) {
  if (typeof v !== 'string') return '';
  const s = v.trim();
  if (/^#[0-9a-f]{3}$/i.test(s)) {
    return ('#' + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3)).toLowerCase();
  }
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  return '';
}

function savedAccent() {
  try { return normalizeAccent(localStorage.getItem(LS_ACCENT)) || CUSTOM_ACCENT_FALLBACK; }
  catch (_) { return CUSTOM_ACCENT_FALLBACK; }
}

function accentFg(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * .299 + g * .587 + b * .114) > 150 ? '#111111' : '#ffffff';
}

function accentRing(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',.2)';
}

function syncCustomSwatch(hex) {
  html.style.setProperty('--custom-accent', hex);
  document.querySelectorAll('.js-accent-input').forEach(inp => {
    if (inp.value !== hex) inp.value = hex;
  });
}

function applyCustomAccent(hex, persist) {
  const c = normalizeAccent(hex) || CUSTOM_ACCENT_FALLBACK;
  syncCustomSwatch(c);
  html.style.setProperty('--accent', c);
  html.style.setProperty('--accent-fg', accentFg(c));
  html.style.setProperty('--accent-soft', 'color-mix(in srgb, ' + c + ' 14%, var(--bg))');
  html.style.setProperty('--accent-ring', accentRing(c));
  if (persist) try { localStorage.setItem(LS_ACCENT, c); } catch (_) {}
}

function clearCustomAccent() {
  ['--accent', '--accent-fg', '--accent-soft', '--accent-ring'].forEach(prop => html.style.removeProperty(prop));
}

function applyPalette(p) {
  const name = p || 'default';
  if (name === 'custom') applyCustomAccent(savedAccent(), false);
  else clearCustomAccent();
  html.setAttribute('data-palette', name);
  try { localStorage.setItem(LS_PALETTE, name); } catch (_) {}
  document.querySelectorAll('.palette__dot').forEach(el => {
    el.classList.toggle('is-active', el.getAttribute('data-palette') === name);
  });
  document.querySelectorAll('.palette__option').forEach(el => {
    const isActive = el.getAttribute('data-palette') === name;
    el.classList.toggle('is-active', isActive);
    el.setAttribute('aria-selected', String(isActive));
  });
}

let paletteBound = false;

export function initPalette() {
  let saved = null;
  try { saved = localStorage.getItem(LS_PALETTE); } catch (_) {}
  const def = html.getAttribute('data-palette') || 'default';
  const cur = saved || def;
  syncCustomSwatch(savedAccent());
  applyPalette(cur);
  if (paletteBound || !document.querySelector('.palette__option')) return;
  paletteBound = true;
  document.querySelectorAll('.palette__option').forEach(btn => {
    if (btn.classList.contains('palette__option--custom')) return;
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-palette');
      if (!p) return;
      applyPalette(p);
      closeDropdown(btn.closest('.js-dropdown'));
    });
  });
  document.querySelectorAll('.js-accent-input').forEach(inp => {
    if (inp.dataset.bound) return;
    inp.dataset.bound = '1';
    inp.addEventListener('click', () => {
      if (html.getAttribute('data-palette') !== 'custom') applyPalette('custom');
    });
    inp.addEventListener('input', () => {
      applyCustomAccent(inp.value, true);
      applyPalette('custom');
    });
    inp.addEventListener('change', () => {
      applyPalette('custom');
      closeDropdown(inp.closest('.js-dropdown'));
    });
  });
}

function syncLayoutButtons(layout) {
  document.querySelectorAll('[data-layout-choice]').forEach(btn => {
    const on = btn.getAttribute('data-layout-choice') === layout;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

function applyLayout(layout, persist) {
  const next = layout === 'top' ? 'top' : 'side';
  html.setAttribute('data-layout', next);
  if (persist) try { localStorage.setItem(LS_LAYOUT, next); } catch (_) {}
  syncLayoutButtons(next);
  closeAllDropdowns();
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.add('is-collapsed');
  const btn = document.getElementById('drawerBtn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  const backdrop = document.getElementById('drawerBackdrop');
  if (backdrop) {
    backdrop.hidden = true;
    backdrop.classList.remove('is-visible');
  }
}

let layoutBound = false;

export function initLayout() {
  let saved = null;
  try { saved = localStorage.getItem(LS_LAYOUT); } catch (_) {}
  const current = html.getAttribute('data-layout') === 'top' ? 'top' : 'side';
  const initial = (saved === 'top' || saved === 'side') ? saved : current;
  applyLayout(initial, false);
  if (layoutBound) return;
  layoutBound = true;
  document.querySelectorAll('[data-layout-choice]').forEach(btn => {
    btn.addEventListener('click', () => applyLayout(btn.getAttribute('data-layout-choice'), true));
  });
}

function fontMap() {
  const raw = window.ELYSIA_FONTS || {};
  if (!Array.isArray(raw)) return raw;
  const map = {};
  raw.forEach(f => { if (f && f.id) map[f.id] = f; });
  return map;
}

function applyFont(id, persist) {
  const fonts = fontMap();
  const f = fonts[id];
  if (!f) return;
  if (f.family) html.style.setProperty('--font-body', Array.isArray(f.family) ? f.family.join(', ') : f.family);
  if (f.code_family) html.style.setProperty('--font-code', Array.isArray(f.code_family) ? f.code_family.join(', ') : f.code_family);
  if (persist) try { localStorage.setItem(LS_FONT, id); } catch (_) {}
  document.querySelectorAll('.js-font-select').forEach(sel => { if (sel.value !== id) sel.value = id; });
}

export function initFont() {
  const fonts = fontMap();
  if (!Object.keys(fonts).length) return;
  let saved = null;
  try { saved = localStorage.getItem(LS_FONT); } catch (_) {}
  const initial = (saved && fonts[saved]) ? saved : (window.ELYSIA_DEFAULT_FONT || '');
  if (initial && fonts[initial]) applyFont(initial, false);
  document.querySelectorAll('.js-font-select').forEach(sel => {
    if (initial && fonts[initial]) sel.value = initial;
    if (sel.dataset.bound) return;
    sel.dataset.bound = '1';
    sel.addEventListener('change', () => applyFont(sel.value, true));
  });
}
