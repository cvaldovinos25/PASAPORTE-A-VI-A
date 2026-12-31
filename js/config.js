/* Configuración del Pasaporte a Viña. Edita solo este archivo. */
window.PV = {
  VERSION: '71',
  /* URL del Apps Script (Implementar > Aplicación web > URL que termina en /exec).
     Vacía = modo local: todo queda solo en el teléfono (sirve para probar). */
  URL: 'https://script.google.com/macros/s/AKfycbz6xLSXl7pXLmIdIuPXUO_3akw0IhMSyGquKmo260sunMyNDbSiJUekuUB-Uq3Inu8N/exec',
  /* Clave del enlace de pruebas: abre el sitio con ?prueba=CLAVE y permite marcar actividades a mano.
     CÁMBIALA antes del lanzamiento. */
  CLAVE_PRUEBA: 'pasaporte-prueba',
  FESTIVAL: 'Festival de Viña 2027',
  CIERRE: '18 de febrero',
  /* el concurso (juegos y compras) cierra al terminar el 18 de febrero, hora de Chile */
  FIN: '2027-02-18T23:59:59-03:00',
  /* segunda tanda: se abre esta cantidad de dias despues de haber jugado los 4 juegos de la primera tanda */
  T2_DIAS: 7,
  /* la app deja de funcionar al terminar este dia (hora de Chile): solo queda la pantalla de cierre y la opinion */
  APAGADO: '2027-02-19T23:59:59-03:00',
  apagada: function () { return Date.now() > Date.parse(window.PV.APAGADO); },
  cerrado: function () { return Date.now() > Date.parse(window.PV.FIN); },
  /* REGLAS: el sello de cada marca se gana jugando su juego virtual (2 intentos, cuenta la mejor partida: hasta 600 puntos).
     La compra NO es necesaria: da el mayor puntaje (1.000) y vuelve dorado el sello. Los premios se entregan tras validar las compras. */
  AVISO: 'Juega el juego de cada marca para ganar su sello y sumar puntos. Tu compra los potencia: da el mayor puntaje y vuelve dorado el sello.',
  PUNTOS: { juego: 600, compra: 1000 },
  INTENTOS: 2, /* partidas por juego y por cuenta (el servidor tambien lo hace cumplir) */
  /* Nombre corto y ayuda de cada juego (uno por marca). Edita aqui para renombrar. */
  JUEGOS: {
    ogx: { nombre: 'Atrapa el Brillo', ayuda: 'Mueve el escudo dorado y atrapa las gotas rosadas que caen. Esquiva las oscuras. Son 3 niveles y cada vez cae más rápido.',
      pasos: ['Desliza el dedo de lado a lado para mover el escudo dorado.', 'Atrapa las gotas rosadas que caen: cada una suma puntos.', 'Esquiva las gotas oscuras: te quitan puntos y cortan tu racha.', 'Atrapar varias seguidas sube tu multiplicador hasta x4.'],
      meta: '3 niveles: cae más rápido, el escudo se achica y las gotas se mueven de lado. Si fallas gotas, no llegas a 600.' },
    cluny: { nombre: 'Match de Ceramidas', ayuda: 'Cambia de lugar ceramidas de al lado y une 3 o más iguales para completar la barrera. Tienes 90 segundos y cada barrera pide más.',
      pasos: ['Desliza una ceramida hacia un lado para cambiarla con la de al lado.', 'Une 3 o más del mismo número en fila o columna para eliminarlas.', 'Junta de cada ceramida la cantidad que pide la barra de arriba para completar la barrera y ganar un bono.', 'Si tu movimiento no forma un grupo, pierdes segundos.'],
      meta: 'Tienes 90 segundos y 3 niveles. Cada barrera pide una ceramida más, y desde el nivel 2 no hay pistas.' },
    mossy: { nombre: 'Simón Rulos', ayuda: 'Mira la secuencia de frascos y repítela en el mismo orden. Cada ronda suma un paso, va más rápido y luego los frascos cambian de lugar.',
      pasos: ['Mira con atención: los frascos se iluminan en un orden.', 'Cuando diga "Tu turno", toca los frascos en el mismo orden.', 'Cada ronda agrega un frasco más y la secuencia va más rápido.', 'Tienes 2 vidas: si te equivocas, pierdes una y se repite la ronda.'],
      meta: 'Desde la ronda 6 los frascos cambian de lugar. Llegar a 600 puntos requiere rondas muy largas.' },
    cacao: { nombre: 'Memorice Cacao', ayuda: 'Da vuelta las cartas y encuentra los pares iguales. Son 3 rondas con más cartas, tiempo por ronda y, al final, las cartas se mezclan.',
      pasos: ['Toca una carta para darla vuelta y luego otra.', 'Si son iguales, el par se queda abierto. Si no, se vuelven a tapar: recuerda dónde estaban.', 'Son 3 rondas: 6 pares, 8 pares y 8 pares con cartas que cambian de lugar.', 'Cada error resta puntos y terminar con tiempo de sobra da bono.'],
      meta: 'Cada ronda tiene su propio tiempo. Para llegar a 600 casi no puedes equivocarte.' },
    ogx2: { nombre: 'Rompe Frizz', ayuda: 'Rompe los nudos de frizz con la bola y no dejes que caiga. 3 niveles, 3 bolas y una sola oportunidad.',
      pasos: ['Mueve el dedo de lado a lado para llevar el paletón dorado.', 'Haz rebotar la bola para romper todos los nudos de frizz.', 'Los nudos oscuros aguantan 2 golpes. Si la bola cae, pierdes una de tus 3 bolas.', 'Cada golpe acelera la bola. Cada nivel trae más filas y un paletón más chico.'],
      meta: 'Para llegar a 600 debes limpiar los 3 niveles sin perder ninguna bola.' },
    cluny2: { nombre: 'Golpea la Resequedad', ayuda: 'Toca la resequedad cuando asome, pero no golpees las ceramidas. Va cada vez más rápido y tienes una sola oportunidad.',
      pasos: ['Las manchas de resequedad (naranjas) asoman de los hoyos.', 'Tócalas antes de que se escondan para sumar puntos.', 'No toques las ceramidas azules: te quitan puntos y cortan tu racha.', 'Dejar escapar una mancha o tocar el aire también corta tu racha.'],
      meta: 'Son 84 apariciones en 3 niveles, cada vez más rápidas. Para 600 casi no puedes fallar ni una.' },
    mossy2: { nombre: 'Serpiente de Rulos', ayuda: 'Guía tu rizo, junta rizos rosados y esquiva los nudos. Cada vez va más rápido y tienes una sola oportunidad.',
      pasos: ['Desliza el dedo hacia arriba, abajo o a los lados para girar.', 'Come los rizos rosados para crecer y sumar puntos.', 'No choques con los bordes, con los nudos marrones ni contigo mismo.', 'Cada 4 rizos aparecen nuevos nudos y vas más rápido.'],
      meta: 'Si choques, la partida termina. Para llegar a 600 debes juntar 30 rizos.' },
    cacao2: { nombre: 'Cacao Flap', ayuda: 'Toca para aletear y pasa entre las barras de chocolate sin chocar. Cada vez más difícil y con una sola oportunidad.',
      pasos: ['Toca la pantalla para que el grano de cacao aletee y suba.', 'Si no tocas, el grano cae.', 'Pasa por el hueco entre las barras de chocolate: cada una suma puntos.', 'No toques las barras, el techo ni el suelo.'],
      meta: 'El hueco se achica y desde la barra 20 las barras se mueven. Para 600 debes pasar 30.' }
  },

  MONTO_COMPRA: '$5.000',
  TIPOS: {
    juego: { nombre: 'Juego virtual' },
    compra: { nombre: 'Compra sobre $5.000' }
  },
  MARCAS: [
    { id: 'ogx', nombre: 'OGX', color: '#7B5CFF', tag: 'Tu look de Quinta', desde: '18 Ene',
      acts: {
        juego: { titulo: 'Juega Atrapa el Brillo de OGX', desc: 'Juega Atrapa el Brillo, el juego virtual de OGX. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en OGX', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de OGX. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '18 Ene',
      acts: {
        juego: { titulo: 'Juega Match de Ceramidas de Cluny', desc: 'Juega Match de Ceramidas, el juego virtual de Cluny. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cluny', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Cluny. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '18 Ene',
      acts: {
        juego: { titulo: 'Juega Simón Rulos de Mossy', desc: 'Juega Simón Rulos, el juego virtual de Mossy. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Mossy', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Mossy. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '18 Ene',
      acts: {
        juego: { titulo: 'Juega Memorice Cacao de Cacao Butter', desc: 'Juega Memorice Cacao, el juego virtual de Cacao Butter. Tienes 2 intentos y cuenta tu mejor partida: suma hasta 600 puntos y desbloquea el sello de la marca.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cacao Butter', desc: 'No es obligatoria, pero es la actividad que más puntos da: 1.000, y vuelve dorado tu sello de Cacao Butter. Ingresa el folio de tu boleta; se valida antes de entregar premios.', url: '' } } }
  ],
  /* Página del pasaporte (marcador de realidad aumentada). Compílala en tools/compilar.html y guarda el .mind en targets/.
     sellos: posición de cada sello como fracción de la página (x, y desde la esquina superior izquierda) y giro en grados,
     en el mismo orden de MARCAS. tamano: ancho del sello como fracción del ancho de la página. */
  PAGINA: {
    mind: 'targets/pasaporte.mind', /* un solo objetivo: la página (más rápido de seguir) */ ancho: 1472, alto: 1041, tamano: .0951, tamanoSticker: .0685,
    /* huecos de sticker respecto al centro del sello (fracción del ancho): [Juego, Compra] */
    stickers: [{ dx: .1418, dy: .0054 }, { dx: .2713, dy: .0054 }], fondoSello: false, /* el sello se proyecta como tinta sobre el papel; pon true para ponerle un disco blanco debajo */
    sellos: [{ x: .0924, y: .2373, r: 0 }, { x: .0924, y: .439, r: 0 }, { x: .0924, y: .6407, r: 0 }, { x: .0924, y: .8424, r: 0 }]
  },
  /* Stickers redondos (uno por actividad): la cámara los reconoce por su diseño, sin QR. Orden = objetivos 1 a 8 del .mind (tools/gen_stickers.py). */
  STICKERS: ['ogx-juego', 'ogx-compra', 'cluny-juego', 'cluny-compra', 'mossy-juego', 'mossy-compra', 'cacao-juego', 'cacao-compra'],
  STICKER_MS: 1000, /* tiempo que debe verse el sticker antes de validarlo */
  /* Preguntas frecuentes (seccion Ayuda en Inicio). Editable: [pregunta, respuesta]. */
  FAQ: [
    ['¿Cómo consigo un sello?', 'Cada marca entrega 1 sello. Se gana jugando el juego virtual de la marca (2 intentos, cuenta tu mejor partida). Son 4 marcas y 4 sellos.'],
    ['¿La compra es obligatoria?', 'No. Pero es la actividad que más puntos da (1.000 por marca) y vuelve dorado tu sello. Ingresa el folio de tu boleta en la actividad de compra. Cuenta una boleta por marca y se valida antes de entregar premios.'],
    ['¿Cómo se calcula mi puntaje?', 'Por cada marca: juego hasta 600 (tu mejor partida de 2) y compra 1.000. Puedes ver tu puntaje total en Inicio.'],
    ['¿Para qué sirven el pasaporte y los stickers?', 'Son coleccionables. Escanea tu pasaporte con la cámara para ver tus sellos en realidad aumentada. No dan puntos: todo se guarda en tu cuenta.'],
    ['La cámara no se activa', 'Acepta el permiso de cámara cuando el navegador lo pida. Si lo rechazaste, actívalo en los ajustes del sitio. Si abriste el enlace desde Instagram, WhatsApp o TikTok, ábrelo en Chrome o Safari.'],
    ['¿Cuántas veces puedo jugar?', 'Cada juego de la primera tanda tiene 2 intentos y cuenta tu mejor partida. Si logras el puntaje máximo (600), ya no necesitas el segundo intento.'],
    ['¿Qué es la segunda tanda?', 'Una semana después de haber jugado los 4 juegos (hayas usado o no tus 2 intentos), se desbloquean 4 juegos nuevos, uno por marca, más difíciles y con una sola oportunidad cada uno. Suman hasta 600 puntos más por marca. Mientras esperas los verás bloqueados con una cuenta regresiva.'],
    ['Cambié de teléfono o cerré sesión', 'Toca Entrar e ingresa tu número de pasaporte (aparece en Inicio, por ejemplo SB-27-XXXXX). Tus sellos se recuperan desde el servidor.'],
    ['¿Funciona sin internet?', 'Los juegos funcionan sin internet y tus puntajes se envían cuando vuelva la señal. Para registrar una compra necesitas conexión, porque se valida en el momento.'],
    ['¿Qué premios hay?', 'Premio principal: 2 entradas al Festival de Viña 2027 para 1 ganador, quien tenga el mayor puntaje total con sus compras validadas. Se anuncia el 19 de febrero en las redes sociales de Salcobrand y tiene 7 días desde el aviso para reclamarlo. Además, con los 4 sellos puedes canjear 1 premio de las marcas en el stand de Salcobrand en el Festival, hasta agotar stock, ganes o no las entradas.'],
    ['¿Para qué piden el folio?', 'Solo para validar tu compra. Salcobrand puede revisarlo antes de entregar premios.'],
    ['¿Qué pasa con mis datos?', 'Se usan solo para el concurso. Mira la política de privacidad al final de Inicio. Puedes pedir acceso o eliminación cuando quieras.'],
    ['¿Qué pasa si mi compra es rechazada?', 'Deja de sumar sus 1.000 puntos y tu sello deja de ser dorado. Si crees que fue un error, acércate a una tienda Salcobrand con tu boleta.']
  ],
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 18 de enero al 18 de febrero.',
    'Cada marca entrega 1 sello: se gana jugando su juego virtual (2 intentos, cuenta tu mejor partida). Son 4 marcas, 4 sellos.',
    'La compra sobre $5.000 en una marca no es obligatoria: es la actividad que más puntos da (1.000) y vuelve dorado el sello de esa marca. Se cuenta una boleta por marca.',
    'El puntaje total suma juegos (hasta 600 por marca) y compras (1.000). Con 4 sellos quedas en la lista de finalistas, ordenada por puntaje.',
    'Los stickers y el pasaporte impreso son coleccionables: no dan puntos.',
    'Premio principal: 2 entradas al Festival de Viña 2027 para 1 ganador, quien tenga el mayor puntaje total con sus compras validadas.',
    'El ganador se anuncia el 19 de febrero en las redes sociales de Salcobrand, y se le contacta por correo o teléfono. Tiene 7 días desde el aviso para reclamar su premio.',
    'Premio de las marcas: con 4 sellos puedes canjear 1 premio de las marcas en el stand de Salcobrand en el Festival de Viña, hasta agotar stock. Es personal, intransferible y uno por persona. Se canjea mostrando tu pasaporte en la app.',
    'Para retirar el premio principal se debe presentar la cédula de identidad. Es personal e intransferible, y el lugar y la fecha de entrega se informan al ganador.',
    'El folio de la boleta se usa solo para validar tu compra y Salcobrand puede revisarlo.',
    'Antes de entregar premios se validan las compras (folio de boleta). Una actividad rechazada deja de sumar puntos. Sujeto a las bases legales completas.'
  ],
  /* Lo que ve el ganador al abrir la app tras el cierre (editable) */
  GANADOR_INFO: [
    'Te contactaremos por el correo y el teléfono con los que te registraste.',
    'Tienes 7 días desde el aviso para reclamar tu premio.',
    'Para retirarlo, presenta tu cédula de identidad y tu N° de pasaporte.',
    'El premio es personal e intransferible. Antes de entregarlo validamos tus compras.',
    'Te indicaremos dónde y cuándo retirarlo.'
  ],
  /* Politica de privacidad (editable). CONTACTO_DATOS: donde se piden acceso, correccion o eliminacion de datos. */
  CONTACTO_DATOS: 'en cualquier tienda Salcobrand',
  PRIVACIDAD: [
    'Responsable: Salcobrand.',
    'Datos que guardamos: nombre, correo, teléfono, puntajes, folios de compra y tu actividad en la app. La foto de perfil queda solo en tu teléfono.',
    'Los usamos para administrar tu pasaporte y el ranking, validar compras y premios, y contactar al ganador. Los avisos por correo solo llegan si los activas.',
    'Tu nombre y puntaje pueden verse en el ranking.',
    'Se guardan en servicios en la nube de Google (fuera de Chile), solo mientras dure el concurso y la entrega de premios. Luego se eliminan o anonimizan.',
    'Puedes pedir acceso, corrección, eliminación u oposición al tratamiento de tus datos ##CONTACTO##.',
    'Puedes apagar los avisos en Tus datos o desde el botón del correo.'
  ],
  /* Premios por sellos completos (editable). c.sellos = marcas completadas (0 a 4). */
  PREMIOS: [
    { id: 'entradas', titulo: '2 entradas al Festival de Viña 2027', regla: '4 sellos: estás entre los principales concursantes', estado: 'CONCURSANDO', ir: 'Revisa tu ranking', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } },
    { id: 'stand', titulo: 'Premio de las marcas en el stand de Viña', regla: '4 sellos: canjéalo en el stand de Salcobrand en el Festival', canje: 'Muestra tu pasaporte en el stand', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } }
  ]
};
