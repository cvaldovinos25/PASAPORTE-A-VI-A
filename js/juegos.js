/* Cuatro juegos sin internet, uno por marca. Cada partida da de 0 a 600 puntos. 2 intentos por marca (se cuenta al empezar).
   Musica y sonidos se generan con WebAudio (sin archivos). Al terminar: PV_JUEGO.guardar; al cerrar: PV_JUEGO.terminar (app.js). */
(function () {
  var C = window.PV, T = window.PV_STORE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var MAXP = 600, cur = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = pick(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* bucle con dt acotado: si la pestaña queda en segundo plano el tiempo de juego no corre */
  function bucle(fn) { var last = 0, id, vivo = true; function f(ts) { if (!vivo) return; var dt = last ? Math.min(.05, (ts - last) / 1000) : .016; last = ts; fn(dt); id = requestAnimationFrame(f); } id = requestAnimationFrame(f); return function () { vivo = false; cancelAnimationFrame(id); }; }

  /* ================= audio: sonidos y musica de fondo ================= */
  var AU = (function () {
    var ctx = null, master = null, sfx = null, timer = null, paso = 0, prox = 0, cfg = null, ruido = null, mudo = false, vol = .11;
    try { mudo = localStorage.getItem('pv_mute') === '1'; } catch (e) {}
    function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); sfx = ctx.createGain(); sfx.gain.value = mudo ? 0 : 1; sfx.connect(ctx.destination); var b = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b; } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function nota(dest, f, t, d, tipo, v) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .02); }
    function bombo(t) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(master); o.start(t); o.stop(t + .22); }
    function hat(t, v) { var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; f.type = 'highpass'; f.frequency.value = 7000; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + .06); }
    /* 16 pasos por compas; lead = grados de la escala (null = silencio, +5 = octava arriba); bajos = raiz de cada compas (semitonos) */
    var CFG = {
      ogx: { bpm: 108, raiz: 57, esc: [0, 3, 5, 7, 10], bajos: [0, 0, -4, -2], lead: [0, null, 2, null, 4, null, 2, null, 3, null, 1, null, 2, 3, 4, null], tl: 'triangle', tb: 'sawtooth', k: [0, 6, 8, 14], h: [2, 6, 10, 14], vb: .20, vl: .16 },
      cluny: { bpm: 122, raiz: 60, esc: [0, 2, 4, 7, 9], bajos: [0, 5, -3, 7], lead: [4, 2, 0, 2, 4, 2, 0, null, 3, 1, 3, 4, 2, null, 0, 2], tl: 'sine', tb: 'triangle', k: [0, 4, 8, 12], h: [2, 6, 10, 14], vb: .22, vl: .20 },
      mossy: { bpm: 100, raiz: 62, esc: [0, 2, 3, 5, 7], bajos: [0, 0, 3, -2], lead: [null, 3, null, 2, 4, null, 2, null, null, 3, 1, null, 2, null, 4, 3], tl: 'square', tb: 'triangle', k: [0, 3, 8, 11], h: [4, 12, 15], vb: .22, vl: .07 },
      cacao: { bpm: 92, raiz: 55, esc: [0, 2, 4, 7, 9], bajos: [0, -3, 5, 2], lead: [0, null, 4, null, 3, null, 2, null, 4, null, 2, null, 1, null, 0, null], tl: 'triangle', tb: 'sine', k: [0, 8], h: [4, 12], vb: .26, vl: .17 }
    };
    var TR = { ogx: 'audio/ogx.mp3', cluny: 'audio/cluny.mp3', mossy: 'audio/mossy.mp3', cacao: 'audio/cacao.mp3' }, bufs = {}, src = null, pista = 0;
    function cargar(id) {
      if (!TR[id] || !ac()) return Promise.resolve(null);
      if (!bufs[id]) bufs[id] = fetch(TR[id] + '?v=' + ((window.PV && window.PV.VERSION) || '')).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); }); }).catch(function () { delete bufs[id]; return null; });
      return bufs[id];
    }
    function paraSrc() { if (src) { try { src.stop(ctx.currentTime + .35); } catch (e) {} src = null; } }
    function programa() {
      if (!ctx || !cfg) return; var dur = 60 / cfg.bpm / 4;
      while (prox < ctx.currentTime + .18) {
        var p = paso % 16, comp = Math.floor(paso / 16) % 4, raiz = cfg.raiz + cfg.bajos[comp];
        if (cfg.k.indexOf(p) >= 0) bombo(prox);
        if (cfg.h.indexOf(p) >= 0) hat(prox, .12);
        if (p % 4 === 0) nota(master, mtof(raiz - 12), prox, dur * 3.6, cfg.tb, cfg.vb);
        var g = cfg.lead[p]; if (g !== null) { var oct = Math.floor(g / 5), gi = g % 5; nota(master, mtof(raiz + 12 + cfg.esc[gi] + oct * 12), prox, dur * 2.4, cfg.tl, cfg.vl); }
        prox += dur; paso++;
      }
    }
    return {
      mudo: function () { return mudo; },
      alternar: function () { mudo = !mudo; try { localStorage.setItem('pv_mute', mudo ? '1' : '0'); } catch (e) {} if (ctx) { master.gain.setTargetAtTime(mudo ? 0 : vol, ctx.currentTime, .05); sfx.gain.value = mudo ? 0 : 1; } return mudo; },
      musica: function (id) {
        if (!ac()) return; clearInterval(timer); timer = null; paraSrc(); var tok = ++pista; vol = TR[id] ? .6 : .11;
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); master.gain.linearRampToValueAtTime(mudo ? 0 : vol, ctx.currentTime + .8);
        function sint() { cfg = CFG[id]; paso = 0; prox = ctx.currentTime + .08; timer = setInterval(programa, 40); }
        if (!TR[id]) { sint(); return; }
        cargar(id).then(function (b) { if (tok !== pista || !ctx) return; if (!b) { sint(); return; } src = ctx.createBufferSource(); src.buffer = b; src.loop = true; src.connect(master); src.start(); });
      },
      parar: function () { pista++; clearInterval(timer); timer = null; paraSrc(); if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, .12); } },
      pausa: function (v) { if (!ctx) return; try { v ? ctx.suspend() : ctx.resume(); } catch (e) {} },
      tono: function (f, d, tipo, v) { if (mudo || !ac()) return; nota(sfx, f, ctx.currentTime, d || .18, tipo || 'sine', v || .18); },
      desbloquear: ac, precargar: cargar
    };
  })();
  document.addEventListener('visibilitychange', function () { if (cur) AU.pausa(document.hidden); });
  function tono(f, d) { AU.tono(f, d); }

  /* ================= efectos visuales ================= */
  function flota(stage, x, y, txt, cls) { var e = document.createElement('div'); e.className = 'gm-float ' + (cls || ''); e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; stage.appendChild(e); setTimeout(function () { e.remove(); }, 900); }
  function chispas(stage, x, y, color, n) { for (var i = 0; i < (n || 7); i++) { var e = document.createElement('i'); e.className = 'gm-spark'; var a = Math.random() * 6.28, d = rnd(18, 46); e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;background:' + color + ';--dx:' + Math.cos(a) * d + 'px;--dy:' + Math.sin(a) * d + 'px'; stage.appendChild(e); (function (el) { setTimeout(function () { el.remove(); }, 560); })(e); } }
  function confeti(host, colores) { for (var i = 0; i < 46; i++) { var e = document.createElement('i'); e.className = 'gm-conf'; e.style.cssText = 'left:' + rnd(5, 95) + '%;background:' + colores[i % colores.length] + ';--dx:' + rnd(-90, 90) + 'px;--r:' + rnd(-540, 540) + 'deg;animation-delay:' + rnd(0, .35) + 's;animation-duration:' + rnd(1.3, 2.2) + 's'; host.appendChild(e); (function (el) { setTimeout(function () { el.remove(); }, 2700); })(e); } }

  /* ================= OGX: Escudo ================= */
  function escudo(stage, api) {
    var cv = document.createElement('canvas'); stage.appendChild(cv); var ctx = cv.getContext('2d'), W, H, dpr;
    function size() { var r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false; }
    size();
    var N = 90, PERFECTO = 250, base = Math.max(92, W * .27), nivel = 0, avisoMala = false, sh = { x: W / 2, w: base, glow: 0 }, plan = (function () { var a = [], ix = [], k; for (k = 0; k < N; k++) { a.push(0); if (k >= 12) ix.push(k); } shuffle(ix); ix.slice(0, 14).forEach(function (i) { a[i] = 1; }); return a; })(), target = W / 2, drops = [], spawned = 0, t = 0, next = .7, combo = 0, raw = 0, ch = [], tx = null, perdidas = 0, fin = false, flash = 0, bokeh = [], racha = 0;
    for (var b = 0; b < 26; b++) bokeh.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(4, 20), v: rnd(6, 22), a: rnd(.04, .14) });
    function mover(e) { var r = cv.getBoundingClientRect(); target = Math.max(sh.w / 2, Math.min(W - sh.w / 2, (e.clientX || 0) - r.left)); }
    cv.addEventListener('pointerdown', mover); cv.addEventListener('pointermove', mover); cv.style.touchAction = 'none';
    function pts() { return Math.min(MAXP, Math.round(raw / PERFECTO * MAXP)); }
    function gota(x, y, r, a) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.9); ctx.bezierCurveTo(x + r * 1.15, y - r * .3, x + r, y + r, x, y + r); ctx.bezierCurveTo(x - r, y + r, x - r * 1.15, y - r * .3, x, y - r * 1.9); ctx.fillStyle = a; ctx.fill(); }
    api.msg('Atrapa las gotas rosadas', 'good');
    var stop = bucle(function (dt) {
      if (fin) return; t += dt; sh.x += (target - sh.x) * Math.min(1, dt * 20); sh.glow = Math.max(0, sh.glow - dt * 3); flash = Math.max(0, flash - dt * 2.5);
      if (spawned < N && t >= next) { drops.push({ x: rnd(24, W - 24), y: -30, py: -30, vy: 150 + spawned * 2.2, r: 11, ph: rnd(0, 6), bad: plan[spawned], sw: spawned >= 30 ? rnd(22, 55) * (Math.random() < .5 ? -1 : 1) : 0, x0: 0 }); drops[drops.length - 1].x0 = drops[drops.length - 1].x; spawned++; next += Math.max(.4, .8 - spawned * .0045);
        var nv = Math.floor(spawned / 30); if (nv > nivel && nv <= 2) { nivel = nv; sh.w = base * (1 - nivel * .14); api.msg(nivel === 1 ? 'Nivel 2: cae más rápido y el escudo se achica' : 'Nivel 3: las gotas se mueven de lado', 'warn'); AU.tono(660, .3, 'triangle', .2); } if (N - spawned === 10) api.msg('¡Recta final!', 'warn'); }
      var top = H - 84;
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i]; d.py = d.y; d.y += d.vy * dt; if (d.sw) d.x = Math.max(16, Math.min(W - 16, d.x0 + Math.sin(t * 2.4 + d.ph) * d.sw));
        if (d.py + d.r <= top + 4 && d.y + d.r >= top && Math.abs(d.x - sh.x) <= sh.w / 2 + d.r * .6) {
          if (d.bad) { drops.splice(i, 1); raw = Math.max(0, raw - 4); combo = 0; flash = 1; AU.tono(130, .35, 'sawtooth', .14); for (var kk = 0; kk < 8; kk++) ch.push({ x: d.x, y: top, vx: rnd(-110, 110), vy: rnd(-200, -40), l: .5 }); tx = { s: '-4', x: d.x, y: top - 18, l: .8 }; if (!avisoMala) { avisoMala = true; api.msg('¡Esquiva las gotas oscuras!', 'warn'); } continue; }
          var m = 1 + Math.min(3, Math.floor(combo / 5)); raw += m; combo++; drops.splice(i, 1); sh.glow = 1; AU.tono(520 + Math.min(combo, 14) * 38, .1, 'triangle');
          for (var k = 0; k < 10; k++) ch.push({ x: d.x, y: top, vx: rnd(-130, 130), vy: rnd(-260, -60), l: .6 });
          tx = { s: m > 1 ? 'x' + m : '+1', x: d.x, y: top - 18, l: .8 };
          if (combo === 5) api.msg('¡Racha de 5!', 'good'); if (combo === 10) api.msg('¡Brillo total!', 'great'); if (combo === 20) api.msg('¡Escudo legendario!', 'great'); if (combo === 35) api.msg('¡Imparable!', 'great');
        } else if (d.y > H + 24) { drops.splice(i, 1); if (d.bad) continue; if (combo >= 5) { api.msg('Se cortó la racha, ¡sigue!', 'warn'); flash = 1; AU.tono(150, .3, 'sawtooth', .12); } combo = 0; perdidas++; }
      }
      ch.forEach(function (c) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 520 * dt; c.l -= dt; }); ch = ch.filter(function (c) { return c.l > 0; });
      if (tx) { tx.y -= 36 * dt; tx.l -= dt; if (tx.l <= 0) tx = null; }
      bokeh.forEach(function (o) { o.y -= o.v * dt; if (o.y < -30) { o.y = H + 30; o.x = rnd(0, W); } });
      api.hud(pts(), 'Nivel ' + (nivel + 1) + ' · ' + Math.max(0, N - spawned + drops.length) + ' gotas', 1 - (N - spawned + drops.length) / N);
      dibuja();
      if (spawned >= N && !drops.length) { fin = true; api.fin(pts()); }
    });
    var S = 3, GF = [PX.gota(0), PX.gota(1)], MALA = PX.make(11, 14, function (P) { P.e(5.5, 8.5, 4.9, 5, '#4B2F6B'); P.e(5.5, 8.5, 4.9, 5, '#33204D', function (i, j) { return i + j > 15; }); P.px(5, 2, '#4B2F6B'); P.px(5, 1, '#4B2F6B'); P.px(2, 4, '#4B2F6B'); P.px(8, 4, '#4B2F6B'); P.px(3, 7, '#FF5A78'); P.px(4, 8, '#FF5A78'); P.px(7, 7, '#FF5A78'); P.px(6, 8, '#FF5A78'); P.r(4, 11, 3, 1, '#FFE9A8'); }, '#1B0F2D'), wpx = Math.max(16, Math.round(sh.w / S)), ESC = [0, 1].map(function (lit) {
      return PX.make(wpx, 6, function (P) {
        var a = lit ? '#FFFFFF' : '#FFF3B0', b = lit ? '#FFF3B0' : '#F6E3A6', c = lit ? '#FFD93B' : '#E0AE3C', d = lit ? '#E0AE3C' : '#B07F1C';
        P.r(1, 0, wpx - 2, 1, a); P.r(0, 1, wpx, 1, b); P.r(0, 2, wpx, 2, c); P.r(1, 4, wpx - 2, 1, d);
        for (var k = 4; k < wpx - 3; k += 6) { P.px(k, 1, '#fff'); P.px(k, 3, d); }
      }, '#5A3B00');
    });
    function Q(v) { return Math.round(v / S) * S; }
    function txt(s2, x, y, sz, col, al) { ctx.font = sz + 'px "Press Start 2P", monospace'; ctx.textAlign = al || 'center'; ctx.fillStyle = '#2B0F3A'; ctx.fillText(s2, x + 2, y + 2); ctx.fillText(s2, x - 2, y); ctx.fillStyle = col; ctx.fillText(s2, x, y); }
    function dibuja() {
      ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = false;
      var fy = Q(H - 48), x, k;
      ctx.fillStyle = '#DCE8EA'; ctx.fillRect(0, fy, W, H - fy); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, fy, W, S); ctx.fillStyle = '#9DB4BA'; ctx.fillRect(0, fy + S, W, S);
      ctx.fillStyle = '#B8CCD0'; for (x = 0; x < W; x += S * 12) { ctx.fillRect(x, fy + S * 2, S, S * 6); } ctx.fillRect(0, fy + S * 8, W, S); for (x = S * 6; x < W; x += S * 12) ctx.fillRect(x, fy + S * 9, S, S * 6);
      ctx.fillStyle = '#7F9AA2'; ctx.fillRect(0, H - S, W, S);
      var f = Math.floor(t * 6);
      drops.forEach(function (d) {
        var fr = (f + Math.floor(d.ph)) % 2;
        ctx.fillStyle = 'rgba(255,230,240,.35)'; ctx.fillRect(Q(d.x) - S, Q(d.y - 33), S * 2, S * 3); ctx.fillStyle = 'rgba(255,230,240,.2)'; ctx.fillRect(Q(d.x), Q(d.y - 48), S, S * 3);
        ctx.drawImage(d.bad ? MALA : GF[fr], Q(d.x - 16), Q(d.y - 21), 11 * S, 14 * S);
      });
      var top = H - 84, ww = Math.max(S * 12, Q(sh.w)), sx = Q(sh.x - ww / 2);
      if (sh.glow > .05) { ctx.fillStyle = 'rgba(255,240,170,' + (sh.glow * .45) + ')'; ctx.fillRect(sx - S * 2, Q(top) - S * 4, ww + S * 4, S * 3); ctx.fillRect(sx, Q(top) - S * 7, ww, S * 2); }
      ctx.drawImage(ESC[sh.glow > .4 ? 1 : 0], sx, Q(top) - S, ww, 7 * S);
      ch.forEach(function (c) { if (c.l > .3 || Math.floor(c.l * 20) % 2) { ctx.fillStyle = ['#FFF3B0', '#FFD93B', '#FFFFFF'][Math.floor(c.x + c.y) % 3 < 0 ? 0 : Math.floor(c.x + c.y) % 3]; ctx.fillRect(Q(c.x), Q(c.y), S, S); } });
      if (tx) { txt(tx.s, Q(tx.x), Q(tx.y), 14, tx.s.length > 2 ? '#FFD93B' : '#FFFFFF'); }
      if (combo > 1) { txt('RACHA ' + combo, 14, H - 62, 9, '#FFFFFF', 'left'); var nb = Math.min(12, Math.ceil(combo / 3)); for (k = 0; k < 12; k++) { ctx.fillStyle = '#2B0F3A'; ctx.fillRect(14 + k * 9 - 1, H - 54, 9, 10); ctx.fillStyle = k < nb ? (k > 8 ? '#FF6BA6' : '#FFD93B') : '#5A3B6E'; ctx.fillRect(14 + k * 9, H - 53, 7, 8); } }
      if (flash > 0) { var th = Q(S * 2 + flash * 14); ctx.fillStyle = 'rgba(255,90,120,' + (flash * .6) + ')'; ctx.fillRect(0, 0, W, th); ctx.fillRect(0, 0, th, H); ctx.fillRect(W - th, 0, th, H); }
    }
    return { stop: function () { stop(); }, pts: pts, dbg: function () { return { drops: drops, sh: sh, W: W, H: H, perdidas: perdidas }; }, move: function (x) { x = Math.max(sh.w / 2, Math.min(W - sh.w / 2, x)); target = x; sh.x = x; } };
  }

  /* ================= Cluny: Barrera ================= */
  function barrera(stage, api) {
    var R = 6, K = 15, NEED = 5, TIEMPO = 90, COLS = ['#1E63E8', '#12B5C4', '#7A5CF0', '#F2A71B', '#EE5A86'];
    stage.classList.add('g-barrera'); var GEMA = COLS.map(function (c, i) { return PX.gema(i, c); }); var rect = stage.getBoundingClientRect(), W = rect.width, Hs = rect.height, cs = Math.floor(Math.min((W - 24) / R, (Hs - 110) / R));
    var bar = document.createElement('div'); bar.className = 'bq-bar'; stage.appendChild(bar);
    var slots = COLS.map(function (c, i) { var s = document.createElement('div'); s.className = 'bq-slot'; s.innerHTML = '<i></i><em></em>'; s.firstChild.appendChild(PX.img('g' + i, GEMA[i])); bar.appendChild(s); return s; });
    var board = document.createElement('div'); board.className = 'bq-board'; board.style.width = board.style.height = cs * R + 'px'; stage.appendChild(board);
    var grid = [], el = [], busy = false, raw = 0, tiempo = TIEMPO, cuenta = [0, 0, 0, 0, 0], barreras = 0, sel = null, fin = false, timers = [], ocioso = 0, aviso10 = false, hintEls = [];
    function after(ms, f) { var id = setTimeout(function () { if (!fin) f(); }, ms); timers.push(id); }
    function pts() { return Math.min(MAXP, Math.round(raw / K)); }
    function nivelC() { return tiempo > 60 ? 0 : tiempo > 30 ? 1 : 2; }
    var nivelPrev = 0;
    function mk(t, r, c, desdeArriba) {
      var d = document.createElement('div'); d.className = 'bq-t' + (desdeArriba ? '' : ' in'); d.style.width = d.style.height = cs - 6 + 'px'; d.appendChild(PX.img('g' + t, GEMA[t])); d.dataset.t = t;
      d.style.transition = 'none'; d.style.transform = 'translate(' + (c * cs + 3) + 'px,' + ((desdeArriba ? r - R - 1 : r) * cs + 3) + 'px)'; board.appendChild(d);
      if (desdeArriba) { void d.offsetWidth; } d.style.transition = ''; return d;
    }
    function pos(d, r, c) { d.style.transform = 'translate(' + (c * cs + 3) + 'px,' + (r * cs + 3) + 'px)'; }
    function azar(r, c) { var t; do { t = pick(5); } while ((c >= 2 && grid[r][c - 1] === t && grid[r][c - 2] === t) || (r >= 2 && grid[r - 1][c] === t && grid[r - 2][c] === t)); return t; }
    function nuevo() { board.innerHTML = ''; grid = []; el = []; for (var r = 0; r < R; r++) { grid[r] = []; el[r] = []; for (var c = 0; c < R; c++) { grid[r][c] = azar(r, c); el[r][c] = mk(grid[r][c], r, c); el[r][c].style.animationDelay = (r * 40 + c * 25) + 'ms'; } } if (!hayJugada()) nuevo(); }
    function matches(g) {
      var m = {}, r, c, k;
      for (r = 0; r < R; r++) for (c = 0; c < R - 2; c++) { var t = g[r][c]; if (t >= 0 && g[r][c + 1] === t && g[r][c + 2] === t) for (k = 0; k < 3; k++) m[r + ',' + (c + k)] = 1; }
      for (c = 0; c < R; c++) for (r = 0; r < R - 2; r++) { var u = g[r][c]; if (u >= 0 && g[r + 1][c] === u && g[r + 2][c] === u) for (k = 0; k < 3; k++) m[(r + k) + ',' + c] = 1; }
      return Object.keys(m).map(function (s) { var p = s.split(','); return [+p[0], +p[1]]; });
    }
    function sw(g, a, b) { var t = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = t; }
    function jugadas() { var out = [], r, c; for (r = 0; r < R; r++) for (c = 0; c < R; c++) { [[0, 1], [1, 0]].forEach(function (d) { var r2 = r + d[0], c2 = c + d[1]; if (r2 >= R || c2 >= R) return; sw(grid, [r, c], [r2, c2]); var n = matches(grid).length; sw(grid, [r, c], [r2, c2]); if (n) out.push({ a: [r, c], b: [r2, c2], n: n }); }); } return out; }
    function hayJugada() { return jugadas().length > 0; }
    function quitaHint() { hintEls.forEach(function (e) { e.classList.remove('hint'); }); hintEls = []; ocioso = 0; }
    function marcarBarrera() { slots.forEach(function (s, i) { s.querySelector('em').style.setProperty('--w', Math.min(100, cuenta[i] / NEED * 100) + '%'); s.classList.toggle('ok', cuenta[i] >= NEED); }); }
    function intercambiar(a, b) {
      if (busy || fin) return; busy = true; sel = null; quitaHint();
      sw(grid, a, b); var ea = el[a[0]][a[1]], eb = el[b[0]][b[1]]; el[a[0]][a[1]] = eb; el[b[0]][b[1]] = ea; pos(ea, b[0], b[1]); pos(eb, a[0], a[1]);
      after(200, function () {
        if (!matches(grid).length) { sw(grid, a, b); el[a[0]][a[1]] = ea; el[b[0]][b[1]] = eb; pos(ea, a[0], a[1]); pos(eb, b[0], b[1]); AU.tono(170, .14, 'sawtooth', .1); var pen = nivelC() === 0 ? 2 : nivelC() === 1 ? 2.5 : 3; tiempo = Math.max(0, tiempo - pen); flota(board, board.offsetWidth / 2, board.offsetHeight / 2, '-' + pen + ' s', 'big'); stage.classList.add('mal'); setTimeout(function () { stage.classList.remove('mal'); }, 300); after(200, function () { busy = false; }); }
        else resolver(1);
      });
    }
    function resolver(cadena) {
      var m = matches(grid); if (!m.length) { busy = false; if (!hayJugada()) { api.msg('Sin jugadas: mezclando', 'warn'); nuevo(); } return; }
      var gx = 0, gy = 0;
      m.forEach(function (p) { var t = grid[p[0]][p[1]]; cuenta[t]++; raw += 10 * cadena; var e = el[p[0]][p[1]]; e.classList.add('pop'); chispas(board, p[1] * cs + cs / 2, p[0] * cs + cs / 2, COLS[t], 5); grid[p[0]][p[1]] = -1; gx += p[1] * cs + cs / 2; gy += p[0] * cs + cs / 2; });
      flota(board, gx / m.length, gy / m.length, '+' + (m.length * 10 * cadena / K).toFixed(0), cadena > 1 ? 'big' : '');
      AU.tono(380 + cadena * 80 + m.length * 12, .16, 'triangle');
      if (cadena === 2) api.msg('¡Combo x2!', 'good'); if (cadena === 3) api.msg('¡Combo x3, increíble!', 'great'); if (cadena >= 4) api.msg('¡Cascada x' + cadena + '!', 'great'); if (m.length >= 5 && cadena === 1) api.msg('¡Gran jugada!', 'good');
      if (cuenta.every(function (n) { return n >= NEED; })) { cuenta = cuenta.map(function (n) { return n - NEED; }); barreras++; NEED = Math.min(9, NEED + 1); api.msg('Barrera ' + barreras + ' lista: la próxima pide ' + NEED + ' de cada una', 'great'); raw += 150; AU.tono(880, .4, 'triangle', .2); AU.tono(1320, .5, 'sine', .12); bar.classList.add('flash'); setTimeout(function () { bar.classList.remove('flash'); }, 700); api.msg('¡Barrera completa! Bono +' + Math.round(150 / K), 'great'); }
      marcarBarrera();
      after(240, function () {
        m.forEach(function (p) { if (el[p[0]][p[1]]) { board.removeChild(el[p[0]][p[1]]); el[p[0]][p[1]] = null; } });
        for (var c = 0; c < R; c++) {
          var col = [], r; for (r = R - 1; r >= 0; r--) if (grid[r][c] >= 0) col.push({ t: grid[r][c], e: el[r][c] });
          var falta = R - col.length; for (r = 0; r < R; r++) { grid[r][c] = -1; el[r][c] = null; }
          for (var i = 0; i < col.length; i++) { grid[R - 1 - i][c] = col[i].t; el[R - 1 - i][c] = col[i].e; pos(col[i].e, R - 1 - i, c); }
          for (var j = 0; j < falta; j++) { var t = pick(5), rr = falta - 1 - j; grid[rr][c] = t; var d = mk(t, rr, c, true); el[rr][c] = d; (function (dd, r2, c2) { setTimeout(function () { pos(dd, r2, c2); }, 20); })(d, rr, c); }
        }
        after(320, function () { resolver(cadena + 1); });
      });
    }
    var ini = null;
    function celda(e) { var b = board.getBoundingClientRect(); return [Math.floor((e.clientY - b.top) / cs), Math.floor((e.clientX - b.left) / cs)]; }
    board.style.touchAction = 'none';
    board.addEventListener('pointerdown', function (e) { if (busy || fin) return; quitaHint(); var c = celda(e); if (c[0] < 0 || c[0] >= R || c[1] < 0 || c[1] >= R) return; ini = { c: c, x: e.clientX, y: e.clientY }; });
    board.addEventListener('pointerup', function (e) {
      if (!ini || busy || fin) { ini = null; return; }
      var dx = e.clientX - ini.x, dy = e.clientY - ini.y, a = ini.c, b = null; ini = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > cs * .3) b = Math.abs(dx) > Math.abs(dy) ? [a[0], a[1] + (dx > 0 ? 1 : -1)] : [a[0] + (dy > 0 ? 1 : -1), a[1]];
      else if (sel && Math.abs(sel[0] - a[0]) + Math.abs(sel[1] - a[1]) === 1) { b = a; a = sel; }
      else { if (sel) el[sel[0]][sel[1]].classList.remove('sel'); sel = a; el[a[0]][a[1]].classList.add('sel'); return; }
      if (sel) { el[sel[0]][sel[1]] && el[sel[0]][sel[1]].classList.remove('sel'); sel = null; }
      if (b[0] < 0 || b[0] >= R || b[1] < 0 || b[1] >= R) return; intercambiar(a, b);
    });
    nuevo(); marcarBarrera(); api.msg('Une 3 ceramidas iguales', 'good');
    var stop = bucle(function (dt) {
      if (fin) return; tiempo -= dt; api.hud(pts(), 'Nivel ' + (nivelC() + 1) + ' · ' + Math.max(0, Math.ceil(tiempo)) + ' s', tiempo / TIEMPO);
      if (nivelC() > nivelPrev) { nivelPrev = nivelC(); api.msg(nivelPrev === 1 ? 'Nivel 2: sin pistas, y fallar cuesta más' : 'Nivel 3: ¡último tramo!', 'warn'); AU.tono(660, .3, 'triangle', .2); }
      if (!busy) { ocioso += dt; if (ocioso > 5 && nivelC() === 0 && !hintEls.length) { var j = jugadas(); if (j.length) { var h = j[pick(j.length)]; hintEls = [el[h.a[0]][h.a[1]], el[h.b[0]][h.b[1]]]; hintEls.forEach(function (e) { e.classList.add('hint'); }); } } }
      if (!aviso10 && tiempo <= 10) { aviso10 = true; api.msg('¡Últimos 10 segundos!', 'warn'); }
      if (tiempo <= 0) { fin = true; api.fin(pts()); }
    });
    return { stop: function () { fin = true; stop(); timers.forEach(clearTimeout); }, pts: pts, dbg: function () { return { grid: grid, busy: busy, jugadas: jugadas, raw: raw, barreras: barreras }; }, swap: intercambiar };
  }

  /* ================= Mossy: Rulos ================= */
  function rulos(stage, api) {
    stage.classList.add('g-rulos');
    var DEF = [{ c: '#F5A8C2', f: 262 }, { c: '#52C5C9', f: 330 }, { c: '#E9D8B8', f: 392 }, { c: '#9C85E6', f: 523 }];
    var cont = document.createElement('div'); cont.className = 'rl'; stage.appendChild(cont);
    var pr = document.createElement('div'); pr.className = 'rl-prog'; stage.appendChild(pr);
    var msg = document.createElement('div'); msg.className = 'rl-msg'; stage.appendChild(msg);
    var bt = DEF.map(function (d, i) {
      var b = document.createElement('button'); b.className = 'rl-b'; b.style.setProperty('--c', d.c); b.setAttribute('aria-label', 'Frasco ' + (i + 1));
      b.appendChild(PX.img('fa' + i, PX.frasco(d.c, 0), 'f0')); b.appendChild(PX.img('fb' + i, PX.frasco(d.c, 1), 'f1')); var rg0 = document.createElement('span'); rg0.className = 'rg'; b.appendChild(rg0);
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); tocar(i); }); cont.appendChild(b); return b;
    });
    var seq = [], idx = 0, modo = 'espera', vidas = 2, taps = 0, ronda = 1, fin = false, timers = [];
    function after(ms, f) { var id = setTimeout(function () { if (!fin) f(); }, ms); timers.push(id); }
    function pts() { return Math.min(MAXP, taps * 12); }
    function hud() { api.hud(pts(), 'Ronda ' + ronda + ' · Vidas ' + vidas, vidas / 2); }
    function puntos() { pr.innerHTML = ''; seq.forEach(function (s, k) { var d = document.createElement('i'); if (k < idx) d.className = 'ok'; pr.appendChild(d); }); }
    function luz(i, ms) { bt[i].classList.add('on'); AU.tono(DEF[i].f, ms / 1000 + .05, 'triangle', .22); var r = bt[i].querySelector('.rg'); r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); setTimeout(function () { bt[i].classList.remove('on'); }, ms); }
    function mostrar() {
      modo = 'mostrar'; idx = 0; puntos(); msg.textContent = 'Mira con atención'; api.msg('Ronda ' + ronda, 'good'); var v = Math.max(220, 560 - (ronda - 1) * 50); if (ronda >= 6) { var ord = shuffle([0, 1, 2, 3]); bt.forEach(function (b, k) { b.style.order = ord[k]; }); if (ronda === 6) api.msg('¡Los frascos cambian de lugar!', 'warn'); }
      seq.forEach(function (s, k) { after(700 + k * (v + 180), function () { luz(s, v); }); });
      after(700 + seq.length * (v + 180), function () { modo = 'input'; idx = 0; puntos(); msg.textContent = 'Tu turno'; });
    }
    function tocar(i) {
      if (modo !== 'input' || fin) return; luz(i, 220);
      if (seq[idx] === i) {
        idx++; taps++; hud(); puntos();
        if (pts() >= MAXP) { fin = true; api.msg('¡Puntaje máximo!', 'great'); setTimeout(function () { api.fin(MAXP); }, 500); return; }
        if (idx === seq.length) { modo = 'espera'; ronda++; msg.textContent = '¡Perfecto!'; api.msg(['¡Perfecto!', '¡Qué oído!', '¡Estilo puro!', '¡Sin errores!'][pick(4)], 'great'); after(900, function () { seq.push(pick(4)); mostrar(); }); }
      } else {
        vidas--; hud(); modo = 'espera'; stage.classList.add('mal'); setTimeout(function () { stage.classList.remove('mal'); }, 380); AU.tono(150, .4, 'sawtooth', .14);
        if (vidas <= 0) { fin = true; api.msg('Se acabaron las vidas', 'warn'); setTimeout(function () { api.fin(pts()); }, 650); return; }
        msg.textContent = 'Casi'; api.msg('Casi, ¡otra vez!', 'warn'); after(1000, mostrar);
      }
    }
    seq = [pick(4), pick(4), pick(4)]; hud(); after(500, mostrar);
    return { stop: function () { fin = true; timers.forEach(clearTimeout); }, pts: pts, dbg: function () { return { seq: seq, modo: modo, idx: idx, vidas: vidas }; }, tap: tocar };
  }

  /* ================= Cocoa Butter: Memorice ================= */
  function memo(stage, api) {
    stage.classList.add('g-memo');
    var grid = document.createElement('div'); grid.className = 'mm'; stage.appendChild(grid);
    var RONDAS = [{ n: 6, t: 45 }, { n: 8, t: 55 }, { n: 8, t: 60, mezcla: true }];
    var ronda = 0, faces = [], abiertas = [], bloq = true, parRonda = 0, pares = 0, errores = 0, bonus = 0, tiempo = RONDAS[0].t, fin = false, timers = [], cards = [], racha = 0, aviso10 = false;
    function pts() { return Math.max(0, Math.min(MAXP, pares * 26 + bonus - errores * 12)); }
    function cara(f) { return PX.img('c' + f, PX.cara(f)); }
    function armar() {
      var R = RONDAS[ronda]; grid.innerHTML = ''; cards = []; abiertas = []; parRonda = 0; tiempo = R.t; aviso10 = false; bloq = true;
      faces = shuffle(shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, R.n).concat(shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 0)));
      faces = shuffle(faces.concat(faces));
      faces.forEach(function (f, i) {
        var c = document.createElement('button'); c.className = 'mm-c'; c.style.animationDelay = (i * 45) + 'ms'; c.setAttribute('aria-label', 'Carta ' + (i + 1));
        c.innerHTML = '<span class="in"><span class="bk"></span><span class="fr"></span></span>'; c.querySelector('.bk').style.backgroundImage = 'url(' + PX.url('dorso', PX.dorso()) + ')'; c.querySelector('.fr').appendChild(cara(f));
        c.addEventListener('pointerdown', function (e) { e.preventDefault(); voltear(i); }); grid.appendChild(c); cards.push(c);
      });
      timers.push(setTimeout(function () { bloq = false; }, 800 + faces.length * 20));
      api.msg('Ronda ' + (ronda + 1) + ' de 3: encuentra los ' + R.n + ' pares', ronda ? 'warn' : 'good');
    }
    function mezclar() {
      var libres = []; cards.forEach(function (c, k) { if (!c.classList.contains('ok') && abiertas.indexOf(k) < 0) libres.push(k); });
      if (libres.length < 2) return; shuffle(libres); var a = libres[0], b = libres[1], t = faces[a]; faces[a] = faces[b]; faces[b] = t;
      [a, b].forEach(function (k) { var fr = cards[k].querySelector('.fr'); fr.innerHTML = ''; fr.appendChild(cara(faces[k])); cards[k].classList.remove('mix'); void cards[k].offsetWidth; cards[k].classList.add('mix'); });
      api.msg('¡Dos cartas cambiaron de lugar!', 'warn'); AU.tono(300, .15, 'square', .1);
    }
    armar();
    function voltear(i) {
      if (bloq || fin || abiertas.indexOf(i) >= 0 || cards[i].classList.contains('ok')) return;
      cards[i].classList.add('up'); abiertas.push(i); AU.tono(420 + faces[i] * 45, .09, 'triangle', .16);
      if (abiertas.length === 2) {
        var a = abiertas[0], b = abiertas[1], R = RONDAS[ronda]; bloq = true;
        if (faces[a] === faces[b]) {
          pares++; parRonda++; racha++; AU.tono(760, .3, 'triangle', .2); AU.tono(1010, .3, 'sine', .12);
          timers.push(setTimeout(function () {
            cards[a].classList.add('ok'); cards[b].classList.add('ok'); abiertas = []; bloq = false;
            [a, b].forEach(function (k) { var r = cards[k].getBoundingClientRect(), s = stage.getBoundingClientRect(); chispas(stage, r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, '#FFE9A8', 8); });
            if (parRonda === R.n) {
              var b2 = Math.round(Math.max(0, tiempo) / R.t * 20); bonus += b2; api.hud(pts(), 'Ronda ' + (ronda + 1) + ' · ' + Math.ceil(tiempo) + ' s', tiempo / R.t);
              if (ronda === RONDAS.length - 1) { fin = true; api.msg('¡Todos los pares!', 'great'); setTimeout(function () { api.fin(pts()); }, 700); }
              else { bloq = true; api.msg('¡Ronda lista! +' + b2 + ' por rapidez', 'great'); timers.push(setTimeout(function () { ronda++; armar(); }, 1500)); }
            } else api.msg(racha >= 3 ? '¡Qué memoria! ' + racha + ' seguidos' : ['¡Par!', '¡Bien!', '¡Eso!'][pares % 3], racha >= 3 ? 'great' : 'good');
          }, 280));
        } else {
          errores++; racha = 0; api.msg(['Casi', 'Mmm, ¡sigue!', 'Ojo con las posiciones'][errores % 3] + ' (-12)', 'warn');
          timers.push(setTimeout(function () { cards[a].classList.add('no'); cards[b].classList.add('no'); }, 250));
          timers.push(setTimeout(function () { cards[a].classList.remove('up', 'no'); cards[b].classList.remove('up', 'no'); abiertas = []; if (R.mezcla) mezclar(); bloq = false; }, 800));
        }
      }
    }
    var stop = bucle(function (dt) {
      if (fin) return; var R = RONDAS[ronda]; if (!bloq || abiertas.length) tiempo -= dt;
      api.hud(pts(), 'Ronda ' + (ronda + 1) + ' · ' + Math.max(0, Math.ceil(tiempo)) + ' s', tiempo / R.t);
      if (!aviso10 && tiempo <= 10 && tiempo > 0) { aviso10 = true; api.msg('¡Últimos 10 segundos!', 'warn'); }
      if (tiempo <= 0) { fin = true; api.fin(pts()); }
    });
    return { stop: function () { fin = true; stop(); timers.forEach(clearTimeout); }, pts: pts, dbg: function () { return { faces: faces, pares: pares, errores: errores, tiempo: tiempo, ronda: ronda, bonus: bonus }; }, voltear: voltear };
  }

  var JUEGOS = { ogx: escudo, cluny: barrera, mossy: rulos, cacao: memo };
  function juegoFn(mid) { return JUEGOS[mid] || (window.PV_JUEGOS_X || {})[mid]; }
  window.PV_JH = { rnd: rnd, pick: pick, shuffle: shuffle, bucle: bucle, AU: AU };
  var CONF = { ogx: ['#F8E3A0', '#E8344E', '#C9A24B', '#fff'], cluny: ['#2D6BFF', '#00BFD0', '#FFB52E', '#fff'], mossy: ['#F7A8BF', '#43C8D0', '#A18BEA', '#EAD5B3'], cacao: ['#FFE0D6', '#E0267F', '#7A4B3A', '#F5C518'] };
  var ICO_SON = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/><path class="off" d="M17 9l5 6M22 9l-5 6"/></svg>';

  /* ================= marco comun ================= */
  function abrir(mid) {
    if (!T.cuenta || !juegoFn(mid) || cur) return;
    var base = mid.replace(/2$/, ''), t2 = base !== mid, maxI = t2 ? 1 : C.INTENTOS, J = C.JUEGOS[mid], m = C.MARCAS.filter(function (x) { return x.id === base; })[0], maximo = !t2 && T.mejor(mid) >= C.PUNTOS.juego, quedan = maximo ? 0 : maxI - T.intentos(mid);
    var o = document.createElement('div'); o.id = 'gm'; o.className = 'gm gm-' + base + (t2 ? ' gm-t2' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', J.nombre);
    o.innerHTML = '<div class="gm-bg"><canvas class="gm-esc"></canvas></div>' +
      '<div class="gm-top"><button class="gm-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img class="gm-logo" src="img/marcas/' + base + '.png" alt=""><div class="gm-t"><b>' + J.nombre + '</b><small>' + m.nombre + '</small></div>' +
      '<button class="gm-m' + (AU.mudo() ? ' off' : '') + '" aria-label="Sonido">' + ICO_SON + '</button><div class="gm-score"><span id="gmS">0</span><small>puntos</small></div></div>' +
      '<div class="gm-prog"><i id="gmB"></i><span id="gmT"></span></div>' +
      '<div class="gm-stage" id="gmStage"></div><div class="gm-msg" id="gmMsg"></div><div class="gm-cd" id="gmCd"></div><div class="gm-panel" id="gmP"></div>';
    document.body.appendChild(o); document.body.classList.add('gm-open');
    o.style.setProperty('--star-on', 'url(' + PX.url('est1', PX.estrella(true)) + ')'); o.style.setProperty('--star-off', 'url(' + PX.url('est0', PX.estrella(false)) + ')');
    var escStop = (function () {
      var cvE = $('.gm-esc', o), SC = 4, W0 = window.innerWidth, H0 = window.innerHeight, es = PX.escena(base, W0, H0, SC), xx = cvE.getContext('2d'), vivo = true, ult = 0, acc = 0;
      cvE.width = es.lw; cvE.height = es.lh; cvE.style.width = es.lw * SC + 'px'; cvE.style.height = es.lh * SC + 'px'; xx.imageSmoothingEnabled = false;
      function dib(ts) { if (!vivo) return; var dt = ult ? Math.min(.1, (ts - ult) / 1000) : 0; ult = ts; acc += dt; if (acc >= 1 / 12 || !dt) { es.frame(acc); acc = 0; xx.clearRect(0, 0, es.lw, es.lh); xx.drawImage(es.c, 0, 0); } requestAnimationFrame(dib); }
      requestAnimationFrame(dib); return function () { vivo = false; };
    })();
    var stage = $('#gmStage', o), panel = $('#gmP', o), msgEl = $('#gmMsg', o), estado = 'intro', ctrl = null, mt = 0, ultScore = 0;
    function cerrar() { escStop(); if (ctrl) { try { ctrl.stop(); } catch (e) {} } AU.parar(); cur = null; document.body.classList.remove('gm-open'); o.remove(); }
    function resultado(p, salida) {
      estado = 'fin'; AU.parar(); var primerSticker = !t2 && !T.has(mid, 'juego'); var previo = T.mejor(mid), record = p > previo && previo > 0, primera = previo === 0 && T.intentos(mid) <= 1;
      window.PV_JUEGO.guardar(mid, p);
      var lleno = p >= C.PUNTOS.juego, q = lleno ? 0 : maxI - T.intentos(mid), mejor = T.mejor(mid), tier = p >= 500 ? ['¡Increíble!', 'Eres una estrella de ' + m.nombre + '.', 3] : p >= 300 ? ['¡Muy bien!', 'Gran partida, sigue sumando.', 2] : p >= 120 ? ['¡Buen intento!', 'Tu mejor partida es la que cuenta.', 1] : ['¡Sigue practicando!', 'Puedes mejorar en tu siguiente intento.', 0];
      var estr = ''; for (var s = 0; s < 3; s++) estr += '<i class="' + (s < tier[2] ? 'on' : '') + '" style="animation-delay:' + (.5 + s * .18) + 's"></i>';
      panel.className = 'gm-panel on res'; panel.innerHTML = '<div class="gm-stars">' + estr + '</div><h2>' + (lleno ? '¡Puntaje máximo!' : salida ? 'Partida terminada' : tier[0]) + '</h2>' + (lleno ? '<div class="gm-rec">¡Obtuviste el puntaje máximo!</div>' : record ? '<div class="gm-rec">Nuevo récord</div>' : '') + '<div class="gm-big"><span id="gmN">0</span><small> puntos</small></div>'+(primerSticker?'<div class="gm-stk"><b>¡Ganaste el sticker virtual de '+m.nombre+'!</b><span>Escanea tu pasaporte para verlo pegarse en su lugar.</span></div>':'')+'<p>' + tier[1] + '<br>Tu mejor partida: <b>' + mejor + '</b> puntos.<br>' + (lleno ? (t2 ? 'Puntaje perfecto en la última tanda.' : 'Con el puntaje máximo ya no necesitas tu segundo intento.') : q > 0 ? 'Te quedan ' + q + ' intento' + (q > 1 ? 's' : '') + ' en este juego.' : t2 ? 'Era tu única oportunidad en este juego.' : 'Usaste tus ' + C.INTENTOS + ' intentos.') + '</p><button class="btn w" id="gmOk">Listo</button>';
      var n = $('#gmN', panel), t0 = 0, dur = 900; (function paso(ts) { if (!document.body.contains(n)) return; if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur); n.textContent = Math.round(p * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); })(0);
      if (p >= 400 || record) confeti(o, CONF[base]);
      AU.tono(tier[2] >= 2 ? 784 : 523, .4, 'triangle', .2); if (tier[2] >= 2) setTimeout(function () { AU.tono(1047, .5, 'triangle', .2); }, 160);
      $('#gmOk', panel).onclick = function () { cerrar(); window.PV_JUEGO.terminar(mid, p, true); };
    }
    var api = {
      hud: function (p, t, frac) {
        var s = $('#gmS', o); if (p !== ultScore) { ultScore = p; s.textContent = p; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
        $('#gmT', o).textContent = t || ''; if (frac != null) { var b = $('#gmB', o); b.style.transform = 'scaleX(' + Math.max(0, Math.min(1, frac)) + ')'; b.classList.toggle('bajo', frac < .2); }
      },
      msg: function (txt, tipo) { clearTimeout(mt); msgEl.className = 'gm-msg'; void msgEl.offsetWidth; msgEl.textContent = txt; msgEl.className = 'gm-msg on ' + (tipo || ''); mt = setTimeout(function () { msgEl.classList.remove('on'); }, 1500); },
      fin: function (p) { if (estado === 'jugando') resultado(p, false); }
    };
    $('.gm-x', o).onclick = function () { if (estado === 'jugando' && ctrl) { var p = ctrl.pts(); ctrl.stop(); resultado(p, true); } else if (estado !== 'cuenta') cerrar(); };
    $('.gm-m', o).onclick = function () { var off = AU.alternar(); this.classList.toggle('off', off); };
    function empezar() {
      estado = 'cuenta'; var cd = $('#gmCd', o), pasos = ['3', '2', '1', '¡Ya!'], i = 0; AU.desbloquear(); AU.musica(base);
      (function sig() { cd.className = 'gm-cd'; void cd.offsetWidth; cd.textContent = pasos[i]; cd.className = 'gm-cd on' + (i === 3 ? ' go' : ''); AU.tono(i === 3 ? 880 : 440, .18, 'triangle', .2); i++; if (i < pasos.length) setTimeout(sig, 700); else setTimeout(function () { cd.className = 'gm-cd'; if (!cur) return; estado = 'jugando'; ctrl = juegoFn(mid)(stage, api); }, 650); })();
    }
    function intro() {
      panel.className = 'gm-panel on';
      if (quedan <= 0) { panel.innerHTML = '<h2>' + J.nombre + '</h2><p>' + (maximo ? '¡Ya lograste el puntaje máximo en este juego!<br>No necesitas jugar de nuevo.' : t2 ? 'Ya usaste tu única oportunidad de este juego.' : 'Ya usaste tus ' + C.INTENTOS + ' intentos de este juego.') + '<br>Tu mejor partida: <b>' + T.mejor(mid) + '</b> puntos.</p><button class="btn w" id="gmC">Cerrar</button>'; $('#gmC', panel).onclick = cerrar; return; }
      panel.innerHTML = '<img class="gm-plogo" src="img/marcas/' + base + '.png" alt="' + m.nombre + '"><h2>' + J.nombre + '</h2><div class="gm-how"><b>Cómo se juega</b><ol>' + J.pasos.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="gm-meta">' + J.meta + '</p></div><p class="gm-int">' + (t2 ? 'Última tanda: <b>una sola oportunidad</b>. Si sales, se cuenta.' : 'Intentos: <b>' + quedan + ' de ' + maxI + '</b>. Cuenta tu mejor partida.') + '</p><button class="btn w" id="gmJ">Jugar</button>';
      $('#gmJ', panel).onclick = function () { T.usarIntento(mid); panel.className = 'gm-panel'; empezar(); };
    }
    AU.desbloquear(); AU.precargar(base);
    cur = { cerrar: cerrar, ctrl: function () { return ctrl; } }; intro();
  }
  window.PV_JUEGOS = { abrir: abrir, existe: function (m) { return !!juegoFn(m); }, _cur: function () { return cur; } };
})();
