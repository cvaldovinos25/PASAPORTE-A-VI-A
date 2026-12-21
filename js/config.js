/* Configuración del Pasaporte a Viña. Edita solo este archivo. */
window.PV = {
  VERSION: '15',
  /* URL del Apps Script (Implementar > Aplicación web > URL que termina en /exec).
     Vacía = modo local: todo queda solo en el teléfono (sirve para probar). */
  URL: 'https://script.google.com/macros/s/AKfycbz6xLSXl7pXLmIdIuPXUO_3akw0IhMSyGquKmo260sunMyNDbSiJUekuUB-Uq3Inu8N/exec',
  /* Clave del enlace de pruebas: abre el sitio con ?prueba=CLAVE y permite marcar actividades a mano.
     CÁMBIALA antes del lanzamiento. */
  CLAVE_PRUEBA: 'pasaporte-prueba',
  FESTIVAL: 'Festival de Viña 2027',
  CIERRE: '19 de febrero',
  /* Cada marca da 1 SELLO al completar 3 actividades, en este orden: 1) juego virtual, 2) historia en redes, 3) compra sobre $5.000 en esa marca (la ULTIMA).
     Los 3 stickers de la marca se entregan en caja al hacer la compra. */
  AVISO: 'Juega el juego virtual y sube tu historia. Al realizar la compra te entregarán los 3 stickers que desbloquean el sello de la marca.',
  MONTO_COMPRA: '$5.000',
  TIPOS: {
    juego: { nombre: 'Juego virtual' },
    social: { nombre: 'Historia en redes' },
    compra: { nombre: 'Compra sobre $5.000' }
  },
  MARCAS: [
    { id: 'ogx', nombre: 'OGX', color: '#7B5CFF', tag: 'Tu look de Quinta', desde: '10 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de OGX', desc: 'Paso 1. Juega el juego virtual de OGX. Aquí aún no recibes sticker: los 3 stickers de la marca te los entregan al hacer la compra (paso 3).', url: '' },
        social: { titulo: 'Sube una historia con OGX', desc: 'Paso 2. Sube una historia a tus redes con OGX y guárdala: la muestras en caja al comprar. Aquí aún no recibes sticker: te lo entregan con la compra (paso 3).', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en OGX', desc: 'Paso 3, la última actividad. Compra sobre $5.000 en OGX en Salcobrand, muestra que jugaste y subiste tu historia, y en caja te entregan los 3 stickers que desbloquean el sello de OGX. Pégalos en tu pasaporte y escanéalos con la cámara.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '17 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cluny', desc: 'Paso 1. Juega el juego virtual de Cluny. Aquí aún no recibes sticker: los 3 stickers de la marca te los entregan al hacer la compra (paso 3).', url: '' },
        social: { titulo: 'Sube una historia con Cluny', desc: 'Paso 2. Sube una historia a tus redes con Cluny y guárdala: la muestras en caja al comprar. Aquí aún no recibes sticker: te lo entregan con la compra (paso 3).', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cluny', desc: 'Paso 3, la última actividad. Compra sobre $5.000 en Cluny en Salcobrand, muestra que jugaste y subiste tu historia, y en caja te entregan los 3 stickers que desbloquean el sello de Cluny. Pégalos en tu pasaporte y escanéalos con la cámara.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '24 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Mossy', desc: 'Paso 1. Juega el juego virtual de Mossy. Aquí aún no recibes sticker: los 3 stickers de la marca te los entregan al hacer la compra (paso 3).', url: '' },
        social: { titulo: 'Sube una historia con Mossy', desc: 'Paso 2. Sube una historia a tus redes con Mossy y guárdala: la muestras en caja al comprar. Aquí aún no recibes sticker: te lo entregan con la compra (paso 3).', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Mossy', desc: 'Paso 3, la última actividad. Compra sobre $5.000 en Mossy en Salcobrand, muestra que jugaste y subiste tu historia, y en caja te entregan los 3 stickers que desbloquean el sello de Mossy. Pégalos en tu pasaporte y escanéalos con la cámara.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '31 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cacao Butter', desc: 'Paso 1. Juega el juego virtual de Cacao Butter. Aquí aún no recibes sticker: los 3 stickers de la marca te los entregan al hacer la compra (paso 3).', url: '' },
        social: { titulo: 'Sube una historia con Cacao Butter', desc: 'Paso 2. Sube una historia a tus redes con Cacao Butter y guárdala: la muestras en caja al comprar. Aquí aún no recibes sticker: te lo entregan con la compra (paso 3).', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cacao Butter', desc: 'Paso 3, la última actividad. Compra sobre $5.000 en Cacao Butter en Salcobrand, muestra que jugaste y subiste tu historia, y en caja te entregan los 3 stickers que desbloquean el sello de Cacao Butter. Pégalos en tu pasaporte y escanéalos con la cámara.', url: '' } } }
  ],
  /* Página del pasaporte (marcador de realidad aumentada). Compílala en tools/compilar.html y guarda el .mind en targets/.
     sellos: posición de cada sello como fracción de la página (x, y desde la esquina superior izquierda) y giro en grados,
     en el mismo orden de MARCAS. tamano: ancho del sello como fracción del ancho de la página. */
  PAGINA: {
    mind: 'targets/pasaporte-y-stickers.mind', /* objetivo 0 = página; 1 a 12 = stickers en el orden de STICKERS */ ancho: 1472, alto: 940, tamano: .14, fondoSello: true, /* disco blanco bajo el sello para que se lea sobre cualquier arte; pon false si la zona es clara */
    sellos: [{ x: .111, y: .361, r: -4 }, { x: .111, y: .733, r: 4 }, { x: .611, y: .361, r: 5 }, { x: .611, y: .733, r: -5 }]
  },
  /* Stickers redondos (uno por actividad): la cámara los reconoce por su diseño, sin QR. Orden = objetivos 1 a 12 del .mind (tools/gen_stickers.py). */
  STICKERS: ['ogx-juego', 'ogx-social', 'ogx-compra', 'cluny-juego', 'cluny-social', 'cluny-compra', 'mossy-juego', 'mossy-social', 'mossy-compra', 'cacao-juego', 'cacao-social', 'cacao-compra'],
  STICKER_MS: 1000, /* tiempo que debe verse el sticker antes de validarlo */
  /* Preguntas frecuentes (seccion Ayuda en Inicio). Editable: [pregunta, respuesta]. */
  FAQ: [
    ['¿Cómo consigo un sello?', 'Cada marca entrega 1 sello. Juega el juego virtual, sube una historia en redes con la marca y, por último, compra sobre $5.000 en esa marca. Al realizar la compra te entregan los 3 stickers que desbloquean el sello.'],
    ['¿Cuándo me entregan los stickers?', 'Solo al hacer la compra, en caja. Por eso la compra es la última actividad de cada marca. Muestra en caja que jugaste y que subiste tu historia.'],
    ['¿Cómo escaneo mis stickers?', 'Pega los 3 stickers en su espacio del pasaporte, abre la pestaña Escanear y apunta la cámara al pasaporte abierto, con buena luz y sin reflejos. Mantén el teléfono quieto cerca de un segundo.'],
    ['El sello no aparece sobre mi pasaporte', 'Revisa que tengas los 3 stickers de esa marca escaneados (Marcas muestra el avance). Si ya están, aleja un poco el teléfono para que se vea la página completa y evita sombras sobre el papel.'],
    ['La cámara no se activa', 'Acepta el permiso de cámara cuando el navegador lo pida. Si lo rechazaste, actívalo en los ajustes del sitio. Si abriste el enlace desde Instagram, WhatsApp o TikTok, ábrelo en Chrome o Safari.'],
    ['¿Puedo escanear dos veces el mismo sticker?', 'No. Cada actividad cuenta una sola vez por pasaporte. Si lo vuelves a escanear, la app solo te avisa que ya lo tienes.'],
    ['Cambié de teléfono o cerré sesión', 'Toca Entrar e ingresa tu número de pasaporte (aparece en Inicio, por ejemplo SB-27-XXXXX). Tus sellos se recuperan desde el servidor.'],
    ['¿Funciona sin internet?', 'Puedes escanear, pero los sellos se envían cuando vuelva la conexión. En Inicio ves si hay algo pendiente de sincronizar.'],
    ['¿Qué premios hay?', 'Con 2 o 3 sellos obtienes 50% de descuento en esas marcas. Con 4 sellos quedas entre los principales concursantes por 2 entradas al Festival de Viña 2027. Revisa las bases completas antes de participar.'],
    ['¿Se me dañó o perdí un sticker?', 'Acércate a una tienda Salcobrand con tu compra y tu pasaporte para que el equipo revise tu caso.']
  ],
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 10 de enero al 18 de febrero. Cierre el 19 de febrero.',
    'Cada marca entrega 1 sello. Pasos por marca: 1) jugar el juego virtual, 2) subir una historia en redes y 3) comprar sobre $5.000 en esa marca. La compra es siempre la última actividad.',
    'Al realizar la compra te entregarán los 3 stickers de la marca. Pégalos en tu pasaporte y escanéalos para desbloquear el sello.',
    '2 o 3 sellos: 50% de descuento en las marcas de las que tienes el sello.',
    '4 sellos: quedas entre los principales concursantes por 2 entradas al Festival de Viña 2027.',
    'En caja se verifica el juego y la historia antes de entregar los stickers. Sujeto a las bases legales completas.'
  ],
  /* Premios por sellos completos (editable). c.sellos = marcas completadas (0 a 4). */
  PREMIOS: [
    { id: 'dcto', titulo: '50% de descuento', regla: '2 o 3 sellos: en las marcas donde tienes sello', total: 2, ok: function (c) { return c.sellos >= 2; }, prog: function (c) { return Math.min(c.sellos, 2) / 2; } },
    { id: 'entradas', titulo: '2 entradas al Festival de Viña 2027', regla: '4 sellos: estás entre los principales concursantes', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } }
  ]
};
