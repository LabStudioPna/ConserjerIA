/* ==========================================================================
   LABStudio FiscoIA-Style Responsive Drawer & Scroll-Tabs Enhancer — ConserjerIA
   Fixes topbar crowding and tab navigation on iPad Air Portrait (768–1040px)
   and Samsung A17 (360–420px).
   ========================================================================== */
(function () {
  'use strict';

  function initScrollTabs() {
    const topbar = document.querySelector('.app-topbar');
    const sideNav = document.querySelector('.side-nav');
    if (!topbar || !sideNav || document.getElementById('labNavWrap')) return;

    const wrap = document.createElement('div');
    wrap.id = 'labNavWrap';
    wrap.className = 'lab-nav-wrap';

    const shell = document.createElement('div');
    shell.className = 'lab-tabs-shell';

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'lab-tab-arrow lab-tab-prev';
    prev.setAttribute('aria-label', 'Desplazar menú hacia la izquierda');
    prev.innerHTML = '&#8249;';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'lab-tab-arrow lab-tab-next';
    next.setAttribute('aria-label', 'Desplazar menú hacia la derecha');
    next.innerHTML = '&#8250;';

    const track = document.createElement('nav');
    track.className = 'lab-scroll-tabs';
    track.setAttribute('aria-label', 'Módulos de ConserjerIA');

    const tabs = [
      { view: 'inbox', label: '📥 Bandeja IA' },
      { view: 'rack', label: '🛏️ Rack' },
      { view: 'reservas', label: '📋 Reservas' },
      { view: 'ciclo', label: '✨ Ciclo Huésped' },
      { view: 'cerebro', label: '🧠 Cerebro Hotel' },
      { view: 'metricas', label: '📊 Tablero OTA' }
    ];

    tabs.forEach((t, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lab-scroll-tab' + (idx === 0 ? ' active' : '');
      b.dataset.view = t.view;
      b.textContent = t.label;
      b.addEventListener('click', () => {
        const sideBtn = sideNav.querySelector(`[data-view="${t.view}"]`);
        if (sideBtn) sideBtn.click();
        setTimeout(() => {
          b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          setTimeout(updateArrows, 260);
        }, 20);
      });
      track.appendChild(b);
    });

    shell.appendChild(prev);
    shell.appendChild(track);
    shell.appendChild(next);
    wrap.appendChild(shell);
    topbar.insertAdjacentElement('afterend', wrap);

    function updateArrows() {
      const maxScroll = track.scrollWidth - track.clientWidth;
      shell.classList.toggle('can-left', track.scrollLeft > 4);
      shell.classList.toggle('can-right', maxScroll > 4 && track.scrollLeft < maxScroll - 4);
    }

    prev.addEventListener('click', () => track.scrollBy({ left: -180, behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: 180, behavior: 'smooth' }));
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(updateArrows).observe(track);

    updateArrows();
    setTimeout(updateArrows, 300);
  }

  function initResponsiveDrawer() {
    const controls = document.querySelector('.app-top-controls');
    if (!controls || document.getElementById('labMenuToggle')) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'labMenuToggle';
    toggle.className = 'lab-menu-toggle';
    toggle.setAttribute('aria-label', 'Más opciones del hotel');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';

    const drawer = document.createElement('div');
    drawer.id = 'labMobileDrawer';
    drawer.className = 'lab-mobile-drawer';
    drawer.innerHTML = '<div class="drawer-title">Opciones de ConserjerIA</div>';
    document.body.appendChild(drawer);

    // Keep autopilotToggle visible on the topbar; move secondary items into drawer <= 1040px
    const secondaryEls = Array.from(controls.children).filter((el) => el.id !== 'autopilotToggle');
    controls.appendChild(toggle);

    function syncPlacement() {
      const isCompact = window.innerWidth <= 1040;
      secondaryEls.forEach((el) => {
        if (isCompact) {
          el.classList.remove('hide-sm');
          if (el.parentNode !== drawer) drawer.appendChild(el);
        } else {
          if (el.parentNode !== controls) controls.insertBefore(el, toggle);
        }
      });
      if (!isCompact) {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });

    document.addEventListener('click', (e) => {
      if (drawer.classList.contains('open') && !drawer.contains(e.target) && e.target !== toggle) {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });

    window.addEventListener('resize', syncPlacement);
    syncPlacement();
  }

  function boot() {
    initScrollTabs();
    initResponsiveDrawer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
