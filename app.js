/* ==========================================================================
   ConserjerIA — Operational Hospitality PWA Logic
   Full offline persistence in localStorage, shared live with hotel-demo.html
   ========================================================================== */
(function () {
  'use strict';

  const STATE_KEY = 'conserjeria_state_v2';
  const THEME_KEY = 'conserjeria_theme_v1';
  const AI = window.CONSERJERIA_AI;

  let state = null;
  let activeView = 'inbox';
  let activeInboxFilter = 'all';
  let activeConvId = null;
  let activeResFilter = 'all';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.hotel && parsed.rooms) return parsed;
      }
    } catch (_) {}
    return clone(window.CONSERJERIA_PRESETS.boutique_termal);
  }

  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function toast(msg) {
    const stack = document.getElementById('toastStack');
    if (!stack) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    stack.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatRich(str) {
    return esc(str)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.+?)`/g, '<code style="font-family:var(--font-mono);font-size:12px;opacity:.9;">$1</code>');
  }

  function channelBadge(ch) {
    const map = {
      whatsapp: '<span class="tag tag-wa">WhatsApp</span>',
      instagram: '<span class="tag tag-ig">Instagram DM</span>',
      email: '<span class="tag tag-mail">Email</span>',
      web: '<span class="tag tag-brass">Micro-Web</span>'
    };
    return map[ch] || '<span class="tag tag-pine">Directo</span>';
  }

  function statusBadge(st) {
    const map = {
      prereserva: '<span class="tag tag-amber">Pre-reserva</span>',
      confirmada: '<span class="tag tag-pine">Confirmada</span>',
      checkin: '<span class="tag tag-brass">Check-in</span>',
      cancelada: '<span class="tag tag-danger">Cancelada</span>'
    };
    return map[st] || st;
  }

  function roomTypeById(id) {
    return (state.roomTypes || []).find((t) => t.id === id) || state.roomTypes[0];
  }

  function nightsBetween(a, b) {
    const d1 = new Date(a + 'T12:00:00');
    const d2 = new Date(b + 'T12:00:00');
    return Math.max(1, Math.round((d2 - d1) / 86400000));
  }

  /* ---- Header & Navigation ---- */
  function renderHeader() {
    document.getElementById('topHotelName').textContent = state.hotel.name;
    document.getElementById('topHotelCity').textContent = `${state.hotel.city} · ConserjerIA`;
    const sel = document.getElementById('presetSelect');
    if (sel && window.CONSERJERIA_PRESETS[state.id]) sel.value = state.id;

    const apBtn = document.getElementById('autopilotToggle');
    const apLbl = document.getElementById('autopilotLabel');
    if (apBtn) apBtn.classList.toggle('on', Boolean(state.hotel.autoPilot));
    if (apLbl) apLbl.textContent = state.hotel.autoPilot ? 'Piloto IA ON' : 'Modo Copiloto';

    const unread = (state.conversations || []).filter((c) => c.unread || c.needsHuman).length;
    const navInbox = document.getElementById('navInboxCount');
    if (navInbox) {
      navInbox.textContent = unread;
      navInbox.classList.toggle('alert', (state.conversations || []).some((c) => c.needsHuman));
    }
    const navRack = document.getElementById('navRackCount');
    if (navRack) navRack.textContent = (state.rooms || []).length;
    const navRes = document.getElementById('navResCount');
    if (navRes) navRes.textContent = (state.reservations || []).filter((r) => r.status !== 'cancelada').length;
  }

  function switchView(view) {
    activeView = view;
    document.querySelectorAll('.view-section').forEach((s) => s.classList.toggle('active', s.id === 'view-' + view));
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    if (view === 'inbox') renderInbox();
    if (view === 'rack') renderRack();
    if (view === 'reservas') renderReservations();
    if (view === 'ciclo') renderLifecycle();
    if (view === 'cerebro') renderBrain();
    if (view === 'metricas') renderMetrics();
  }

  /* ---- 1. INBOX OMNICANAL ---- */
  function renderInbox() {
    const listEl = document.getElementById('inboxList');
    const panelEl = document.getElementById('inboxThreadPanel');
    if (!listEl || !panelEl) return;

    const convs = (state.conversations || []).filter((c) => {
      if (activeInboxFilter === 'all') return true;
      if (activeInboxFilter === 'escalated') return c.needsHuman;
      return c.channel === activeInboxFilter;
    });

    if (!activeConvId || !convs.some((c) => c.id === activeConvId)) {
      activeConvId = convs[0] ? convs[0].id : null;
    }

    listEl.innerHTML = convs.length ? convs.map((c) => `
      <button type="button" class="conv-item ${c.id === activeConvId ? 'active' : ''}" data-conv-id="${c.id}">
        <div class="conv-item-top">
          <strong>${esc(c.guestName)}</strong>
          <span style="font-size:11px;color:var(--text-muted);">${esc(c.timestamp)}</span>
        </div>
        <div class="conv-item-sub">${esc(c.subject)}</div>
        <div class="conv-item-meta">
          ${channelBadge(c.channel)}
          ${c.needsHuman ? '<span class="tag tag-amber">⚠️ Humano</span>' : '<span class="tag tag-pine">IA OK</span>'}
          ${c.unread ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--accent-brass);margin-left:auto;"></span>' : ''}
        </div>
      </button>
    `).join('') : '<div style="padding:26px;text-align:center;color:var(--text-muted);font-size:13px;">No hay consultas en este filtro.</div>';

    const active = (state.conversations || []).find((c) => c.id === activeConvId);
    if (!active) {
      panelEl.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-muted);">Seleccioná una conversación o simulá una consulta entrante.</div>';
      return;
    }

    panelEl.innerHTML = `
      <div class="thread-head">
        <div>
          <strong style="font-size:15.5px;">${esc(active.guestName)}</strong>
          <div style="font-size:12px;color:var(--text-muted);">${esc(active.contact)} · ${esc(active.intent)}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${channelBadge(active.channel)}
          ${active.needsHuman ? '<span class="tag tag-amber">Escalamiento requerido</span>' : ''}
        </div>
      </div>

      <div class="thread-messages" id="threadMsgs">
        ${active.messages.map((m) => `
          <div class="msg-bubble ${m.from}">
            <div class="msg-meta">${m.from === 'guest' ? esc(active.guestName) : (m.from === 'ai' ? 'ConserjerIA' : 'Recepción Humana')} · ${esc(m.time)}</div>
            <div>${formatRich(m.text)}</div>
          </div>
        `).join('')}
      </div>

      <div class="thread-actions-bar">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="btnBookFromConv">🛏️ Crear Reserva en el Rack</button>
          <button type="button" class="btn btn-outline btn-sm" id="btnAiSuggest">✨ Regenerar respuesta IA</button>
        </div>
        ${active.needsHuman ? '<button type="button" class="btn btn-brass btn-sm" id="btnResolveEscalation">✓ Marcar atendido por humano</button>' : ''}
      </div>

      <form class="thread-composer" id="threadReplyForm">
        <input id="threadReplyInput" type="text" placeholder="Responder manualmente como recepción o escribir seguimiento..." autocomplete="off" />
        <button type="submit" class="btn btn-ink btn-sm">Enviar</button>
      </form>
    `;

    const msgsBox = document.getElementById('threadMsgs');
    if (msgsBox) msgsBox.scrollTop = msgsBox.scrollHeight;

    document.getElementById('btnBookFromConv')?.addEventListener('click', () => {
      const d = active.detected || {};
      openNewReservationModal({
        guestName: active.guestName.replace(/^@/, ''),
        channel: active.channel,
        phone: active.channel === 'whatsapp' ? active.contact : '',
        email: active.channel === 'email' ? active.contact : '',
        checkIn: d.checkIn || window.conserjeriaIsoOffset(2),
        checkOut: d.checkOut || window.conserjeriaIsoOffset(4),
        adults: Math.min(6, d.adults || 2),
        children: d.children || 0,
        preferredType: d.typeId || null,
        notes: `Reservado desde ${active.channel}: ${active.subject}`
      });
    });

    document.getElementById('btnAiSuggest')?.addEventListener('click', () => {
      const lastGuest = [...active.messages].reverse().find((m) => m.from === 'guest');
      const res = AI.generateReply(lastGuest ? lastGuest.text : active.subject, {
        state, channel: active.channel, guestName: active.guestName
      });
      const now = new Date().toTimeString().slice(0, 5);
      active.messages.push({ from: 'ai', time: now, text: res.text });
      active.intent = res.intentLabel;
      active.needsHuman = res.needsHuman;
      active.unread = false;
      saveState();
      renderHeader();
      renderInbox();
      toast('Nueva cotización IA generada sobre disponibilidad real.');
    });

    document.getElementById('btnResolveEscalation')?.addEventListener('click', () => {
      active.needsHuman = false;
      active.unread = false;
      saveState();
      renderHeader();
      renderInbox();
      toast('Escalamiento marcado como resuelto por recepción.');
    });

    document.getElementById('threadReplyForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('threadReplyInput');
      const txt = (inp.value || '').trim();
      if (!txt) return;
      const now = new Date().toTimeString().slice(0, 5);
      active.messages.push({ from: 'staff', time: now, text: txt });
      active.unread = false;
      saveState();
      renderHeader();
      renderInbox();
      toast(`Mensaje enviado por ${active.channel}.`);
    });
  }

  /* ---- 2. RACK HABITACIONES ---- */
  function renderRack() {
    const seasonBox = document.getElementById('seasonSelector');
    if (seasonBox) {
      seasonBox.innerHTML = (state.seasons || []).map((s) => `
        <button type="button" class="chip ${s.active ? 'active' : ''}" data-season-id="${s.id}">
          ${esc(s.name)} (${s.multiplier === 1 ? 'Base' : (s.multiplier > 1 ? '+' + Math.round((s.multiplier - 1) * 100) + '%' : '-' + Math.round((1 - s.multiplier) * 100) + '%')})
        </button>
      `).join('');
    }

    const container = document.getElementById('rackContainer');
    if (!container) return;

    const days = [];
    for (let i = -1; i < 9; i++) {
      const iso = window.conserjeriaIsoOffset(i);
      const dObj = new Date(iso + 'T12:00:00');
      const wd = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][dObj.getDay()];
      days.push({ iso, label: `${wd} ${AI.formatShortDate(iso)}`, isToday: i === 0 });
    }

    const mult = AI.activeMultiplier(state);
    const activeRes = (state.reservations || []).filter((r) => r.status !== 'cancelada');

    let html = '<table class="rack-table"><thead><tr><th class="rack-room-cell">Habitación · Tarifa Hoy</th>';
    days.forEach((d) => {
      html += `<th class="${d.isToday ? 'is-today' : ''}">${d.label}${d.isToday ? '<br><small>HOY</small>' : ''}</th>`;
    });
    html += '</tr></thead><tbody>';

    (state.rooms || []).forEach((room) => {
      const rt = roomTypeById(room.typeId);
      const priceToday = Math.round(rt.priceDirect * mult);
      html += `<tr>
        <td class="rack-room-cell">
          <strong>Hab. ${esc(room.number)}</strong>
          <button type="button" class="hk-btn ${room.housekeeping}" data-hk-room="${room.number}" title="Cambiar estado limpieza">${room.housekeeping === 'limpia' ? '✓ Limpia' : '🧹 Limpieza'}</button>
          <div style="font-size:11.5px;color:var(--text-muted);">${esc(rt.name)} · <span class="num">${AI.formatARS(priceToday)}</span></div>
        </td>`;

      days.forEach((d) => {
        const hit = activeRes.find((r) => r.roomNumber === room.number && r.checkIn <= d.iso && d.iso < r.checkOut);
        if (hit) {
          html += `<td class="rack-cell">
            <button type="button" class="rack-booking ${hit.status}" data-open-res="${hit.id}" title="${esc(hit.guestName)} (${hit.checkIn} a ${hit.checkOut})">
              ${esc(hit.guestName.split(' ')[0])}
            </button>
          </td>`;
        } else {
          html += `<td class="rack-cell">
            <button type="button" class="rack-free-btn" data-quick-book-room="${room.number}" data-quick-book-date="${d.iso}" title="Reservar Hab. ${room.number} desde ${d.iso}">+</button>
          </td>`;
        }
      });
      html += '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;
  }

  /* ---- 3. RESERVAS & SEÑAS ---- */
  function renderReservations() {
    const tbody = document.getElementById('reservationsTbody');
    if (!tbody) return;
    const rows = (state.reservations || []).filter((r) => activeResFilter === 'all' || r.status === activeResFilter);

    tbody.innerHTML = rows.length ? rows.map((r) => {
      const rt = roomTypeById(r.typeId);
      const nights = nightsBetween(r.checkIn, r.checkOut);
      return `<tr>
        <td>
          <strong>${esc(r.guestName)}</strong>
          <div style="font-size:11.5px;color:var(--text-muted);" class="num">${esc(r.id)} · ${r.adults} ad.${r.children ? ` + ${r.children} niñ.` : ''}</div>
        </td>
        <td>${channelBadge(r.channel)}</td>
        <td><strong>Hab. ${esc(r.roomNumber)}</strong><div style="font-size:11.5px;color:var(--text-muted);">${esc(rt.name)}</div></td>
        <td>${AI.formatShortDate(r.checkIn)} → ${AI.formatShortDate(r.checkOut)}<div style="font-size:11.5px;color:var(--text-muted);">${nights} noches</div></td>
        <td class="num">
          <strong>${AI.formatARS(r.total)}</strong>
          <div style="font-size:11.5px;color:${r.depositPaid > 0 ? 'var(--accent-pine)' : 'var(--accent-amber-ink)'};">
            ${r.depositPaid > 0 ? 'Seña: ' + AI.formatARS(r.depositPaid) : 'Seña pendiente'}
          </div>
        </td>
        <td>${statusBadge(r.status)}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" data-open-res="${r.id}">Gestionar</button>
            <button type="button" class="btn btn-ghost btn-sm" data-wa-voucher="${r.id}" title="Enviar voucher WhatsApp">💬 Voucher</button>
          </div>
        </td>
      </tr>`;
    }).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">No hay reservas en este estado.</td></tr>';
  }

  function buildVoucherText(r) {
    const rt = roomTypeById(r.typeId);
    const h = state.hotel;
    return `🏨 *VOUCHER DE RESERVA — ${h.name}*\n`
      + `Código: ${r.id}\n`
      + `Huésped: ${r.guestName}\n`
      + `Alojamiento: ${rt.name} (Hab. ${r.roomNumber})\n`
      + `Check-in: ${r.checkIn} desde ${h.checkIn} hs\n`
      + `Check-out: ${r.checkOut} hasta ${h.checkOut} hs\n`
      + `Total directo: ${AI.formatARS(r.total)} | Seña registrada: ${AI.formatARS(r.depositPaid)}\n`
      + `Dirección: ${h.address}\n`
      + `Wi-Fi: ${h.wifiName} (Clave: ${h.wifiPass})\n\n`
      + `¡Te esperamos para disfrutar ${h.city}!`;
  }

  function openReservationDetail(resId) {
    const r = (state.reservations || []).find((x) => x.id === resId);
    if (!r) return;
    const rt = roomTypeById(r.typeId);
    const depositSuggested = Math.round(r.total * ((state.hotel.depositPct || 30) / 100));
    const body = document.getElementById('modalDetailBody');
    body.innerHTML = `
      <div class="modal-head">
        <h3>Reserva ${esc(r.id)} · ${esc(r.guestName)}</h3>
        <button type="button" class="btn btn-ghost btn-sm" data-close-modal="modalDetail">✕</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
        ${statusBadge(r.status)} ${channelBadge(r.channel)}
        <span class="tag tag-pine">Hab. ${esc(r.roomNumber)} · ${esc(rt.name)}</span>
      </div>
      <div style="background:var(--bg-canvas);padding:14px;border-radius:12px;font-size:13.5px;display:grid;gap:6px;margin-bottom:14px;">
        <div><strong>Estadía:</strong> ${r.checkIn} → ${r.checkOut} (${nightsBetween(r.checkIn, r.checkOut)} noches)</div>
        <div><strong>Huéspedes:</strong> ${r.adults} adultos ${r.children ? `+ ${r.children} niños` : ''}</div>
        <div><strong>Contacto:</strong> ${esc(r.guestPhone || '-')} · ${esc(r.guestEmail || '-')}</div>
        <div><strong>Total Directo:</strong> <span class="num">${AI.formatARS(r.total)}</span> · <strong>Seña paga:</strong> <span class="num">${AI.formatARS(r.depositPaid)}</span></div>
        <div><strong>Notas:</strong> ${esc(r.notes || 'Sin observaciones')}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${r.depositPaid === 0 && r.status !== 'cancelada' ? `<button type="button" class="btn btn-primary btn-sm" id="detMarkDeposit">✓ Registrar Seña ${AI.formatARS(depositSuggested)}</button>` : ''}
        ${r.status === 'confirmada' ? `<button type="button" class="btn btn-brass btn-sm" id="detMarkCheckIn">🔑 Hacer Check-in</button>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="detCopyVoucher">📋 Copiar Voucher</button>
        <button type="button" class="btn btn-outline btn-sm" id="detSendWa">💬 Enviar WhatsApp</button>
        ${r.status !== 'cancelada' ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--accent-danger);" id="detCancel">Cancelar</button>` : ''}
      </div>
    `;
    document.getElementById('modalDetail').classList.add('open');

    document.getElementById('detMarkDeposit')?.addEventListener('click', () => {
      r.depositPaid = depositSuggested;
      if (r.status === 'prereserva') r.status = 'confirmada';
      saveState();
      document.getElementById('modalDetail').classList.remove('open');
      renderHeader(); renderRack(); renderReservations();
      toast(`Seña de ${AI.formatARS(depositSuggested)} registrada. Reserva confirmada.`);
    });
    document.getElementById('detMarkCheckIn')?.addEventListener('click', () => {
      r.status = 'checkin';
      saveState();
      document.getElementById('modalDetail').classList.remove('open');
      renderRack(); renderReservations();
      toast(`Check-in registrado para ${r.guestName} en Hab. ${r.roomNumber}.`);
    });
    document.getElementById('detCopyVoucher')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(buildVoucherText(r)).catch(() => {});
      toast('Voucher copiado al portapapeles.');
    });
    document.getElementById('detSendWa')?.addEventListener('click', () => {
      const phone = (r.guestPhone || state.hotel.whatsapp).replace(/\D/g, '');
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(buildVoucherText(r))}`, '_blank', 'noopener');
    });
    document.getElementById('detCancel')?.addEventListener('click', () => {
      r.status = 'cancelada';
      saveState();
      document.getElementById('modalDetail').classList.remove('open');
      renderHeader(); renderRack(); renderReservations();
      toast(`Reserva ${r.id} cancelada y habitación liberada en el Rack.`);
    });
  }

  /* ---- 4. CICLO DEL HUÉSPED ---- */
  function renderLifecycle() {
    const grid = document.getElementById('lifecycleGrid');
    if (!grid) return;
    const sampleGuest = (state.reservations || [])[0] || { guestName: 'Valeria', roomNumber: '101', checkIn: window.conserjeriaIsoOffset(2) };

    grid.innerHTML = (state.lifecycle || []).map((lc, idx) => `
      <article class="lc-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <span class="tag ${lc.channel === 'email' ? 'tag-mail' : 'tag-wa'}">${lc.channel === 'email' ? 'Email' : 'WhatsApp'}</span>
            <span style="font-size:12px;color:var(--text-muted);margin-left:6px;font-weight:700;">${esc(lc.trigger)}</span>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;cursor:pointer;">
            <input type="checkbox" data-lc-toggle="${idx}" ${lc.enabled ? 'checked' : ''} /> Activo
          </label>
        </div>
        <h3 style="margin:0;font-size:16px;">${esc(lc.title)}</h3>
        <textarea data-lc-text="${idx}" style="width:100%;min-height:82px;border:1px solid var(--border-default);background:var(--bg-canvas);border-radius:9px;padding:10px;font-size:13px;">${esc(lc.template)}</textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <small style="color:var(--text-muted);">Variables: {{nombre}}, {{hotel}}, {{habitacion}}, {{checkin}}, {{wifi}}</small>
          <button type="button" class="btn btn-outline btn-sm" data-lc-test="${idx}">Probar envío con ${esc(sampleGuest.guestName.split(' ')[0])}</button>
        </div>
      </article>
    `).join('');
  }

  /* ---- 5. CEREBRO DEL HOTEL ---- */
  function renderBrain() {
    const h = state.hotel;
    document.getElementById('hName').value = h.name || '';
    document.getElementById('hTagline').value = h.tagline || '';
    document.getElementById('hCity').value = h.city || '';
    document.getElementById('hAddress').value = h.address || '';
    document.getElementById('hPhone').value = h.phone || '';
    document.getElementById('hEmail').value = h.email || '';
    document.getElementById('hAlias').value = h.aliasCbu || '';
    document.getElementById('hDepositPct').value = h.depositPct || 30;
    document.getElementById('hCheckIn').value = h.checkIn || '14:00';
    document.getElementById('hCheckOut').value = h.checkOut || '10:30';
    document.getElementById('hLocalGuide').value = h.localGuide || '';
    document.getElementById('hPets').value = h.petsPolicy || '';
    document.getElementById('hPool').value = `${h.poolInfo || ''} ${h.parkingInfo || ''}`.trim();

    const rtBox = document.getElementById('roomTypesEditor');
    if (rtBox) {
      rtBox.innerHTML = (state.roomTypes || []).map((rt, i) => `
        <div style="display:grid;grid-template-columns:1.5fr 1fr 1fr 0.7fr;gap:10px;align-items:end;padding:10px 0;border-bottom:1px solid var(--border-subtle);">
          <div class="field"><label>Categoría</label><input type="text" data-rt-name="${i}" value="${esc(rt.name)}" /></div>
          <div class="field"><label>Tarifa Directa (ARS)</label><input type="number" data-rt-direct="${i}" value="${rt.priceDirect}" /></div>
          <div class="field"><label>Tarifa Booking/OTA (ARS)</label><input type="number" data-rt-ota="${i}" value="${rt.priceOta}" /></div>
          <div class="field"><label>Capacidad</label><input type="number" data-rt-cap="${i}" value="${rt.capacity}" /></div>
        </div>
      `).join('');
    }
  }

  function saveBrain() {
    const h = state.hotel;
    h.name = document.getElementById('hName').value.trim() || h.name;
    h.tagline = document.getElementById('hTagline').value.trim();
    h.city = document.getElementById('hCity').value.trim();
    h.address = document.getElementById('hAddress').value.trim();
    h.phone = document.getElementById('hPhone').value.trim();
    h.email = document.getElementById('hEmail').value.trim();
    h.aliasCbu = document.getElementById('hAlias').value.trim();
    h.depositPct = Number(document.getElementById('hDepositPct').value) || 30;
    h.checkIn = document.getElementById('hCheckIn').value.trim();
    h.checkOut = document.getElementById('hCheckOut').value.trim();
    h.localGuide = document.getElementById('hLocalGuide').value.trim();
    h.petsPolicy = document.getElementById('hPets').value.trim();
    h.poolInfo = document.getElementById('hPool').value.trim();

    (state.roomTypes || []).forEach((rt, i) => {
      const n = document.querySelector(`[data-rt-name="${i}"]`);
      const d = document.querySelector(`[data-rt-direct="${i}"]`);
      const o = document.querySelector(`[data-rt-ota="${i}"]`);
      const c = document.querySelector(`[data-rt-cap="${i}"]`);
      if (n) rt.name = n.value.trim() || rt.name;
      if (d) rt.priceDirect = Number(d.value) || rt.priceDirect;
      if (o) rt.priceOta = Number(o.value) || rt.priceOta;
      if (c) rt.capacity = Number(c.value) || rt.capacity;
    });

    saveState();
    renderHeader();
    toast('Cerebro del hotel guardado · IA y Micro-Web actualizadas al instante.');
  }

  /* ---- 6. MÉTRICAS & AHORRO OTA ---- */
  function renderMetrics() {
    const active = (state.reservations || []).filter((r) => r.status !== 'cancelada');
    const totalRevenue = active.reduce((s, r) => s + (Number(r.total) || 0), 0);
    const totalDeposits = active.reduce((s, r) => s + (Number(r.depositPaid) || 0), 0);
    const totalNights = active.reduce((s, r) => s + nightsBetween(r.checkIn, r.checkOut), 0);
    const adr = totalNights ? Math.round(totalRevenue / totalNights) : 0;
    const otaSaved = Math.round(totalRevenue * ((state.hotel.otaCommissionPct || 17) / 100));
    const roomNightsAvail = (state.rooms || []).length * 10;
    const occPct = roomNightsAvail ? Math.min(100, Math.round((totalNights / roomNightsAvail) * 100)) : 0;

    document.getElementById('metricsKpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Ingresos Directos en Rack</div>
        <div class="kpi-val">${AI.formatARS(totalRevenue)}</div>
        <div class="kpi-sub">Señas cobradas: ${AI.formatARS(totalDeposits)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Comisiones OTA Ahorradas (17%)</div>
        <div class="kpi-val" style="color:var(--accent-pine);">${AI.formatARS(otaSaved)}</div>
        <div class="kpi-sub">0% comisión sobre canal directo</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ocupación Próximos 10 Días</div>
        <div class="kpi-val">${occPct}%</div>
        <div class="kpi-sub">${totalNights} noches vendidas en ${state.rooms.length} hab.</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">ADR (Tarifa Promedio)</div>
        <div class="kpi-val">${AI.formatARS(adr)}</div>
        <div class="kpi-sub">RevPAR: ${AI.formatARS(Math.round(adr * (occPct / 100)))}</div>
      </div>
    `;

    const counts = { whatsapp: 0, email: 0, instagram: 0, web: 0 };
    active.forEach((r) => { counts[r.channel] = (counts[r.channel] || 0) + 1; });
    const maxC = Math.max(1, active.length);
    const labels = [
      ['whatsapp', '💬 WhatsApp Business', 'var(--accent-wa)'],
      ['email', '✉️ Email (reservas@)', 'var(--accent-mail)'],
      ['instagram', '📸 Instagram DM', 'var(--accent-ig)'],
      ['web', '🌐 Micro-Web Directa', 'var(--accent-brass)']
    ];
    document.getElementById('channelBars').innerHTML = labels.map(([k, lbl, col]) => {
      const pct = Math.round(((counts[k] || 0) / maxC) * 100);
      return `<div class="bar-row">
        <div class="bar-label"><span>${lbl}</span><span class="num">${counts[k] || 0} reservas (${pct}%)</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${col};"></div></div>
      </div>`;
    }).join('');

    const totalConvs = (state.conversations || []).length;
    const escalated = (state.conversations || []).filter((c) => c.needsHuman).length;
    const autoRate = totalConvs ? Math.round(((totalConvs - escalated) / totalConvs) * 100) : 100;
    document.getElementById('aiSummaryStats').innerHTML = `
      <div>• <strong>Resolución autónoma IA:</strong> <span class="num">${autoRate}%</span> (${totalConvs - escalated} de ${totalConvs} consultas resueltas sin intervención).</div>
      <div>• <strong>Escalamientos VIP / Grupos activos:</strong> <span class="num">${escalated}</span>.</div>
      <div>• <strong>Tiempo promedio de respuesta:</strong> <span class="num">2.4 segundos</span> (24 hs / 7 días).</div>
      <div>• <strong>Flujos de Ciclo del Huésped activos:</strong> <span class="num">${(state.lifecycle || []).filter((l) => l.enabled).length}</span> automatizaciones.</div>
    `;
  }

  /* ---- New Reservation Modal ---- */
  function openNewReservationModal(prefill) {
    const p = prefill || {};
    document.getElementById('resGuestName').value = p.guestName || '';
    document.getElementById('resChannel').value = p.channel || 'whatsapp';
    document.getElementById('resPhone').value = p.phone || '';
    document.getElementById('resEmail').value = p.email || '';
    document.getElementById('resCheckIn').value = p.checkIn || window.conserjeriaIsoOffset(1);
    document.getElementById('resCheckOut').value = p.checkOut || window.conserjeriaIsoOffset(3);
    document.getElementById('resAdults').value = p.adults || 2;
    document.getElementById('resChildren').value = p.children || 0;
    document.getElementById('resStatus').value = 'prereserva';
    document.getElementById('resNotes').value = p.notes || '';

    const roomSel = document.getElementById('resRoom');
    roomSel.innerHTML = (state.rooms || []).map((rm) => {
      const rt = roomTypeById(rm.typeId);
      return `<option value="${rm.number}">Hab. ${rm.number} — ${rt.name} (${AI.formatARS(rt.priceDirect)}/n)</option>`;
    }).join('');
    if (p.roomNumber) {
      roomSel.value = p.roomNumber;
    } else if (p.preferredType) {
      const match = state.rooms.find((rm) => rm.typeId === p.preferredType);
      if (match) roomSel.value = match.number;
    }

    updateResPricePreview();
    document.getElementById('modalReservation').classList.add('open');
  }

  function updateResPricePreview() {
    const ci = document.getElementById('resCheckIn').value;
    const co = document.getElementById('resCheckOut').value;
    const rmNum = document.getElementById('resRoom').value;
    const room = (state.rooms || []).find((r) => r.number === rmNum);
    const box = document.getElementById('resPricePreview');
    if (!room || !ci || !co || co <= ci) {
      box.textContent = 'Seleccioná una fecha de check-out posterior al check-in.';
      return;
    }
    const overlap = (state.reservations || []).find((r) => r.status !== 'cancelada' && r.roomNumber === rmNum && ci < r.checkOut && r.checkIn < co);
    if (overlap) {
      box.style.background = 'var(--accent-danger-soft)';
      box.style.color = 'var(--accent-danger)';
      box.textContent = `⚠️ Conflicto en el Rack: Hab. ${rmNum} ya está ocupada por ${overlap.guestName} (${overlap.checkIn} a ${overlap.checkOut}).`;
      return;
    }
    const rt = roomTypeById(room.typeId);
    const nights = nightsBetween(ci, co);
    const total = Math.round(rt.priceDirect * AI.activeMultiplier(state) * nights);
    const deposit = Math.round(total * ((state.hotel.depositPct || 30) / 100));
    box.style.background = 'var(--accent-pine-soft)';
    box.style.color = 'var(--accent-pine-ink)';
    box.textContent = `✓ Disponible (${nights} noches) · Total directo: ${AI.formatARS(total)} · Seña ${state.hotel.depositPct}%: ${AI.formatARS(deposit)}`;
  }

  /* ---- Export CSV ---- */
  function exportReservationsCsv() {
    const headers = ['Codigo', 'Huesped', 'Canal', 'Habitacion', 'CheckIn', 'CheckOut', 'TotalARS', 'SenaPagaARS', 'Estado'];
    const lines = [headers.join(',')];
    (state.reservations || []).forEach((r) => {
      lines.push([r.id, `"${r.guestName}"`, r.channel, r.roomNumber, r.checkIn, r.checkOut, r.total, r.depositPaid, r.status].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ConserjerIA_Reservas_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast('Archivo CSV de reservas descargado.');
  }

  /* ---- Global Event Wiring ---- */
  function wireEvents() {
    // View navigation
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Preset switch
    document.getElementById('presetSelect')?.addEventListener('change', (e) => {
      const id = e.target.value;
      if (!window.CONSERJERIA_PRESETS[id]) return;
      state = clone(window.CONSERJERIA_PRESETS[id]);
      activeConvId = state.conversations[0]?.id || null;
      saveState();
      renderHeader();
      switchView(activeView);
      toast(`Preset cargado: ${state.hotel.name}`);
    });

    // Autopilot toggle
    document.getElementById('autopilotToggle')?.addEventListener('click', () => {
      state.hotel.autoPilot = !state.hotel.autoPilot;
      saveState();
      renderHeader();
      toast(state.hotel.autoPilot ? 'Piloto Automático IA activado (responde 24/7).' : 'Modo Copiloto activado (borradores con aprobación).');
    });

    // Night reception theme
    const themeBtn = document.getElementById('appThemeBtn');
    const SVG_MOON = '<svg class="ui-ico" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" fill-opacity="0.18"/></svg>';
    const SVG_SUN = '<svg class="ui-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.2"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
    const syncThemeIcon = () => {
      if (themeBtn) themeBtn.innerHTML = document.documentElement.getAttribute('data-theme') === 'night' ? SVG_SUN : SVG_MOON;
    };
    syncThemeIcon();
    themeBtn?.addEventListener('click', () => {
      const isNight = document.documentElement.getAttribute('data-theme') === 'night';
      if (isNight) document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', 'night');
      try { localStorage.setItem(THEME_KEY, isNight ? 'light' : 'night'); } catch (_) {}
      syncThemeIcon();
    });

    // Inbox filters & selection
    document.getElementById('inboxFilters')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      activeInboxFilter = chip.dataset.ch;
      document.querySelectorAll('#inboxFilters .chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderInbox();
    });

    document.getElementById('inboxList')?.addEventListener('click', (e) => {
      const item = e.target.closest('[data-conv-id]');
      if (!item) return;
      activeConvId = item.dataset.convId;
      const conv = state.conversations.find((c) => c.id === activeConvId);
      if (conv) { conv.unread = false; saveState(); renderHeader(); }
      renderInbox();
    });

    // Simulate incoming query
    document.getElementById('btnSimulateIncoming')?.addEventListener('click', () => {
      document.getElementById('modalSimulate').classList.add('open');
    });
    document.getElementById('simIncomingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ch = document.getElementById('simInChannel').value;
      const guest = document.getElementById('simInGuest').value.trim() || 'Huésped';
      const contact = document.getElementById('simInContact').value.trim() || ch;
      const text = document.getElementById('simInText').value.trim();
      if (!text) return;

      const aiRes = AI.generateReply(text, { state, channel: ch, guestName: guest });
      const now = new Date().toTimeString().slice(0, 5);
      const newConv = {
        id: 'CONV-' + Date.now().toString().slice(-4),
        channel: ch,
        guestName: guest,
        contact,
        subject: text.slice(0, 54) + (text.length > 54 ? '…' : ''),
        intent: aiRes.intentLabel,
        status: aiRes.needsHuman ? 'escalated' : 'ai_replied',
        unread: true,
        needsHuman: aiRes.needsHuman,
        timestamp: 'Recién',
        detected: aiRes.quote || aiRes.parsed,
        messages: [
          { from: 'guest', time: now, text },
          { from: 'ai', time: now, text: aiRes.text }
        ]
      };
      state.conversations.unshift(newConv);
      activeConvId = newConv.id;
      saveState();
      document.getElementById('modalSimulate').classList.remove('open');
      renderHeader();
      renderInbox();
      toast(aiRes.needsHuman ? '⚠️ Consulta escalada a recepción humana.' : `✨ ConserjerIA respondió automáticamente por ${ch}.`);
    });

    // Rack interactions
    document.getElementById('seasonSelector')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-season-id]');
      if (!chip) return;
      (state.seasons || []).forEach((s) => { s.active = s.id === chip.dataset.seasonId; });
      saveState();
      renderRack();
      toast('Regla de temporada actualizada para IA y Micro-Web.');
    });

    document.getElementById('rackContainer')?.addEventListener('click', (e) => {
      const hk = e.target.closest('[data-hk-room]');
      if (hk) {
        const rm = state.rooms.find((x) => x.number === hk.dataset.hkRoom);
        if (rm) {
          rm.housekeeping = rm.housekeeping === 'limpia' ? 'limpieza' : 'limpia';
          saveState();
          renderRack();
          toast(`Hab. ${rm.number}: marcada como ${rm.housekeeping}.`);
        }
        return;
      }
      const resBtn = e.target.closest('[data-open-res]');
      if (resBtn) { openReservationDetail(resBtn.dataset.openRes); return; }
      const freeBtn = e.target.closest('[data-quick-book-room]');
      if (freeBtn) {
        const ci = freeBtn.dataset.quickBookDate;
        openNewReservationModal({
          roomNumber: freeBtn.dataset.quickBookRoom,
          checkIn: ci,
          checkOut: AI.addDays(ci, 2)
        });
      }
    });

    // Reservations filters & actions
    document.getElementById('resFilters')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      activeResFilter = chip.dataset.status;
      document.querySelectorAll('#resFilters .chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderReservations();
    });
    document.getElementById('reservationsTbody')?.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-res]');
      if (openBtn) { openReservationDetail(openBtn.dataset.openRes); return; }
      const waBtn = e.target.closest('[data-wa-voucher]');
      if (waBtn) {
        const r = state.reservations.find((x) => x.id === waBtn.dataset.waVoucher);
        if (r) {
          const phone = (r.guestPhone || state.hotel.whatsapp).replace(/\D/g, '');
          window.open(`https://wa.me/${phone}?text=${encodeURIComponent(buildVoucherText(r))}`, '_blank', 'noopener');
        }
      }
    });

    // New reservation triggers & form
    ['btnNewReservationFromInbox', 'btnRackNewRes', 'btnResNew'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => openNewReservationModal());
    });
    ['resCheckIn', 'resCheckOut', 'resRoom'].forEach((id) => {
      document.getElementById(id)?.addEventListener('change', updateResPricePreview);
    });
    document.getElementById('newResForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ci = document.getElementById('resCheckIn').value;
      const co = document.getElementById('resCheckOut').value;
      const rmNum = document.getElementById('resRoom').value;
      if (co <= ci) { toast('Check-out debe ser posterior al check-in.'); return; }
      const overlap = (state.reservations || []).find((r) => r.status !== 'cancelada' && r.roomNumber === rmNum && ci < r.checkOut && r.checkIn < co);
      if (overlap) { toast(`Habitación ${rmNum} ya ocupada en esas fechas.`); return; }

      const room = state.rooms.find((r) => r.number === rmNum);
      const rt = roomTypeById(room.typeId);
      const nights = nightsBetween(ci, co);
      const total = Math.round(rt.priceDirect * AI.activeMultiplier(state) * nights);
      const status = document.getElementById('resStatus').value;
      const depositPaid = status === 'prereserva' ? 0 : Math.round(total * ((state.hotel.depositPct || 30) / 100));

      const newRes = {
        id: 'RES-' + (2606 + state.reservations.length),
        guestName: document.getElementById('resGuestName').value.trim(),
        guestPhone: document.getElementById('resPhone').value.trim(),
        guestEmail: document.getElementById('resEmail').value.trim(),
        channel: document.getElementById('resChannel').value,
        roomNumber: rmNum,
        typeId: room.typeId,
        checkIn: ci,
        checkOut: co,
        adults: Number(document.getElementById('resAdults').value) || 2,
        children: Number(document.getElementById('resChildren').value) || 0,
        total,
        depositPaid,
        status,
        notes: document.getElementById('resNotes').value.trim()
      };
      state.reservations.unshift(newRes);
      saveState();
      document.getElementById('modalReservation').classList.remove('open');
      renderHeader(); renderRack(); renderReservations();
      toast(`Reserva ${newRes.id} guardada en Hab. ${rmNum}.`);
    });

    // Lifecycle editing
    document.getElementById('lifecycleGrid')?.addEventListener('change', (e) => {
      if (e.target.dataset.lcToggle !== undefined) {
        const idx = Number(e.target.dataset.lcToggle);
        state.lifecycle[idx].enabled = e.target.checked;
        saveState();
        toast(`Automatización ${e.target.checked ? 'activada' : 'pausada'}.`);
      }
      if (e.target.dataset.lcText !== undefined) {
        const idx = Number(e.target.dataset.lcText);
        state.lifecycle[idx].template = e.target.value;
        saveState();
      }
    });
    document.getElementById('lifecycleGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lc-test]');
      if (!btn) return;
      const lc = state.lifecycle[Number(btn.dataset.lcTest)];
      const g = state.reservations[0] || { guestName: 'Valeria', roomNumber: '101', checkIn: window.conserjeriaIsoOffset(2) };
      const txt = lc.template
        .replace(/\{\{nombre\}\}/g, g.guestName.split(' ')[0])
        .replace(/\{\{hotel\}\}/g, state.hotel.name)
        .replace(/\{\{habitacion\}\}/g, g.roomNumber)
        .replace(/\{\{checkin\}\}/g, g.checkIn)
        .replace(/\{\{wifi\}\}/g, `${state.hotel.wifiName} / ${state.hotel.wifiPass}`);
      navigator.clipboard?.writeText(txt).catch(() => {});
      toast(`Vista previa copiada: "${txt.slice(0, 72)}..."`);
    });

    // Brain save & CSV export
    document.getElementById('btnSaveBrain')?.addEventListener('click', saveBrain);
    document.getElementById('btnExportCsv')?.addEventListener('click', exportReservationsCsv);

    // Close modals
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) document.getElementById(closeBtn.dataset.closeModal)?.classList.remove('open');
      if (e.target.classList.contains('modal-backdrop')) e.target.classList.remove('open');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    state = loadState();
    activeConvId = state.conversations[0]?.id || null;
    wireEvents();
    renderHeader();
    renderInbox();
  });
})();
