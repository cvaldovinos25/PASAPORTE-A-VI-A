/* Configuración del Pasaporte a Viña. Edita solo este archivo. */
window.PV = {
  VERSION: '18',
  /* URL del Apps Script (Implementar > Aplicación web > URL que termina en /exec).
     Vacía = modo local: todo queda solo en el teléfono (sirve para probar). */
  URL: 'https://script.google.com/macros/s/AKfycbz6xLSXl7pXLmIdIuPXUO_3akw0IhMSyGquKmo260sunMyNDbSiJUekuUB-Uq3Inu8N/exec',
  /* Clave del enlace de pruebas: abre el sitio con ?prueba=CLAVE y permite marcar actividades a mano.
     CÁMBIALA antes del lanzamiento. */
  CLAVE_PRUEBA: 'pasaporte-prueba',
  FESTIVAL: 'Festival de Viña 2027',
  CIERRE: '19 de febrero',
  /* REGLAS: el sello de cada marca se gana jugando su juego virtual (2 intentos, cuenta la mejor partida: hasta 600 puntos).
     La compra NO es necesaria: da el mayor puntaje (1.000) y vuelve dorado el sello. Los premios se entregan tras validar las compras. */
  AVISO: 'Juega el juego de cada marca para ganar su sello y sumar puntos. Tu compra los potencia: da el mayor puntaje y vuelve dorado el sello.',
  PUNTOS: { juego: 600, compra: 1000 },
  INTENTOS: 2, /* partidas por juego y por cuenta (el servidor tambien lo hace cumplir) */
  /* Nombre corto y ayuda de cada juego (uno por marca). Edita aqui para renombrar. */
  JUEGOS: {
    ogx: { nombre: 'Escudo', ayuda: 'Mueve el escudo dorado con el dedo y atrapa las gotas de daño. Las atrapadas seguidas multiplican tus puntos.' },
    cluny: { nombre: 'Barrera', ayuda: 'Desliza una ceramida para cambiarla con la de al lado y une 3 o más del mismo número. Junta las 5 ceramidas para completar la barrera y ganar un bono. Tienes 60 segundos.' },
    mossy: { nombre: 'Rulos', ayuda: 'Mira la secuencia de frascos y repítela en el mismo orden. Cada ronda es más larga. Tienes 2 vidas.' },
    cacao: { nombre: 'Memo', ayuda: 'Da vuelta las cartas y encuentra los 8 pares. Menos errores y menos tiempo dan más puntos. Tienes 60 segundos.' }
  },
  MONTO_COMPRA: '$5.000',
  TIPOS: {
    juego: { nombre: 'Juego virtual' },
    compra: { nombre: 'Compra sobre $5.000' }
  },
  MARCAS: [
    { id: 'ogx', nombre: 'OGX', color: '#7B5CFF', tag: 'Tu look de Quinta', desde: '10 Ene',
      acts: {
        juego: { titulo: 'Juega Escudo de OGX', desc: 'Juega Escudo, el juego virtual de OGX. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en OGX', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de OGX. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '17 Ene',
      acts: {
        juego: { titulo: 'Juega Barrera de Cluny', desc: 'Juega Barrera, el juego virtual de Cluny. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cluny', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Cluny. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '24 Ene',
      acts: {
        juego: { titulo: 'Juega Rulos de Mossy', desc: 'Juega Rulos, el juego virtual de Mossy. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Mossy', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Mossy. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '31 Ene',
      acts: {
        juego: { titulo: 'Juega Memo de Cacao Butter', desc: 'Juega Memo, el juego virtual de Cacao Butter. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cacao Butter', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Cacao Butter. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } }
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
    ['¿Cómo consigo un sello?', 'Cada marca entrega 1 sello. Se gana jugando el juego virtual de la marca (2 intentos, cuenta tu mejor partida). Son 4 marcas y 4 sellos.'],
    ['¿La compra es obligatoria?', 'No. Pero es la actividad que más puntos da (1.000 por marca) y vuelve dorado tu sello. Ingresa el folio de tu boleta en la actividad de compra. Cuenta una boleta por marca y se valida antes de entregar premios.'],
    ['¿Cómo se calcula mi puntaje?', 'Por cada marca: juego hasta 600 (tu mejor partida de 2) y compra 1.000. Puedes ver tu puntaje total en Inicio.'],
    ['¿Para qué sirven el pasaporte y los stickers?', 'Son coleccionables. Escanea tu pasaporte con la cámara para ver tus sellos en realidad aumentada. No dan puntos: todo se guarda en tu cuenta.'],
    ['La cámara no se activa', 'Acepta el permiso de cámara cuando el navegador lo pida. Si lo rechazaste, actívalo en los ajustes del sitio. Si abriste el enlace desde Instagram, WhatsApp o TikTok, ábrelo en Chrome o Safari.'],
    ['¿Cuántas veces puedo jugar?', 'Cada juego tiene 2 intentos por cuenta y cuenta tu mejor partida.'],
    ['Cambié de teléfono o cerré sesión', 'Toca Entrar e ingresa tu número de pasaporte (aparece en Inicio, por ejemplo SB-27-XXXXX). Tus sellos se recuperan desde el servidor.'],
    ['¿Funciona sin internet?', 'Los juegos funcionan sin internet y tus puntajes se envían cuando vuelva la señal. Para registrar una compra necesitas conexión, porque se valida en el momento.'],
    ['¿Qué premios hay?', 'Con 2 o 3 sellos dorados (compra validada en esas marcas) obtienes 50% de descuento en ellas. Con 4 sellos quedas entre los principales concursantes por 2 entradas al Festival de Viña 2027, ordenados por puntaje. Antes de premiar se validan compras e historias.'],
    ['¿Qué pasa si mi compra es rechazada?', 'Deja de sumar sus 1.000 puntos y tu sello deja de ser dorado. Si crees que fue un error, acércate a una tienda Salcobrand con tu boleta.']
  ],
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 10 de enero al 18 de febrero. Cierre el 19 de febrero.',
    'Cada marca entrega 1 sello: se gana jugando su juego virtual (2 intentos, cuenta tu mejor partida). Son 4 marcas, 4 sellos.',
    'La compra sobre $5.000 en una marca no es obligatoria: es la actividad que más puntos da (1.000) y vuelve dorado el sello de esa marca. Se cuenta una boleta por marca.',
    'El puntaje total suma juegos (hasta 600 por marca) y compras (1.000). Con 4 sellos quedas en la lista de finalistas, ordenada por puntaje.',
    'Los stickers y el pasaporte impreso son coleccionables: no dan puntos.',
    '2 o 3 sellos dorados (compra validada): 50% de descuento en esas marcas.',
    '4 sellos: quedas entre los principales concursantes por 2 entradas al Festival de Viña 2027.',
    'Antes de entregar premios se validan las compras (folio de boleta). Una actividad rechazada deja de sumar puntos. Sujeto a las bases legales completas.'
  ],
  /* Premios por sellos completos (editable). c.sellos = marcas completadas (0 a 4). */
  PREMIOS: [
    { id: 'dcto', titulo: '50% de descuento', regla: '2 o 3 sellos dorados: en las marcas donde compraste', total: 2, ok: function (c) { return c.dorados >= 2; }, prog: function (c) { return Math.min(c.dorados, 2) / 2; } },
    { id: 'entradas', titulo: '2 entradas al Festival de Viña 2027', regla: '4 sellos: estás entre los principales concursantes', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } }
  ]
};
