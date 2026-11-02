/* Keep Mainsail mounted while showing the pen manager in its content area.
   Served from /home/nakit/viivain-ui and injected by Nginx into index.html.
   The normal Pens link remains a working fallback if this script is absent. */
(() => {
  'use strict';

  const PEN_PATH = '/pen-manager.html';
  const FRAME_URL = '/pen-manager.html?embedded=1';
  let view;
  let frame;

  const style = document.createElement('style');
  style.textContent = `
    #viivain-pens-view {
      position: fixed;
      z-index: 3;
      right: 0;
      bottom: 0;
      background: #101417;
      color: #f4f5f2;
      overflow: hidden;
    }
    #viivain-pens-view[hidden] { display: none !important; }
    #viivain-pens-view iframe {
      display: block;
      width: 100%;
      height: 100%;
      border: 0;
      background: #101417;
    }
    #viivain-pens-view .loading {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: #101417;
      color: #b1c0c4;
      font: 700 14px Inter, system-ui, sans-serif;
    }
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a.active-nav-item:not([href^="/pen-manager.html"]) {
      background: transparent !important;
      box-shadow: none !important;
      border-right: 0 !important;
      color: #c3d0d3 !important;
    }
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a.active-nav-item:not([href^="/pen-manager.html"])::before {
      opacity: 0 !important;
    }
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a.active-nav-item:not([href^="/pen-manager.html"]) .v-list-item__title,
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a.active-nav-item:not([href^="/pen-manager.html"]) .v-icon {
      color: #c3d0d3 !important;
    }
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a[href^="/pen-manager.html"] {
      background: #645737 !important;
      box-shadow: inset 0 0 0 1px #806d3d !important;
      color: #f4c85b !important;
    }
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a[href^="/pen-manager.html"] .v-list-item__title,
    html.viivain-pens-open #app.theme--dark .v-navigation-drawer a[href^="/pen-manager.html"] .v-icon {
      color: #f4c85b !important;
    }
  `;
  document.head.append(style);

  function positionView() {
    if (!view || view.hidden) return;
    const page = document.querySelector('#page-container');
    const topbar = document.querySelector('.topbar');
    const left = page?.getBoundingClientRect().left ?? 0;
    const top = topbar?.getBoundingClientRect().bottom ?? 0;
    view.style.left = `${Math.max(0, left)}px`;
    view.style.top = `${Math.max(0, top)}px`;
  }

  function ensureView() {
    if (view) return;
    view = document.createElement('section');
    view.id = 'viivain-pens-view';
    view.setAttribute('aria-label', 'Pen management');
    view.hidden = true;

    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.textContent = 'Loading pens…';
    view.append(loading);

    frame = document.createElement('iframe');
    frame.title = 'Pen management';
    frame.style.visibility = 'hidden';
    frame.addEventListener('load', () => {
      frame.style.visibility = 'visible';
      loading.remove();
    });
    frame.src = FRAME_URL;
    view.append(frame);
    document.body.append(view);
  }

  function showPens() {
    ensureView();
    view.hidden = false;
    document.documentElement.classList.add('viivain-pens-open');
    positionView();
  }

  function hidePens() {
    if (!view || view.hidden) return;
    view.hidden = true;
    document.documentElement.classList.remove('viivain-pens-open');
  }

  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (anchor) {
      const url = new URL(anchor.href, location.href);
      if (url.origin === location.origin && url.pathname === PEN_PATH) {
        event.preventDefault();
        event.stopImmediatePropagation();
        showPens();
        return;
      }
      if (anchor.closest('.v-navigation-drawer, .topbar')) hidePens();
    }
    requestAnimationFrame(positionView);
  }, true);

  window.addEventListener('resize', positionView);
  window.addEventListener('popstate', hidePens);
})();
