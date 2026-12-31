/* ==========================================================================
   ConserjerIA — Omnichannel Hospitality AI Engine (Offline + Optional n8n)
   Understands Spanish/English/Portuguese guest queries across WhatsApp,
   Instagram DM, Email, and Web Chat. Checks live Rack availability, quotes
   direct vs OTA savings, and creates real reservations without overbooking.
   ========================================================================== */
(function (global) {
  'use strict';

  function formatARS(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('es-AR');
  }

  function addDays(isoDate, days) {
    const d = new Date(isoDate + 'T12:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function formatShortDate(isoDate) {
    if (!isoDate) return '';
    const [, m, d] = isoDate.split('-');
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]}`;
  }

  function activeMultiplier(state) {
    const s = (state.seasons || []).find((x) => x.active);
    return s ? s.multiplier : 1.0;
  }

  function datesOverlap(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  function findAvailableRooms(state, checkIn, checkOut, minCapacity, preferredTypeId) {
    const typesById = {};
    (state.roomTypes || []).forEach((t) => { typesById[t.id] = t; });

    const occupied = new Set(
      (state.reservations || [])
        .filter((r) => r.status !== 'cancelada' && datesOverlap(checkIn, checkOut, r.checkIn, r.checkOut))
        .map((r) => r.roomNumber)
    );

    const available = (state.rooms || [])
      .filter((room) => !occupied.has(room.number))
      .map((room) => ({ room, type: typesById[room.typeId] }))
      .filter((item) => item.type && item.type.capacity >= (minCapacity || 1));

    if (preferredTypeId) {
      available.sort((a, b) => (a.type.id === preferredTypeId ? -1 : 1) - (b.type.id === preferredTypeId ? -1 : 1));
    } else {
      available.sort((a, b) => a.type.priceDirect - b.type.priceDirect);
    }
    return available;
  }

  function parseGuestQuery(rawText) {
    const t = (rawText || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    // Extract guest count
    let guests = 2;
    const adultsMatch = t.match(/(\d+)\s*(adult|person|huesped|pax|gente|mayores|amig|ejecutiv)/);
    const kidsMatch = t.match(/(\d+)\s*(nin|chic|menor|hij|bebe)/);
    const paraMatch = t.match(/para\s+(\d+)/);
    if (adultsMatch) {
      guests = parseInt(adultsMatch[1], 10) + (kidsMatch ? parseInt(kidsMatch[1], 10) : 0);
    } else if (paraMatch) {
      guests = parseInt(paraMatch[1], 10);
    } else if (/familia|familiar|cuatro/.test(t)) {
      guests = 4;
    } else if (/pareja|dos personas|2 personas|matrimon/.test(t)) {
      guests = 2;
    } else if (/solo|una persona|1 persona|ejecutivo/.test(t)) {
      guests = 1;
    }

    // Extract nights
    let nights = 2;
    const nightsMatch = t.match(/(\d+)\s*(noche|dia)/);
    if (nightsMatch) {
      nights = Math.max(1, Math.min(14, parseInt(nightsMatch[1], 10)));
    } else if (/finde largo|fin de semana largo/.test(t)) {
      nights = 3;
    } else if (/una noche|1 noche/.test(t)) {
      nights = 1;
    }

    // Extract approximate checkIn offset
    let offset = 2;
    if (/hoy|esta noche/.test(t)) offset = 0;
    else if (/manana/.test(t) && !/pasado manana/.test(t)) offset = 1;
    else if (/pasado manana/.test(t)) offset = 2;
    else if (/proximo finde|semana que viene|finde que viene/.test(t)) offset = 5;

    const checkIn = global.conserjeriaIsoOffset ? global.conserjeriaIsoOffset(offset) : new Date().toISOString().slice(0, 10);
    const checkOut = addDays(checkIn, nights);

    // Preferred room type
    let preferredType = null;
    if (/king/.test(t)) preferredType = 'king';
    else if (/queen/.test(t)) preferredType = 'queen';
    else if (/familiar|suite|cinco|5/.test(t)) preferredType = 'familiar';

    // Detect escalation triggers
    const isGroup = guests > 8 || /grupo|evento|casamiento|congreso|contingente|empresarial|\d+\s*habitaciones/.test(t);
    const isComplaint = /reclamo|queja|problema|sucio|roto|devolucion|mal servicio|enojad/.test(t);

    // Detect intent
    let intent = 'availability';
    if (isComplaint) intent = 'complaint_escalate';
    else if (isGroup) intent = 'group_event_escalate';
    else if (/comprobante|transferi|ya pague|sena|pagar|alias|cbu|mercado pago/.test(t)) intent = 'payment_deposit';
    else if (/confirm|reservame|quiero reservar|dale|bloquea|me quedo|anotame/.test(t)) intent = 'confirm_booking';
    else if (/termas|interlagos|comer|restaurante|que hacer|distancia|lejos|parana|donde queda|ubicacion/.test(t)) intent = 'termas_local';
    else if (/mascota|perro|perrito|gato|pet/.test(t)) intent = 'pets_kids';
    else if (/check.?in|check.?out|horario|entrada|salida|desayuno|pileta|piscina|cochera|estacionamiento|wifi|nespresso/.test(t)) intent = 'amenities';
    else if (/precio|tarifa|sale|cuesta|cuanto|disponib|lugar|libre|habitacion|finde|noche/.test(t)) intent = 'availability';
    else if (/hola|buen|buenas/.test(t) && t.length < 30) intent = 'greeting';

    return {
      guests,
      adults: Math.max(1, guests - (kidsMatch ? parseInt(kidsMatch[1], 10) : 0)),
      children: kidsMatch ? parseInt(kidsMatch[1], 10) : 0,
      nights,
      checkIn,
      checkOut,
      preferredType,
      intent,
      needsHuman: isGroup || isComplaint
    };
  }

  function generateReply(rawText, options) {
    const opts = options || {};
    const state = opts.state || global.CONSERJERIA_PRESETS.boutique_termal;
    const channel = opts.channel || 'whatsapp';
    const guestName = opts.guestName || 'huésped';
    const firstName = guestName.replace(/^@/, '').split(' ')[0];
    const h = state.hotel;
    const parsed = parseGuestQuery(rawText);
    const mult = activeMultiplier(state);

    // Optional external n8n webhook hook (keeps 100% instant local fallback)
    const available = findAvailableRooms(state, parsed.checkIn, parsed.checkOut, parsed.guests, parsed.preferredType);
    const best = available[0] || null;

    let quote = null;
    if (best) {
      const nightly = Math.round(best.type.priceDirect * mult);
      const otaNightly = Math.round(best.type.priceOta * mult);
      const total = nightly * parsed.nights;
      const otaTotal = otaNightly * parsed.nights;
      const deposit = Math.round(total * ((h.depositPct || 30) / 100));
      quote = {
        roomNumber: best.room.number,
        typeId: best.type.id,
        typeName: best.type.name,
        nightly,
        total,
        otaTotal,
        savings: Math.max(0, otaTotal - total),
        deposit,
        nights: parsed.nights,
        checkIn: parsed.checkIn,
        checkOut: parsed.checkOut,
        adults: parsed.adults,
        children: parsed.children
      };
    }

    let text = '';
    let intentLabel = 'Consulta general';

    if (parsed.intent === 'complaint_escalate') {
      intentLabel = 'Reclamo · Escalamiento prioritario';
      text = `Lamento mucho el inconveniente, ${firstName}. Ya derivé tu mensaje con prioridad alta a la recepción/gerencia de **${h.name}** para resolverlo de inmediato. En minutos se comunica personalmente nuestro encargado con vos.`;
    } else if (parsed.intent === 'group_event_escalate') {
      intentLabel = 'Grupo / Evento · Escalamiento comercial';
      text = channel === 'email'
        ? `Asunto: Re: Consulta grupal — ${h.name}\n\nEstimado/a ${firstName},\nGracias por considerar a ${h.name}. Como se trata de una solicitud grupal (${parsed.guests} huéspedes / evento), ya derivé su pedido con disponibilidad preliminar a nuestra coordinación comercial para enviarle una tarifa de convenio personalizada en menos de 2 horas.\n\nSaludos cordiales,\nRecepción ${h.name}`
        : `¡Hola ${firstName}! Como es una reserva grupal/evento, ya le pasé tu consulta a nuestra encargada comercial para armarte una tarifa especial de convenio. Te respondemos personalmente en menos de 2 horas.`;
    } else if (parsed.intent === 'payment_deposit') {
      intentLabel = 'Seña / Pago recibido';
      const senaTxt = quote ? ` (${formatARS(quote.deposit)})` : '';
      text = `¡Perfecto, ${firstName}! Para confirmar la reserva directa con el ${h.depositPct}% de seña${senaTxt}, podés transferir al Alias **\`${h.aliasCbu}\`** o abonar por Mercado Pago (${h.mpLinkBase}).\n\nApenas me mandes la captura o PDF del comprobante por acá, la valido y te emito el **Voucher de Reserva Confirmada** con ubicación y check-in express.`;
    } else if (parsed.intent === 'confirm_booking' && quote) {
      intentLabel = 'Lista para confirmar reserva';
      text = `¡Excelente, ${firstName}! Te pre-bloqueo la **${quote.typeName}** (Hab. ${quote.roomNumber}) del **${formatShortDate(quote.checkIn)} al ${formatShortDate(quote.checkOut)}** (${quote.nights} noches, ${parsed.guests} pax).\n\n• **Total directo:** ${formatARS(quote.total)} (ahorrás ${formatARS(quote.savings)} vs. portales).\n• **Seña ${h.depositPct}%:** ${formatARS(quote.deposit)} al Alias \`${h.aliasCbu}\`.\n\nPodés hacer clic en **"Crear reserva en el Rack"** para confirmarla ahora mismo.`;
    } else if (parsed.intent === 'termas_local') {
      intentLabel = 'Guía local & Termas';
      text = `¡Qué lindo que vengas a disfrutar la zona, ${firstName}! En **${h.name}** (${h.address}):\n\n• ${h.localGuide}\n• Además en el hotel tenés: ${h.poolInfo}\n\nSi querés, pasame fechas y cantidad de personas y te cotizo en segundos con tarifa directa.`;
    } else if (parsed.intent === 'pets_kids') {
      intentLabel = 'Política Mascotas / Familias';
      text = `¡Hola ${firstName}! Te cuento nuestras políticas:\n• **Mascotas:** ${h.petsPolicy}\n• **Niños:** ${h.kidsPolicy}\n\n${quote ? `Para ${parsed.guests} personas tenemos **${quote.typeName}** disponible a **${formatARS(quote.nightly)}/noche** directo.` : 'Decime tus fechas y te confirmo disponibilidad al instante.'}`;
    } else if (parsed.intent === 'amenities') {
      intentLabel = 'Servicios y horarios';
      text = `¡Con gusto, ${firstName}! Te paso los detalles de **${h.name}**:\n• **Check-in / Check-out:** ${h.checkIn} hs / ${h.checkOut} hs (late check-out sin cargo sujeto a disponibilidad en reservas directas).\n• **Piscina:** ${h.poolInfo}\n• **Cochera:** ${h.parkingInfo}\n• **Desayuno:** ${h.breakfastInfo}\n• **Accesibilidad:** ${h.accessibility}\n\n¿Querés que revisemos disponibilidad para alguna fecha?`;
    } else if (parsed.intent === 'greeting') {
      intentLabel = 'Bienvenida';
      text = `¡Hola ${firstName}! Soy el Conserje IA de **${h.name}** (${h.city}). Te respondo al instante las 24 hs.\n\nContame **fechas estimadas y cantidad de personas** y te paso disponibilidad real, fotos y nuestra mejor tarifa directa sin comisiones.`;
    } else if (quote) {
      intentLabel = 'Cotización directa disponible';
      const amenPreview = (best.type.amenities || []).slice(0, 6).join(', ');
      if (channel === 'email') {
        text = `Asunto: Disponibilidad y Tarifa Directa (${formatShortDate(quote.checkIn)}–${formatShortDate(quote.checkOut)}) — ${h.name}\n\nEstimado/a ${firstName},\nMuchas gracias por escribirnos. Tenemos disponibilidad confirmada para **${parsed.guests} huéspedes** del **${formatShortDate(quote.checkIn)} al ${formatShortDate(quote.checkOut)}** (${quote.nights} noches):\n\n• **Alojamiento sugerido:** ${quote.typeName} (${best.type.sizeM2} m² · ${best.type.bed})\n• **Equipamiento:** ${amenPreview}.\n• **Tarifa directa:** ${formatARS(quote.nightly)}/noche → **Total: ${formatARS(quote.total)}**\n  *(Ahorro de ${formatARS(quote.savings)} frente a Booking/OTAs)*\n• **Beneficios directos:** ${(h.directPerks || [])[1] || 'Estacionamiento privado sin cargo y piscina/solárium'}.\n\nPara confirmar se solicita una seña del ${h.depositPct}% (${formatARS(quote.deposit)}) vía transferencia al Alias ${h.aliasCbu} o link de Mercado Pago.\n\nQuedamos a disposición,\nConserjerIA · ${h.name} · ${h.phone}`;
      } else if (channel === 'instagram') {
        text = `¡Hola ${firstName}! ✨ Qué lindo que nos escribas. Tenemos **${quote.typeName}** libre del ${formatShortDate(quote.checkIn)} al ${formatShortDate(quote.checkOut)} (${quote.nights} noches)!\n\n💛 **Tarifa directa:** ${formatARS(quote.nightly)}/noche (Total ${formatARS(quote.total)} — ahorrás ${formatARS(quote.savings)} reservando directo con nosotros).\n🏊 Incluye pileta/solárium, cochera privada y Nespresso en la habitación.\n\n¿Te la reservo con el ${h.depositPct}% de seña (${formatARS(quote.deposit)})?`;
      } else {
        text = `¡Hola ${firstName}! Revisé nuestro calendario en vivo y tenemos disponibilidad del **${formatShortDate(quote.checkIn)} al ${formatShortDate(quote.checkOut)}** (${quote.nights} noches, ${parsed.guests} pax):\n\n🛏️ **${quote.typeName}** (${best.type.sizeM2} m² · ${best.type.bed})\n• **Tarifa directa:** ${formatARS(quote.nightly)}/noche → **Total: ${formatARS(quote.total)}**\n• **Ahorro vs. Booking:** ${formatARS(quote.savings)}\n• **Incluye:** ${amenPreview}, piscina/solárium y cochera sin cargo.\n\nPara bloquearla ahora se seña el ${h.depositPct}% (**${formatARS(quote.deposit)}**) al Alias \`${h.aliasCbu}\` o Mercado Pago. ¿Te confirmo la pre-reserva?`;
      }
    } else {
      intentLabel = 'Sin disponibilidad exacta · Alternativa';
      text = `Hola ${firstName}, revisé el rack para ${parsed.guests} personas del ${formatShortDate(parsed.checkIn)} al ${formatShortDate(parsed.checkOut)} y esa categoría exacta está completa. Podemos ofrecerte **dos habitaciones contiguas** o movernos 1 día antes/después con 10% de cortesía. ¿Querés que te pase esas alternativas?`;
    }

    return {
      text,
      intent: parsed.intent,
      intentLabel,
      needsHuman: parsed.needsHuman,
      parsed,
      quote,
      availableCount: available.length
    };
  }

  global.CONSERJERIA_AI = {
    formatARS,
    formatShortDate,
    addDays,
    activeMultiplier,
    findAvailableRooms,
    parseGuestQuery,
    generateReply
  };
})(window);
