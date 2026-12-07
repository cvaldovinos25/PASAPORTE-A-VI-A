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
  window.PV_STAMP = {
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
