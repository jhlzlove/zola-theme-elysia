/* Infinite scroll for paginated post lists. */
const html = document.documentElement;

export function initInfinite() {
  const sentinel = document.getElementById('sentinel');
  const pagination = document.getElementById('pagination');
  const list = document.getElementById('postList');
  const loader = document.getElementById('infiniteLoader');
  if (!sentinel || !pagination || !list) return;

  let next = pagination.getAttribute('data-next') || '';
  if (!next) {
    const nextLink = pagination.querySelector('a[href*="page"]');
    if (nextLink) next = nextLink.getAttribute('href');
  }
  if (!next) return;

  let loading = false;
  let currentNext = next;
  const endLabel = html.dataset.i18nLoadAllDone || '— All posts loaded —';

  const observer = new IntersectionObserver(async entries => {
    if (!entries[0].isIntersecting || loading || !currentNext) return;
    loading = true;
    if (loader) loader.classList.add('is-loading');
    pagination.style.opacity = '.5';
    try {
      const res = await fetch(currentNext, { headers: { 'X-Requested-With': 'fetch' } });
      if (!res.ok) throw new Error('fetch failed');
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const newList = doc.getElementById('postList');
      const newPagination = doc.getElementById('pagination');
      if (newList) {
        Array.from(newList.children).forEach(child => {
          if (child.nodeType !== 1) return;
          if (child.matches && child.matches('[data-pinned="true"]')) return;
          if (child.querySelector && child.querySelector('.post-card__pin')) return;
          list.appendChild(document.importNode(child, true));
        });
      }
      if (newPagination) {
        const dnext = newPagination.getAttribute('data-next') || '';
        currentNext = dnext;
        pagination.setAttribute('data-next', dnext);
        if (!dnext) {
          observer.disconnect();
          sentinel.remove();
          if (loader) loader.style.display = 'none';
          pagination.style.display = 'none';
          const end = document.createElement('div');
          end.textContent = endLabel;
          end.style.cssText = 'text-align:center;padding:14px;color:var(--muted);font-size:13px';
          list.parentNode.appendChild(end);
        } else {
          pagination.style.opacity = '';
        }
      } else {
        observer.disconnect();
      }
    } catch (e) {
      console.error('infinite load error', e);
      observer.disconnect();
    } finally {
      loading = false;
      if (loader) loader.classList.remove('is-loading');
    }
  }, { rootMargin: '400px' });

  observer.observe(sentinel);
}
