/* Sellos de línea (SVG) por marca, estilo pasaporte. */
(function () {
  var ICONS = {
    ogx: '<path d="M4 6c3-3 5 3 8 0s5 3 8 0M4 12c3-3 5 3 8 0s5 3 8 0M4 18c3-3 5 3 8 0s5 3 8 0"/>',
    cluny: '<circle cx="12" cy="9" r="3.6"/><path d="M12 2v1.6M5.5 5l1.2 1.2M18.5 5l-1.2 1.2M3 10h1.6M19.4 10H21M3 18c3-3 5 3 9 0s6 3 9 0"/>',
    mossy: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L21 18M8 15.5L21 6"/>',
    cacao: '<path d="M3 12c3-4 6-4 9-2 3-2 6-2 9 2-3 5-6 6-9 6s-6-1-9-6zM3 12h18"/>'
  };
  var COL = { ogx: '#6E8BFF', cluny: '#F5A623', mossy: '#2BC386', cacao: '#D98563' };
  var NAME = { ogx: 'OGX', cluny: 'CLUNY', mossy: 'MOSSY', cacao: 'CACAO BUTTER' };
  var n = 0, LOADED = {}, CACHE = {}, TXT = { ogx: '#3373f5', cluny: '#d9921b', mossy: '#22a06b', cacao: '#b5603b' };
  /* Sellos de la presentación (PNG por marca) con la fecha real dibujada encima. */
  ['ogx', 'cluny', 'mossy', 'cacao'].forEach(function (m) {
    var im = new Image(); im.onload = function () { LOADED[m] = im; CACHE = {}; window.dispatchEvent(new Event('pv-stamps')); }; im.src = 'img/sellos/' + m + '.png';
  });
  function url(k, fecha) {
    var key = k + '|' + (fecha || ''); if (CACHE[key]) return CACHE[key];
    if (!LOADED[k]) return 'img/sellos/' + k + '.png';
    var c = document.createElement('canvas'); c.width = c.height = 480; var x = c.getContext('2d');
    x.drawImage(LOADED[k], 0, 0, 480, 480);
    if (fecha) { x.fillStyle = TXT[k]; x.font = '700 34px Poppins, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(fecha).toUpperCase() + ' ' + String(new Date().getFullYear()).slice(2), 240, 311); }
    return (CACHE[key] = c.toDataURL('image/png'));
  }

  /* ---------- sello de tinta (para la realidad aumentada): sin fondo, con grano, bordes gastados y tinta corrida ---------- */
  var INK = { ogx: '#2F52D6', cluny: '#C9780B', mossy: '#13895A', cacao: '#9C4526' }, IC = {
    ogx: { p: 'M4 6c3-3 5 3 8 0s5 3 8 0M4 12c3-3 5 3 8 0s5 3 8 0M4 18c3-3 5 3 8 0s5 3 8 0' },
    cluny: { c: [[12, 9, 3.6]], p: 'M12 2v1.6M5.5 5l1.2 1.2M18.5 5l-1.2 1.2M3 10h1.6M19.4 10H21M3 18c3-3 5 3 9 0s6 3 9 0' },
    mossy: { c: [[6, 7, 2.5], [6, 17, 2.5]], p: 'M8 8.5L21 18M8 15.5L21 6' },
    cacao: { p: 'M3 12c3-4 6-4 9-2 3-2 6-2 9 2-3 5-6 6-9 6s-6-1-9-6zM3 12h18' }
  }, INKC = {}, SEED = { ogx: 11, cluny: 23, mossy: 37, cacao: 51 };
  function rnd(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function inkCanvas(k, fecha) {
    var key = k + '|' + (fecha || ''); if (INKC[key]) return INKC[key];
    var S = 640, C0 = S / 2, col = INK[k], c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d'), R = rnd(SEED[k]);
    var t = document.createElement('canvas'); t.width = t.height = S; var g = t.getContext('2d'); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    function ring(r, w) { g.lineWidth = w; g.beginPath(); g.arc(C0, C0, r, 0, 6.2832); g.stroke(); }
    ring(304, 15); ring(279, 5); ring(196, 5); ring(172, 3);
    var txt = (NAME[k] + ' \u00B7 PROBADO \u00B7 VI\u00D1A 27 \u00B7 ').toUpperCase(), sz = 36; g.font = '700 ' + sz + 'px Poppins, Arial, sans-serif';
    var rr = 236, tot = 0, ws = [], i; for (i = 0; i < txt.length; i++) { ws[i] = g.measureText(txt[i]).width + 5; tot += ws[i]; }
    var a = -Math.PI / 2 - (tot / rr) / 2 + 0; var scale = (Math.PI * 2 * .995) / (tot / rr); a = -Math.PI / 2;
    for (i = 0; i < txt.length; i++) { var da = ws[i] / rr * scale, am = a + da / 2; g.save(); g.translate(C0 + rr * Math.cos(am), C0 + rr * Math.sin(am)); g.rotate(am + Math.PI / 2); g.fillText(txt[i], 0, 0); g.restore(); a += da; }
    /* icono central */
    var ic = IC[k]; g.save(); g.translate(C0 - 12 * 6.6, C0 - 12 * 6.6 - 28); g.scale(6.6, 6.6); g.lineWidth = 1.7;
    if (ic.c) ic.c.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, 6.2832); g.stroke(); }); g.stroke(new Path2D(ic.p)); g.restore();
    g.font = '800 54px Poppins, Arial, sans-serif'; g.fillText(String(fecha || '').toUpperCase() + ' ' + String(new Date().getFullYear()).slice(2), C0, C0 + 112);
    g.fillRect(C0 - 74, C0 + 62, 148, 4);
    [[C0 - 150, C0 + 20], [C0 + 150, C0 + 20]].forEach(function (p) { g.beginPath(); for (var j = 0; j < 10; j++) { var rad = j % 2 ? 7 : 16, an = j * Math.PI / 5 - Math.PI / 2; g.lineTo(p[0] + rad * Math.cos(an), p[1] + rad * Math.sin(an)); } g.closePath(); g.fill(); });
    /* tinta corrida (borde suave) + cuerpo */
    x.globalAlpha = .35; x.filter = 'blur(2.2px)'; x.drawImage(t, 0, 0); x.filter = 'none'; x.globalAlpha = .93; x.drawImage(t, 0, 0); x.globalAlpha = 1;
    /* desgaste: manchas de tinta faltante y presion despareja */
    x.globalCompositeOperation = 'destination-out';
    for (i = 0; i < 1500; i++) { var ang = R() * 6.2832, rad2 = Math.sqrt(R()) * 320, sz2 = R() * R() * 5 + .6, edge = rad2 > 270 ? 1.8 : 1; x.globalAlpha = (.25 + R() * .6) * Math.min(1, edge * .75); x.beginPath(); x.ellipse(C0 + rad2 * Math.cos(ang), C0 + rad2 * Math.sin(ang), sz2 * (.7 + R()), sz2, R() * 3, 0, 6.2832); x.fill(); }
    for (i = 0; i < 9; i++) { var an2 = R() * 6.2832, rd = 90 + R() * 220, grd = x.createRadialGradient(C0 + rd * Math.cos(an2), C0 + rd * Math.sin(an2), 2, C0 + rd * Math.cos(an2), C0 + rd * Math.sin(an2), 34 + R() * 50); grd.addColorStop(0, 'rgba(0,0,0,.28)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = grd; x.globalAlpha = 1; x.fillRect(0, 0, S, S); }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    return (INKC[key] = c);
  }
  var SPL = {};
  function splat(k) {
    if (SPL[k]) return SPL[k]; var S = 256, c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d'), R = rnd(SEED[k] + 5); x.fillStyle = INK[k]; x.strokeStyle = INK[k];
    x.globalAlpha = .55; x.lineWidth = 7; x.beginPath(); x.arc(128, 128, 104, 0, 6.2832); x.stroke(); x.globalAlpha = .8;
    for (var i = 0; i < 26; i++) { var a = R() * 6.2832, r = 108 + R() * 16, s = 1.5 + R() * 4.5; x.beginPath(); x.arc(128 + r * Math.cos(a), 128 + r * Math.sin(a), s, 0, 6.2832); x.fill(); }
    for (i = 0; i < 12; i++) { var a2 = R() * 6.2832, l = 12 + R() * 12; x.lineWidth = 3; x.beginPath(); x.moveTo(128 + 98 * Math.cos(a2), 128 + 98 * Math.sin(a2)); x.lineTo(128 + (98 + l) * Math.cos(a2), 128 + (98 + l) * Math.sin(a2)); x.stroke(); }
    return (SPL[k] = c);
  }
  var TIN = {};
  /* sello en un solo color (el de la marca, o dorado) con la fecha en el mismo tono */
  function tinted(k, fecha, hex) {
    var key = k + '|' + (fecha || '') + '|' + hex; if (TIN[key]) return TIN[key];
    if (!LOADED[k]) return 'img/sellos/' + k + '.png';
    var c = document.createElement('canvas'); c.width = c.height = 480; var x = c.getContext('2d');
    x.drawImage(LOADED[k], 0, 0, 480, 480); x.globalCompositeOperation = 'source-in'; x.fillStyle = hex; x.fillRect(0, 0, 480, 480); x.globalCompositeOperation = 'source-over';
    if (fecha) { x.fillStyle = hex; x.font = '700 36px Poppins, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(fecha) + ' ' + String(new Date().getFullYear()).slice(2), 240, 311); }
    return (TIN[key] = c.toDataURL('image/png'));
  }
  window.PV_STAMP = {
    tinted: tinted, tinta: function (k) { return INK[k]; },
    ink: inkCanvas, splat: splat, inkColor: function (k) { return INK[k]; },
    color: function (k) { return COL[k]; },
    url: url,
    svg: function (k, size, estado, fecha, tipo) {
      var WORD = 'COMPLETADO';
      var id = 'st' + (n++), unit = NAME[k] + ' · ' + WORD + ' · VIÑA 27 · ', ring = unit.length <= 28 ? unit + unit : unit, r = size / 2, c = COL[k];
      if (estado === 'vacio') return '<svg xmlns="http://www.w3.org/2000/svg" class="stamp" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + r + '" cy="' + r + '" r="' + (r - 3) + '" fill="none" stroke="#C5D0EA" stroke-width="2" stroke-dasharray="5 5"/><g transform="translate(' + (r - size * .14) + ',' + (r - size * .14) + ') scale(' + (size * .0117) + ')" fill="none" stroke="#C5D0EA" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</g></svg>';
      return '<img class="stamp on" alt="" width="' + size + '" height="' + size + '" src="' + url(k, fecha) + '">';
    }
  };
})();
