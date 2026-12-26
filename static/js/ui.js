/* Page chrome: mobile drawer, nav groups, year progress, back-to-top. */
const html = document.documentElement;

function t(key, fallback) {
  return html.dataset['i18n' + key] || fallback;
}

export function initNavGroups() {
  document.querySelectorAll('[data-nav-group]').forEach(group => {
    if (group.dataset.bound) return;
    group.dataset.bound = '1';
    const sub = group.querySelector('.side-nav__sub');
    const toggles = group.querySelectorAll('.js-nav-group-toggle');
    if (!sub) return;
    toggles.forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const open = !group.classList.contains('is-open');
        group.classList.toggle('is-open', open);
        sub.hidden = !open;
        toggles.forEach(x => x.setAttribute('aria-expanded', String(open)));
      });
    });
  });
}

const WIKI_TREE_ANCHOR_KEY = 'elysia-wiki-tree-anchor';

export function initSectionTree() {
  document.querySelectorAll('.wiki-tree__group-link').forEach(link => {
    if (link.dataset.anchorBound) return;
    link.dataset.anchorBound = '1';
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      try {
        const url = new URL(link.href, location.href);
        sessionStorage.setItem(WIKI_TREE_ANCHOR_KEY, JSON.stringify({
          path: url.pathname + url.search,
          top: link.getBoundingClientRect().top,
        }));
      } catch (_) {}
    });
  });
  document.querySelectorAll('.wiki-tree__group-toggle').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    const id = btn.getAttribute('aria-controls');
    const list = id ? document.getElementById(id) : null;
    if (!list) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'false';
      btn.setAttribute('aria-expanded', String(!open));
      list.hidden = open;
    });
  });
  document.querySelectorAll('.wiki-tree__link.is-active').forEach(link => {
    const sc = link.closest('.sidebar__scroll');
    if (!sc) return;
    const lr = link.getBoundingClientRect();
    const sr = sc.getBoundingClientRect();
    if (lr.top < sr.top || lr.bottom > sr.bottom) {
      sc.scrollTop += lr.top - sr.top - (sc.clientHeight - lr.height) / 2;
    }
  });
}

export function initYearProgress() {
  const bar = document.getElementById('yearProgressBar');
  const tip = document.getElementById('yearProgressTip');
  const wrap = document.getElementById('yearProgress');
  if (!bar || !tip) return;
  const now = new Date();
  const year = now.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  const total = end - start;
  const elapsed = now - start;
  const pct = elapsed / total * 100;
  const daysTotal = Math.round(total / 86400000);
  const daysPassed = Math.floor(elapsed / 86400000) + 1;
  const pctFixed = pct.toFixed(2);
  bar.style.width = pctFixed + '%';
  if (wrap) {
    wrap.setAttribute('aria-valuenow', pctFixed);
    wrap.setAttribute('aria-valuetext', pctFixed + '%');
  }
  tip.textContent = t('YearProgress', '{passed} / {total} days · {percent}%')
    .split('{passed}').join(String(daysPassed))
    .split('{total}').join(String(daysTotal))
    .split('{percent}').join(pctFixed);
}

export function initToTop() {
  const btn = document.getElementById('toTop');
  if (!btn) return;
  const onScroll = () => {
    btn.classList.toggle('is-visible', window.scrollY > 320);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
}

export function initDrawer() {
  const btn = document.getElementById('drawerBtn');
  const sb = document.getElementById('sidebar');
  const backdrop = document.getElementById('drawerBackdrop');
  if (!btn || !sb) return;
  const mq = window.matchMedia('(max-width: 960px)');

  function syncBackdrop() {
    if (!backdrop) return;
    if (!mq.matches || sb.classList.contains('is-collapsed')) {
      backdrop.hidden = true;
      backdrop.classList.remove('is-visible');
    } else {
      backdrop.hidden = false;
      void backdrop.offsetWidth;
      backdrop.classList.add('is-visible');
    }
  }

  function apply() {
    if (mq.matches) {
      sb.classList.add('is-collapsed');
      btn.setAttribute('aria-expanded', 'false');
    } else {
      sb.classList.remove('is-collapsed');
      btn.setAttribute('aria-expanded', 'true');
    }
    document.body.style.overflow = '';
    syncBackdrop();
  }

  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
  else if (mq.addListener) mq.addListener(apply);

  btn.addEventListener('click', e => {
    e.stopPropagation();
    const collapsed = sb.classList.toggle('is-collapsed');
    btn.setAttribute('aria-expanded', String(!collapsed));
    if (mq.matches) document.body.style.overflow = collapsed ? '' : 'hidden';
    syncBackdrop();
  });

  if (backdrop) {
    backdrop.addEventListener('click', () => {
      if (!mq.matches) return;
      sb.classList.add('is-collapsed');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      syncBackdrop();
    });
  }

  document.addEventListener('click', e => {
    if (!mq.matches || sb.classList.contains('is-collapsed')) return;
    if (sb.contains(e.target) || btn.contains(e.target) || (backdrop && backdrop.contains(e.target))) return;
    sb.classList.add('is-collapsed');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    syncBackdrop();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !sb.classList.contains('is-collapsed') && mq.matches) {
      sb.classList.add('is-collapsed');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      syncBackdrop();
      btn.focus();
    }
  });
}

export function initBookmarkTips() {
  document.querySelectorAll('.bookmark-card__desc[data-full]').forEach(el => {
    if (el._tipBound) return;
    el._tipBound = true;
    el.addEventListener('mouseenter', () => {
      if (el.scrollHeight > el.clientHeight + 1) el.classList.add('is-overflow');
    });
    el.addEventListener('mouseleave', () => el.classList.remove('is-overflow'));
  });
}
