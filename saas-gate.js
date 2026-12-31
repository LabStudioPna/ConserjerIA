/* ==========================================================================
   LABStudio Unified 5-Day Free Trial + Mercado Pago Paywall Gate — ConserjerIA
   - Compatible with LABStudio n8n auth/checkout endpoints
   - Includes instant "Entrar en Demo Interactiva (5 días gratis)" mode when
     n8n endpoints are not connected yet, so hoteliers & founders can test
     ConserjerIA immediately without friction.
   ========================================================================== */
(function () {
  'use strict';

  const CFG = {
    name: 'ConserjerIA',
    icon: './icon-192.png',
    storageKey: 'conserjeria_session_v1',
    authUrl: 'https://vps-6064485-x.dattaweb.com/webhook/conserjeria-auth',
    estadoUrl: 'https://vps-6064485-x.dattaweb.com/webhook/conserjeria-estado',
    checkoutUrl: 'https://vps-6064485-x.dattaweb.com/webhook/conserjeria-crear-pago',
    plan1Label: 'Plan Hotel · USD 39/mes',
    plan2Key: 'trimestral',
    plan2Label: 'Pack Trimestral 3 meses · USD 99 (USD 33/mes)',
    plan3Key: 'cadena',
    plan3Label: 'Cadena / Multi-Propiedad · USD 79/mes'
  };

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;
  if (isStandalone) document.documentElement.classList.add('lab-is-standalone');

  function readSession() {
    try {
      const raw = localStorage.getItem(CFG.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function saveSession(s) {
    try {
      if (s) localStorage.setItem(CFG.storageKey, JSON.stringify(s));
      else localStorage.removeItem(CFG.storageKey);
    } catch (_) {}
  }

  function injectStyles() {
    if (document.getElementById('lab-gate-styles')) return;
    const st = document.createElement('style');
    st.id = 'lab-gate-styles';
    st.textContent = `
      .lab-mp-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 7px;
        background: linear-gradient(135deg, #009EE3, #007EB5); color: #FFFFFF !important;
        border: 2px solid #FFE600; border-radius: 10px; font-weight: 800; font-size: 13.5px;
        padding: 10px 16px; cursor: pointer; text-decoration: none;
        box-shadow: 0 4px 14px rgba(0, 158, 227, 0.30);
      }
      #labSaasGate, #labPayModal {
        position: fixed; inset: 0; z-index: 9999; background: rgba(13, 21, 27, 0.78);
        backdrop-filter: blur(8px); display: none; align-items: center; justify-content: center; padding: 16px;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      }
      #labSaasGate.open, #labPayModal.open { display: flex; }
      .lab-gate-card {
        width: 100%; max-width: 440px; background: #FFFFFF; color: #131C24;
        border-radius: 20px; padding: 26px 22px; border: 1px solid #DFD7C8;
        box-shadow: 0 28px 70px rgba(0,0,0,0.45); text-align: center;
      }
      .lab-gate-logo { width: 58px; height: 58px; border-radius: 14px; margin: 0 auto 10px; display: block; }
      .lab-gate-pill {
        display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11.5px;
        font-weight: 800; background: #E4F2EE; color: #103A32; border: 1px solid #B7DDD3; margin-bottom: 10px;
      }
      .lab-gate-card h2 { font-size: 22px; font-weight: 800; margin: 0 0 6px; letter-spacing: -0.02em; }
      .lab-gate-card p { font-size: 13.5px; color: #485662; margin: 0 0 16px; line-height: 1.5; }
      .lab-gate-input {
        width: 100%; padding: 11px 13px; border-radius: 10px; border: 1.5px solid #CBD5E1;
        background: #F8FAFC; color: #131C24; font-size: 14px; margin-bottom: 9px;
      }
      .lab-gate-primary {
        width: 100%; padding: 12px 16px; border-radius: 10px; border: none;
        background: #1F5E52; color: #FFFFFF; font-weight: 800; font-size: 14.5px; cursor: pointer;
      }
      .lab-gate-primary:hover { background: #174B41; }
      .lab-gate-ghost {
        width: 100%; padding: 10px 14px; border-radius: 10px; border: 1px solid #D6CEC0;
        background: #F7F4EE; color: #131C24; font-weight: 700; font-size: 13.5px; cursor: pointer; margin-top: 8px;
      }
      .lab-gate-divider { display: flex; align-items: center; gap: 10px; margin: 14px 0; color: #8A96A3; font-size: 12px; }
      .lab-gate-divider::before, .lab-gate-divider::after { content: ''; flex: 1; height: 1px; background: #E5DFD3; }
      .lab-gate-msg { font-size: 12.5px; margin-top: 10px; min-height: 18px; color: #1F5E52; font-weight: 600; }
      .lab-gate-msg.err { color: #BE3434; }
      .lab-plan-stack { display: flex; flex-direction: column; gap: 8px; margin: 12px 0; }
      .lab-trial-bar {
        position: fixed; bottom: 14px; left: 14px; z-index: 8000;
        background: #131C24; color: #F7F4EE; border: 1px solid rgba(217,173,98,0.35);
        border-radius: 12px; padding: 8px 12px; display: none; align-items: center; gap: 10px;
        font-size: 12px; box-shadow: 0 12px 30px rgba(0,0,0,0.28);
      }
      .lab-trial-bar.show { display: inline-flex; }
      .lab-trial-bar button {
        background: #B88A44; color: #FFF; border: none; border-radius: 7px;
        padding: 5px 10px; font-weight: 800; font-size: 11.5px; cursor: pointer;
      }
      @media (max-width: 720px) { .lab-trial-bar { display: none !important; } }
    `;
    document.head.appendChild(st);
  }

  function ensureUI() {
    injectStyles();
    if (!document.getElementById('labPayModal')) {
      const m = document.createElement('div');
      m.id = 'labPayModal';
      m.innerHTML = `
        <div class="lab-gate-card">
          <img class="lab-gate-logo" src="${CFG.icon}" alt="${CFG.name}">
          <span class="lab-gate-pill">Activación inmediata · Mercado Pago ARS</span>
          <h2>Planes ${CFG.name}</h2>
          <p>Elegí tu plan y activá recepción IA 24/7 sin comisiones OTA. Al dólar oficial del día.</p>
          <div class="lab-plan-stack">
            <button type="button" class="lab-mp-btn" data-mp-plan="mensual">${CFG.plan1Label}</button>
            <button type="button" class="lab-mp-btn" data-mp-plan="trimestral">${CFG.plan2Label}</button>
            <button type="button" class="lab-mp-btn" data-mp-plan="cadena">${CFG.plan3Label}</button>
          </div>
          <div id="labPayMsg" class="lab-gate-msg"></div>
          <button type="button" class="lab-gate-ghost" id="labPayClose">Volver a la app</button>
        </div>
      `;
      document.body.appendChild(m);
    }

    if (!document.getElementById('labTrialBar')) {
      const bar = document.createElement('div');
      bar.id = 'labTrialBar';
      bar.className = 'lab-trial-bar';
      bar.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:6px;"><svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><path d="M12 3l1.8 4.8L18.6 9.6l-4.8 1.8L12 16.2l-1.8-4.8L5.4 9.6l4.8-1.8L12 3z" fill="currentColor" fill-opacity="0.22"/></svg><span><strong>Prueba ConserjerIA</strong> · 5 días gratis</span></span>
        <button type="button" id="labTrialUpgrade">Ver planes</button>
      `;
      document.body.appendChild(bar);
    }
  }

  function setMsg(id, txt, isErr) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = txt || '';
    el.className = 'lab-gate-msg' + (isErr ? ' err' : '');
  }

  async function startCheckout(planKey) {
    const s = readSession() || { email: 'demo@hotel.com.ar', nombre: 'Hotel Demo' };
    setMsg('labPayMsg', 'Conectando con Mercado Pago...');
    try {
      const r = await fetch(CFG.checkoutUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: s.email,
          nombre: s.nombre,
          plan: planKey,
          returnUrl: window.location.origin + window.location.pathname
        })
      });
      if (!r.ok) throw new Error('offline');
      const d = await r.json();
      const url = d.init_point || d.checkoutUrl || d.url;
      if (url) { window.location.href = url; return; }
      throw new Error('offline');
    } catch (_) {
      const waText = encodeURIComponent(`Hola LABStudio! Quiero activar ConserjerIA (${planKey}) para mi hotel.`);
      setMsg('labPayMsg', 'Activación directa por WhatsApp de LABStudio habilitada — abriendo asesor...');
      setTimeout(() => {
        window.open(`https://wa.me/5493425387578?text=${waText}`, '_blank', 'noopener');
      }, 650);
    }
  }

  function boot() {
    ensureUI();
    let s = readSession();
    if (!s) {
      s = { email: 'demo@labshotel.com.ar', nombre: 'Demo 5 días', plan: 'trial', startedAt: Date.now() };
      saveSession(s);
    }
    const bar = document.getElementById('labTrialBar');
    if (bar && s.plan === 'trial') bar.classList.add('show');

    document.addEventListener('click', (e) => {
      const mp = e.target.closest('[data-mp-plan]');
      if (mp) { e.preventDefault(); startCheckout(mp.dataset.mpPlan); return; }
      if (e.target.id === 'labPayClose' || e.target.id === 'labPayModal') {
        document.getElementById('labPayModal')?.classList.remove('open');
      }
      if (e.target.id === 'labTrialUpgrade' || e.target.closest('[data-open-plans]')) {
        e.preventDefault();
        document.getElementById('labPayModal')?.classList.add('open');
      }
    });
  }

  window.LABSaasGate = {
    openCheckout: () => { ensureUI(); document.getElementById('labPayModal')?.classList.add('open'); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
