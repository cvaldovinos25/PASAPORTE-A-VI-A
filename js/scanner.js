/* Cámara + lectura de QR (BarcodeDetector si existe, si no jsQR). */
(function () {
  var stream = null, raf = 0, det = null, onCode = null, onTrack = null, last = '', lastT = 0, cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
  function loop(vid) {
    raf = requestAnimationFrame(function () { loop(vid); });
    if (vid.readyState < 2) return;
    var now = Date.now(); if (now - (loop.t || 0) < 80) return; loop.t = now;
    function track(v, pts) { if (onTrack) onTrack(v, pts); }
    function emit(v) { if (!v) return; if (v === last && now - lastT < 2500) return; last = v; lastT = now; if (onCode) onCode(v); }
    if (det) { det.detect(vid).then(function (r) { if (r && r[0]) { var cp = r[0].cornerPoints; track(r[0].rawValue, cp && cp.length >= 4 ? { tl: cp[0], tr: cp[1], bl: cp[3] } : null); emit(r[0].rawValue); } }).catch(function () {}); return; }
    var w = vid.videoWidth, h = vid.videoHeight; if (!w) return;
    var s = Math.min(1, 480 / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
    cx.drawImage(vid, 0, 0, cv.width, cv.height);
    var d = cx.getImageData(0, 0, cv.width, cv.height), q = window.jsQR && jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' });
    if (q) { var L = q.location; track(q.data, { tl: { x: L.topLeftCorner.x / s, y: L.topLeftCorner.y / s }, tr: { x: L.topRightCorner.x / s, y: L.topRightCorner.y / s }, bl: { x: L.bottomLeftCorner.x / s, y: L.bottomLeftCorner.y / s } }); emit(q.data); }
  }
  window.PV_SCAN = {
    activa: function () { return !!stream; },
    start: function (vid, cb, tr) {
      onCode = cb; onTrack = tr || null;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('sin_api'));
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }).then(function (s) {
        stream = s; vid.srcObject = s; return vid.play();
      }).then(function () { cancelAnimationFrame(raf); loop(vid); });
    },
    attach: function (vid, cb) { onCode = cb; onTrack = null; cancelAnimationFrame(raf); loop(vid); },
    stop: function () { cancelAnimationFrame(raf); if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } last = ''; },
    /* interpreta el contenido de un QR */
    parse: function (txt) {
      txt = String(txt || '').trim();
      var m = txt.match(/[?&]p=(SB-27-[A-Z0-9]{5})/i) || txt.match(/(SB-27-[A-Z0-9]{5})/i);
      if (m) return { tipo: 'pasaporte', id: m[1].toUpperCase() };
      var a = txt.match(/[?&]a=(ogx|cluny|mossy|cacao)-(juego|social|compra)/i) || txt.match(/\b(ogx|cluny|mossy|cacao)-(juego|social|compra)\b/i);
      if (a) return { tipo: 'actividad', marca: a[1].toLowerCase(), act: a[2].toLowerCase() };
      return null;
    }
  };
})();
