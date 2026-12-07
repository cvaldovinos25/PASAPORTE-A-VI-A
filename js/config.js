/* Configuración del Pasaporte a Viña. Edita solo este archivo. */
window.PV = {
  VERSION: '1',
  /* URL del Apps Script (Implementar > Aplicación web > URL que termina en /exec).
     Vacía = modo local: todo queda solo en el teléfono (sirve para probar). */
  URL: '',
  /* Clave del enlace de pruebas: abre el sitio con ?prueba=CLAVE y permite marcar actividades a mano.
     CÁMBIALA antes del lanzamiento. */
  CLAVE_PRUEBA: 'pasaporte-prueba',
  FESTIVAL: 'Festival de Viña 2027',
  CIERRE: '19 de febrero',
  /* Cada marca tiene 3 actividades: prueba (RA), social y compra. */
  TIPOS: {
    prueba: { sello: 'Sello de prueba', cupos: 1 },
    social: { sello: 'Sello social', cupos: 2 },
    compra: { sello: 'Sello de compra', cupos: 3 }
  },
  MARCAS: [
    { id: 'ogx', nombre: 'OGX', color: '#7B5CFF', tag: 'Tu look de Quinta', desde: '10 Ene',
      acts: {
        prueba: { titulo: 'Prueba tu look de Quinta con RA', desc: 'Escanea el QR de OGX en la góndola o en el mail, elige tu tipo de pelo y prueba el brillo en realidad aumentada.', url: '' },
        social: { titulo: 'Comparte tu antes y después', desc: 'Publica tu antes y después de la RA de OGX y escanea el QR del reto para sumar el sello.', url: '' },
        compra: { titulo: 'Compra un producto OGX', desc: 'Compra un producto OGX con tu cuenta Mi Salcobrand. El cajero escanea tu QR de pasaporte.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '17 Ene',
      acts: {
        prueba: { titulo: 'Recorre las 3 estaciones de verano', desc: 'Escanea el QR de Cluny y completa las 3 estaciones de playa en realidad aumentada.', url: '' },
        social: { titulo: 'Comparte tu foto de verano', desc: 'Publica tu foto de verano con Cluny y escanea el QR del reto para sumar el sello.', url: '' },
        compra: { titulo: 'Compra un producto Cluny', desc: 'Compra un producto Cluny con tu cuenta Mi Salcobrand. El cajero escanea tu QR de pasaporte.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '24 Ene',
      acts: {
        prueba: { titulo: 'Prueba 3 estilos y vota el look', desc: 'Escanea el QR de Mossy, prueba 3 estilos en realidad aumentada y vota el look de la semana.', url: '' },
        social: { titulo: 'Comparte tu look ganador', desc: 'Publica tu look ganador de la Style Battle y escanea el QR del reto para sumar el sello.', url: '' },
        compra: { titulo: 'Compra un producto Mossy', desc: 'Compra un producto Mossy con tu cuenta Mi Salcobrand. El cajero escanea tu QR de pasaporte.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '31 Ene',
      acts: {
        prueba: { titulo: 'Prueba tu tono de labial con RA', desc: 'Escanea el QR de Cacao Butter, prueba tonos de labial y gloss y elige tu beso de verano.', url: '' },
        social: { titulo: 'Comparte tu beso de verano', desc: 'Publica tu beso de verano y escanea el QR del reto para sumar el sello.', url: '' },
        compra: { titulo: 'Compra un producto Cacao Butter', desc: 'Compra un producto Cacao Butter con tu cuenta Mi Salcobrand. El cajero escanea tu QR de pasaporte.', url: '' } } }
  ],
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 10 de enero al 18 de febrero. Cierre y sorteo mayor el 19 de febrero.',
    'Cada marca tiene 3 sellos: prueba RA (+1 cupo), reto en redes (+2) y compra (+3). Cada sello se cuenta una sola vez.',
    '2 sellos de prueba: sorteo semanal. 4 sellos de prueba: entradas al Festival. 4 de prueba y 1 de compra: pasaje y estadía.',
    'Los sellos de compra se validan con la compra real. Sujeto a las bases legales completas.'
  ],
  PREMIOS: [
    { id: 'semanal', titulo: 'Sorteo semanal', regla: '2 sellos de prueba', ok: function (c) { return c.prueba >= 2; }, prog: function (c) { return Math.min(c.prueba, 2) / 2; } },
    { id: 'entradas', titulo: 'Entradas al Festival', regla: '4 sellos de prueba', ok: function (c) { return c.prueba >= 4; }, prog: function (c) { return Math.min(c.prueba, 4) / 4; } },
    { id: 'mayor', titulo: 'Pasaje y estadía a Viña', regla: '4 sellos de prueba y 1 de compra', ok: function (c) { return c.prueba >= 4 && c.compra >= 1; }, prog: function (c) { return (Math.min(c.prueba, 4) + Math.min(c.compra, 1)) / 5; } }
  ]
};
