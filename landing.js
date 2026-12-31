/* ==========================================================================
   ConserjerIA — Landing Interactivity (Omnichannel AI Simulator, OTA Calc,
   Theme Toggle & Navigation)
   ========================================================================== */
(function () {
  'use strict';

  const THEME_KEY = 'conserjeria_theme_v1';

  const SVG_MOON = '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" fill-opacity="0.16"/></svg>';
  const SVG_SUN = '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.18"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';

  function applyTheme(mode) {
    const isNight = mode === 'night';
    if (isNight) document.documentElement.setAttribute('data-theme', 'night');
    else document.documentElement.removeAttribute('data-theme');
    const icon = document.getElementById('landingThemeIcon');
    const label = document.getElementById('landingThemeLabel');
    if (icon) icon.innerHTML = isNight ? SVG_SUN : SVG_MOON;
    if (label) label.textContent = isNight ? 'Modo Día' : 'Recepción Nocturna';
    try { localStorage.setItem(THEME_KEY, isNight ? 'night' : 'light'); } catch (_) {}
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'night') applyTheme('night');
    document.getElementById('landingThemeToggle')?.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme') === 'night';
      applyTheme(curr ? 'light' : 'night');
    });
  }

  function initNav() {
    document.querySelectorAll('[data-dropdown]').forEach((dd) => {
      const btn = dd.querySelector('.nav-drop-btn');
      btn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dd.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('[data-dropdown].open').forEach((dd) => dd.classList.remove('open'));
    });

    const burger = document.getElementById('landingHamburger');
    const drawer = document.getElementById('landingMobileDrawer');
    burger?.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    drawer?.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => drawer.classList.remove('open'));
    });
  }

  function initSimulator() {
    const thread = document.getElementById('simThread');
    const input = document.getElementById('simInput');
    const form = document.getElementById('simForm');
    const badge = document.getElementById('simChannelBadge');
    const intentBadge = document.getElementById('simIntentBadge');
    if (!thread || !window.CONSERJERIA_AI) return;

    let currentChannel = 'whatsapp';
    const state = window.CONSERJERIA_PRESETS.boutique_termal;

    const channelLabels = {
      whatsapp: { label: 'WhatsApp Business', cls: 'tag tag-wa' },
      instagram: { label: 'Instagram DM', cls: 'tag tag-ig' },
      email: { label: 'Email reservas@', cls: 'tag tag-mail' }
    };

    function setChannel(ch) {
      currentChannel = ch;
      document.querySelectorAll('.sim-ch-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.channel === ch);
      });
      if (badge) {
        badge.textContent = channelLabels[ch].label;
        badge.className = channelLabels[ch].cls;
      }
    }

    function appendMessage(role, text, metaLabel) {
      const el = document.createElement('div');
      el.className = 'sim-bubble ' + role;
      const safeHtml = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.+?)`/g, '<code style="font-family:var(--font-mono);font-size:12px;background:var(--bg-subtle);padding:1px 5px;border-radius:4px;">$1</code>');
      el.innerHTML = (metaLabel ? `<div class="sim-bubble-meta">${metaLabel}</div>` : '') + safeHtml;
      thread.appendChild(el);
      thread.scrollTop = thread.scrollHeight;
    }

    function runQuery(text) {
      const clean = (text || '').trim();
      if (!clean) return;
      appendMessage('guest', clean, `Huésped · ${channelLabels[currentChannel].label}`);
      const res = window.CONSERJERIA_AI.generateReply(clean, {
        state,
        channel: currentChannel,
        guestName: 'Mariana'
      });
      if (intentBadge) {
        intentBadge.textContent = res.intentLabel;
        intentBadge.className = res.needsHuman ? 'tag tag-amber' : 'tag tag-pine';
      }
      setTimeout(() => {
        appendMessage('ai', res.text, `ConserjerIA · 0.8s · ${res.intentLabel}`);
      }, 280);
    }

    document.querySelectorAll('.sim-ch-btn').forEach((b) => {
      b.addEventListener('click', () => setChannel(b.dataset.channel));
    });

    document.querySelectorAll('.sim-prompt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.channel) setChannel(btn.dataset.channel);
        runQuery(btn.dataset.prompt);
      });
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      runQuery(input.value);
      input.value = '';
    });

    // Initial welcoming demo turn
    setChannel('whatsapp');
    appendMessage('guest', 'Hola! Tienen lugar para 2 personas este finde por 2 noches cerca de las Termas de María Grande? Cuánto sale?', 'Huésped · WhatsApp Business');
    const first = window.CONSERJERIA_AI.generateReply('Hola! Tienen lugar para 2 personas este finde por 2 noches cerca de las Termas de María Grande? Cuánto sale?', {
      state, channel: 'whatsapp', guestName: 'Mariana'
    });
    appendMessage('ai', first.text, `ConserjerIA · 0.8s · ${first.intentLabel}`);
  }

  function initCalculator() {
    const roomsEl = document.getElementById('calcRooms');
    const rateEl = document.getElementById('calcRate');
    const otaEl = document.getElementById('calcOta');
    if (!roomsEl || !rateEl || !otaEl) return;

    function recalc() {
      const rooms = Number(roomsEl.value);
      const rate = Number(rateEl.value);
      const otaShare = Number(otaEl.value) / 100;

      document.getElementById('calcRoomsOut').textContent = `${rooms} hab.`;
      document.getElementById('calcRateOut').textContent = '$' + rate.toLocaleString('es-AR') + '/noche';
      document.getElementById('calcOtaOut').textContent = `${Math.round(otaShare * 100)}%`;

      // Conservative 58% avg occupancy, 17% avg OTA commission, shifting 55% of OTA bookings to direct
      const monthlyRoomNights = rooms * 30 * 0.58;
      const monthlyOtaRevenue = monthlyRoomNights * rate * otaShare;
      const monthlySavedCommission = monthlyOtaRevenue * 0.17 * 0.55;
      const yearlySaved = monthlySavedCommission * 12;
      const hoursSavedMonth = Math.round(rooms * 4.5 + 18);
      const extraDirectBookings = Math.max(4, Math.round(monthlyRoomNights * 0.12));

      document.getElementById('calcYearlySavings').textContent = '$' + Math.round(yearlySaved).toLocaleString('es-AR');
      document.getElementById('calcMonthlySavings').textContent = '$' + Math.round(monthlySavedCommission).toLocaleString('es-AR') + '/mes';
      document.getElementById('calcHoursSaved').textContent = `${hoursSavedMonth} hs/mes`;
      document.getElementById('calcExtraBookings').textContent = `+${extraDirectBookings} noches/mes`;
    }

    [roomsEl, rateEl, otaEl].forEach((el) => el.addEventListener('input', recalc));
    recalc();
  }

  function initDolarArs() {
    fetch('https://dolarapi.com/v1/dolares/oficial')
      .then((r) => r.json())
      .then((d) => {
        const venta = Number(d && d.venta);
        if (!venta || venta < 100) return;
        const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');
        const hEl = document.getElementById('priceHotelArs');
        const tEl = document.getElementById('priceTrimArs');
        const cEl = document.getElementById('priceCadenaArs');
        const sub = document.getElementById('pricingDolarSub');
        if (hEl) hEl.textContent = `≈ ${fmt(39 * venta)} ARS/mes (Dólar Oficial ${fmt(venta)})`;
        if (tEl) tEl.textContent = `≈ ${fmt(99 * venta)} ARS total · ${fmt(33 * venta)}/mes`;
        if (cEl) cEl.textContent = `≈ ${fmt(79 * venta)} ARS/mes (hasta 5 propiedades)`;
        if (sub) sub.textContent = `Probá ConserjerIA 5 días gratis sin tarjeta. Hoy el Dólar Oficial venta está en ${fmt(venta)} — cobro automático en pesos vía Mercado Pago.`;
      })
      .catch(() => {});
  }

  function initContactForm() {
    const f = document.getElementById('conserjeContactForm');
    if (!f) return;
    const st = document.getElementById('conFormStatus');
    const btn = document.getElementById('conSubmitBtn');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true;
      st.style.color = 'var(--text-muted)';
      st.textContent = 'Enviando consulta...';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (r.ok) {
          st.style.color = 'var(--accent-pine)';
          st.textContent = '✓ ¡Recibido! Te respondemos a la brevedad.';
          f.reset();
        } else {
          throw new Error();
        }
      } catch (_) {
        st.style.color = 'var(--accent-danger)';
        st.textContent = 'No se pudo enviar. Escribinos directo por WhatsApp (+54 9 3425 387578) o a labstudio.pna@gmail.com.';
      } finally {
        btn.disabled = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNav();
    initSimulator();
    initCalculator();
    initDolarArs();
    initContactForm();
  });
})();
