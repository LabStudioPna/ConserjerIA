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
      { view: 'inbox', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7" fill="currentColor" fill-opacity="0.12"/><path d="M4 13h4.5l1.5 2.5h4L15.5 13H20v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>', label: 'Bandeja IA' },
      { view: 'rack', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M3 7v11M21 18v-5a3 3 0 0 0-3-3H3M3 14h18"/><circle cx="7.5" cy="10" r="1.6" fill="currentColor" fill-opacity="0.22"/></svg>', label: 'Rack' },
      { view: 'reservas', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2" fill="currentColor" fill-opacity="0.12"/><path d="M8 2v4M16 2v4M3 9h18M9 14l2 2 4-4"/></svg>', label: 'Reservas' },
      { view: 'ciclo', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor" fill-opacity="0.16"/></svg>', label: 'Ciclo Huésped' },
      { view: 'cerebro', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="3" fill="currentColor" fill-opacity="0.14"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>', label: 'Cerebro Hotel' },
      { view: 'metricas', icon: '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M4 20h16"/><rect x="6" y="12" width="3" height="8" rx="1" fill="currentColor" fill-opacity="0.18"/><rect x="11" y="8" width="3" height="12" rx="1" fill="currentColor" fill-opacity="0.18"/><rect x="16" y="4" width="3" height="16" rx="1" fill="currentColor" fill-opacity="0.24"/></svg>', label: 'Tablero OTA' }
    ];

    tabs.forEach((t, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lab-scroll-tab' + (idx === 0 ? ' active' : '');
      b.dataset.view = t.view;
      b.innerHTML = `${t.icon}<span>${t.label}</span>`;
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
