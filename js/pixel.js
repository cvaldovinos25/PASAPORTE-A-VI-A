/* Kit pixel art de los juegos: sprites dibujados pixel a pixel (sin suavizado), escenas de fondo animadas por cuadros. */
(function () {
  var PX = {};
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function hex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  PX.mix = function (a, b, t) { var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); };
  /* dibuja un sprite de w x h pixeles con helpers; outline = color del contorno de 1 pixel */
  PX.make = function (w, h, fn, outline) {
    var c = cv(w, h), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    var P = {
      r: function (a, b, ww, hh, col) { x.fillStyle = col; x.fillRect(a, b, ww, hh); },
      px: function (a, b, col) { x.fillStyle = col; x.fillRect(a, b, 1, 1); },
      e: function (cx, cy, rx, ry, col, test) { x.fillStyle = col; for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var dx = (i + .5 - cx) / rx, dy = (j + .5 - cy) / ry; if (dx * dx + dy * dy <= 1 && (!test || test(i, j))) x.fillRect(i, j, 1, 1); } },
      l: function (x0, y0, x1, y1, col) { x.fillStyle = col; var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx - dy; for (;;) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * er; if (e2 > -dy) { er -= dy; x0 += sx; } if (e2 < dx) { er += dx; y0 += sy; } } },
      f: function (test, col) { x.fillStyle = col; for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if (test(i, j)) x.fillRect(i, j, 1, 1); },
      w: w, h: h
    };
    fn(P);
    if (outline) {
      var d = x.getImageData(0, 0, w, h), s = d.data, o = rgb(outline), add = [];
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
        if (s[(j * w + i) * 4 + 3] > 0) continue;
        var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (q) { var a = i + q[0], b = j + q[1]; return a >= 0 && b >= 0 && a < w && b < h && s[(b * w + a) * 4 + 3] > 0; });
        if (n) add.push(i, j);
      }
      x.fillStyle = outline; for (var k = 0; k < add.length; k += 2) x.fillRect(add[k], add[k + 1], 1, 1);
    }
    return c;
  };
  /* sprite desde filas de texto y paleta */
  PX.rows = function (rows, pal, outline) {
    var w = rows[0].length, h = rows.length;
    return PX.make(w, h, function (P) { rows.forEach(function (r, j) { for (var i = 0; i < w; i++) { var ch = r.charAt(i); if (pal[ch]) P.px(i, j, pal[ch]); } }); }, outline);
  };
  var URLS = {};
  PX.url = function (key, c) { return URLS[key] || (URLS[key] = c.toDataURL()); };
  PX.img = function (key, c, cls) { var i = new Image(); i.src = PX.url(key, c); i.draggable = false; i.className = 'px ' + (cls || ''); return i; };

  /* ---------- OGX: gota de daño (2 cuadros) ---------- */
  PX.gota = function (f) {
    return PX.make(11, 14, function (P) {
      var cy = 8.5 + (f ? .6 : 0), ry = 3.9 + (f ? .5 : 0);
      for (var y = 1; y < 6; y++) { var hw = (y - 1) * .78 + .6; P.r(Math.round(5.5 - hw), y, Math.round(hw * 2), 1, '#F0455F'); }
      P.e(5.5, cy, 3.9, ry, '#F0455F');
      P.f(function (i, j) { return j > 5 && (i + j) > 14.5 && Math.pow(i + .5 - 5.5, 2) / 15.2 + Math.pow(j + .5 - cy, 2) / (ry * ry) <= 1; }, '#B8203F');
      P.r(3, 7, 2, 3, '#FF9FB0'); P.px(3, 6, '#FFD3DA'); P.px(4, 7, '#fff');
    }, '#4A0B22');
  };
  /* ---------- Cluny: gemas (5 formas) ---------- */
  var FORMAS = [
    function (x, y) { var dx = x - 8, dy = y - 8; return dx * dx + dy * dy <= 6.3 * 6.3; },
    function (x, y) { return Math.abs(x - 8) + Math.abs(y - 8) <= 7.2; },
    function (x, y) { var dx = Math.abs(x - 8), dy = Math.abs(y - 8); return dy <= 6.4 && dx <= 7.2 - dy * .45 && dx + dy * .55 <= 7.4; },
    function (x, y) { var dx = Math.abs(x - 8), dy = Math.abs(y - 8); return dx <= 6.2 && dy <= 6.2 && !(dx > 5 && dy > 5); },
    function (x, y) { return y >= 2.2 && y <= 13.6 && Math.abs(x - 8) <= (y - 2) * .62 + .6; }
  ];
  PX.gema = function (t, col) {
    var inside = FORMAS[t];
    return PX.make(16, 16, function (P) {
      var dark = PX.mix(col, '#0A1F4D', .38), light = PX.mix(col, '#ffffff', .45), mid = PX.mix(col, '#0A1F4D', .12);
      P.f(function (i, j) { return inside(i + .5, j + .5); }, col);
      P.f(function (i, j) { return inside(i + .5, j + .5) && (i + j) >= 17; }, mid);
      P.f(function (i, j) { return inside(i + .5, j + .5) && (i + j) >= 20; }, dark);
      P.f(function (i, j) { return inside(i + .5, j + .5) && (i + j) <= 11; }, light);
      P.r(4, 4, 2, 2, '#fff'); P.px(6, 4, PX.mix(col, '#fff', .8)); P.px(4, 6, PX.mix(col, '#fff', .8));
    }, PX.mix(col, '#06123a', .72));
  };
  /* ---------- Mossy: frasco con bomba ---------- */
  PX.frasco = function (col, f) {
    return PX.make(18, 26, function (P) {
      var dark = PX.mix(col, '#2a1850', .38), light = PX.mix(col, '#ffffff', .5), dy = f ? 1 : 0;
      P.r(5, 1 + dy, 8, 2, dark); P.r(11, 2 + dy, 3, 2, dark); P.r(8, 3 + dy, 3, 4, '#EDE9F5'); P.r(7, 7 + dy, 5, 2, '#CFC7E4');
      P.r(3, 9, 12, 15, col); P.r(3, 9, 2, 15, light); P.r(13, 9, 2, 15, dark); P.r(4, 23, 10, 1, dark);
      P.r(3, 9, 1, 1, 'rgba(0,0,0,0)'); P.r(6, 13, 7, 7, '#fff'); P.r(7, 15, 5, 1, dark); P.r(7, 17, 3, 1, dark); P.px(11, 17, light);
      P.r(4, 10, 1, 4, '#fff');
    }, PX.mix(col, '#1b0f3a', .75));
  };
  /* ---------- Cocoa Butter: caras de la memoria ---------- */
  function tubo(col, P) {
    var dark = PX.mix(col, '#2a0a14', .4), light = PX.mix(col, '#ffffff', .5);
    P.r(5, 3, 6, 11, col); P.r(5, 3, 2, 11, light); P.r(9, 3, 2, 11, dark); P.r(5, 1, 6, 3, '#F4EDE4'); P.r(5, 3, 6, 1, '#CFC4B8'); P.r(7, 7, 2, 3, '#fff');
  }
  PX.cara = function (n) {
    return PX.make(16, 16, function (P) {
      if (n === 0) tubo('#D3141F', P); else if (n === 1) tubo('#E0267F', P); else if (n === 2) tubo('#7A1238', P);
      else if (n === 3) { P.e(8, 8, 4.6, 6.8, '#7A4B3A'); P.f(function (i, j) { return Math.abs(i - 8) < 1 && j > 2 && j < 14; }, '#B98A70'); P.f(function (i, j) { return Math.abs(Math.abs(i - 8) - 2.6) < .7 && j > 4 && j < 12; }, '#A06E58'); P.r(5, 5, 1, 2, '#D9B49A'); }
      else if (n === 4) { for (var k = 0; k < 8; k++) { var a = k / 8 * 6.283, cx = 8 + Math.cos(a) * 5.1, cy = 8 + Math.sin(a) * 5.1; P.e(cx, cy, 2, 2, k % 2 ? '#F7C845' : '#F2B21B'); } P.e(8, 8, 3.1, 3.1, '#7A4B3A'); P.px(7, 7, '#A06E58'); }
      else if (n === 5) { P.e(5.2, 6, 3.6, 3.2, '#E86A8A'); P.e(10.8, 6, 3.6, 3.2, '#E86A8A'); P.f(function (i, j) { return j >= 6 && j <= 14 && Math.abs(i + .5 - 8) <= (14.4 - j) * .95; }, '#E86A8A'); P.r(4, 4, 2, 2, '#FFB3C6'); P.f(function (i, j) { return j >= 9 && (i + j) > 21; }, '#C94D70'); }
      else if (n === 6) { P.f(function (i, j) { var u = (i - 3) * .7 + (13 - j) * .7, v = -(i - 3) * .7 + (13 - j) * .7; return u >= 0 && u <= 13 && Math.abs(v) <= Math.sin(u / 13 * Math.PI) * 4.2 + .3; }, '#6DB36A'); P.l(3, 13, 12, 4, '#E6F7DD'); P.f(function (i, j) { return (i + j) > 17 && (i + j) < 21 && i > 7; }, '#4C8F4D'); }
      else { P.e(8, 8, 6.4, 6.4, '#6B3A33'); P.e(8, 8, 6.4, 6.4, '#7F4A41', function (i, j) { return i + j < 12; }); P.f(function (i, j) { var dy = j + .5 - 6.4; return j >= 3 && j <= 12 && Math.abs(i + .5 - 8) <= (j < 9 ? (j - 2.4) * .55 : Math.sqrt(Math.max(0, 9 - Math.pow(j - 9, 2))) * .95 + .1); }, '#fff'); }
    }, '#2A1410');
  };
  PX.dorso = function () {
    return PX.make(8, 8, function (P) { P.r(0, 0, 8, 8, '#6B3A33'); P.r(0, 0, 8, 1, '#7F4A41'); P.f(function (i, j) { return (i + j) % 4 === 0; }, '#8B5A50'); P.px(3, 3, '#E9A6B2'); P.px(4, 4, '#E9A6B2'); P.px(3, 4, '#fff'); P.px(4, 3, '#fff'); });
  };
  PX.estrella = function (on) {
    var rows = ['....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.###...###.', '##.......##'];
    var c = PX.rows(rows.map(function (r) { return r.replace(/#/g, '#'); }), { '#': on ? '#FFD93B' : '#6c5a86' }, on ? '#6B3A00' : '#2c2140');
    if (on) { var x = c.getContext('2d'); x.fillStyle = '#FFF3A6'; x.fillRect(4, 3, 2, 2); x.fillStyle = '#E6A21A'; x.fillRect(7, 7, 3, 2); }
    return c;
  };

  /* ---------- escenas de fondo (baja resolución, se ven escaladas sin suavizado) ---------- */
  var ESC = {
    ogx: { bandas: ['#04202F', '#0A4A6B', '#0E8A9C', '#2FD0C0', '#FFB36B', '#FF7AA8'], astro: { c: '#FFE27A', x: .74, y: .2, r: 9 }, estrellas: 50, nubes: ['#7FE6E0', '#FFB3C8'], edif: ['#0B4A63', '#06293C'], vent: '#FFE27A', agua: 0, neon: ['#FFE27A', '#FF6BC8', '#7DF9FF'] },
    cluny: { bandas: ['#2A1B8C', '#3B4BE0', '#2F8BFF', '#5CC8FF', '#FF9EDB'], astro: { c: '#FFE36B', x: .5, y: .4, r: 10 }, estrellas: 30, nubes: ['#FFB3E6', '#C58CFF'], edif: ['#3A3FB8', '#1A1D78'], vent: '#7DF9FF', agua: 1, puente: '#FF5CC0', neon: ['#7DF9FF', '#FF6BC8', '#FFE36B'] },
    mossy: { bandas: ['#6A4CF0', '#A877FF', '#FF9BD6', '#FFC5A3', '#9BF0E6'], astro: { c: '#FFF1C9', x: .22, y: .17, r: 8 }, estrellas: 26, nubes: ['#FFD6F0', '#C9B3FF'], edif: ['#7B5FD0', '#4D3A9E'], vent: '#FFF0FF', agua: 0, colinas: true, neon: ['#FFFFFF', '#FF6BC8', '#7DF9FF'] },
    cacao: { bandas: ['#1A0B3D', '#5B1B7A', '#C23A8F', '#FF7A6B', '#FFC27A'], astro: { c: '#FFD36B', x: .76, y: .2, r: 10 }, estrellas: 50, nubes: ['#FF9AA8', '#C45A9C'], edif: ['#6B2370', '#35103F'], vent: '#FFD36B', agua: 0, colinas: true, neon: ['#FFD36B', '#FF6BC8', '#FFFFFF'] }
  };
  function rng(s) { return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  PX.escena = function (id, W, H, S) {
    var cfg = ESC[id], lw = Math.ceil(W / S), lh = Math.ceil(H / S), c = cv(lw, lh), x = c.getContext('2d'), R = rng(id.length * 977 + 13);
    x.imageSmoothingEnabled = false;
    var est = [], i; for (i = 0; i < cfg.estrellas; i++) est.push({ x: Math.floor(R() * lw), y: Math.floor(R() * lh * .55), f: R() * 6 });
    var nub = []; for (i = 0; i < 5; i++) nub.push({ x: R() * lw, y: lh * (.08 + R() * .32), v: 1.2 + R() * 2.6, s: 7 + Math.floor(R() * 8), d: i % 2 });
    /* capa estática: cielo con tramado + siluetas */
    var st = cv(lw, lh), sx = st.getContext('2d'), nb = cfg.bandas.length;
    cfg.bandas = cfg.bandas.map(function (b) { return b.length > 7 ? b.substr(0, 7) : b; });
    for (var y = 0; y < lh; y++) {
      var k = y / lh * (nb - 1), b0 = Math.floor(k), fr = k - b0, col = cfg.bandas[b0];
      if (b0 < nb - 1 && fr > .5 && ((y % 2 === 0) || fr > .8)) col = cfg.bandas[b0 + 1];
      sx.fillStyle = col; sx.fillRect(0, y, lw, 1);
      if (b0 < nb - 1 && fr > .3 && fr <= .5) { sx.fillStyle = cfg.bandas[b0 + 1]; for (var xx = (y % 2); xx < lw; xx += 2) sx.fillRect(xx, y, 1, 1); }
    }
    if (cfg.astro) { var a = cfg.astro, ax = Math.round(a.x * lw), ay = Math.round(a.y * lh); sx.globalAlpha = .18; sx.fillStyle = a.c; for (var q0 = -a.r - 5; q0 <= a.r + 5; q0++) for (var p0 = -a.r - 5; p0 <= a.r + 5; p0++) if (p0 * p0 + q0 * q0 <= (a.r + 5) * (a.r + 5) && (p0 + q0) % 2 === 0) sx.fillRect(ax + p0, ay + q0, 1, 1); sx.globalAlpha = 1; sx.fillStyle = PX.mix(a.c, cfg.bandas[1], .55); sx.fillRect(ax - a.r - 1, ay - 2, a.r * 2 + 2, 4); for (var q = -a.r; q <= a.r; q++) for (var p = -a.r; p <= a.r; p++) if (p * p + q * q <= a.r * a.r) { sx.fillStyle = (p + q > a.r * .5) ? PX.mix(a.c, '#C98A2B', .35) : a.c; sx.fillRect(ax + p, ay + q, 1, 1); } }
    var base = Math.round(lh * .72);
    function edificios(col, vent, minH, maxH, seed, luz) {
      var Rr = rng(seed), px0 = -2; sx.fillStyle = col;
      while (px0 < lw) { var bw = 8 + Math.floor(Rr() * 11), bh = minH + Math.floor(Rr() * (maxH - minH)); sx.fillStyle = col; sx.fillRect(px0, base - bh, bw, bh + 40);
        if (Rr() > .55) sx.fillRect(px0 + 2, base - bh - 3, 3, 3);
        for (var wy = base - bh + 3; wy < base - 3; wy += 4) for (var wx = px0 + 2; wx < px0 + bw - 2; wx += 3) if (Rr() > (luz ? .5 : .78)) { sx.fillStyle = luz ? cfg.neon[Math.floor(Rr() * 3)] : vent; sx.globalAlpha = luz ? .95 : .35; sx.fillRect(wx, wy, 2, 2); sx.globalAlpha = 1; }
        px0 += bw + (Rr() > .7 ? 1 : 0); }
    }
    if (cfg.colinas) { for (var l = 0; l < 2; l++) { sx.fillStyle = cfg.edif[l]; for (var hx = 0; hx < lw; hx++) { var hh = Math.round(Math.sin(hx / (14 + l * 9) + l * 2) * 6 + (l ? 16 : 24)); sx.fillRect(hx, base - hh, 1, hh + 40); } } }
    else { edificios(PX.mix(cfg.edif[0], cfg.bandas[2], .35), cfg.vent, 14, 36, 11, false); edificios(cfg.edif[1], cfg.vent, 8, 24, 29, true); }
    if (cfg.puente) { var by = base - 14, pc = cfg.puente, pd = PX.mix(pc, '#7a1f5a', .35); sx.fillStyle = pc; sx.fillRect(0, by, lw, 2); sx.fillStyle = pd; sx.fillRect(0, by + 2, lw, 1);
      var x0 = Math.round(lw * .12), x1 = Math.round(lw * .88); sx.fillStyle = pc; sx.fillRect(x0, by - 9, x1 - x0, 2);
      for (var tx = x0; tx < x1 - 6; tx += 12) { for (var d = 0; d < 9; d++) { sx.fillRect(tx + d * .75 | 0, by - 2 - d, 1, 1); sx.fillRect(tx + 12 - (d * .75 | 0), by - 2 - d, 1, 1); } }
      sx.fillStyle = '#2E62C8'; sx.fillRect(x0 + 8, by + 3, 5, 40); sx.fillRect(x1 - 13, by + 3, 5, 40); }
    sx.fillStyle = cfg.edif[1]; sx.fillRect(0, base, lw, lh - base);
    if (cfg.agua) { for (var wy2 = base + 2; wy2 < lh; wy2 += 3) { sx.fillStyle = (wy2 / 3 | 0) % 2 ? '#2F7BF2' : '#4C97F7'; sx.fillRect(0, wy2, lw, 1); } }
    var nubes = cfg.nubes.map(function (cc, k) { return PX.make(24, 12, function (P) { P.e(8, 8, 7, 4, cc); P.e(14, 6, 6, 5, cc); P.e(19, 8, 5, 3.5, cc); P.f(function (i, j) { return j >= 9; }, k ? PX.mix(cc, '#335', .1) : cc); }); });
    var tt = 0, bri = [], fug = null, nf = 2.5; for (i = 0; i < 16; i++) bri.push({ x: R() * lw, y: R() * lh, v: 4 + R() * 8, f: R() * 6, c: cfg.neon[i % 3] });
    return {
      c: c, lw: lw, lh: lh,
      frame: function (dt) {
        tt += dt; x.clearRect(0, 0, lw, lh); x.drawImage(st, 0, 0);
        est.forEach(function (e) { if (Math.sin(tt * 2.2 + e.f) > -.4) { x.fillStyle = '#FFF6D8'; x.fillRect(e.x, e.y, 1, 1); if (Math.sin(tt * 2.2 + e.f) > .9) { x.fillRect(e.x - 1, e.y, 3, 1); x.fillRect(e.x, e.y - 1, 1, 3); } } });
        bri.forEach(function (b) { b.y -= b.v * dt; if (b.y < -3) { b.y = lh + 2; b.x = Math.random() * lw; } var on = Math.sin(tt * 4 + b.f); x.fillStyle = b.c; var bx = Math.round(b.x), by = Math.round(b.y); if (on > 0) { x.fillRect(bx, by, 1, 1); if (on > .7) { x.fillRect(bx - 1, by, 3, 1); x.fillRect(bx, by - 1, 1, 3); } } });
        nf -= dt; if (nf <= 0 && !fug) { fug = { x: Math.random() * lw * .7, y: Math.random() * lh * .25, t: 0 }; } if (fug) { fug.t += dt * 70; for (var tl = 0; tl < 9; tl++) { x.fillStyle = tl ? 'rgba(255,255,255,' + (1 - tl / 9) * .8 + ')' : '#fff'; x.fillRect(Math.round(fug.x + fug.t - tl * 1.5), Math.round(fug.y + (fug.t - tl * 1.5) * .45), 1, 1); } if (fug.t > 60) { fug = null; nf = 2 + Math.random() * 4; } }
        nub.forEach(function (n) { n.x += n.v * dt; if (n.x > lw + 4) n.x = -26; var sp = nubes[n.d]; x.drawImage(sp, Math.round(n.x), Math.round(n.y)); });
        if (cfg.agua) { for (var wy3 = base + 3, kk = 0; wy3 < lh; wy3 += 3, kk++) { x.fillStyle = 'rgba(255,255,255,.55)'; var ox = Math.floor(tt * (kk % 2 ? 6 : -5) + kk * 13) % 22; for (var wx = ox - 22; wx < lw; wx += 22) x.fillRect(wx + 6, wy3, 5 + (kk % 3), 1); } }
      }
    };
  };
  window.PX = PX;
})();
