/* ==========================================================================
   ConserjerIA — Floating Concierge Sales, Support & PWA Install Widget
   Aligned with FiscoIA's floating widget UX (includes 1-tap App install bar)
   ========================================================================== */
(function () {
  'use strict';
  if (window.__conserjeriaWidgetLoaded) return;
  window.__conserjeriaWidgetLoaded = true;

  const st = document.createElement('style');
  st.textContent = `
    .cia-fab {
      position: fixed; right: 20px; bottom: 20px; z-index: 8800;
      display: inline-flex; align-items: center; gap: 9px;
      background: #131C24; color: #F7F4EE; border: 1px solid rgba(217,173,98,0.45);
      border-radius: 999px; padding: 11px 16px; font-weight: 700; font-size: 13.5px;
      box-shadow: 0 14px 36px rgba(19,28,36,0.34); cursor: pointer;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      transition: transform 180ms ease;
    }
    .cia-fab:hover { transform: translateY(-2px); }
    .cia-fab img { width: 22px; height: 22px; border-radius: 6px; }
    .cia-panel {
      position: fixed; right: 20px; bottom: 76px; z-index: 8801;
      width: min(368px, calc(100vw - 28px)); background: #FFFFFF; color: #131C24;
      border-radius: 18px; border: 1px solid #DFD7C8; box-shadow: 0 24px 60px rgba(19,28,36,0.30);
      display: none; flex-direction: column; overflow: hidden;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .cia-panel.open { display: flex; }
    .cia-head {
      background: #131C24; color: #F7F4EE; padding: 14px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    .cia-head strong { font-size: 14px; display: block; }
    .cia-head small { font-size: 11.5px; color: #C9D3DC; }
    .cia-close { background: none; border: none; color: #F7F4EE; font-size: 18px; cursor: pointer; padding: 2px 4px; }
    .cia-body { padding: 14px; max-height: 270px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; background: #F7F4EE; }
    .cia-msg { padding: 10px 12px; border-radius: 12px; font-size: 13px; line-height: 1.48; white-space: pre-line; }
    .cia-msg.bot { background: #FFFFFF; border: 1px solid #E5DFD3; align-self: flex-start; }
    .cia-msg.user { background: #1F5E52; color: #FFFFFF; align-self: flex-end; }
    .cia-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; background: #F7F4EE; border-top: 1px solid #EBE5D9; }
    .cia-chip {
      background: #FFFFFF; border: 1px solid #D5CEC0; color: #131C24;
      border-radius: 999px; padding: 5px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer;
    }
    .cia-chip:hover { border-color: #1F5E52; color: #1F5E52; }
    .cia-form { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #E5DFD3; background: #FFFFFF; }
    .cia-form input { flex: 1; min-width: 0; border: 1px solid #D5CEC0; border-radius: 9px; padding: 9px 11px; font-size: 13px; color: #131C24; }
    .cia-form button { background: #1F5E52; color: #FFF; border: none; border-radius: 9px; padding: 0 14px; font-weight: 700; font-size: 13px; cursor: pointer; }
    .cia-foot {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      padding: 8px 13px; background: #131C24; border-top: 1px solid rgba(217,173,98,0.22);
      font-size: 11.5px;
    }
    .cia-foot button, .cia-foot a {
      display: inline-flex; align-items: center; gap: 5px;
      background: none; border: none; color: #E8C57B; font-weight: 700;
      font-size: 11.5px; cursor: pointer; text-decoration: none; font-family: inherit;
    }
    .cia-foot a:hover, .cia-foot button:hover { color: #FFFFFF; }
    @media (max-width: 640px) {
      .cia-fab { right: 14px; bottom: 16px; padding: 10px 14px; font-size: 12.5px; }
      .cia-panel { right: 12px; left: 12px; width: auto; bottom: 70px; }
    }
  `;
  document.head.appendChild(st);

  function mount() {
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'cia-fab';
    fab.innerHTML = `<img src="icon-192.png" alt=""><span>Probar Conserje IA</span>`;

    const panel = document.createElement('div');
    panel.className = 'cia-panel';
    panel.innerHTML = `
      <div class="cia-head">
        <div><strong>ConserjerIA · Asistente 24/7</strong><small>Consultas, tarifas e instalación App</small></div>
        <div style="display:flex;align-items:center;gap:6px;">
          <a href="https://wa.me/5493425387578?text=Hola%2C%20consulto%20por%20ConserjerIA" target="_blank" rel="noopener" style="background:#1B8755;color:#FFF;border-radius:7px;padding:4px 8px;font-size:11px;font-weight:700;text-decoration:none;">WA</a>
          <button type="button" class="cia-close" aria-label="Cerrar">✕</button>
        </div>
      </div>
      <div class="cia-body" id="ciaWidgetBody">
        <div class="cia-msg bot">¡Hola! Probá preguntarme como si fueras un huésped (fechas, personas, mascotas, Termas o tarifas) o tocá "Instalar como App" abajo para descargar ConserjerIA en tu celular o PC.</div>
      </div>
      <div class="cia-chips">
        <button type="button" class="cia-chip" data-q="¿Cuánto sale 2 noches para 2 personas?">Tarifa 2 noches</button>
        <button type="button" class="cia-chip" data-q="¿Aceptan mascotas y tienen cochera?">Mascotas y cochera</button>
        <button type="button" class="cia-chip" data-q="¿Cómo instalo ConserjerIA como App?">¿Cómo instalo la App?</button>
      </div>
      <form class="cia-form" id="ciaWidgetForm">
        <input id="ciaWidgetInput" type="text" placeholder="Ej: 2 noches para 4 personas..." autocomplete="off">
        <button type="submit">Enviar</button>
      </form>
      <div class="cia-foot">
        <button type="button" data-install-pwa id="ciaWidgetPwaBtn"><svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3" fill="currentColor" fill-opacity="0.18"/><path d="M12 7v7m0 0-3-3m3 3 3-3M9 18h6"/></svg><span>Instalar como App</span></button>
        <a href="guia-completa.html">Guía Completa →</a>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    fab.addEventListener('click', () => panel.classList.toggle('open'));
    panel.querySelector('.cia-close').addEventListener('click', () => panel.classList.remove('open'));

    const body = panel.querySelector('#ciaWidgetBody');
    const input = panel.querySelector('#ciaWidgetInput');

    function sendQuery(q) {
      if (!q) return;
      const u = document.createElement('div');
      u.className = 'cia-msg user';
      u.textContent = q;
      body.appendChild(u);
      body.scrollTop = body.scrollHeight;

      let reply;
      if (/instalar|descarg|app|pwa|celular|iphone|android/i.test(q)) {
        reply = 'Podés instalar ConserjerIA como App gratis en 10 segundos:\n• Tocá "Instalar como App" acá abajo (o el botón "App" arriba).\n• En Android/PC instala en 1 toque; en iPhone/iPad (Safari) elegí Compartir → Agregar a inicio.';
      } else if (window.CONSERJERIA_AI) {
        reply = window.CONSERJERIA_AI.generateReply(q, { channel: 'whatsapp', guestName: 'Huésped' }).text.replace(/\*\*/g, '');
      } else {
        reply = 'Gracias por escribirnos. Abrí la app para probar la bandeja omnicanal completa o tocá "Instalar como App" abajo.';
      }

      setTimeout(() => {
        const b = document.createElement('div');
        b.className = 'cia-msg bot';
        b.textContent = reply;
        body.appendChild(b);
        body.scrollTop = body.scrollHeight;
      }, 220);
    }

    panel.querySelectorAll('.cia-chip').forEach((ch) => {
      ch.addEventListener('click', () => sendQuery(ch.dataset.q));
    });

    panel.querySelector('#ciaWidgetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      input.value = '';
      sendQuery(q);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
