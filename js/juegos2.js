/* Segunda tanda: 4 juegos nuevos (uno por marca), mas dificiles y con una sola oportunidad. Misma interfaz que juegos.js. */
(function () {
  var H = window.PV_JH; if (!H) return;
  var rnd = H.rnd, pick = H.pick, shuffle = H.shuffle, bucle = H.bucle, AU = H.AU, MAXP = 600;
  /* lienzo de pixeles grandes: se dibuja en baja resolucion y se amplia sin suavizar */
  function pix(stage, S) {
    var r = stage.getBoundingClientRect(), cv = document.createElement('canvas'), lw = Math.max(60, Math.floor(r.width / S)), lh = Math.max(90, Math.floor(r.height / S));
    cv.width = lw; cv.height = lh; cv.style.cssText = 'width:' + lw * S + 'px;height:' + lh * S + 'px;image-rendering:pixelated;touch-action:none;display:block;margin:0 auto'; stage.appendChild(cv);
    var ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    function pos(e) { var b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) / S, y: (e.clientY - b.top) / S }; }
    function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    return { cv: cv, ctx: ctx, lw: lw, lh: lh, S: S, pos: pos, R: R };
  }
  function parts(P) { var a = []; return { add: function (x, y, c, n) { for (var i = 0; i < (n || 8); i++) a.push({ x: x, y: y, vx: rnd(-40, 40), vy: rnd(-60, 10), l: rnd(.3, .6), c: c }); }, draw: function (dt) { for (var i = a.length - 1; i >= 0; i--) { var p = a[i]; p.l -= dt; if (p.l <= 0) { a.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; P.R(p.x, p.y, 1.5, 1.5, p.c); } } }; }

  /* ===== OGX: Rompe Frizz (rompe ladrillos) ===== */
  function frizz(stage, api) {
    var P = pix(stage, 3), lw = P.lw, lh = P.lh, R = P.R, ctx = P.ctx, ps = parts(P);
    var NIV = [{ f: 3, d: 1 }, { f: 4, d: 1 }, { f: 4, d: 2 }], TOT = 90, niv = 0, vidas = 3, hits = 0, bricks = [], fin = false, t = 0, espera = 1.1, tfin = 0;
    var BW = 19, BH = 7, COLS = 6, X0 = Math.floor((lw - (COLS * (BW + 1) - 1)) / 2), Y0 = 16, COL = ['#FF7BA3', '#F6C453', '#9DE08A', '#6EC9F5', '#B79CFF', '#FF9F6B', '#FFFFFF'];
    var pad = { x: lw / 2, w: 22, y: lh - 16 }, tg = lw / 2, ball = { x: lw / 2, y: pad.y - 4, vx: 0, vy: 0, r: 1.6, on: false };
    function nivel() { var N = NIV[niv]; bricks = []; for (var j = 0; j < N.f; j++) for (var i = 0; i < COLS; i++) bricks.push({ i: i, j: j, h: j < N.d ? 2 : 1 }); pad.w = [22, 19, 16][niv]; reset(); }
    function reset() { ball.on = false; ball.vx = ball.vy = 0; espera = 1; ball.x = pad.x; ball.y = pad.y - 4; }
    function vel() { return 125 + hits * .6 + niv * 8; }
    function pts() { return Math.min(MAXP, Math.round(hits / TOT * 480 + (vidas > 0 && niv >= NIV.length ? vidas * 40 : 0))); }
    stage.parentNode.addEventListener('pointermove', function (e) { tg = P.pos(e).x; }); P.cv.addEventListener('pointerdown', function (e) { tg = P.pos(e).x; });
    nivel(); api.msg('Rompe todos los nudos de frizz', 'good');
    function brk(b) { return { x: X0 + b.i * (BW + 1), y: Y0 + b.j * (BH + 1) }; }
    var stop = bucle(function (dt) {
      if (fin) return; t += dt; pad.x += (tg - pad.x) * Math.min(1, dt * 18); pad.x = Math.max(pad.w / 2, Math.min(lw - pad.w / 2, pad.x));
      if (!ball.on) { ball.x = pad.x; ball.y = pad.y - 4; espera -= dt; if (espera <= 0) { var a = rnd(-.5, .5); ball.vx = Math.sin(a) * vel(); ball.vy = -Math.cos(a) * vel(); ball.on = true; } }
      else {
        var sp = vel(), n = Math.ceil(sp * dt / 1.2), sd = dt / n;
        for (var s = 0; s < n; s++) {
          var m = Math.hypot(ball.vx, ball.vy) || 1; ball.vx *= sp / m; ball.vy *= sp / m; if (Math.abs(ball.vy) < sp * .38) { ball.vy = (ball.vy < 0 ? -1 : 1) * sp * .38; ball.vx = (ball.vx < 0 ? -1 : 1) * Math.sqrt(sp * sp - ball.vy * ball.vy); }
          ball.x += ball.vx * sd; if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); } if (ball.x > lw - ball.r) { ball.x = lw - ball.r; ball.vx = -Math.abs(ball.vx); } if (hit('x')) ball.vx = -ball.vx;
          ball.y += ball.vy * sd; if (ball.y < ball.r + 8) { ball.y = ball.r + 8; ball.vy = Math.abs(ball.vy); } if (hit('y')) ball.vy = -ball.vy;
          if (ball.vy > 0 && ball.y + ball.r >= pad.y && ball.y - ball.r <= pad.y + 3 && Math.abs(ball.x - pad.x) <= pad.w / 2 + ball.r) { var k = Math.max(-1, Math.min(1, (ball.x - pad.x) / (pad.w / 2))) * 1.05; ball.vx = Math.sin(k) * sp; ball.vy = -Math.abs(Math.cos(k)) * sp; ball.y = pad.y - ball.r; AU.tono(330, .06, 'square', .12); }
        }
        if (ball.y > lh + 4) { vidas--; AU.tono(120, .4, 'sawtooth', .16); if (vidas <= 0) { fin = true; setTimeout(function () { api.fin(pts()); }, 400); } else { api.msg('Te quedan ' + vidas + ' bolas', 'warn'); reset(); } }
      }
      if (!bricks.length && !fin) { niv++; if (niv >= NIV.length) { fin = true; api.msg('¡Mallas limpias!', 'great'); setTimeout(function () { api.fin(pts()); }, 700); } else { api.msg('Nivel ' + (niv + 1) + ': más filas y el paletón se achica', 'warn'); AU.tono(660, .3, 'triangle', .2); nivel(); } }
      if (t > 200 && !fin) { fin = true; api.fin(pts()); }
      api.hud(pts(), 'Nivel ' + Math.min(3, niv + 1) + ' · ' + '●'.repeat(Math.max(0, vidas)), 1 - (bricks.length / (NIV[Math.min(niv, 2)].f * COLS)));
      dib(dt);
    });
    function hit(eje) { for (var i = 0; i < bricks.length; i++) { var b = bricks[i], q = brk(b); if (ball.x + ball.r > q.x && ball.x - ball.r < q.x + BW && ball.y + ball.r > q.y && ball.y - ball.r < q.y + BH) { b.h--; hits++; ps.add(q.x + BW / 2, q.y + 3, COL[b.j % COL.length], 5); AU.tono(520 + b.j * 70, .05, 'triangle', .12); if (b.h <= 0) bricks.splice(i, 1); return true; } } return false; }
    function dib(dt) {
      ctx.clearRect(0, 0, lw, lh);
      bricks.forEach(function (b) { var q = brk(b); R(q.x, q.y, BW, BH, COL[b.j % COL.length]); R(q.x, q.y, BW, 1, 'rgba(255,255,255,.55)'); R(q.x, q.y + BH - 1, BW, 1, 'rgba(0,0,0,.25)'); if (b.h > 1) { R(q.x + 1, q.y + 1, BW - 2, BH - 2, 'rgba(30,20,60,.45)'); R(q.x + 2, q.y + 2, BW - 4, 1, 'rgba(255,255,255,.7)'); } });
      R(pad.x - pad.w / 2, pad.y, pad.w, 3, '#F6C453'); R(pad.x - pad.w / 2, pad.y, pad.w, 1, '#FFF3C4'); R(pad.x - pad.w / 2, pad.y + 2, pad.w, 1, '#B58A22');
      R(ball.x - 1.5, ball.y - 1.5, 3, 3, '#FFFFFF'); ps.draw(dt);
    }
    return { stop: function () { fin = true; stop(); }, pts: pts, dbg: function () { return { ball: ball, pad: pad, lw: lw, vidas: vidas, hits: hits, niv: niv, bricks: bricks.length }; }, move: function (x) { tg = x; } };
  }

  /* ===== Cluny: Golpea la Resequedad (topos) ===== */
  function topos(stage, api) {
    var P = pix(stage, 3), lw = P.lw, lh = P.lh, R = P.R, ctx = P.ctx, ps = parts(P);
    var N = 84, PERFECTO = 215, plan = [], fin = false, t = 0, raw = 0, combo = 0, act = [], sig = 0, aviso = false, cw = Math.floor((lw - 10) / 3), chh = Math.min(cw, Math.floor((lh - 24) / 3)), X0 = Math.floor((lw - cw * 3) / 2), Y0 = Math.floor((lh - chh * 3) / 2) + 6, tx = null, flash = 0;
    (function () { var ts = 1.3, k, mal = []; for (k = 0; k < N; k++) mal.push(0); shuffle(Array.apply(null, Array(N - 10)).map(function (_, i) { return i + 10; })).slice(0, 18).forEach(function (i) { mal[i] = 1; });
      for (k = 0; k < N; k++) { var p = k / N; plan.push({ at: ts, amigo: mal[k], dur: 1.15 - p * .6 }); ts += Math.max(.5, .95 - p * .5); } })();
    function pts() { return Math.min(MAXP, Math.round(raw / PERFECTO * MAXP)); }
    function celda(i) { return { x: X0 + (i % 3) * cw, y: Y0 + Math.floor(i / 3) * chh }; }
    function golpe(e) {
      if (fin) return; var p = P.pos(e);
      for (var i = act.length - 1; i >= 0; i--) { var a = act[i], c = celda(a.h); if (!a.hit && p.x >= c.x && p.x < c.x + cw && p.y >= c.y && p.y < c.y + chh && a.vis > .25) {
        a.hit = true; a.vis = Math.min(a.vis, .25);
        if (a.amigo) { raw = Math.max(0, raw - 4); combo = 0; flash = 1; AU.tono(130, .35, 'sawtooth', .14); tx = { s: '-4', x: c.x + cw / 2, y: c.y, l: .8 }; ps.add(c.x + cw / 2, c.y + chh / 2, '#7FD3FF', 8); if (!aviso) { aviso = true; api.msg('¡No golpees las ceramidas!', 'warn'); } }
        else { var m = 1 + Math.min(3, Math.floor(combo / 5)); raw += m; combo++; AU.tono(500 + Math.min(combo, 14) * 36, .08, 'triangle'); tx = { s: m > 1 ? 'x' + m : '+1', x: c.x + cw / 2, y: c.y, l: .7 }; ps.add(c.x + cw / 2, c.y + chh / 2, '#FFB35C', 10); }
        return; } }
      /* golpe al aire: rompe la racha */ combo = 0;
    }
    P.cv.addEventListener('pointerdown', golpe); api.msg('Golpea la resequedad', 'good');
    var stop = bucle(function (dt) {
      if (fin) return; t += dt; flash = Math.max(0, flash - dt * 2.5);
      while (sig < N && t >= plan[sig].at) { var libres = []; for (var h = 0; h < 9; h++) if (!act.some(function (a) { return a.h === h; })) libres.push(h); if (libres.length) { var q = plan[sig]; act.push({ h: libres[pick(libres.length)], amigo: q.amigo, dur: q.dur, a: 0, vis: 0, hit: false, sub: 0 }); } sig++; if (sig === 28) api.msg('Nivel 2: salen más rápido', 'warn'); if (sig === 56) api.msg('Nivel 3: ¡y todavía más!', 'warn'); }
      for (var i = act.length - 1; i >= 0; i--) { var a = act[i]; a.a += dt; var ent = .16; a.vis = a.hit ? Math.max(0, a.vis - dt * 6) : Math.min(1, a.a / ent, Math.max(0, (a.dur + ent - a.a) / ent + 0)); if (a.a >= a.dur + ent) { if (!a.hit && !a.amigo) { combo = 0; } act.splice(i, 1); } else if (a.hit && a.vis <= 0) act.splice(i, 1); }
      if (sig >= N && !act.length) { fin = true; setTimeout(function () { api.fin(pts()); }, 500); }
      api.hud(pts(), 'Nivel ' + (sig < 28 ? 1 : sig < 56 ? 2 : 3) + ' · ' + Math.max(0, N - sig) + ' por salir', sig / N);
      dib(dt);
    });
    function dib(dt) {
      ctx.clearRect(0, 0, lw, lh); if (flash > 0) R(0, 0, lw, lh, 'rgba(255,60,90,' + flash * .25 + ')');
      for (var i = 0; i < 9; i++) { var c = celda(i), cx = c.x + cw / 2, cy = c.y + chh * .72; R(cx - cw * .36, cy, cw * .72, 4, '#3B2A55'); R(cx - cw * .3, cy - 1, cw * .6, 1, '#3B2A55'); R(cx - cw * .34, cy + 4, cw * .68, 1, '#241838'); }
      act.forEach(function (a) { var c = celda(a.h), cx = c.x + cw / 2, base = c.y + chh * .78, alt = a.vis * chh * .62; ctx.save(); ctx.beginPath(); ctx.rect(c.x, c.y, cw, base - c.y + 1); ctx.clip();
        var y0 = base - alt, w = cw * .5;
        if (a.amigo) { R(cx - w * .5, y0 + 2, w, chh * .42, '#4DA3FF'); R(cx - w * .35, y0, w * .7, 3, '#7FD3FF'); R(cx - w * .5 + 2, y0 + 4, 3, 3, '#FFFFFF'); R(cx - 3, y0 + 8, 6, 1, '#1B4FA8'); }
        else { R(cx - w * .5, y0 + 2, w, chh * .44, '#FF8A3D'); R(cx - w * .4, y0, w * .8, 3, '#FFB35C'); R(cx - w * .3, y0 + 7, 3, 3, '#2A1630'); R(cx + w * .3 - 3, y0 + 7, 3, 3, '#2A1630'); R(cx - w * .3, y0 + 5, 5, 1, '#2A1630'); R(cx + w * .3 - 5, y0 + 5, 5, 1, '#2A1630'); R(cx - 3, y0 + 14, 6, 1, '#8A2B14'); R(cx - 1, y0 + 2, 1, 5, '#8A2B14'); R(cx + 2, y0 + 5, 1, 4, '#8A2B14'); }
        ctx.restore(); });
      for (var j = 0; j < 9; j++) { var c2 = celda(j), cx2 = c2.x + cw / 2, cy2 = c2.y + chh * .72; R(cx2 - cw * .36, cy2 + 2, cw * .72, 2, '#4C3873'); }
      ps.draw(dt);
    }
    return { stop: function () { fin = true; stop(); }, pts: pts, dbg: function () { return { act: act.map(function (a) { var c = celda(a.h); return { x: c.x + cw / 2, y: c.y + chh / 2, amigo: a.amigo, vis: a.vis, hit: a.hit }; }), S: P.S, cvRect: null }; }, hit: function (x, y) { golpe({ clientX: P.cv.getBoundingClientRect().left + x * P.S, clientY: P.cv.getBoundingClientRect().top + y * P.S }); } };
  }

  /* ===== Mossy: Serpiente de Rulos (snake) ===== */
  function serpiente(stage, api) {
    var P = pix(stage, 3), lw = P.lw, lh = P.lh, R = P.R, ctx = P.ctx, ps = parts(P), CE = 7, cols = Math.floor(lw / CE), rows = Math.floor(lh / CE), ox = Math.floor((lw - cols * CE) / 2), oy = Math.floor((lh - rows * CE) / 2);
    var sn = [], dir = { x: 0, y: -1 }, cola = [], food = null, muros = [], foods = 0, acc = 0, fin = false, t = 0, ini = 1.2, muerte = false;
    var cx0 = Math.floor(cols / 2), cy0 = Math.floor(rows * .62); for (var k = 0; k < 4; k++) sn.push({ x: cx0, y: cy0 + k });
    function libre(x, y) { return !sn.some(function (s) { return s.x === x && s.y === y; }) && !muros.some(function (m) { return m.x === x && m.y === y; }); }
    function poner() { var i = 0, x, y; do { x = pick(cols); y = pick(rows); i++; } while ((!libre(x, y) || (food && food.x === x && food.y === y)) && i < 400); food = { x: x, y: y }; }
    function nudos() { for (var n = 0; n < 2; n++) { var i = 0, x, y; do { x = pick(cols); y = pick(rows); i++; } while ((!libre(x, y) || (food && food.x === x && food.y === y) || Math.abs(x - sn[0].x) + Math.abs(y - sn[0].y) < 5) && i < 400); muros.push({ x: x, y: y }); } }
    poner();
    function pts() { return Math.min(MAXP, foods * 20); }
    function tick() { return Math.max(.1, .22 - foods * .0042); }
    function giro(dx, dy) { var u = cola.length ? cola[cola.length - 1] : dir; if (dx === -u.x && dy === -u.y) return; if (dx === u.x && dy === u.y) return; if (cola.length < 2) cola.push({ x: dx, y: dy }); }
    var d0 = null; P.cv.addEventListener('pointerdown', function (e) { d0 = { x: e.clientX, y: e.clientY }; try { P.cv.setPointerCapture(e.pointerId); } catch (x) {} });
    P.cv.addEventListener('pointermove', function (e) { if (!d0) return; var dx = e.clientX - d0.x, dy = e.clientY - d0.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 16) { if (Math.abs(dx) > Math.abs(dy)) giro(dx > 0 ? 1 : -1, 0); else giro(0, dy > 0 ? 1 : -1); d0 = { x: e.clientX, y: e.clientY }; } });
    P.cv.addEventListener('pointerup', function () { d0 = null; });
    api.msg('Desliza para guiar tu rizo', 'good');
    var stop = bucle(function (dt) {
      if (fin) return; t += dt; if (t < ini) { dib(dt); return; } acc += dt;
      if (acc >= tick()) { acc = 0; if (cola.length) dir = cola.shift(); var h = { x: sn[0].x + dir.x, y: sn[0].y + dir.y };
        var choca = h.x < 0 || h.y < 0 || h.x >= cols || h.y >= rows || sn.slice(0, sn.length - 1).some(function (s) { return s.x === h.x && s.y === h.y; }) || muros.some(function (m) { return m.x === h.x && m.y === h.y; });
        if (choca) { fin = true; AU.tono(120, .5, 'sawtooth', .18); muerte = true; ps.add(ox + sn[0].x * CE + 3, oy + sn[0].y * CE + 3, '#FF7BA3', 14); setTimeout(function () { api.fin(pts()); }, 700); }
        else { sn.unshift(h); if (food && h.x === food.x && h.y === food.y) { foods++; AU.tono(520 + foods * 14, .1, 'triangle', .16); ps.add(ox + h.x * CE + 3, oy + h.y * CE + 3, '#FFD93B', 8); if (foods % 4 === 0) { nudos(); api.msg(foods >= 20 ? '¡Cada vez más rápido!' : 'Aparecen nudos: ¡esquívalos!', 'warn'); } if (foods >= 30) { fin = true; api.msg('¡Rizo perfecto!', 'great'); setTimeout(function () { api.fin(pts()); }, 600); } else poner(); } else sn.pop(); }
      }
      api.hud(pts(), 'Rizos ' + foods + ' de 30', foods / 30); dib(dt);
    });
    function dib(dt) {
      ctx.clearRect(0, 0, lw, lh); R(ox - 1, oy - 1, cols * CE + 2, 1, 'rgba(255,255,255,.35)'); R(ox - 1, oy + rows * CE, cols * CE + 2, 1, 'rgba(255,255,255,.35)'); R(ox - 1, oy - 1, 1, rows * CE + 2, 'rgba(255,255,255,.35)'); R(ox + cols * CE, oy - 1, 1, rows * CE + 2, 'rgba(255,255,255,.35)');
      muros.forEach(function (m) { var x = ox + m.x * CE, y = oy + m.y * CE; R(x, y, CE - 1, CE - 1, '#5A3D2B'); R(x + 1, y + 1, CE - 3, 2, '#8A6244'); R(x + 2, y + 3, CE - 5, 1, '#3A2418'); });
      if (food) { var fx = ox + food.x * CE, fy = oy + food.y * CE, pu = Math.floor(t * 4) % 2; R(fx + 1, fy + 1, CE - 3, CE - 3, '#FF7BA3'); R(fx + 2 - pu, fy, 3, 1, '#FFD0E0'); R(fx + 3, fy + 3, 1, 1, '#FFFFFF'); R(fx, fy + 2, 1, 3, '#C04A74'); }
      sn.forEach(function (s, i) { var x = ox + s.x * CE, y = oy + s.y * CE, c = i === 0 ? '#FFFFFF' : (i % 2 ? '#FFD93B' : '#F6C453'); R(x, y, CE - 1, CE - 1, muerte ? '#FF7BA3' : c); R(x + 1, y, CE - 3, 1, 'rgba(255,255,255,.45)'); if (i === 0) { R(x + 1, y + 2, 1, 1, '#1A1030'); R(x + CE - 3, y + 2, 1, 1, '#1A1030'); } });
      ps.draw(dt);
    }
    return { stop: function () { fin = true; stop(); }, pts: pts, dbg: function () { return { sn: sn, food: food, muros: muros, cols: cols, rows: rows, dir: dir, foods: foods }; }, giro: giro };
  }

  /* ===== Cacao: Cacao Flap (flappy) ===== */
  function flap(stage, api) {
    var P = pix(stage, 3), lw = P.lw, lh = P.lh, R = P.R, ctx = P.ctx, ps = parts(P);
    var suelo = lh - 10, bx = Math.round(lw * .3), b = { y: lh / 2, vy: 0 }, tubos = [], pas = 0, fin = false, t = 0, ini = 1.0, gy = lh / 2, sp = 50, last = 0, empez = false;
    function pts() { return Math.min(MAXP, pas * 20); }
    function crear(x) { var n = tubos.length + pas * 0, k = pas + tubos.length, gap = Math.max(33, 50 - k * .75), rango = Math.min(46, 16 + k * 3), ny = Math.max(gap / 2 + 10, Math.min(suelo - gap / 2 - 10, gy + rnd(-rango, rango))); gy = ny; tubos.push({ x: x, cy: ny, gap: gap, ph: rnd(0, 6), amp: k >= 10 ? Math.min(9, 3 + (k - 10) * .5) : 0, ok: false }); }
    crear(lw + 40); crear(lw + 40 + 64);
    function aleta() { if (fin) return; if (!empez) empez = true; b.vy = -150; AU.tono(560, .05, 'square', .09); }
    stage.parentNode.addEventListener('pointerdown', aleta);
    api.msg('Toca para aletear', 'good');
    var stop = bucle(function (dt) {
      if (fin) return; t += dt; if (t < ini) { b.y = lh / 2 + Math.sin(t * 6) * 3; dib(dt); return; }
      if (!empez) { b.y = lh / 2 + Math.sin(t * 6) * 3; dib(dt); return; }
      b.vy += 470 * dt; b.y += b.vy * dt; sp = 50 + Math.min(34, pas * 1.1);
      tubos.forEach(function (o) { o.x -= sp * dt; o.c = o.cy + (o.amp ? Math.sin(t * 2 + o.ph) * o.amp : 0); });
      if (tubos[tubos.length - 1].x < lw + 10 - 64) crear(tubos[tubos.length - 1].x + 64 + Math.min(10, pas * .3));
      if (tubos[0].x < -20) tubos.shift();
      tubos.forEach(function (o) { if (!o.ok && o.x + 8 < bx - 3) { o.ok = true; pas++; AU.tono(700 + pas * 12, .1, 'triangle', .16); ps.add(bx, b.y, '#FFE9A8', 6); if (pas === 10) api.msg('Nivel 2: ¡el hueco se achica!', 'warn'); if (pas === 20) api.msg('Nivel 3: ¡y las barras se mueven!', 'warn'); if (pas >= 30) { fin = true; api.msg('¡Vuelo perfecto!', 'great'); setTimeout(function () { api.fin(pts()); }, 600); } } });
      var muere = b.y < 2 || b.y > suelo - 3 || tubos.some(function (o) { var c = o.c === undefined ? o.cy : o.c; return bx + 3 > o.x && bx - 3 < o.x + 16 && (b.y - 3 < c - o.gap / 2 || b.y + 3 > c + o.gap / 2); });
      if (muere && !fin) { fin = true; AU.tono(120, .5, 'sawtooth', .18); ps.add(bx, b.y, '#7A3B1D', 14); setTimeout(function () { api.fin(pts()); }, 700); }
      api.hud(pts(), 'Barras ' + pas + ' de 30', pas / 30); dib(dt);
    });
    function dib(dt) {
      ctx.clearRect(0, 0, lw, lh);
      tubos.forEach(function (o) { var c = o.c === undefined ? o.cy : o.c, x = Math.round(o.x), top = c - o.gap / 2, bot = c + o.gap / 2; R(x, 0, 16, top, '#6B3A1E'); R(x, 0, 3, top, '#8A5230'); R(x - 2, top - 5, 20, 5, '#4A2511'); R(x - 2, top - 5, 20, 1, '#A8703F'); R(x, bot + 5, 16, suelo - bot - 5, '#6B3A1E'); R(x, bot + 5, 3, suelo - bot - 5, '#8A5230'); R(x - 2, bot, 20, 5, '#4A2511'); R(x - 2, bot, 20, 1, '#A8703F');
        for (var yy = 6; yy < top - 6; yy += 9) R(x + 4, yy, 9, 1, '#4A2511'); for (var y2 = bot + 11; y2 < suelo - 3; y2 += 9) R(x + 4, y2, 9, 1, '#4A2511'); });
      R(0, suelo, lw, lh - suelo, '#3A2418'); R(0, suelo, lw, 2, '#7A4B2A');
      var ang = Math.max(-1, Math.min(1, b.vy / 200)), y = Math.round(b.y); R(bx - 4, y - 3, 8, 6, '#7A3B1D'); R(bx - 3, y - 4, 6, 1, '#7A3B1D'); R(bx - 3, y + 3, 6, 1, '#7A3B1D'); R(bx - 2, y - 3, 4, 1, '#B5683A'); R(bx + 1, y - 2, 2, 2, '#FFFFFF'); R(bx + 2, y - 2, 1, 1, '#1A0F08'); R(bx - 1, y - 1, 1, 4, '#4A2511');
      R(bx - 6, y - 1 + (Math.floor(t * 12) % 2), 3, 2, '#FFE0D6'); ps.draw(dt);
    }
    return { stop: function () { fin = true; stop(); }, pts: pts, dbg: function () { return { b: b, tubos: tubos.map(function (o) { return { x: o.x, c: o.c === undefined ? o.cy : o.c, gap: o.gap }; }), bx: bx, pas: pas, empez: empez }; }, aleta: aleta };
  }

  window.PV_JUEGOS_X = { ogx2: frizz, cluny2: topos, mossy2: serpiente, cacao2: flap };
})();
