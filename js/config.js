/* Configuración del Pasaporte a Viña. Edita solo este archivo. */
window.PV = {
  VERSION: '1',
  /* URL del Apps Script (Implementar > Aplicación web > URL que termina en /exec).
     Vacía = modo local: todo queda solo en el teléfono (sirve para probar). */
  URL: 'https://script.google.com/macros/s/AKfycbz6xLSXl7pXLmIdIuPXUO_3akw0IhMSyGquKmo260sunMyNDbSiJUekuUB-Uq3Inu8N/exec',
  /* Clave del enlace de pruebas: abre el sitio con ?prueba=CLAVE y permite marcar actividades a mano.
     CÁMBIALA antes del lanzamiento. */
  CLAVE_PRUEBA: 'pasaporte-prueba',
  FESTIVAL: 'Festival de Viña 2027',
  CIERRE: '19 de febrero',
  /* Cada marca da 1 SELLO al completar 3 actividades: juego virtual, post en redes y compra sobre $5.000 en esa marca. */
  MONTO_COMPRA: '$5.000',
  TIPOS: {
    juego: { nombre: 'Juego virtual' },
    social: { nombre: 'Post en redes' },
    compra: { nombre: 'Compra sobre $5.000' }
  },
  MARCAS: [
    { id: 'ogx', nombre: 'OGX', color: '#7B5CFF', tag: 'Tu look de Quinta', desde: '10 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de OGX', desc: 'Juega el juego virtual de OGX y recibe tu sticker. Pégalo en tu pasaporte y escanéalo con la cámara.', url: '' },
        social: { titulo: 'Publica un post con OGX', desc: 'Publica un post en tus redes con OGX, muéstralo en tienda y recibe tu sticker. Pégalo en tu pasaporte y escanéalo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en OGX', desc: 'Compra sobre $5.000 en OGX en Salcobrand y pide tu sticker en caja. Pégalo en tu pasaporte y escanéalo.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '17 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cluny', desc: 'Juega el juego virtual de Cluny y recibe tu sticker. Pégalo en tu pasaporte y escanéalo con la cámara.', url: '' },
        social: { titulo: 'Publica un post con Cluny', desc: 'Publica un post en tus redes con Cluny, muéstralo en tienda y recibe tu sticker. Pégalo en tu pasaporte y escanéalo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cluny', desc: 'Compra sobre $5.000 en Cluny en Salcobrand y pide tu sticker en caja. Pégalo en tu pasaporte y escanéalo.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '24 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Mossy', desc: 'Juega el juego virtual de Mossy y recibe tu sticker. Pégalo en tu pasaporte y escanéalo con la cámara.', url: '' },
        social: { titulo: 'Publica un post con Mossy', desc: 'Publica un post en tus redes con Mossy, muéstralo en tienda y recibe tu sticker. Pégalo en tu pasaporte y escanéalo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Mossy', desc: 'Compra sobre $5.000 en Mossy en Salcobrand y pide tu sticker en caja. Pégalo en tu pasaporte y escanéalo.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '31 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cacao Butter', desc: 'Juega el juego virtual de Cacao Butter y recibe tu sticker. Pégalo en tu pasaporte y escanéalo con la cámara.', url: '' },
        social: { titulo: 'Publica un post con Cacao Butter', desc: 'Publica un post en tus redes con Cacao Butter, muéstralo en tienda y recibe tu sticker. Pégalo en tu pasaporte y escanéalo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cacao Butter', desc: 'Compra sobre $5.000 en Cacao Butter en Salcobrand y pide tu sticker en caja. Pégalo en tu pasaporte y escanéalo.', url: '' } } }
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
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 10 de enero al 18 de febrero. Cierre el 19 de febrero.',
    'Cada marca entrega 1 sello al completar 3 actividades: un juego virtual, un post en redes y una compra sobre $5.000 en esa marca.',
    '2 o 3 sellos: 50% de descuento en las marcas de las que tienes el sello.',
    '4 sellos: quedas entre los principales concursantes por 4 entradas al Festival de Viña.',
    'Las compras se validan con la compra real. Sujeto a las bases legales completas.'
  ],
  /* Premios por sellos completos (editable). c.sellos = marcas completadas (0 a 4). */
  PREMIOS: [
    { id: 'dcto', titulo: '50% de descuento', regla: '2 o 3 sellos: en las marcas donde tienes sello', total: 2, ok: function (c) { return c.sellos >= 2; }, prog: function (c) { return Math.min(c.sellos, 2) / 2; } },
    { id: 'entradas', titulo: '4 entradas al Festival de Viña', regla: '4 sellos: estás entre los principales concursantes', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } }
  ]
};
