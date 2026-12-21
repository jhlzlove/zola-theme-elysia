/* Elysia entry point — native ES modules, no build step. */
import { initFont, initLayout, initPalette, initTheme } from './settings.js';
import { initDropdowns } from './dropdown.js';
import { initBookmarkTips, initDrawer, initNavGroups, initSectionTree, initToTop, initYearProgress } from './ui.js';
import { initCodeBlocks, initEncryption, initExpiry, initFloatingToc, initTabs, initTOC } from './article.js';
import { initAudioPlayers, initNeteaseToggle, initVideo } from './media.js';
import { initInfinite } from './infinite.js';

function boot() {
  initTheme();
  initPalette();
  initDropdowns();
  initLayout();
  initFont();
  initYearProgress();
  initExpiry();
  initToTop();
  initDrawer();
  initNavGroups();
  initSectionTree();
  initCodeBlocks();
  initTabs();
  initEncryption();
  initFloatingToc();
  initTOC();
  initInfinite();
  initVideo();
  initAudioPlayers();
  initNeteaseToggle();
  initBookmarkTips();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

/* No-FOUC: resolve persisted preferences before the first paint. */
initTheme();
initPalette();
initLayout();
initFont();

window.addEventListener('load', () => {
  try { initExpiry(); } catch (_) {}
});
