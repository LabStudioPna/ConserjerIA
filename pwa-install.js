/* ==========================================================================
   ConserjerIA — FiscoIA-Grade Unified PWA Installer (Android, iOS/iPad, PC)
   1-tap native install via beforeinstallprompt (or navigator.install) +
   polished FiscoIA-style multi-device modal with platform tabs & SW bootstrap.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__conserjeriaPwaInit) return;
  window.__conserjeriaPwaInit = true;

  const BTN_SELECTOR = '[data-install-pwa], [data-pwa-install], #installPwaBtn, #landingInstallPwaBtn, #topInstallPwaBtn';

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: window-controls-overlay)').matches
    || window.navigator.standalone === true;

  const ua = navigator.userAgent || '';
  const isIOS = (/iPad|iPhone|iPod/.test(ua)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;
  const isIOSNonSafari = isIOS && (/CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|WhatsApp/i.test(ua));
  const isAndroid = /Android/i.test(ua);
  const isSamsung = /SamsungBrowser/i.test(ua);
  const isInApp = /Instagram|FBAN|FBAV|Line\/|Twitter/i.test(ua);

  const defaultTab = isIOS ? 'ios' : (isAndroid ? 'android' : 'desktop');

  if (isStandalone) {
    document.documentElement.classList.add('lab-is-standalone');
  }

  // Defensive Service Worker registration (works on every page even without inline <head> bootstrap)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const regSW = () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    if (document.readyState === 'complete') regSW();
    else window.addEventListener('load', regSW, { once: true });
  }

  let deferredPrompt = window.__labDeferredPrompt || null;

  function syncInstallButtons() {
    const btns = document.querySelectorAll(BTN_SELECTOR);
    btns.forEach((btn) => {
      if (isStandalone) {
        btn.style.display = 'none';
        return;
      }
      if (deferredPrompt || window.__labDeferredPrompt) {
        btn.classList.add('is-pwa-ready');
        if (!btn.getAttribute('title')) {
          btn.setAttribute('title', 'Instalar ConserjerIA en 1 toque');
        }
      } else {
        btn.classList.remove('is-pwa-ready');
      }
    });
  }

  function showToast(msg) {
    let t = document.getElementById('ciaPwaToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'ciaPwaToast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t.__timer);
    t.__timer = setTimeout(() => t.classList.remove('show'), 3600);
  }

  function refreshOpenModalIfReady() {
    const m = document.getElementById('ciaPwaModal');
    if (m && m.classList.contains('open')) {
      const activeTabBtn = m.querySelector('.cia-pwa-tab.active');
      const tab = activeTabBtn ? activeTabBtn.dataset.pwaTab : defaultTab;
      const body = document.getElementById('ciaPwaBody');
      if (body) {
        body.innerHTML = renderTabBody(tab);
        const direct = document.getElementById('ciaPwaDirectBtn');
        if (direct) direct.addEventListener('click', () => triggerInstall(true));
      }
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__labDeferredPrompt = e;
    syncInstallButtons();
    refreshOpenModalIfReady();
  });

  window.addEventListener('lab-pwa-ready', () => {
    if (window.__labDeferredPrompt) {
      deferredPrompt = window.__labDeferredPrompt;
      syncInstallButtons();
      refreshOpenModalIfReady();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.__labDeferredPrompt = null;
    document.documentElement.classList.add('lab-is-standalone');
    syncInstallButtons();
    const modal = document.getElementById('ciaPwaModal');
    if (modal) modal.classList.remove('open');
    showToast('✓ ConserjerIA instalada como App en tu dispositivo');
  });

  function injectStyles() {
    if (document.getElementById('cia-pwa-modal-css')) return;
    const st = document.createElement('style');
    st.id = 'cia-pwa-modal-css';
    st.textContent = `
      @media (display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: fullscreen) {
        ${BTN_SELECTOR} { display: none !important; }
      }
      .lab-is-standalone [data-install-pwa],
      .lab-is-standalone [data-pwa-install],
      .lab-is-standalone #installPwaBtn,
      .lab-is-standalone #landingInstallPwaBtn,
      .lab-is-standalone #topInstallPwaBtn { display: none !important; }

      /* FiscoIA-style compact navbar App button */
      .btn-install-nav {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 10px;
        cursor: pointer;
        border: 1px solid rgba(184, 138, 68, 0.45);
        background: rgba(184, 138, 68, 0.10);
        color: var(--text-primary, #131C24);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background 180ms ease, border-color 180ms ease, transform 180ms ease;
      }
      .btn-install-nav:hover {
        background: rgba(31, 94, 82, 0.14);
        border-color: var(--accent-pine, #1F5E52);
        transform: translateY(-1px);
      }
      .btn-install-nav.is-pwa-ready {
        background: rgba(31, 94, 82, 0.14);
        border-color: rgba(31, 94, 82, 0.55);
      }
      .btn-install-nav .pwa-ready-dot {
        display: none;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #22C55E;
        box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.25);
      }
      .btn-install-nav.is-pwa-ready .pwa-ready-dot { display: inline-block; }

      /* Dark topbar variant (app.html) */
      .app-topbar .btn-install-nav {
        background: rgba(217, 173, 98, 0.16);
        border-color: rgba(217, 173, 98, 0.48);
        color: #F7F4EE;
      }
      .app-topbar .btn-install-nav:hover {
        background: rgba(54, 169, 147, 0.24);
        border-color: #36A993;
        color: #FFFFFF;
      }
      .lab-mobile-drawer .btn-install-nav {
        background: rgba(31, 94, 82, 0.12) !important;
        border-color: rgba(31, 94, 82, 0.45) !important;
        color: var(--text-primary, #131C24) !important;
      }

      /* In-app sleek install bar */
      .lab-pwa-body-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        margin: 0 0 14px;
        padding: 11px 14px;
        border-radius: 13px;
        border: 1px solid rgba(184, 138, 68, 0.42);
        background: linear-gradient(135deg, rgba(31, 94, 82, 0.12), rgba(184, 138, 68, 0.08));
        color: var(--text-primary, #131C24);
        text-align: left;
        cursor: pointer;
        transition: transform 140ms ease, border-color 140ms ease;
      }
      .lab-pwa-body-bar:hover {
        border-color: rgba(184, 138, 68, 0.75);
        transform: translateY(-1px);
      }
      .lab-pwa-body-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .lab-pwa-body-info strong { font-size: 13.5px; font-weight: 800; line-height: 1.25; }
      .lab-pwa-body-info small { font-size: 12px; color: var(--text-secondary, #485662); line-height: 1.3; }
      .lab-pwa-body-cta {
        flex-shrink: 0;
        padding: 8px 14px;
        border-radius: 9px;
        background: var(--accent-pine, #1F5E52);
        color: #FFFFFF;
        font-size: 12.5px;
        font-weight: 800;
      }

      /* FiscoIA-style PWA Modal */
      #ciaPwaModal {
        position: fixed; inset: 0; z-index: 10080;
        display: grid; place-items: center; padding: 16px;
        opacity: 0; visibility: hidden;
        transition: opacity 200ms ease, visibility 200ms ease;
        font-family: 'Plus Jakarta Sans', Inter, system-ui, sans-serif;
      }
      #ciaPwaModal.open { opacity: 1; visibility: visible; }
      .cia-pwa-backdrop {
        position: absolute; inset: 0;
        background: rgba(7, 13, 18, 0.78);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      .cia-pwa-card {
        position: relative; z-index: 1;
        width: 100%; max-width: 452px;
        background: #0F1720; color: #F7F4EE;
        border: 1px solid rgba(217, 173, 98, 0.38);
        border-radius: 20px; padding: 22px 20px;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.62);
      }
      .cia-pwa-head {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        margin-bottom: 14px;
      }
      .cia-pwa-title-wrap { display: flex; align-items: center; gap: 11px; }
      .cia-pwa-title-wrap img { width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0; }
      .cia-pwa-kicker {
        display: block; font-size: 10.5px; font-weight: 800;
        color: #D9AD62; letter-spacing: 0.1em; text-transform: uppercase;
        margin-bottom: 3px;
      }
      .cia-pwa-head h3 { font-size: 17.5px; color: #FFFFFF; margin: 0; line-height: 1.25; }
      .cia-pwa-close {
        width: 30px; height: 30px; border-radius: 8px;
        border: 1px solid rgba(201, 211, 220, 0.2);
        background: rgba(255, 255, 255, 0.05); color: #CBD5E1;
        font-size: 14px; cursor: pointer; display: grid; place-items: center; flex-shrink: 0;
      }
      .cia-pwa-close:hover { background: rgba(255, 255, 255, 0.12); color: #FFFFFF; }

      .cia-pwa-tabs {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px;
        margin-bottom: 14px; background: rgba(255, 255, 255, 0.04);
        padding: 4px; border-radius: 11px;
        border: 1px solid rgba(201, 211, 220, 0.12);
      }
      .cia-pwa-tab {
        border: none; background: transparent; color: #A9B7C4;
        font-family: inherit; font-size: 12px; font-weight: 700;
        padding: 7px 6px; border-radius: 8px; cursor: pointer;
        transition: background 160ms ease, color 160ms ease;
      }
      .cia-pwa-tab.active {
        background: #1F5E52; color: #FFFFFF;
      }

      .cia-pwa-intro { font-size: 13.5px; color: #B8C5D1; margin: 0 0 12px; line-height: 1.5; }
      .cia-pwa-steps {
        list-style: none; display: flex; flex-direction: column; gap: 9px;
        padding: 0; margin: 0;
      }
      .cia-pwa-steps li {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(201, 211, 220, 0.14);
        border-radius: 11px; padding: 10px 13px;
        font-size: 13px; color: #E5ECF2; line-height: 1.5;
      }
      .cia-pwa-steps strong { color: #FFFFFF; }
      .cia-pwa-step-num {
        display: inline-grid; place-items: center;
        width: 20px; height: 20px; border-radius: 6px;
        background: rgba(217, 173, 98, 0.2); color: #E8C57B;
        font-size: 11.5px; font-weight: 800; margin-right: 7px;
      }
      .cia-pwa-note {
        margin-top: 13px; padding: 10px 12px; border-radius: 10px;
        background: rgba(54, 169, 147, 0.13);
        border: 1px solid rgba(54, 169, 147, 0.28);
        color: #9DE8D9; font-size: 12.2px; line-height: 1.45;
        display: flex; align-items: flex-start; gap: 8px;
      }
      .cia-pwa-direct-btn {
        width: 100%; margin-bottom: 12px; padding: 11px 14px;
        border-radius: 11px; border: none; cursor: pointer;
        background: linear-gradient(135deg, #1F5E52, #2A7C6C);
        color: #FFFFFF; font-family: inherit; font-size: 14px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      }

      #ciaPwaToast {
        position: fixed; left: 50%; bottom: 24px; z-index: 10090;
        transform: translateX(-50%) translateY(18px);
        opacity: 0; pointer-events: none;
        background: #131C24; color: #89E5D2;
        border: 1px solid rgba(54, 169, 147, 0.55);
        padding: 10px 16px; border-radius: 999px;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 13px; font-weight: 700;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
        transition: opacity 220ms ease, transform 220ms ease;
      }
      #ciaPwaToast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

      @media (max-width: 640px) {
        .btn-install-nav { padding: 6px 10px; font-size: 12px; }
      }
    `;
    document.head.appendChild(st);
  }

  const CHECK_SVG = '<svg style="width:15px;height:15px;stroke:#89E5D2;stroke-width:2.1;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;margin-top:2px;" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';

  function renderTabBody(tab) {
    if (isStandalone) {
      return '<p style="margin:0;color:#89E5D2;font-weight:700;font-size:14px;">✓ Ya estás usando ConserjerIA instalada como App.</p>';
    }

    const promptEvt = deferredPrompt || window.__labDeferredPrompt;
    const directBtn = promptEvt
      ? '<button type="button" class="cia-pwa-direct-btn" id="ciaPwaDirectBtn"><svg style="width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round;" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3" fill="currentColor" fill-opacity="0.2"/><path d="M12 7v7m0 0-3-3m3 3 3-3M9 18h6"/></svg>Instalar ConserjerIA ahora (1 toque)</button>'
      : '';

    if (tab === 'ios') {
      const safariWarn = isIOSNonSafari
        ? '<li><span class="cia-pwa-step-num">0</span>Primero abrí este enlace en <strong>Safari</strong> (Apple solo permite instalar Apps Web desde Safari).</li>'
        : '';
      return `
        <p class="cia-pwa-intro">En <strong>iPhone o iPad (Safari)</strong>, instalala en 10 segundos sin usar App Store:</p>
        <ol class="cia-pwa-steps">
          ${safariWarn}
          <li><span class="cia-pwa-step-num">1</span>Tocá el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba ↑) en la barra de Safari.</li>
          <li><span class="cia-pwa-step-num">2</span>Deslizá hacia abajo y elegí <strong>«Agregar a inicio»</strong>.</li>
          <li><span class="cia-pwa-step-num">3</span>Tocá <strong>«Agregar»</strong> arriba a la derecha. Queda con el ícono de ConserjerIA en tu pantalla.</li>
        </ol>
        <div class="cia-pwa-note">${CHECK_SVG}<span>Abre en pantalla completa como app nativa, con acceso directo a tu Recepción IA y Rack de habitaciones.</span></div>
      `;
    }

    if (tab === 'desktop') {
      return `
        ${directBtn}
        <p class="cia-pwa-intro">En <strong>Windows o Mac (Chrome / Edge)</strong>, instalala como aplicación de escritorio en 1 clic:</p>
        <ol class="cia-pwa-steps">
          <li><span class="cia-pwa-step-num">1</span>Hacé clic en el ícono de <strong>Instalar</strong> en el extremo derecho de la barra de direcciones (o menú <strong>⋮ → Guardar y compartir → Instalar ConserjerIA</strong>).</li>
          <li><span class="cia-pwa-step-num">2</span>Confirmá <strong>«Instalar»</strong> en la ventana emergente.</li>
          <li><span class="cia-pwa-step-num">3</span>Se crea un acceso directo en tu escritorio y barra de tareas con ventana propia.</li>
        </ol>
        <div class="cia-pwa-note">${CHECK_SVG}<span>Liviana, sin descargas pesadas ni instaladores .exe, siempre actualizada automáticamente.</span></div>
      `;
    }

    // Android (Chrome / Samsung Internet)
    const inAppHint = isInApp
      ? '<li><span class="cia-pwa-step-num">0</span>Si abriste desde WhatsApp o Instagram, tocá <strong>⋮ → Abrir en Chrome</strong> primero.</li>'
      : '';
    const samsungHint = isSamsung
      ? 'En <strong>Samsung Internet</strong>, tocá el ícono <strong>↓</strong> en la barra o el menú <strong>≡ → Añadir página a → Pantalla de inicio</strong>.'
      : 'Tocá el menú <strong>⋮</strong> (arriba a la derecha en Chrome).';
    return `
      ${directBtn}
      <p class="cia-pwa-intro">En <strong>Android (Chrome o Samsung Internet)</strong>, instalala en 1 toque sin ocupar espacio:</p>
      <ol class="cia-pwa-steps">
        ${inAppHint}
        <li><span class="cia-pwa-step-num">1</span>${samsungHint}</li>
        <li><span class="cia-pwa-step-num">2</span>Elegí <strong>«Instalar aplicación»</strong> o <strong>«Agregar a la pantalla principal»</strong>.</li>
        <li><span class="cia-pwa-step-num">3</span>Confirmá <strong>«Instalar»</strong> — se abre en pantalla completa como app nativa.</li>
      </ol>
      <div class="cia-pwa-note">${CHECK_SVG}<span>Sin Play Store ni espacio extra: funciona rápido y guarda tu rack y consultas incluso si baja la señal.</span></div>
    `;
  }

  function openInstallModal(preferredTab) {
    injectStyles();
    let m = document.getElementById('ciaPwaModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'ciaPwaModal';
      m.innerHTML = `
        <div class="cia-pwa-backdrop"></div>
        <div class="cia-pwa-card" role="dialog" aria-modal="true" aria-label="Instalar ConserjerIA como App">
          <div class="cia-pwa-head">
            <div class="cia-pwa-title-wrap">
              <img src="icon-192.png" alt="ConserjerIA" />
              <div>
                <span class="cia-pwa-kicker">APP INSTALABLE · ANDROID, IPHONE &amp; PC</span>
                <h3>Instalá ConserjerIA en tu pantalla de inicio</h3>
              </div>
            </div>
            <button type="button" class="cia-pwa-close" id="ciaPwaClose" aria-label="Cerrar">✕</button>
          </div>
          <div class="cia-pwa-tabs" role="tablist">
            <button type="button" class="cia-pwa-tab" data-pwa-tab="android" role="tab">Android</button>
            <button type="button" class="cia-pwa-tab" data-pwa-tab="ios" role="tab">iPhone / iPad</button>
            <button type="button" class="cia-pwa-tab" data-pwa-tab="desktop" role="tab">PC / Mac</button>
          </div>
          <div id="ciaPwaBody"></div>
        </div>
      `;
      document.body.appendChild(m);

      const closeModal = () => m.classList.remove('open');
      m.querySelector('.cia-pwa-backdrop').addEventListener('click', closeModal);
      m.querySelector('#ciaPwaClose').addEventListener('click', closeModal);
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && m.classList.contains('open')) closeModal();
      });

      m.querySelectorAll('[data-pwa-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => selectTab(tabBtn.dataset.pwaTab));
      });
    }

    function selectTab(tab) {
      m.querySelectorAll('[data-pwa-tab]').forEach((b) => {
        b.classList.toggle('active', b.dataset.pwaTab === tab);
      });
      const body = document.getElementById('ciaPwaBody');
      if (body) {
        body.innerHTML = renderTabBody(tab);
        const direct = document.getElementById('ciaPwaDirectBtn');
        if (direct) {
          direct.addEventListener('click', () => triggerInstall(true));
        }
      }
    }

    selectTab(preferredTab || defaultTab);
    m.classList.add('open');
  }

  async function triggerInstall(fromModal) {
    if (isStandalone) {
      openInstallModal();
      return;
    }

    const promptEvt = deferredPrompt || window.__labDeferredPrompt;
    if (promptEvt) {
      try {
        await promptEvt.prompt();
        const choice = await promptEvt.userChoice;
        deferredPrompt = null;
        window.__labDeferredPrompt = null;
        syncInstallButtons();
        if (choice && choice.outcome === 'accepted') {
          const modal = document.getElementById('ciaPwaModal');
          if (modal) modal.classList.remove('open');
          showToast('✓ Instalando ConserjerIA en tu dispositivo...');
          return;
        }
        return;
      } catch (_) {
        deferredPrompt = null;
        window.__labDeferredPrompt = null;
      }
    }

    // Modern Web Install API fallback when available
    if (typeof navigator.install === 'function') {
      try {
        await navigator.install();
        showToast('✓ ConserjerIA instalada como App');
        return;
      } catch (_) {}
    }

    if (!fromModal) openInstallModal();
  }

  injectStyles();

  // FiscoIA-compatible global API
  window.ConserjerPWA = {
    install: () => triggerInstall(false),
    openGuide: (tab) => openInstallModal(tab),
    isStandalone: () => isStandalone,
    canPrompt: () => !!(deferredPrompt || window.__labDeferredPrompt)
  };
  window.__triggerPwaInstall = window.ConserjerPWA.install;

  document.addEventListener('click', (e) => {
    const btn = e.target.closest(BTN_SELECTOR);
    if (btn) {
      e.preventDefault();
      // Close mobile drawers cleanly if open
      const lDrawer = document.getElementById('landingMobileDrawer');
      if (lDrawer && lDrawer.classList.contains('open')) lDrawer.classList.remove('open');
      const aDrawer = document.getElementById('labMobileDrawer');
      if (aDrawer && aDrawer.classList.contains('open')) aDrawer.classList.remove('open');
      triggerInstall(false);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncInstallButtons);
  } else {
    syncInstallButtons();
  }
})();
