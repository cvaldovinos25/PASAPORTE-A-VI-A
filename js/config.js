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
        juego: { titulo: 'Juega el juego virtual de OGX', desc: 'Juego virtual de OGX (por definir). Escanea el QR de OGX en la góndola o en el mail para jugar.', url: '' },
        social: { titulo: 'Publica un post con OGX', desc: 'Publica un post en tus redes sociales con OGX y escanea el QR del reto para validarlo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en OGX', desc: 'Compra productos OGX por más de $5.000 en Salcobrand. El cajero escanea tu QR de pasaporte para validar la compra.', url: '' } } },
    { id: 'cluny', nombre: 'Cluny', color: '#F5A623', tag: 'Verano en Viña', desde: '17 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cluny', desc: 'Juego virtual de Cluny (por definir). Escanea el QR de Cluny en la góndola o en el mail para jugar.', url: '' },
        social: { titulo: 'Publica un post con Cluny', desc: 'Publica un post en tus redes sociales con Cluny y escanea el QR del reto para validarlo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cluny', desc: 'Compra productos Cluny por más de $5.000 en Salcobrand. El cajero escanea tu QR de pasaporte para validar la compra.', url: '' } } },
    { id: 'mossy', nombre: 'Mossy', color: '#22A06B', tag: 'Style Battle', desde: '24 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Mossy', desc: 'Juego virtual de Mossy (por definir). Escanea el QR de Mossy en la góndola o en el mail para jugar.', url: '' },
        social: { titulo: 'Publica un post con Mossy', desc: 'Publica un post en tus redes sociales con Mossy y escanea el QR del reto para validarlo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Mossy', desc: 'Compra productos Mossy por más de $5.000 en Salcobrand. El cajero escanea tu QR de pasaporte para validar la compra.', url: '' } } },
    { id: 'cacao', nombre: 'Cacao Butter', color: '#B5603B', tag: 'Beso de verano', desde: '31 Ene',
      acts: {
        juego: { titulo: 'Juega el juego virtual de Cacao Butter', desc: 'Juego virtual de Cacao Butter (por definir). Escanea el QR de Cacao Butter en la góndola o en el mail para jugar.', url: '' },
        social: { titulo: 'Publica un post con Cacao Butter', desc: 'Publica un post en tus redes sociales con Cacao Butter y escanea el QR del reto para validarlo.', url: '' },
        compra: { titulo: 'Compra sobre $5.000 en Cacao Butter', desc: 'Compra productos Cacao Butter por más de $5.000 en Salcobrand. El cajero escanea tu QR de pasaporte para validar la compra.', url: '' } } }
  ],
  /* Resumen de bases que se muestra en Inicio. Reemplazar por el texto legal definitivo. */
  BASES: [
    'Participan personas mayores de 18 años con pasaporte registrado.',
    'Vigencia: del 10 de enero al 18 de febrero. Cierre y sorteo mayor el 19 de febrero.',
    'Cada marca entrega 1 sello al completar 3 actividades: un juego virtual, un post en redes y una compra sobre $5.000 en esa marca.',
    '1 sello: sorteo semanal. 2 sellos: entradas al Festival. 4 sellos: pasaje y estadía a Viña.',
    'Las compras se validan con la compra real. Sujeto a las bases legales completas.'
  ],
  /* Premios por sellos completos (propuesta, editable). c.sellos = marcas completadas (0 a 4). */
  PREMIOS: [
    { id: 'semanal', titulo: 'Sorteo semanal', regla: '1 sello', total: 1, ok: function (c) { return c.sellos >= 1; }, prog: function (c) { return Math.min(c.sellos, 1) / 1; } },
    { id: 'entradas', titulo: 'Entradas al Festival', regla: '2 sellos', total: 2, ok: function (c) { return c.sellos >= 2; }, prog: function (c) { return Math.min(c.sellos, 2) / 2; } },
    { id: 'mayor', titulo: 'Pasaje y estadía a Viña', regla: '4 sellos (las 4 marcas)', total: 4, ok: function (c) { return c.sellos >= 4; }, prog: function (c) { return Math.min(c.sellos, 4) / 4; } }
  ]
};
