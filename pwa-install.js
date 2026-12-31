/* ==========================================================================
   ConserjerIA — Unified PWA App Installer (Android, iPhone/iPad & Desktop)
   Triggers native 1-tap install prompt when available or opens a clear
   device-specific guide modal (Safari iOS/iPadOS · Chrome/Edge Android/PC).
   Auto-hides install buttons when already running as an installed PWA.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__conserjeriaPwaInit) return;
  window.__conserjeriaPwaInit = true;

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.matchMedia('(display-mode: window-controls-overlay)').matches
    || window.navigator.standalone === true;
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;

  if (isStandalone) {
    document.documentElement.classList.add('lab-is-standalone');
  }

  let deferredPrompt = window.__labDeferredPrompt || null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__labDeferredPrompt = e;
  });

  window.addEventListener('lab-pwa-ready', () => {
    if (window.__labDeferredPrompt) deferredPrompt = window.__labDeferredPrompt;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.__labDeferredPrompt = null;
    document.documentElement.classList.add('lab-is-standalone');
  });

  function injectModalStyles() {
    if (document.getElementById('cia-pwa-modal-css')) return;
    const st = document.createElement('style');
    st.id = 'cia-pwa-modal-css';
    st.textContent = `
      @media (display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: fullscreen) {
        [data-install-pwa], #installPwaBtn, #landingInstallPwaBtn { display: none !important; }
      }
      .lab-is-standalone [data-install-pwa],
      .lab-is-standalone #installPwaBtn,
      .lab-is-standalone #landingInstallPwaBtn { display: none !important; }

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
        border-color: rgba(184, 138, 68, 0.72);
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

      #ciaPwaModal {
        position: fixed; inset: 0; z-index: 10080;
        background: rgba(13, 21, 27, 0.76);
        backdrop-filter: blur(8px);
        display: none; align-items: center; justify-content: center; padding: 16px;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      }
      #ciaPwaModal.open { display: flex; }
      .cia-pwa-card {
        width: 100%; max-width: 420px;
        background: #131C24; color: #F7F4EE;
        border: 1px solid rgba(217, 173, 98, 0.4);
        border-radius: 18px; padding: 22px 20px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.48);
      }
      .cia-pwa-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
      .cia-pwa-head strong { font-size: 16px; color: #F7F4EE; display: flex; align-items: center; gap: 9px; }
      .cia-pwa-head img { width: 30px; height: 30px; border-radius: 8px; }
      .cia-pwa-close { background: none; border: none; color: #C9D3DC; font-size: 18px; cursor: pointer; padding: 4px; }
      .cia-pwa-steps { margin: 10px 0 0 18px; padding: 0; display: grid; gap: 7px; font-size: 13.5px; color: #D8E0E8; line-height: 1.5; }
      .cia-pwa-note { margin-top: 14px; padding: 10px 12px; border-radius: 10px; background: rgba(54, 169, 147, 0.14); color: #9DE8D9; font-size: 12.5px; }
    `;
    document.head.appendChild(st);
  }

  function openInstallModal() {
    injectModalStyles();
    let m = document.getElementById('ciaPwaModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'ciaPwaModal';
      m.innerHTML = `
        <div class="cia-pwa-card">
          <div class="cia-pwa-head">
            <strong><img src="icon-192.png" alt="">Instalar ConserjerIA App</strong>
            <button type="button" class="cia-pwa-close" id="ciaPwaClose" aria-label="Cerrar">✕</button>
          </div>
          <div id="ciaPwaBody"></div>
        </div>
      `;
      document.body.appendChild(m);
      m.addEventListener('click', (e) => {
        if (e.target === m || e.target.id === 'ciaPwaClose') m.classList.remove('open');
      });
    }

    const body = document.getElementById('ciaPwaBody');
    if (isStandalone) {
      body.innerHTML = '<p style="margin:0;color:#89E5D2;font-weight:700;">✓ Ya estás usando ConserjerIA instalada como App.</p>';
    } else if (isIOS) {
      body.innerHTML = `
        <p style="margin:0;font-size:13.5px;color:#C9D3DC;">Instalala en tu <strong>iPhone o iPad</strong> en 10 segundos (sin App Store):</p>
        <ol class="cia-pwa-steps">
          <li>Abrí esta página en <strong>Safari</strong>.</li>
          <li>Tocá el botón <strong>Compartir</strong> (cuadro con flecha ↑).</li>
          <li>Elegí <strong>«Agregar a pantalla de inicio»</strong> y tocá <strong>Agregar</strong>.</li>
        </ol>
        <div class="cia-pwa-note">✨ Queda con su ícono propio en tu inicio, en pantalla completa y funcionando offline.</div>
      `;
    } else {
      body.innerHTML = `
        <p style="margin:0;font-size:13.5px;color:#C9D3DC;">Instalala en <strong>Android (Chrome / Samsung)</strong> o <strong>PC (Chrome / Edge)</strong>:</p>
        <ol class="cia-pwa-steps">
          <li>Tocá el menú <strong>⋮</strong> arriba a la derecha (o el ícono de instalar en la barra de direcciones).</li>
          <li>Elegí <strong>«Instalar aplicación»</strong> o <strong>«Agregar a pantalla principal»</strong>.</li>
          <li>Confirmá <strong>Instalar</strong> y abrila directo desde tu escritorio o pantalla de inicio.</li>
        </ol>
        <div class="cia-pwa-note">✨ Liviana, sin tiendas ni comisiones, con acceso directo a tu Recepción IA 24/7.</div>
      `;
    }
    m.classList.add('open');
  }

  async function triggerInstall() {
    const promptEvt = deferredPrompt || window.__labDeferredPrompt;
    if (promptEvt) {
      promptEvt.prompt();
      try { await promptEvt.userChoice; } catch (_) {}
      deferredPrompt = null;
      window.__labDeferredPrompt = null;
      return;
    }
    openInstallModal();
  }

  injectModalStyles();
  window.__triggerPwaInstall = triggerInstall;

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-install-pwa], #installPwaBtn, #landingInstallPwaBtn');
    if (btn) {
      e.preventDefault();
      triggerInstall();
    }
  });
})();
