/* ==========================================================================
   ConserjerIA — Hotel Presets, Seed Rack, Omnichannel Inbox & Lifecycle Flows
   Inspirado en hoteles boutique termales (estilo Vento Hotel · María Grande)
   ========================================================================== */
(function (global) {
  'use strict';

  function isoDayOffset(offset) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  }

  const HOTEL_PRESETS = {
    boutique_termal: {
      id: 'boutique_termal',
      label: 'Hotel Boutique Termal (Estilo Vento · María Grande)',
      hotel: {
        name: 'Vento Boutique Termal',
        tagline: 'Relax · Naturaleza · Confort',
        city: 'María Grande, Entre Ríos',
        address: 'Av. Argentina 1855, María Grande (CP 3133)',
        phone: '+54 9 343 500-7531',
        whatsapp: '5493435007531',
        instagram: '@vento.hotel.demo',
        email: 'reservas@hotelvento-demo.com.ar',
        googleReviewUrl: 'https://g.page/r/hotel-demo-review',
        checkIn: '14:00',
        checkOut: '10:30',
        directDiscountPct: 15,
        otaCommissionPct: 17,
        depositPct: 30,
        aliasCbu: 'VENTO.HOTEL.ER',
        mpLinkBase: 'https://mpago.la/sena-hotel-demo',
        wifiName: 'Vento_Huespedes_5G',
        wifiPass: 'RelaxTermas2026',
        breakfastInfo: 'Desayuno artesanal opcional servido en habitación o galería de 07:30 a 10:30 (infusiones, café Nespresso, panificados caseros y frutas de estación).',
        parkingInfo: 'Estacionamiento privado cubierto y sin cargo (sujeto a orden de llegada).',
        poolInfo: 'Piscina al aire libre con solárium y reposeras habilitada todo el año, rodeada de jardín.',
        petsPolicy: 'Aceptamos mascotas pequeñas hasta 8 kg con aviso previo (sin cargo extra en habitaciones planta baja).',
        kidsPolicy: 'Menores de 3 años sin cargo compartiendo cama o en practicuna (solicitar al reservar). Espacio de juegos infantiles en el parque.',
        accessibility: 'Rampa de acceso para sillas de ruedas y habitaciones accesibles en planta baja.',
        localGuide: 'A 5 minutos de Termas de María Grande (11 piletas termales y spa), a 7 minutos del Complejo Interlagos (parque acuático y recreación activa) y a 40 minutos de Paraná. Recomendaciones gastronómicas: bodegones locales sobre Av. Argentina y parrilla de campo en ruta 10.',
        directPerks: [
          'Mejor tarifa garantizada (ahorro directo vs. Booking y Despegar)',
          'Early check-in o late check-out sin cargo sujeto a disponibilidad',
          'Upgrade de categoría de cortesía al check-in según ocupación',
          'Atención personalizada 24/7 por WhatsApp antes y durante tu estadía'
        ],
        tone: 'cálido, elegante y hospitalario (español rioplatense cuidado, tratando de vos con calidez boutique)',
        autoPilot: true,
        escalateGroupsOver: 8
      },
      roomTypes: [
        {
          id: 'king',
          name: 'Habitación KING',
          subtitle: 'Ideal parejas · Escapada Termal',
          capacity: 2,
          sizeM2: 45,
          bed: '1 Sommier King Size',
          view: 'Balcón con vista a la ciudad / jardín',
          priceDirect: 180000,
          priceOta: 215000,
          image: 'room-king.jpg',
          amenities: ['Aire frío/calor', 'Balcón privado', 'Cafetera Nespresso', 'Frigobar', 'Pava eléctrica', 'Caja fuerte', 'Escritorio', 'Wi-Fi alta velocidad', 'TV satelital', 'Telefonía IP', 'Ropa de cama premium', 'Secador de pelo']
        },
        {
          id: 'queen',
          name: 'Habitación QUEEN Doble',
          subtitle: 'Familias o amigos · 4 huéspedes',
          capacity: 4,
          sizeM2: 45,
          bed: '2 Sommiers Queen Size',
          view: 'Balcón con vista al patio / solárium',
          priceDirect: 220000,
          priceOta: 262000,
          image: 'room-queen.jpg',
          amenities: ['Aire frío/calor', 'Balcón amplio', 'Cafetera Nespresso', 'Frigobar', 'Pava eléctrica', 'Caja fuerte', 'Escritorio', 'Wi-Fi alta velocidad', 'TV satelital', 'Telefonía IP', 'Ropa de cama premium', 'Secador de pelo']
        },
        {
          id: 'familiar',
          name: 'Suite Familiar Termal',
          subtitle: 'Espacio superior · Hasta 5 huéspedes',
          capacity: 5,
          sizeM2: 58,
          bed: '1 King Size + 2 Individuales + Sofá cama',
          view: 'Terraza privada con vista a piscina',
          priceDirect: 265000,
          priceOta: 315000,
          image: 'hotel-pool.jpg',
          amenities: ['Aire frío/calor', 'Terraza privada', 'Batas termales incluidas', 'Cafetera Nespresso', 'Frigobar XL', 'Pava eléctrica', 'Caja fuerte', 'Wi-Fi alta velocidad', 'Smart TV 55"', 'Ropa de cama premium']
        }
      ],
      rooms: [
        { number: '101', typeId: 'king', floor: 'PB', housekeeping: 'limpia' },
        { number: '102', typeId: 'king', floor: 'PB', housekeeping: 'limpia' },
        { number: '103', typeId: 'king', floor: '1° Piso', housekeeping: 'limpieza' },
        { number: '201', typeId: 'queen', floor: '1° Piso', housekeeping: 'limpia' },
        { number: '202', typeId: 'queen', floor: '1° Piso', housekeeping: 'limpia' },
        { number: '203', typeId: 'queen', floor: '2° Piso', housekeeping: 'limpia' },
        { number: '301', typeId: 'familiar', floor: '2° Piso', housekeeping: 'limpia' },
        { number: '302', typeId: 'familiar', floor: '2° Piso', housekeeping: 'limpia' }
      ],
      seasons: [
        { id: 'base', name: 'Tarifa Directa Estándar', multiplier: 1.0, active: true, note: 'Lunes a jueves / temporada media' },
        { id: 'finde', name: 'Finde Largo / Escapada Termal', multiplier: 1.15, active: false, note: '+15% viernes a domingo y feriados' },
        { id: 'promo3x2', name: 'Promo 3×2 Noches (Dom a Jue)', multiplier: 0.85, active: false, note: '15% OFF para estadías de 3+ noches' }
      ],
      reservations: [
        {
          id: 'RES-2601',
          guestName: 'Luciana Fernández',
          guestEmail: 'luciana.f@gmail.com',
          guestPhone: '+54 9 341 512-8840',
          channel: 'whatsapp',
          roomNumber: '101',
          typeId: 'king',
          checkIn: isoDayOffset(-1),
          checkOut: isoDayOffset(2),
          adults: 2,
          children: 0,
          total: 540000,
          depositPaid: 162000,
          status: 'checkin',
          notes: 'Aniversario · pidió late check-out y recomendación de termas.'
        },
        {
          id: 'RES-2602',
          guestName: 'Martín Salgado',
          guestEmail: 'msalgado@estudio.com.ar',
          guestPhone: '+54 9 11 4988-2210',
          channel: 'email',
          roomNumber: '201',
          typeId: 'queen',
          checkIn: isoDayOffset(0),
          checkOut: isoDayOffset(3),
          adults: 2,
          children: 2,
          total: 660000,
          depositPaid: 198000,
          status: 'confirmada',
          notes: 'Viaja desde CABA · solicita practicuna.'
        },
        {
          id: 'RES-2603',
          guestName: 'Camila Pereyra',
          guestEmail: 'cami.pereyra@hotmail.com',
          guestPhone: '+54 9 342 409-3319',
          channel: 'instagram',
          roomNumber: '102',
          typeId: 'king',
          checkIn: isoDayOffset(2),
          checkOut: isoDayOffset(4),
          adults: 2,
          children: 0,
          total: 360000,
          depositPaid: 0,
          status: 'prereserva',
          notes: 'Consultó por reel de piscina · esperando transferencia seña 30%.'
        },
        {
          id: 'RES-2604',
          guestName: 'Flia. Gómez-Ríos',
          guestEmail: 'jgomez@agroer.com.ar',
          guestPhone: '+54 9 343 465-1102',
          channel: 'whatsapp',
          roomNumber: '301',
          typeId: 'familiar',
          checkIn: isoDayOffset(1),
          checkOut: isoDayOffset(4),
          adults: 3,
          children: 2,
          total: 795000,
          depositPaid: 238500,
          status: 'confirmada',
          notes: 'Vienen a Interlagos + Termas.'
        },
        {
          id: 'RES-2605',
          guestName: 'Sebastián Kloss',
          guestEmail: 'skloss@gmail.com',
          guestPhone: '+54 9 343 511-9024',
          channel: 'web',
          roomNumber: '202',
          typeId: 'queen',
          checkIn: isoDayOffset(4),
          checkOut: isoDayOffset(7),
          adults: 4,
          children: 0,
          total: 660000,
          depositPaid: 198000,
          status: 'confirmada',
          notes: 'Reserva directa desde micro-web con 15% ahorro vs OTA.'
        }
      ],
      conversations: [
        {
          id: 'CONV-1',
          channel: 'whatsapp',
          guestName: 'Valeria Benítez',
          contact: '+54 9 341 612-4490',
          subject: 'Consulta escapada termal (2 adultos)',
          intent: 'Cotización y reserva',
          status: 'ai_replied',
          unread: true,
          needsHuman: false,
          timestamp: 'Hace 4 min',
          detected: { adults: 2, children: 0, nights: 2, typeId: 'king', checkIn: isoDayOffset(2), checkOut: isoDayOffset(4) },
          messages: [
            { from: 'guest', time: '22:14', text: 'Hola! Buenas noches, tienen disponibilidad para 2 personas entrando pasado mañana por 2 noches? Queremos ir a las termas de María Grande. Cuánto sale y cómo se reserva?' },
            { from: 'ai', time: '22:14', text: '¡Buenas noches, Valeria! Qué lindo plan de termas. Tenemos disponibilidad en nuestra **Habitación KING** (45 m², Sommier King, balcón, Nespresso y cochera privada sin cargo) para 2 noches.\n\n• **Tarifa directa:** $180.000/noche → **Total 2 noches: $360.000** (te ahorrás $70.000 frente a Booking).\n• Incluye piscina/solárium y late check-out sujeto a disponibilidad.\n• Estamos a solo 5 minutos de las Termas.\n\nPara confirmar se seña el 30% ($108.000) por Alias `VENTO.HOTEL.ER` o Mercado Pago. ¿Te bloqueo la habitación ahora?' }
          ]
        },
        {
          id: 'CONV-2',
          channel: 'email',
          guestName: 'Dr. Ricardo M. Torres',
          contact: 'rtorres@clinicasantafe.com.ar',
          subject: 'Consulta disponibilidad y tarifa familiar (4 personas - 3 noches)',
          intent: 'Presupuesto Email',
          status: 'pending_review',
          unread: true,
          needsHuman: false,
          timestamp: 'Hace 18 min',
          detected: { adults: 2, children: 2, nights: 3, typeId: 'queen', checkIn: isoDayOffset(3), checkOut: isoDayOffset(6) },
          messages: [
            { from: 'guest', time: '21:58', text: 'Estimados,\nLes escribo para consultar disponibilidad para 2 adultos y 2 niños (6 y 9 años) por 3 noches a partir de dentro de 3 días. Quisiéramos saber si cuentan con estacionamiento privado, pileta y factura A.\nMuchas gracias, Ricardo Torres.' },
            { from: 'ai', time: '21:58', text: 'Asunto: Re: Consulta disponibilidad y tarifa familiar — Vento Boutique Termal\n\nEstimado Ricardo,\nMuchas gracias por contactarnos. Nos encantará recibirlos junto a su familia en María Grande.\n\nTenemos disponibilidad en **Habitación QUEEN Doble** (45 m², dos sommiers Queen Size, balcón, cafetera Nespresso, frigobar y Wi-Fi):\n• **Tarifa directa:** $220.000/noche × 3 noches = **$660.000** (seña 30%: $198.000).\n• **Servicios incluidos:** Estacionamiento privado gratuito, piscina con solárium y sector de juegos infantiles.\n• **Facturación:** Emitimos Factura A o B al check-in.\n\nRespondiendo este mail con sus datos de DNI bloqueamos la reserva al instante.\nSaludos cordiales,\nConserjerIA · Recepción Vento Boutique Termal' }
          ]
        },
        {
          id: 'CONV-3',
          channel: 'instagram',
          guestName: '@sofi.viajes.er',
          contact: 'Instagram DM · @sofi.viajes.er',
          subject: 'DM desde historia de la piscina',
          intent: 'Consulta rápida + mascotas',
          status: 'ai_replied',
          unread: false,
          needsHuman: false,
          timestamp: 'Hace 42 min',
          detected: { adults: 2, children: 0, nights: 2, typeId: 'king', checkIn: isoDayOffset(5), checkOut: isoDayOffset(7) },
          messages: [
            { from: 'guest', time: '21:30', text: 'Hola!! Qué hermoso lugar 😍 aceptan perrito chiquito? y tienen algo para el próximo finde?' },
            { from: 'ai', time: '21:30', text: '¡Hola Sofi! Gracias por el mensajito ✨ Sí, aceptamos mascotas pequeñas hasta 8 kg sin cargo en habitaciones de planta baja.\n\nPara el próximo finde tenemos **Habitación KING** disponible a **$180.000/noche** con cochera y pileta incluidas. ¿Querés que te pase el link de reserva directa para asegurarla?' }
          ]
        },
        {
          id: 'CONV-4',
          channel: 'email',
          guestName: 'Eventos Corporativos Litoral',
          contact: 'coordinacion@litoraleventos.com.ar',
          subject: 'Bloqueo de 6 habitaciones para encuentro empresarial (14 personas)',
          intent: 'Grupo corporativo · Escalamiento',
          status: 'escalated',
          unread: true,
          needsHuman: true,
          timestamp: 'Hace 1 h',
          detected: { adults: 14, children: 0, nights: 2, typeId: 'king', checkIn: isoDayOffset(8), checkOut: isoDayOffset(10) },
          messages: [
            { from: 'guest', time: '20:45', text: 'Buenas tardes, necesitamos cotización corporativa para bloquear 6 habitaciones (14 ejecutivos) por 2 noches el mes que viene, incluyendo coffee break y tarifa de convenio.' },
            { from: 'ai', time: '20:45', text: '⚠️ [Escalamiento automático a Recepción / Gerencia]\nDetecté un grupo corporativo de 14 personas (> 8 pax). Ya envié acuse de recibo amable al cliente avisando que nuestra responsable comercial responde en menos de 2 horas con tarifa de convenio, y verifiqué que tenemos 6 habitaciones disponibles para esas fechas.' }
          ]
        }
      ],
      lifecycle: [
        { id: 'lc_confirm', trigger: 'Al recibir seña 30%', channel: 'whatsapp', enabled: true, title: 'Confirmación + Voucher Digital', template: '¡Reserva confirmada, {{nombre}}! 🎉 Te esperamos el {{checkin}} desde las 14:00 en {{hotel}}. Habitación {{habitacion}}. Ubicación y check-in express en el link.' },
        { id: 'lc_pre48', trigger: '48 hs antes del Check-in', channel: 'whatsapp', enabled: true, title: 'Pre-Check-in + Mapa + Clima', template: '¡Faltan 48 hs para tu escapada a María Grande, {{nombre}}! 🌿 Podés adelantar foto del DNI por acá para entrar directo a tu habitación. Wi-Fi: {{wifi}}.' },
        { id: 'lc_inhouse', trigger: 'Día 1 · 18:00 hs', channel: 'whatsapp', enabled: true, title: 'Conserje en Estadía (Upselling Termas)', template: '¡Hola {{nombre}}! ¿Cómo encontraron la habitación? Si necesitás toallas extra, batas para las Termas o recomendaciones para cenar hoy, respondé este mensaje.' },
        { id: 'lc_review', trigger: '24 hs post Check-out', channel: 'email', enabled: true, title: 'Encuesta & Reseña Google Maps', template: '¡Gracias por elegir {{hotel}}, {{nombre}}! Si disfrutaste tu estadía, nos ayuda muchísimo una reseña de 30 segundos en Google Maps ⭐ + 10% OFF en tu próxima escapada directa.' }
      ]
    },

    cabanas_termas: {
      id: 'cabanas_termas',
      label: 'Complejo de Cabañas & Spa Termal',
      hotel: {
        name: 'Cabañas Monte Termal',
        tagline: 'Bosque · Silencio · Parrilla Privada',
        city: 'María Grande / Federación, Entre Ríos',
        address: 'Ruta Prov. 10 Km 32, Zona Termas',
        phone: '+54 9 343 512-4090',
        whatsapp: '5493435124090',
        instagram: '@cabanas.montetermal',
        email: 'hola@montetermal.com.ar',
        googleReviewUrl: 'https://g.page/r/cabanas-demo',
        checkIn: '13:00',
        checkOut: '10:00',
        directDiscountPct: 15,
        otaCommissionPct: 16,
        depositPct: 30,
        aliasCbu: 'MONTE.TERMAL.CAB',
        mpLinkBase: 'https://mpago.la/sena-cabanas-demo',
        wifiName: 'MonteTermal_Fibra',
        wifiPass: 'Bosque2026',
        breakfastInfo: 'Canasta de desayuno seco y panificados artesanales entregada cada mañana en tu cabaña.',
        parkingInfo: 'Cochera cubierta individual junto a cada cabaña.',
        poolInfo: 'Piscina climatizada descubierta y parque arbolado de 2 hectáreas.',
        petsPolicy: 'Pet-friendly sin cargo con parque cerrado.',
        kidsPolicy: 'Juegos de madera, metegol y bicicletas sin cargo.',
        accessibility: 'Cabañas en planta baja sin escalones.',
        localGuide: 'A 800 metros del acceso principal a las Termas y frente a senderos rurales.',
        directPerks: [
          '15% OFF reservando directo por WhatsApp o Web',
          'Leña de cortesía para la primera noche de asado',
          'Late check-out domingo hasta las 17 hs sin cargo (sujeto a disponibilidad)'
        ],
        tone: 'cercano, relajado y natural',
        autoPilot: true,
        escalateGroupsOver: 10
      },
      roomTypes: [
        { id: 'cab2', name: 'Cabaña Pareja (2 pax)', subtitle: 'Parrilla individual + galería', capacity: 2, sizeM2: 40, bed: '1 King Size', view: 'Parque arbolado', priceDirect: 135000, priceOta: 160000, image: 'room-king.jpg', amenities: ['Cocina equipada', 'Parrilla privada', 'Cochera cubierta', 'AC frío/calor', 'Wi-Fi Fibra', 'Smart TV'] },
        { id: 'cab4', name: 'Cabaña Familiar (4 pax)', subtitle: '2 ambientes + deck', capacity: 4, sizeM2: 56, bed: '1 Queen + 2 Individuales', view: 'Vista piscina', priceDirect: 175000, priceOta: 208000, image: 'room-queen.jpg', amenities: ['Cocina completa', 'Parrilla privada', 'Cochera cubierta', 'AC frío/calor', 'Wi-Fi Fibra', 'Smart TV'] },
        { id: 'cab6', name: 'Cabaña Premium Hidromasaje (6 pax)', subtitle: 'Hidromasaje privado + hogar', capacity: 6, sizeM2: 75, bed: '2 Queen + 2 Individuales', view: 'Bosque nativo', priceDirect: 235000, priceOta: 280000, image: 'hotel-pool.jpg', amenities: ['Hidromasaje', 'Hogar a leña', 'Cocina completa', 'Parrilla privada', 'Cochera doble', 'Wi-Fi Fibra'] }
      ],
      rooms: [
        { number: 'C-01', typeId: 'cab2', floor: 'Parque', housekeeping: 'limpia' },
        { number: 'C-02', typeId: 'cab2', floor: 'Parque', housekeeping: 'limpia' },
        { number: 'C-03', typeId: 'cab4', floor: 'Piscina', housekeeping: 'limpia' },
        { number: 'C-04', typeId: 'cab4', floor: 'Piscina', housekeeping: 'limpieza' },
        { number: 'C-05', typeId: 'cab6', floor: 'Bosque', housekeeping: 'limpia' }
      ],
      seasons: [
        { id: 'base', name: 'Temporada Media', multiplier: 1.0, active: true, note: 'Tarifa estándar' },
        { id: 'finde', name: 'Finde Largo', multiplier: 1.2, active: false, note: '+20% feriados' }
      ],
      reservations: [
        { id: 'CAB-101', guestName: 'Diego Morales', guestEmail: 'diego@mail.com', guestPhone: '+54 9 343 444-1200', channel: 'whatsapp', roomNumber: 'C-01', typeId: 'cab2', checkIn: isoDayOffset(0), checkOut: isoDayOffset(3), adults: 2, children: 0, total: 405000, depositPaid: 121500, status: 'checkin', notes: 'Viene con mascota pequeña.' },
        { id: 'CAB-102', guestName: 'Laura Méndez', guestEmail: 'laura@mail.com', guestPhone: '+54 9 342 501-9910', channel: 'instagram', roomNumber: 'C-03', typeId: 'cab4', checkIn: isoDayOffset(1), checkOut: isoDayOffset(4), adults: 2, children: 2, total: 525000, depositPaid: 157500, status: 'confirmada', notes: 'Pidió late check-out.' }
      ],
      conversations: [
        {
          id: 'CONV-C1', channel: 'whatsapp', guestName: 'Federico Ruiz', contact: '+54 9 341 555-3210',
          subject: 'Consulta cabaña con parrilla para 4', intent: 'Cotización y reserva', status: 'ai_replied', unread: true, needsHuman: false, timestamp: 'Hace 7 min',
          detected: { adults: 4, children: 0, nights: 2, typeId: 'cab4', checkIn: isoDayOffset(2), checkOut: isoDayOffset(4) },
          messages: [
            { from: 'guest', time: '20:10', text: 'Hola! Tienen cabaña para 4 con parrilla para 2 noches esta semana?' },
            { from: 'ai', time: '20:10', text: '¡Hola Federico! Sí, tenemos **Cabaña Familiar (4 pax)** con parrilla privada y cochera cubierta a **$175.000/noche** (2 noches: $350.000, con leña de cortesía). ¿Te paso el Alias para reservar con el 30%?' }
          ]
        }
      ],
      lifecycle: [
        { id: 'lc_confirm', trigger: 'Al recibir seña 30%', channel: 'whatsapp', enabled: true, title: 'Voucher + Ubicación GPS', template: '¡Confirmada tu cabaña {{habitacion}} en {{hotel}}, {{nombre}}! Te esperamos desde las 13:00.' },
        { id: 'lc_review', trigger: '24 hs post Check-out', channel: 'whatsapp', enabled: true, title: 'Reseña Google Maps', template: '¡Gracias por visitarnos, {{nombre}}! Dejanos tu reseña en Google y sumá 15% OFF para tu próxima vuelta.' }
      ]
    },

    posada_urbana: {
      id: 'posada_urbana',
      label: 'Apart Hotel / Posada Urbana (Paraná · Santa Fe)',
      hotel: {
        name: 'Barrancas Apart Boutique',
        tagline: 'Vista al Río · Diseño · Estadías Ejecutivas',
        city: 'Paraná, Entre Ríos',
        address: 'Av. Laurencena 420, Costanera Paraná',
        phone: '+54 9 343 490-2211',
        whatsapp: '5493434902211',
        instagram: '@barrancas.apart',
        email: 'recepcion@barrancasapart.com.ar',
        googleReviewUrl: 'https://g.page/r/barrancas-demo',
        checkIn: '14:00',
        checkOut: '11:00',
        directDiscountPct: 12,
        otaCommissionPct: 18,
        depositPct: 30,
        aliasCbu: 'BARRANCAS.APART',
        mpLinkBase: 'https://mpago.la/sena-apart-demo',
        wifiName: 'Barrancas_Work_300MB',
        wifiPass: 'RioParana26',
        breakfastInfo: 'Desayuno buffet continental en terraza panorámica de 07:00 a 10:30 incluido en todas las tarifas.',
        parkingInfo: 'Cochera subterránea con portón automático.',
        poolInfo: 'Solárium en rooftop con vista al Río Paraná.',
        petsPolicy: 'No se admiten mascotas.',
        kidsPolicy: 'Menores de 4 años sin cargo.',
        accessibility: 'Ascensor panorámico y accesos sin barreras.',
        localGuide: 'Frente al Parque Urquiza y Costanera Baja, a 5 minutos del centro comercial y Centro Provincial de Convenciones.',
        directPerks: ['Desayuno panorámico incluido', 'Wi-Fi 300 MB simétrico ideal trabajo remoto', 'Factura A inmediata para empresas'],
        tone: 'ejecutivo, ágil y cordial',
        autoPilot: true,
        escalateGroupsOver: 8
      },
      roomTypes: [
        { id: 'studio', name: 'Studio Ejecutivo', subtitle: 'Corporativo · 2 huéspedes', capacity: 2, sizeM2: 34, bed: '1 King o 2 Twin', view: 'Vista ciudad', priceDirect: 125000, priceOta: 152000, image: 'room-king.jpg', amenities: ['Escritorio ergonómico', 'Wi-Fi 300 MB', 'Cafetera Nespresso', 'Kitchenette', 'Cochera', 'Desayuno'] },
        { id: 'suite_rio', name: 'Apart Suite Río (4 pax)', subtitle: 'Balcón al Paraná', capacity: 4, sizeM2: 52, bed: '1 King + Sofá cama doble', view: 'Vista al Río Paraná', priceDirect: 178000, priceOta: 215000, image: 'room-queen.jpg', amenities: ['Balcón al río', 'Living comedor', 'Wi-Fi 300 MB', 'Cafetera Nespresso', 'Cochera', 'Desayuno'] }
      ],
      rooms: [
        { number: '401', typeId: 'studio', floor: '4° Piso', housekeeping: 'limpia' },
        { number: '402', typeId: 'studio', floor: '4° Piso', housekeeping: 'limpia' },
        { number: '501', typeId: 'suite_rio', floor: '5° Piso', housekeeping: 'limpia' },
        { number: '502', typeId: 'suite_rio', floor: '5° Piso', housekeeping: 'limpia' }
      ],
      seasons: [
        { id: 'base', name: 'Tarifa Corporativa Directa', multiplier: 1.0, active: true, note: 'Estándar' },
        { id: 'congreso', name: 'Congresos & Eventos CPC', multiplier: 1.25, active: false, note: '+25% alta demanda' }
      ],
      reservations: [
        { id: 'APT-301', guestName: 'Ing. Pablo Romero', guestEmail: 'promero@tech.com', guestPhone: '+54 9 11 5000-1122', channel: 'email', roomNumber: '401', typeId: 'studio', checkIn: isoDayOffset(0), checkOut: isoDayOffset(2), adults: 1, children: 0, total: 250000, depositPaid: 250000, status: 'checkin', notes: 'Requiere Factura A.' }
      ],
      conversations: [
        {
          id: 'CONV-P1', channel: 'email', guestName: 'Estudio Contable del Litoral', contact: 'adm@estudiolitoral.com.ar',
          subject: 'Reserva 2 noches ejecutivo + Factura A', intent: 'Presupuesto Email', status: 'ai_replied', unread: true, needsHuman: false, timestamp: 'Hace 12 min',
          detected: { adults: 1, children: 0, nights: 2, typeId: 'studio', checkIn: isoDayOffset(1), checkOut: isoDayOffset(3) },
          messages: [
            { from: 'guest', time: '18:30', text: 'Hola, necesito un Studio para mañana por 2 noches con cochera y Factura A.' },
            { from: 'ai', time: '18:30', text: 'Estimados, tenemos **Studio Ejecutivo** disponible ($125.000/noche, total $250.000 con desayuno, cochera subterránea y Factura A inmediata). ¿Confirmamos a nombre de qué pasajero?' }
          ]
        }
      ],
      lifecycle: [
        { id: 'lc_confirm', trigger: 'Al confirmar reserva', channel: 'email', enabled: true, title: 'Confirmación + Facturación', template: 'Reserva confirmada en {{hotel}}. Check-in 14:00, cochera incluida.' }
      ]
    }
  };

  global.CONSERJERIA_PRESETS = HOTEL_PRESETS;
  global.conserjeriaIsoOffset = isoDayOffset;
})(window);
