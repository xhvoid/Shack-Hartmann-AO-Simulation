// Hash routes keep earlier study links usable while showing one view at a time.
export function initNavigation() {
  const views = [...document.querySelectorAll('[data-view]')];
  const project = document.getElementById('overview-title').textContent;
  const main = document.getElementById('main');
  // Skip navigation without replacing the hash of the current experiment.
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus({preventScroll: true});
    main.scrollIntoView({block: 'start'});
  });
  let current;
  function route() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
    const target = document.getElementById(id || 'overview');
    const view = target?.closest('[data-view]') || document.getElementById(id.startsWith('result-') ? 'appendix' : 'overview');
    const changed = current !== view.id;
    for (const item of views) item.hidden = item !== view;
    for (const link of document.querySelectorAll('[data-nav-link]')) {
      if (link.dataset.navLink === view.dataset.nav) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    // Open the containing image view or disclosure before scrolling a deep link.
    if (target) {
      const topic = target.closest('.topic-panel');
      if (topic) {
        for (const panel of document.querySelectorAll('.topic-panel')) panel.hidden = panel !== topic;
        for (const button of document.querySelectorAll('[data-topic]')) button.setAttribute('aria-pressed', String('topic-' + button.dataset.topic === topic.id));
      }
      const pane = target.closest('[data-pane-content]');
      if (pane) selectPane(pane.dataset.paneContent);
      for (let node = target; node && node !== view; node = node.parentElement) {
        if (node.tagName === 'DETAILS') node.open = true;
      }
    }
    document.title = view.id === 'overview' ? project : `${view.querySelector('h1').textContent} · ${project}`;
    if (changed && current && location.hash) main.focus({preventScroll: true});
    current = view.id;
    if (changed) document.dispatchEvent(new CustomEvent('ao:viewchange', {detail: {view: current}}));
    requestAnimationFrame(() => {
      if (current !== view.id) return;
      if (!target || target === view) window.scrollTo(0, 0);
      else target.scrollIntoView({block: 'start'});
      window.dispatchEvent(new Event('resize'));
    });
  }
  function selectPane(name) {
    const button = document.querySelector(`[data-pane="${name}"]`);
    if (!button) return;
    const group = button.parentElement;
    for (const item of group.querySelectorAll('[data-pane]')) {
      const active = item === button;
      item.setAttribute('aria-pressed', String(active));
      document.querySelector(`[data-pane-content="${item.dataset.pane}"]`).hidden = !active;
    }
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }
  for (const button of document.querySelectorAll('[data-pane]')) button.addEventListener('click', () => selectPane(button.dataset.pane));
  // A second click on the same fragment fires no hashchange. Its target
  // may since have been collapsed or hidden by a different image view.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash && link.hash === location.hash) {
      event.preventDefault();
      route();
    }
  });
  window.addEventListener('hashchange', route);
  route();
}
