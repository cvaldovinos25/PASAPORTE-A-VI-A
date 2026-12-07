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
  var n = 0;
  window.PV_STAMP = {
    color: function (k) { return COL[k]; },
    svg: function (k, size, estado, fecha, tipo) {
      var WORD = { prueba: 'PROBADO', social: 'COMPARTIDO', compra: 'COMPRADO' }[tipo || 'prueba'];
      var id = 'st' + (n++), unit = NAME[k] + ' · ' + WORD + ' · VIÑA 27 · ', ring = unit.length <= 28 ? unit + unit : unit, r = size / 2, c = COL[k];
      if (estado === 'vacio') return '<svg xmlns="http://www.w3.org/2000/svg" class="stamp" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + r + '" cy="' + r + '" r="' + (r - 3) + '" fill="none" stroke="#C5D0EA" stroke-width="2" stroke-dasharray="5 5"/><g transform="translate(' + (r - size * .14) + ',' + (r - size * .14) + ') scale(' + (size * .0117) + ')" fill="none" stroke="#C5D0EA" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</g></svg>';
      return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="stamp on" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="color:' + c + '"><defs><path id="' + id + '" d="M ' + r + ',' + r + ' m -' + (r - size * .09) + ',0 a ' + (r - size * .09) + ',' + (r - size * .09) + ' 0 1,1 ' + (2 * r - size * .18) + ',0 a ' + (r - size * .09) + ',' + (r - size * .09) + ' 0 1,1 -' + (2 * r - size * .18) + ',0"/></defs>' +
        '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 2) + '" fill="none" stroke="' + c + '" stroke-width="2"/><circle cx="' + r + '" cy="' + r + '" r="' + (r - size * .17) + '" fill="none" stroke="' + c + '" stroke-width="1.2"/>' +
        '<text font-size="' + (size * .072) + '" font-weight="600" fill="' + c + '" font-family="Poppins,Arial,sans-serif"><textPath href="#' + id + '" xlink:href="#' + id + '" textLength="' + Math.round(2 * Math.PI * (r - size * .09) * .97) + '" lengthAdjust="spacing">' + ring + '</textPath></text>' +
        '<g transform="translate(' + (r - size * .14) + ',' + (r - size * .17) + ') scale(' + (size * .0117) + ')" fill="none" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</g>' +
        '<text x="' + r + '" y="' + (r + size * .2) + '" text-anchor="middle" font-size="' + (size * .06) + '" font-weight="700" fill="' + c + '" font-family="Poppins,sans-serif">' + (fecha || '') + '</text></svg>';
    }
  };
})();
