/* Video / audio embeds and players. */
const html = document.documentElement;

function t(key, fallback) {
  return html.dataset['i18n' + key] || fallback;
}

export function initVideo() {
  function kill(root) {
    root.querySelectorAll('video').forEach(v => {
      const wrap = v.closest('.video-wrap') || v.closest('.audio-wrap');
      const allowAuto = v.getAttribute('data-autoplay') === '1' || (wrap && wrap.getAttribute('data-autoplay') === '1');
      if (allowAuto) return;
      if (v.hasAttribute('autoplay')) v.removeAttribute('autoplay');
      v.autoplay = false;
      if (!v.hasAttribute('preload')) v.setAttribute('preload', 'metadata');
      try { if (!v.paused) v.pause(); } catch (_) {}
    });
    root.querySelectorAll('.audio-wrap audio').forEach(a => {
      const wrap = a.closest('.audio-wrap') || a.closest('.audio-player');
      const allowAuto = a.getAttribute('data-autoplay') === '1' || (wrap && wrap.getAttribute('data-autoplay') === '1');
      if (allowAuto) return;
      if (a.hasAttribute('autoplay')) a.removeAttribute('autoplay');
      a.autoplay = false;
      try { if (!a.paused) a.pause(); } catch (_) {}
    });
    root.querySelectorAll('.video-wrap iframe').forEach(f => {
      try {
        const wrap = f.closest('.video-wrap');
        const allowAuto = wrap && wrap.getAttribute('data-autoplay') === '1';
        if (allowAuto) return;
        const u = new URL(f.src, location.href);
        if (u.searchParams.get('autoplay') !== '0') {
          u.searchParams.set('autoplay', '0');
          const ns = u.toString();
          if (f.src !== ns) f.src = ns;
        }
        if (f.hasAttribute('allow') && f.getAttribute('allow').indexOf('autoplay') !== -1) {
          const allow = f.getAttribute('allow')
            .replace(/\bautoplay\b\s*;?\s*/g, '')
            .replace(/;;/g, ';')
            .replace(/^\s*;\s*|\s*;\s*$/g, '')
            .trim()
            .replace(/\s*;\s*/g, '; ')
            .replace(/;\s*$/, '')
            .replace(/^;\s*/, '');
          if (allow) f.setAttribute('allow', allow);
          else f.removeAttribute('allow');
        }
      } catch (_) {}
    });
    root.querySelectorAll('.audio-wrap iframe').forEach(f => {
      try {
        const wrap = f.closest('.audio-wrap');
        const allowAuto = wrap && wrap.getAttribute('data-autoplay') === '1';
        if (allowAuto) return;
        const u = new URL(f.src, location.href);
        const ap = u.searchParams.get('auto');
        if (ap !== '0' && ap !== null) {
          u.searchParams.set('auto', '0');
          const ns = u.toString();
          if (f.src !== ns) f.src = ns;
        }
      } catch (_) {}
    });
  }

  kill(document);

  try {
    const obs = new MutationObserver(muts => {
      muts.forEach(m => {
        m.addedNodes.forEach(n => {
          if (n.nodeType !== 1) return;
          if (n.matches && (n.matches('video') || n.matches('audio') || n.matches('.video-wrap iframe') || n.matches('.video-wrap') || n.matches('.audio-wrap'))) {
            kill(document);
          } else if (n.querySelectorAll) {
            kill(n);
          }
        });
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  } catch (_) {}

  try {
    const obs2 = new MutationObserver(() => {
      try { initAudioPlayers(); } catch (_) {}
    });
    obs2.observe(document.body, { childList: true, subtree: true });
  } catch (_) {}
}

export function initAudioPlayers() {
  const players = document.querySelectorAll('.audio-player');
  if (!players.length) return;

  function fmt(t) {
    if (isNaN(t) || !isFinite(t)) return '00:00';
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  players.forEach(pl => {
    if (pl._elysiaBound) return;
    pl._elysiaBound = true;
    const audio = pl.querySelector('audio');
    const btn = pl.querySelector('.audio-player__play');
    const fill = pl.querySelector('.audio-player__fill');
    const timeEl = pl.querySelector('.audio-player__time');
    const bar = pl.querySelector('.audio-player__bar');
    const volBtn = pl.querySelector('.audio-player__vol');
    if (!audio || !btn) return;
    let isSeeking = false;

    function updateTime() {
      const cur = audio.currentTime || 0, dur = audio.duration || 0;
      if (timeEl) timeEl.textContent = fmt(cur) + ' / ' + fmt(dur);
      if (fill && dur > 0 && !isSeeking) fill.style.width = (cur / dur * 100).toFixed(2) + '%';
    }

    function setIcons(paused) {
      const playIcon = btn.querySelector('.audio-player__icon--play');
      const pauseIcon = btn.querySelector('.audio-player__icon--pause');
      if (playIcon) playIcon.style.display = paused ? 'block' : 'none';
      if (pauseIcon) pauseIcon.style.display = paused ? 'none' : 'block';
      btn.setAttribute('aria-label', paused ? t('AudioPlay', 'Play') : t('AudioPause', 'Pause'));
    }

    audio.addEventListener('loadedmetadata', updateTime);
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('play', () => setIcons(false));
    audio.addEventListener('pause', () => setIcons(true));
    audio.addEventListener('ended', () => {
      setIcons(true);
      if (fill) fill.style.width = '0%';
    });
    btn.addEventListener('click', () => {
      document.querySelectorAll('.audio-player audio').forEach(a => {
        if (a !== audio && !a.paused) try { a.pause(); } catch (_) {}
      });
      if (audio.paused) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        audio.pause();
      }
    });
    if (bar) {
      bar.addEventListener('click', e => {
        const rect = bar.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, x / rect.width));
        if (audio.duration && isFinite(audio.duration)) {
          audio.currentTime = pct * audio.duration;
          if (fill) fill.style.width = (pct * 100).toFixed(2) + '%';
        }
      });
      bar.addEventListener('mousedown', () => { isSeeking = true; });
      document.addEventListener('mouseup', () => { isSeeking = false; });
    }
    if (volBtn) {
      volBtn.addEventListener('click', () => {
        audio.muted = !audio.muted;
        volBtn.style.opacity = audio.muted ? '.45' : '1';
      });
    }
    setIcons(true);
    updateTime();
    if (pl.getAttribute('data-autoplay') === '1' || audio.hasAttribute('autoplay')) {
      const ap = audio.play();
      if (ap && ap.catch) ap.catch(() => {});
    }
  });
}

export function initNeteaseToggle() {
  document.querySelectorAll('.audio-netease-wrap').forEach(wrap => {
    if (wrap._neteaseBound) return;
    wrap._neteaseBound = true;
    const btn = wrap.querySelector('.audio-netease-toggle');
    const iframe = wrap.querySelector('iframe');
    if (!btn || !iframe) return;
    btn.addEventListener('click', () => {
      const collapsed = wrap.getAttribute('data-collapsed') === 'true';
      const h = collapsed ? wrap.getAttribute('data-height-expanded') : wrap.getAttribute('data-height-collapsed');
      iframe.setAttribute('height', h);
      iframe.style.height = h + 'px';
      try {
        const u = new URL(iframe.src, location.href);
        u.searchParams.set('height', h);
        iframe.src = u.toString();
      } catch (_) {}
      wrap.setAttribute('data-collapsed', collapsed ? 'false' : 'true');
      btn.textContent = collapsed ? t('AudioCollapse', 'Collapse') : t('AudioExpand', 'Expand');
      btn.setAttribute('aria-expanded', collapsed ? 'true' : 'false');
    });
  });
}
