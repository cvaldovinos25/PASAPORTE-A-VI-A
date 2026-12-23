(function () {
  var C = window.PV, T = window.PV_STORE, API = window.PV_API, ST = window.PV_STAMP, SC = window.PV_SCAN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var IC = {
    check: '<svg class="i" viewBox="0 0 24 24" style="stroke-width:3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    trofeo: '<svg class="i" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4v3h-4z"/></svg>',
    user: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.7-5.6 7.5-5.6s6.7 2 7.5 5.6"/></svg>',
    ruta: '<svg class="i" viewBox="0 0 24 24"><path d="M5.5 21V4M5.5 5h12l-2.6 3.8 2.6 3.7h-12"/></svg>',
    ticket: '<svg class="i" viewBox="0 0 24 24"><path d="M4 8.2A2.2 2.2 0 016.2 6h11.6A2.2 2.2 0 0120 8.2v1.6a2.2 2.2 0 000 4.4v1.6a2.2 2.2 0 01-2.2 2.2H6.2A2.2 2.2 0 014 15.8v-1.6a2.2 2.2 0 000-4.4z"/><path d="M14.5 6.5v2M14.5 11v2M14.5 15.5v2"/></svg>',
    ayuda: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.3M12 17h.01"/></svg>',
    bases: '<svg class="i" viewBox="0 0 24 24"><path d="M7 3.5h7l4.5 4.5v12.5H7zM14 3.5V8h4.5M10 12.5h5.5M10 16h5.5"/></svg>',
    sello: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3l7 2.8v5.4c0 4.4-2.9 7.6-7 9.3-4.1-1.7-7-4.9-7-9.3V5.8z"/><path d="M8.8 12l2.3 2.3 4.3-4.6"/></svg>',
    estrella: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
    candado: '<svg class="i" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg>',
    go: '<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
  };
  var TIPO_TXT = { juego: 'Juego virtual · hasta 600 pts', compra: 'Compra +$5.000 · 1.000 pts' };
  var ESTADO_TXT = { 'por validar': 'en validación', 'confirmado': 'confirmada', 'rechazado': 'rechazada' };
  /* números que suben hasta su valor (solo cuando cambian): <span class="cu" data-v="1250"> */
  var CU = {};
  function animNums(root) {
    [].forEach.call((root || document).querySelectorAll('.cu'), function (el, i) {
      var k = el.dataset.k || ('n' + i), a = CU[k] || 0, b = Number(el.dataset.v) || 0; CU[k] = b;
      if (a === b || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = pts(b); return; }
      var t0 = 0, dur = 750; (function f(ts) { if (!document.body.contains(el)) return; if (!t0) t0 = ts; var q = Math.min(1, (ts - t0) / dur); el.textContent = pts(Math.round(a + (b - a) * (1 - Math.pow(1 - q, 3)))); if (q < 1) requestAnimationFrame(f); })(performance.now());
    });
  }
  function cu(n, k) { return '<span class="cu" data-k="' + k + '" data-v="' + n + '">' + pts(n) + '</span>'; }
  function pts(n) { return Number(n).toLocaleString('es-CL'); }
  var marca = function (id) { id = String(id).replace(/2$/, ''); return C.MARCAS.filter(function (m) { return m.id === id; })[0]; };
  /* segunda tanda: estado y cuenta regresiva estatica */
  function t2info() {
    if (!T.todosJugados()) return { est: 'previo' };
    var abre = T.t2abre(), fin = new Date(C.FIN).getTime(), ahora = Date.now();
    if (abre >= fin) return { est: 'nunca', abre: abre };
    if (ahora < abre) return { est: 'espera', abre: abre, ms: abre - ahora };
    return { est: 'abierta', abre: abre };
  }
  function cuenta(ms) {
    var d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.floor(ms % 3600000 / 60000);
    if (d > 0) return d + (d === 1 ? ' día' : ' días') + (h ? ' y ' + h + ' h' : '');
    if (h > 0) return h + ' h' + (m ? ' ' + m + ' min' : '');
    return Math.max(1, m) + ' min';
  }
  function cdBox(ms) {
    var d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.floor(ms % 3600000 / 60000);
    function b(n, l) { return '<div class="cdb"><b>' + (n < 10 ? '0' + n : n) + '</b><small>' + l + '</small></div>'; }
    return '<div class="cdr">' + b(d, d === 1 ? 'día' : 'días') + '<i>:</i>' + b(h, 'horas') + '<i>:</i>' + b(m, 'min') + '</div>';
  }
  function fechaLarga(ms) { var f = new Date(ms), me = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], di = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']; return di[f.getDay()] + ' ' + f.getDate() + ' de ' + me[f.getMonth()]; }
  function fechaT2(ms) { var f = new Date(ms), me = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return f.getDate() + ' ' + me[f.getMonth()]; }
  function avisoT2() {
    var i = t2info(); if (T.flag('t2aviso') || i.est === 'previo' || cerr()) return;
    if (document.querySelector('.ov')) return setTimeout(avisoT2, 1200);
    T.setFlag('t2aviso');
    overlay('<div class="ovx"><div class="ovk">' + IC.candado + '</div><span class="ovp">Última oportunidad</span><h2>¡Completaste todos los juegos!</h2>' + (i.est === 'nunca' ? '<p>Ya jugaste los 4 juegos. Mucha suerte en el concurso.</p>' : '<p>En <b>7 días</b> se desbloquea tu última oportunidad para sumar más puntos.</p><div class="ovc"><div>' + IC.estrella + '<b>4 juegos nuevos</b></div><div>' + IC.ticket + '<b>Más difíciles</b></div><div>' + IC.sello + '<b>1 partida cada uno</b></div></div><div class="ovd">Se abren el <b>' + fechaLarga(i.abre) + '</b></div><p class="ovs">Mientras tanto, sigue sumando con tus compras.</p>') + '<button class="btn" id="avOk">Entendido</button></div>', true);
    var b = $('#avOk'); if (b) b.onclick = function () { closeOv(); };
  }
  var BASE = location.origin + location.pathname.replace(/index\.html$/, '');

  function enApp() { return /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|TikTok|musical_ly|Snapchat|Line\/|MicroMessenger|GSA\//i.test(navigator.userAgent); }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2900); }
  function beep() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, a.currentTime); o.frequency.exponentialRampToValueAtTime(55, a.currentTime + .18); g.gain.setValueAtTime(.5, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .25); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .26); } catch (e) {} if (navigator.vibrate) navigator.vibrate(40); }
  function fmt(ts) { var d = new Date(ts), m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return d.getDate() + ' ' + m[d.getMonth()]; }
  function genId() { var al = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = 'SB-27-', a = new Uint8Array(5); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < 5; i++) s += al[a[i] % al.length]; return s; }
  function premios() { var c = T.counts(); return C.PREMIOS.map(function (p) { return { p: p, ok: p.ok(c), prog: p.prog(c) }; }); }
  function overlay(html, center) { closeOv(true); var o = document.createElement('div'); o.className = 'ov' + (center ? ' center' : ''); o.innerHTML = '<div class="sheet">' + html + '</div>'; $('#ovHost').appendChild(o); return o; }
  function closeOv(ya) {
    var host = $('#ovHost'), nodos = [].slice.call(host.children);
    if (ya === true || !nodos.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { host.innerHTML = ''; return; }
    nodos.forEach(function (n) { n.classList.add('out'); setTimeout(function () { if (n.parentNode) n.remove(); }, 200); });
  }

  /* ---------- vista Pasaporte ---------- */
  function renderIni() {
    var c = T.cuenta, root = $('#v-pas');
    if (!c) { root.innerHTML = ''; return; }
    var c3 = T.counts(), pr = premios();
    var h = '<div class="flip" id="flip" role="button" tabindex="0" aria-label="Dar vuelta el pasaporte"><div class="fl" id="fl"><div class="pass ff"><div class="tp"><span>PASAPORTE · VIÑA 27</span><span class="chip">' + esc(c.id) + '</span></div>' +
      '<div class="row big"><small>Nombre completo</small><span>' + esc(c.nombre) + '</span></div>' +
      '<div class="cup"><b>' + c3.sellos + '</b><span>de 4 sellos conseguidos</span></div><div class="dm">';
    C.MARCAS.forEach(function (m) {
      h += '<div class="g"><div class="c">';
      ['juego', 'compra'].forEach(function (t) { h += '<i class="' + (T.has(m.id, t) ? 'on' : '') + '"></i>'; });
      h += '</div></div>';
    });
    h += '</div><div class="dml">';
    C.MARCAS.forEach(function (m) { h += '<span>' + m.nombre.split(' ')[0].toUpperCase() + '</span>'; });
    h += '</div></div><div class="fb"><img src="img/pasaporte-reverso.jpg" alt="Pasaporte a Viña 27, Farmacias Salcobrand" draggable="false"></div></div></div><p class="fliph">Toca o desliza la tarjeta para darla vuelta</p>';
    h += '<div class="card datos"><h2 class="hi"><span class="hic">' + IC.user + '</span>Tus datos</h2><div class="row"><small>Correo</small><span>' + esc(c.correo) + '</span></div>' +
      '<div class="row"><small>Número de teléfono</small><span>' + esc(c.telefono) + '</span></div>' +
      '<div class="row"><small>N° de pasaporte</small><span class="nro">' + esc(c.id) + '</span></div>' +
      '<div class="btns"><button class="pillb out" id="bOut">Cerrar sesión</button></div></div>';
    h += '<div class="duo"><div class="gl a"><div class="tt"><i>' + IC.sello + '</i>Sellos</div><div><div class="n">' + c3.sellos + '<small>/4</small></div><div class="s">marcas completadas</div></div></div>' +
      '<div class="gl b"><div class="tt"><i>' + IC.estrella + '</i>Puntos</div><div><div class="n">' + cu(c3.puntos, 'tot') + '</div><div class="s">' + c3.dorados + ' sello' + (c3.dorados === 1 ? '' : 's') + ' dorado' + (c3.dorados === 1 ? '' : 's') + '</div></div></div></div>';
    if (cerr()) h += '<div class="card"><h2 class="hi"><span class="hic">' + IC.candado + '</span>Concurso cerrado</h2><p>El concurso terminó el ' + C.CIERRE + '. Ya no se pueden jugar los juegos ni registrar compras. Tus sellos y stickers siguen aquí.</p></div>';
    h += '<div class="card prem"><div class="kpi"><h2><span class="tro">' + IC.ticket + '</span>Premios</h2><span>' + c3.sellos + ' de 4 sellos</span></div><p class="sb2">Se desbloquean con tus sellos</p>';
    pr.forEach(function (x) {
      var n = x.p.total, on = Math.round(x.prog * n), d = '';
      for (var i = 0; i < n; i++) d += '<i class="' + (i < on ? 'on' : '') + '"></i>';
      h += '<div class="pr' + (x.ok ? ' ok' : '') + '"><div class="t"><span>' + x.p.titulo + '</span>' + (x.ok ? '<em>DESBLOQUEADO</em>' : '<span class="p">' + Math.round(x.prog * 100) + '%</span>') + '</div><div class="r">' + x.p.regla + '</div><div class="dots">' + d + '</div>' + (x.p.id === 'dcto' && x.ok ? '<div class="dc">Válido en: ' + C.MARCAS.filter(function (m) { return T.completa(m.id); }).map(function (m) { return m.nombre; }).join(', ') + '</div>' : '') + '</div>';
    });
    h += '</div>';
    h += '<div class="card how"><h2 class="hi"><span class="hic">' + IC.ruta + '</span>Cómo conseguir un sello</h2><ol><li><b>Juega</b> el juego virtual de la marca (2 intentos, cuenta tu mejor partida): ganas el sello y hasta 600 puntos.</li><li><b>Compra</b> sobre ' + C.MONTO_COMPRA + ' en la marca (opcional): da 1.000 puntos, el mayor puntaje, y vuelve dorado tu sello.</li></ol><p class="aviso">' + esc(C.AVISO) + '</p></div>';
    h += '<div class="card faq"><h2 class="hi"><span class="hic">' + IC.ayuda + '</span>Ayuda · Preguntas frecuentes</h2>' + C.FAQ.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>';
    h += '<div class="card bases"><h2 class="hi"><span class="hic">' + IC.bases + '</span>Bases del concurso</h2><ul>' + C.BASES.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul><small>Resumen. Las bases legales completas se publicarán antes del lanzamiento.</small></div>';
    if (API.activo()) h += '<div class="net" id="net"></div>';
    root.innerHTML = h;
    $('#bOut').onclick = confirmOut;
    initFlip();
    animNums(root);
    var net = $('#net'); if (net) net.textContent = T.cola.length ? 'Pendiente de sincronizar: ' + T.cola.length : 'Sincronizado';
  }
  function renderMar() {
    var root = $('#v-mar'); if (!T.cuenta) { root.innerHTML = ''; return; }
    var h = '<h1 class="t">Marcas</h1><p class="sub">Cada marca entrega 1 sello. Juega para ganarlo; la compra da el mayor puntaje.</p><div class="aviso box">' + esc(C.AVISO) + '</div>';
    C.MARCAS.forEach(function (m) {
      var n = T.hechas(m.id), ok = T.completa(m.id), dd = '';
      ['juego', 'compra'].forEach(function (t) { dd += '<i class="' + (T.has(m.id, t) ? 'on' : '') + '"></i>'; });
      var fecha = ok ? fmt(Math.max.apply(null, ['juego'].map(function (t) { return T.sellos[m.id + '-' + t]; }))) : '';
      h += '<div class="marca" data-m="' + m.id + '"><div class="h" style="--c1:' + m.color + '33;--c2:' + m.color + '1f"><div><h3 style="color:' + m.color + '">' + m.nombre + '</h3><p>' + m.tag + ' · desde ' + m.desde + '</p></div><div class="cnt">' + cu(T.puntos(m.id), 'm-' + m.id) + ' pts</div></div>' +
        '<div class="sbig"><div class="stw">' + ST.svg(m.id, 104, ok ? 'on' : 'vacio', fecha) + '</div><div class="stx"><b>' + (ok ? (T.dorado(m.id) ? 'Sello dorado' : 'Sello conseguido') : 'Sello pendiente') + '</b><span>' + (ok ? (T.dorado(m.id) ? 'Juego y compra registrados' : 'Con tu compra suma 1.000 puntos y lo vuelves dorado') : 'Juega ' + esc(C.JUEGOS[m.id].nombre) + ' para ganar el sello') + '</span><div class="dots">' + dd + '</div></div></div><ul class="acts">';
      ['juego', 'compra'].forEach(function (t) {
        var d = T.has(m.id, t), a = m.acts[t];
        h += '<li><button class="act' + (d ? ' done' : '') + '" data-m="' + m.id + '" data-a="' + t + '"><span class="chk">' + (d ? IC.check : '') + '</span><span class="tx"><b>' + esc(a.titulo) + '</b><small>' + TIPO_TXT[t].toUpperCase() + (d && T.estado(m.id, t) && t !== 'juego' ? ' · ' + ESTADO_TXT[T.estado(m.id, t)].toUpperCase() : '') + '</small></span><span class="go">' + IC.go + '</span></button></li>';
      });
      h += '</ul></div>';
    });
    root.innerHTML = h;
    [].forEach.call(root.querySelectorAll('.act'), function (b) { b.onclick = function () { actSheet(b.dataset.m, b.dataset.a); }; });
    animNums(root);
  }
  /* ---------- vista Juegos ---------- */
  var GP = { ogx: ['#073F49', '#12828C'], cluny: ['#0A3AAE', '#1E63E8'], mossy: ['#4FC3CC', '#9B84E0'], cacao: ['#B8707C', '#7A3E4C'] };
  function cerr() { return C.cerrado && C.cerrado() && !T.prueba(); }
  function abrirJuego(mid) {
    if (!T.cuenta) { showReg(); return; }
    if (cerr()) { toast('El concurso cerró el ' + C.CIERRE); return; }
    if (/2$/.test(mid)) { var i = t2info(); if (i.est !== 'abierta') { toast(i.est === 'espera' ? 'Se abre en ' + cuenta(i.ms) : 'Aún no disponible'); return; } if (T.intentos(mid) >= 1) { toast('Ya usaste tu única oportunidad'); return; } }
    if (!window.PV_JUEGOS || !PV_JUEGOS.existe(mid)) { toast('El juego no está disponible'); return; }
    PV_JUEGOS.abrir(mid);
  }
  /* ---------- mi ranking ---------- */
  var RK = null, RKERR = false, RKT = 0, RKTAB = 'juegos';
  function cargarRank(force) {
    if (!API.activo() || !T.cuenta) return;
    if (!force && Date.now() - RKT < 20000) return;
    RKT = Date.now(); RKERR = false;
    var lim = new Promise(function (_, no) { setTimeout(function () { no(new Error('tiempo')); }, 15000); });
    Promise.race([API.flush().then(function () { return API.ranking(T.cuenta.id); }), lim]).then(function (r) { if (r && r.ok && r.juegos && r.general) { RK = r; RKERR = false; } else RKERR = true; pintaRank(); }).catch(function () { RKERR = true; pintaRank(); });
  }
  function rankHtml() {
    var h = '<div class="kpi"><h2><span class="tro">' + IC.trofeo + '</span>Mi ranking</h2></div>';
    h += '<p class="sb2">Puntaje total de todos los juegos: la suma de tu mejor partida en cada marca.</p>';
    if (!API.activo()) return h + '<div class="rkmsg">El ranking está disponible cuando la app se conecta al servidor.</div>';
    if (!RK) return h + (RKERR ? '<div class="rkmsg">No pudimos cargar el ranking. <button class="lnk" id="rkRe">Reintentar</button></div>' : '<div class="rksk"><i></i><i></i><i></i></div>');
    var m = RK[RKTAB], i;
    if (!m) return h + '<div class="rkmsg">No pudimos cargar el ranking. <button class="lnk" id="rkRe">Reintentar</button></div>';
    if (!m.pos) h += '<div class="rkmsg">' + (RKTAB === 'juegos' ? 'Juega tu primer juego para entrar al ranking.' : 'Juega o registra una compra para entrar al ranking.') + '</div>';
    else {
      var pct = Math.max(1, Math.ceil(m.pos / m.total * 100));
      h += '<div class="rkhero"><div class="rkpos"><small>Tu número en el ranking</small><b>#' + m.pos + '</b><span>de ' + m.total + ' ' + (m.total === 1 ? 'persona' : 'personas') + '</span></div><div class="rkpts"><b>' + cu(m.puntos, 'rk-' + RKTAB) + '</b><span>puntos</span><em>' + (m.pos === 1 ? 'Vas primero' : 'Entre el ' + pct + '% mejor') + '</em></div></div>';
    }
    h += '<div class="rkm">';
    C.MARCAS.forEach(function (mm) { var q = RK.marcas && RK.marcas[mm.id]; h += '<div><img src="img/marcas/' + mm.id + '.png" alt="' + esc(mm.nombre) + '"><b>' + (q && q.pos ? '#' + q.pos : '-') + '</b><small>' + (q && q.pos ? 'de ' + q.total : 'sin jugar') + '</small></div>'; });
    h += '</div>';
    if (m.top && m.top.length) {
      h += '<h3 class="rkh">Top ' + m.top.length + ' · mayor puntaje total</h3><ol class="rkl">';
      var estaTop = false;
      m.top.forEach(function (u) { if (u.yo) estaTop = true; h += '<li class="' + (u.yo ? 'yo' : '') + '"><span class="n">' + u.pos + '</span><span class="nm">' + (u.yo ? 'Tú' : esc(u.nombre)) + '</span><span class="p">' + pts(u.puntos) + '</span></li>'; });
      if (!estaTop && m.pos) h += '<li class="sep">···</li><li class="yo"><span class="n">' + m.pos + '</span><span class="nm">Tú</span><span class="p">' + pts(m.puntos) + '</span></li>';
      h += '</ol>';
    }
    return h;
  }
  function pintaRank() {
    var el = $('#rk'); if (!el) return;
    el.innerHTML = rankHtml();
    var re = $('#rkRe', el); if (re) re.onclick = function () { cargarRank(true); pintaRank(); };
    animNums(el);
  }
  function renderJue() {
    var root = $('#v-jue'); if (!T.cuenta) { root.innerHTML = ''; return; }
    var h = '<h1 class="t">Juegos</h1>', h1 = '', info = t2info(), pasada = info.est !== 'previo', quedan1 = 0;
    h1 += '<p class="sub">Un juego por marca. Jugar te da el sticker de la marca y hasta 600 puntos. Tienes ' + C.INTENTOS + ' intentos por juego y cuenta tu mejor partida (con el puntaje máximo ya no necesitas el segundo).</p>';
    C.MARCAS.forEach(function (m) {
      var J = C.JUEGOS[m.id], maxs = T.mejor(m.id) >= C.PUNTOS.juego, q = cerr() || maxs ? 0 : C.INTENTOS - T.intentos(m.id), mejor = T.mejor(m.id), ok = T.completa(m.id), dots = '';
      if (q > 0) quedan1 += q;
      for (var i = 0; i < C.INTENTOS; i++) dots += '<i class="' + (i < T.intentos(m.id) ? 'used' : '') + '"></i>';
      h1 += '<div class="jg" data-m="' + m.id + '" style="--g1:' + GP[m.id][0] + ';--g2:' + GP[m.id][1] + '"><div class="jh"><img src="img/marcas/' + m.id + '.png" alt="' + esc(m.nombre) + '"><div><b>' + esc(J.nombre) + '</b><span>' + esc(m.nombre) + '</span></div><div class="js"><em>' + (ok ? cu(mejor, 'j-' + m.id) : '0') + '</em><small>mejor partida</small></div></div>' +
        '<p>' + esc(J.ayuda) + '</p><div class="jf"><div class="jd"><div class="dots2">' + dots + '</div><small>' + (q > 0 ? q + ' de ' + C.INTENTOS + ' intentos' : cerr() ? 'Cerrado' : maxs ? 'Puntaje máximo' : 'Sin intentos') + '</small></div><span class="jst' + (ok ? ' on' : '') + '">' + (ok ? 'Sticker ganado' : 'Gana tu sticker') + '</span></div>' +
        '<button class="jb' + (q > 0 ? '' : ' dis') + '" data-j="' + m.id + '"' + (q > 0 ? '' : ' disabled') + '>' + (q > 0 ? (T.intentos(m.id) ? 'Jugar de nuevo' : 'Jugar') : cerr() ? 'Concurso cerrado' : maxs ? '¡Obtuviste el puntaje máximo!' : 'Intentos agotados') + '</button></div>';
    });
    if (!pasada) h += h1 + jue2();
    else h += jue2() + (quedan1 > 0 ? '<details class="t1d"><summary>Primera tanda<small>Te quedan ' + quedan1 + (quedan1 === 1 ? ' intento' : ' intentos') + '</small></summary>' + h1 + '</details>' : '');
    root.innerHTML = h;
    [].forEach.call(root.querySelectorAll('.jb'), function (b) { b.onclick = function () { abrirJuego(b.dataset.j); }; });
    animNums(root);
  }
  function jue2() {
    var i = t2info(), ab = i.est === 'abierta' && !cerr(), h = '<div class="t2top"><h2 class="t2h">Segunda tanda</h2><span class="t2pill">' + (ab ? 'Abierta' : 'Última oportunidad') + '</span></div>';
    if (i.est === 'previo') h += '<div class="t2cd off"><div class="cdk">' + IC.candado + '</div><b class="cdt">Aún bloqueada</b><p>Juega los 4 juegos de arriba para activar la cuenta regresiva. Una semana después se abren 4 juegos nuevos y más difíciles.</p></div>';
    else if (i.est === 'espera') h += '<div class="t2cd"><div class="cdk">' + IC.candado + '</div><small class="cdl">Se desbloquea en</small>' + cdBox(i.ms) + '<div class="cdf"><span>Se abren el <b>' + fechaLarga(i.abre) + '</b></span><span>4 juegos nuevos, más difíciles, 1 oportunidad cada uno</span></div></div>';
    else if (i.est === 'nunca') h += '<div class="t2cd off"><div class="cdk">' + IC.candado + '</div><b class="cdt">No disponible</b><p>Se habría abierto después del cierre del concurso.</p></div>';
    else h += '<div class="t2cd open"><div class="cdk">' + IC.estrella + '</div><b class="cdt">¡Ya están abiertos!</b><p>Juegos más difíciles y una sola oportunidad en cada uno. Hasta 600 puntos por juego.</p></div>';
    C.MARCAS.forEach(function (m) {
      var id = m.id + '2', J = C.JUEGOS[id], jug = T.intentos(id) > 0 || T.mejor(id) > 0, lock = !ab && !jug;
      h += '<div class="jg t2' + (lock ? ' lock' : '') + '" data-m="' + id + '" style="--g1:' + GP[m.id][0] + ';--g2:' + GP[m.id][1] + '"><div class="jh"><img src="img/marcas/' + m.id + '.png" alt="' + esc(m.nombre) + '"><div><b>' + (lock ? 'Juego sorpresa' : esc(J.nombre)) + '</b><span>' + esc(m.nombre) + '</span></div>' + (lock ? '<div class="lk">' + IC.candado + '</div>' : '<div class="js"><em>' + (jug ? T.mejor(id) : '0') + '</em><small>puntaje</small></div>') + '</div>' +
        '<p>' + (lock ? 'Un juego nuevo y más difícil te espera. ' + (i.est === 'espera' ? 'Se desbloquea en ' + cuenta(i.ms) + '.' : i.est === 'nunca' ? 'No alcanzará a abrirse.' : 'Se desbloquea al jugar los 4 juegos.') : esc(J.ayuda)) + '</p>' +
        '<button class="jb' + (ab && !jug ? '' : ' dis') + '" data-j="' + id + '"' + (ab && !jug ? '' : ' disabled') + '>' + (jug ? (T.mejor(id) >= C.PUNTOS.juego ? '¡Obtuviste el puntaje máximo!' : 'Oportunidad usada') : lock ? 'Bloqueado' : 'Jugar (1 oportunidad)') + '</button></div>';
    });
    return h;
  }
  function renderRk() {
    var root = $('#v-rk'); if (!T.cuenta) { root.innerHTML = ''; return; }
    root.innerHTML = '<h1 class="t">Ranking</h1><p class="sub">Los jugadores con mayor puntaje total y tu número en el ranking.</p><div class="card rk" id="rk"></div>';
    pintaRank(); cargarRank();
  }
  var FLANG = 0;
  var introFlip = false;
  function initFlip() {
    var box = $('#flip'), fl = $('#fl'); if (!box || !fl) return;
    var ang = FLANG, d = null;
    function pon(a, anim) { fl.style.transition = anim ? '' : 'none'; fl.style.transform = 'rotateY(' + a + 'deg)'; }
    /* al abrir la app: la tarjeta parte mostrando el reverso (Pasaporte a Viña) y al segundo se da vuelta hacia la info */
    if (!introFlip) { introFlip = true; FLANG = ang = 180; box.classList.add('atras'); pon(180, false); var voltea = function () { setTimeout(function () { var b2 = $('#flip'), f2 = $('#fl'); if (!b2 || !f2 || FLANG !== 180) return; FLANG = 0; b2.classList.remove('atras'); f2.style.transition = ''; f2.style.transform = 'rotateY(0deg)'; }, 1000); }; if (document.getElementById('splash')) document.addEventListener('pvsplash', function () { setTimeout(voltea, 350); }, { once: true }); else voltea(); }
    else pon(ang, false);
    function suelta(k) { ang = k * 180; FLANG = ang; box.classList.toggle('atras', Math.abs(k) % 2 === 1); pon(ang, true); }
    box.addEventListener('pointerdown', function (e) { ang = FLANG; d = { x: e.clientX, a: ang, m: false, t: Date.now(), id: e.pointerId }; pon(ang, false); try { box.setPointerCapture(e.pointerId); } catch (x) {} });
    box.addEventListener('pointermove', function (e) { if (!d) return; var dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.m = true; if (d.m) pon(d.a + dx * .75, false); });
    function fin(e) {
      if (!d) return; var dx = e.clientX - d.x, dt = Math.max(1, Date.now() - d.t), v = dx / dt, base = d.a / 180, k;
      if (!d.m) k = base + (Math.abs(base) % 2 === 1 ? -Math.sign(base) : 1) ;
      else { k = Math.round((d.a + dx * .75) / 180); if (Math.abs(v) > .45 && k === base) k = base + (dx > 0 ? 1 : -1); }
      d = null; suelta(k);
    }
    box.addEventListener('pointerup', fin); box.addEventListener('pointercancel', function () { if (d) { var a0 = d.a; d = null; suelta(Math.round(a0 / 180)); } });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); suelta(Math.round(ang / 180) + 1); } });
  }
  function showQr() {
    var c = T.cuenta; if (!c) return;
    var o = overlay('<h2 style="text-align:center">Mi QR</h2><p style="text-align:center">Muéstralo en caja para el sello de compra. Si lo imprimes en una página de pasaporte, al escanearlo con la cámara de la app verás tus sellos en realidad aumentada.</p><div class="qrbox" id="qrbox" style="box-shadow:none;padding:0"></div><div class="row2"><button class="btn" id="qrDl">Descargar</button><button class="btn ghost" id="qrX">Cerrar</button></div>', true);
    var box = $('#qrbox', o), cv = qrCanvas(BASE + '?p=' + c.id, 520); box.appendChild(cv);
    box.insertAdjacentHTML('beforeend', '<b>' + esc(c.nombre) + '</b><span class="nro">' + esc(c.id) + '</span>');
    $('#qrX', o).onclick = closeOv;
    $('#qrDl', o).onclick = function () { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'pasaporte-' + c.id + '.png'; a.click(); };
  }
  function confirmOut() {
    var o = overlay('<h2>Cerrar sesión</h2><p>Se borrará la cuenta de este teléfono. Podrás volver a entrar con tu correo y tu número de teléfono.</p><div class="row2"><button class="btn ghost" style="color:#0A1A3A;background:#E8EFFF" id="no">Cancelar</button><button class="btn" id="si">Cerrar sesión</button></div>', true);
    $('#no', o).onclick = closeOv;
    $('#si', o).onclick = function () { closeOv(); SC.stop(); T.logout(); tab('pas'); render(); showReg(); };
  }

  /* ---------- registro / ingreso ---------- */
  function showReg(mode) {
    mode = mode || 'reg';
    var demo = !API.activo() ? '<div class="demo">Modo local: tus datos quedan solo en este teléfono.</div>' : '';
    var h;
    if (mode === 'reg') {
      h = '<h2>Crea tu pasaporte</h2><p>Regístrate una vez. Tu cuenta queda guardada en este teléfono y tus sellos, puntos y juegos siempre aparecen aquí. Si cambias de teléfono o navegador, entra con tu correo y teléfono.</p>' + demo + (enApp() ? '<div class="demo" style="background:#FFF1E0;color:#8A4B00">Estás en un navegador dentro de otra app. Para que tu cuenta no se pierda, abre este enlace en Chrome o Safari.</div>' : '') + '<div id="em"></div>' +
        fld('nombre', 'Nombre completo', 'text', 'Ej: María Fernanda Soto', 'name') + fld('correo', 'Correo', 'email', 'tucorreo@ejemplo.cl', 'email') + fld('tel', 'Número de teléfono', 'tel', '+56 9 1234 5678', 'tel') +
        '<label class="cons"><input type="checkbox" id="cons"><span>Acepto que Salcobrand use mis datos para administrar mi pasaporte, los sorteos y las bases de la campaña.</span></label>' +
        '<button class="btn w" id="go">Crear mi pasaporte</button><div class="alt">¿Ya tienes cuenta? <button id="sw">Entrar</button></div>';
    } else {
      h = '<h2>Entrar a mi pasaporte</h2><p>Usa el mismo correo y número de teléfono con los que te registraste.</p>' + demo + '<div id="em"></div>' +
        fld('correo', 'Correo', 'email', 'tucorreo@ejemplo.cl', 'email') + fld('tel', 'Número de teléfono', 'tel', '+56 9 1234 5678', 'tel') +
        '<button class="btn w" id="go">Entrar</button><div class="alt">¿Primera vez? <button id="sw">Crear pasaporte</button></div>';
    }
    var o = overlay(h, true), ov = o; ov.style.zIndex = 50;
    $('#sw', o).onclick = function () { showReg(mode === 'reg' ? 'login' : 'reg'); };
    $('#go', o).onclick = function () { mode === 'reg' ? doReg(o) : doLogin(o); };
    [].forEach.call(o.querySelectorAll('input'), function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#go', o).click(); }); });
  }
  function fld(id, label, type, ph, ac) { return '<label class="fld" id="f-' + id + '"><small>' + label + '</small><input id="' + id + '" type="' + type + '" placeholder="' + ph + '" autocomplete="' + ac + '"><em></em></label>'; }
  function bad(o, id, msg) { var f = $('#f-' + id, o); f.classList.add('err'); $('em', f).textContent = msg; }
  function clean(o) { [].forEach.call(o.querySelectorAll('.fld'), function (f) { f.classList.remove('err'); }); $('#em', o).innerHTML = ''; }
  function normTel(t) { var d = String(t).replace(/[^\d+]/g, ''); return d; }
  function valTel(t) { var d = String(t).replace(/\D/g, ''); return d.length >= 8 && d.length <= 13; }
  function valMail(m) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m); }
  function busy(o, v, txt) { var b = $('#go', o); b.disabled = v; if (txt) { b.dataset.t = b.dataset.t || b.textContent; b.textContent = v ? txt : b.dataset.t; } else if (!v && b.dataset.t) b.textContent = b.dataset.t; }
  function doReg(o) {
    clean(o);
    var nombre = $('#nombre', o).value.trim().replace(/\s+/g, ' '), correo = $('#correo', o).value.trim().toLowerCase(), tel = $('#tel', o).value.trim(), ok = true;
    if (nombre.split(' ').filter(Boolean).length < 2) { bad(o, 'nombre', 'Escribe tu nombre y apellido'); ok = false; }
    if (!valMail(correo)) { bad(o, 'correo', 'Escribe un correo válido'); ok = false; }
    if (!valTel(tel)) { bad(o, 'tel', 'Escribe un número válido'); ok = false; }
    if (!$('#cons', o).checked) { $('#em', o).innerHTML = '<div class="errmsg">Debes aceptar para continuar.</div>'; ok = false; }
    if (!ok) return;
    var cuenta = { id: genId(), nombre: nombre, correo: correo, telefono: normTel(tel), creada: Date.now() };
    function fin() { T.setCuenta(cuenta); closeOv(); afterLogin(true); }
    if (!API.activo()) return fin();
    busy(o, true, 'Creando');
    API.registrar(cuenta).then(function (r) {
      if (r && r.ok) { if (r.id) cuenta.id = r.id; return fin(); }
      busy(o, false);
      if (r && r.error === 'correo_existe') $('#em', o).innerHTML = '<div class="errmsg">Ese correo ya tiene un pasaporte. Usa "Entrar".</div>';
      else $('#em', o).innerHTML = '<div class="errmsg">No pudimos crear el pasaporte. Intenta de nuevo.</div>';
    }).catch(function () {
      /* sin conexión: se crea local y se envía después */
      T.push({ accion: 'registrar', id: cuenta.id, nombre: cuenta.nombre, correo: cuenta.correo, telefono: cuenta.telefono });
      fin();
    });
  }
  function doLogin(o) {
    clean(o);
    var correo = $('#correo', o).value.trim().toLowerCase(), tel = $('#tel', o).value.trim(), ok = true;
    if (!valMail(correo)) { bad(o, 'correo', 'Escribe un correo válido'); ok = false; }
    if (!valTel(tel)) { bad(o, 'tel', 'Escribe un número válido'); ok = false; }
    if (!ok) return;
    if (!API.activo()) { $('#em', o).innerHTML = '<div class="errmsg">Modo local: no hay servidor para recuperar cuentas. Crea un pasaporte nuevo.</div>'; return; }
    busy(o, true, 'Buscando');
    API.entrar(correo, normTel(tel)).then(function (r) {
      busy(o, false);
      if (r && r.ok && r.cuenta) { T.setCuenta({ id: r.cuenta.id, nombre: r.cuenta.nombre, correo: r.cuenta.correo, telefono: r.cuenta.telefono, creada: Date.now() }); T.merge(r.sellos, r.juegos); T.setIntentos(r.intentos); if (r.t2) T.setT2(Date.parse(r.t2)); closeOv(); afterLogin(false); }
      else $('#em', o).innerHTML = '<div class="errmsg">No encontramos un pasaporte con esos datos.</div>';
    }).catch(function () { busy(o, false); $('#em', o).innerHTML = '<div class="errmsg">Sin conexión. Intenta de nuevo.</div>'; });
  }
  function afterLogin(nueva) {
    render();
    if (nueva) toast('Pasaporte creado. Tu cuenta queda guardada'); else toast('¡Qué bueno verte de nuevo!');
    guardarAcceso();
    var p = sessionStorage.getItem('pv_pend');
    if (p) { sessionStorage.removeItem('pv_pend'); var q = SC.parse(p); if (q && q.tipo === 'actividad') return ganar(q.marca, q.act); }
    var v = sessionStorage.getItem('pv_view'); if (v) { sessionStorage.removeItem('pv_view'); verPasaporte(v.toUpperCase()); }
    syncEstado();
  }
  /* pide al navegador que no borre los datos de la cuenta cuando falte espacio */
  function guardarAcceso() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }
  function syncEstado() {
    if (!API.activo() || !T.cuenta) return;
    API.estado(T.cuenta.id).then(function (r) { return r && r.error === 'no_existe' ? API.reparar() : null; }).catch(function () {}).then(function () { return API.flush(); }).then(function () { return API.estado(T.cuenta.id); }).then(function (r) { if (r && r.ok) { T.merge(r.sellos, r.juegos); T.setIntentos(r.intentos); if (r.t2) T.setT2(Date.parse(r.t2)); render(); } }).catch(function () {});
  }

  /* ---------- actividades ---------- */
  function actSheet(mid, t) {
    var m = marca(mid), a = m.acts[t], done = T.has(mid, t), prueba = T.prueba(), est = T.estado(mid, t);
    var h = '<div class="ico">' + ST.svg(mid, 80, T.completa(mid) ? 'on' : 'vacio', '') + '</div><h2 style="text-align:center">' + esc(a.titulo) + '</h2>' +
      '<p style="text-align:center"><b style="color:' + m.color + '">' + m.nombre + '</b> · ' + TIPO_TXT[t] + '</p><p>' + esc(a.desc) + '</p>';
    if (done) {
      var txt = t === 'juego' ? 'Mejor partida: ' + pts(T.mejor(mid)) + ' puntos.' : 'Registrada el ' + fmt(T.sellos[mid + '-' + t]) + (est ? ' (' + ESTADO_TXT[est] + ').' : '.');
      h += '<div class="demo" style="background:#E3F8EE;color:#0B6B45">' + txt + '</div>';
    }
    if (t === 'juego') { var qd = cerr() ? 0 : C.INTENTOS - T.intentos(mid); h += qd > 0 && window.PV_JUEGOS ? '<button class="btn w" id="bJugar" style="margin-bottom:8px">' + (done ? 'Jugar de nuevo' : 'Jugar') + ' (' + qd + ' de ' + C.INTENTOS + ' intentos)</button>' : '<div class="demo">' + (cerr() ? 'El concurso cerró el ' + C.CIERRE + '.' : 'Ya usaste tus ' + C.INTENTOS + ' intentos.') + '</div>'; }
    if (!done && t === 'compra' && cerr()) h += '<div class="demo">El concurso cerró el ' + C.CIERRE + '. Ya no se pueden registrar compras.</div>';
    else if (!done && t === 'compra') h += '<label class="fld"><small>N° de folio de la boleta</small><input id="fFol" placeholder="Ej: 1234567" inputmode="numeric" autocomplete="off" maxlength="14"></label><div id="em"></div><button class="btn w" id="bEnv">Registrar compra</button>';
    if (prueba) h += '<button class="btn gold w" id="bTest" style="margin-top:8px">' + (done ? 'Desmarcar (prueba)' : 'Marcar como hecha (prueba)') + '</button>';
    h += '<div class="row2"><button class="btn w" id="bX" style="background:#E8EFFF;color:#2F6BFF;box-shadow:none">Cerrar</button></div>';
    var o = overlay(h);
    $('#bX', o).onclick = closeOv;
    if ($('#bJugar', o)) $('#bJugar', o).onclick = function () { closeOv(true); abrirJuego(mid); };
    if ($('#bTest', o)) $('#bTest', o).onclick = function () { if (done) { T.unmark(mid, t); closeOv(); render(); } else { closeOv(); ganar(mid, t); } };
    if ($('#bEnv', o)) $('#bEnv', o).onclick = function () {
      var em = $('#em', o), btn = $('#bEnv', o), valor, llamada;
      function err(x) { em.innerHTML = '<div class="errmsg">' + x + '</div>'; btn.disabled = false; }
      em.innerHTML = '';
      { valor = $('#fFol', o).value.replace(/\D/g, ''); if (valor.length < 3 || valor.length > 14) return err('Escribe solo los números del folio de tu boleta.'); }
      function listo(estado) { T.setEstado(mid, t, estado || 'por validar'); closeOv(); ganar(mid, t, false, true); }
      if (!API.activo()) return listo('por validar');
      btn.disabled = true;
      API.compra(mid, valor).then(function (r) {
        if (r && r.ok) return listo(r.estado);
        var e = r && r.error;
        err(e === 'concurso_cerrado' ? 'El concurso ya cerró.' : e === 'folio_repetido' ? 'Ese folio ya fue registrado.' : e === 'folio_invalido' ? 'Escribe solo los números del folio de tu boleta.' : e === 'no_existe' ? 'Tu cuenta aún no está en el servidor. Intenta de nuevo en unos minutos.' : 'No pudimos registrarlo. Intenta de nuevo.');
      }).catch(function () { err('Sin conexión. Para registrar una compra necesitas internet.'); });
    };
  }
  function ganar(mid, t, scan, noApi) {
    if (!T.cuenta) { sessionStorage.setItem('pv_pend', mid + '-' + t); showReg(); return; }
    var m = marca(mid);
    if (T.has(mid, t)) { if (scan) camMsg(marca(mid).nombre + ' · ya tienes este sticker'); else toast('Ya hiciste esta actividad'); return; }
    var antes = premios().map(function (x) { return x.ok; });
    T.mark(mid, t); if (!noApi) API.sello(mid, t); var okAhora = T.completa(mid); if (okAhora) setTimeout(beep, 380); else beep(); render();
    var ok = T.completa(mid), n = T.hechas(mid), nuevo = premios().filter(function (x, i) { return x.ok && !antes[i]; }), h;
    if (t === 'compra') {
      h = '<div class="ico">' + ST.svg(mid, 84, ok ? 'on' : 'vacio', ok ? fmt(Date.now()) : '') + '</div><h2 style="text-align:center">¡Compra registrada!</h2><p style="text-align:center">Sumaste ' + pts(C.PUNTOS.compra) + ' puntos en <b style="color:' + m.color + '">' + m.nombre + '</b>. Quedó en validación: la revisamos antes de entregar premios.</p>' + (ok ? '' : '<div class="demo" style="text-align:center">Para el sello de ' + esc(m.nombre) + ' te falta jugar y subir tu historia.</div>');
      nuevo.forEach(function (x) { h += '<div class="demo" style="background:#FFF6E0;color:#7A5A00;text-align:center"><b>Desbloqueaste: ' + x.p.titulo + '</b></div>'; });
      h += '<button class="btn w" id="bOk">Seguir</button>';
      var oc = overlay(h, true); $('#bOk', oc).onclick = function () { closeOv(); tab('mar'); }; return;
    }
    if (scan && !ok) { if (navigator.vibrate) navigator.vibrate(30); camMsg(m.nombre + ' · ' + m.acts[t].titulo.split(' ')[0] + ' listo (' + n + ' de 3)'); toast(m.nombre + ': ' + n + ' de 3 actividades'); return; }
    if (ok) {
      var splat = ''; for (var q = 0; q < 12; q++) splat += '<i style="--a:' + (q * 30 + 10) + 'deg;--d:' + (78 + (q % 3) * 14) + 'px;background:' + m.color + '"></i>';
      h = '<div class="stampbig"><span class="disc"></span><span class="ring"></span><span class="ring r2"></span><div class="splat">' + splat + '</div><div class="slam">' + ST.svg(mid, 150, 'on', fmt(Date.now())) + '</div></div><h2 style="text-align:center">¡Sticker de ' + m.nombre + '!</h2><p style="text-align:center">Ganaste el sticker virtual de <b style="color:' + m.color + '">' + m.nombre + '</b>. Escanea tu pasaporte para verlo pegarse en su lugar.</p>';
    } else {
      var dd = ''; for (var i = 0; i < 2; i++) dd += '<i class="' + (i < n ? 'on' : '') + '"></i>';
      h = '<div class="ico">' + ST.svg(mid, 84, 'vacio', '') + '</div><h2 style="text-align:center">¡Actividad lista!</h2><p style="text-align:center"><b style="color:' + m.color + '">' + m.nombre + '</b> · ' + esc(m.acts[t].titulo) + '<br>Llevas ' + n + ' de 2 para el sello de ' + m.nombre + '.</p><div class="dots" style="justify-content:center;margin:0 0 14px">' + dd + '</div>';
    }
    nuevo.forEach(function (x) { h += '<div class="demo" style="background:#FFF6E0;color:#7A5A00;text-align:center"><b>Desbloqueaste: ' + x.p.titulo + '</b></div>'; });
    h += '<button class="btn w" id="bOk">' + (ok ? (scan ? 'Ver el sello' : 'Ver mi pasaporte') : 'Seguir') + '</button>';
    var o = overlay(h, true); $('#bOk', o).onclick = function () { closeOv(); if (scan && window.PV_MIND && PV_MIND.activo()) { PV_MIND.refresh(); return; } tab(ok ? 'pas' : 'mar'); };
    if (ok) setTimeout(function () { var sh = $('.sheet', o); if (sh) { sh.classList.add('shake'); setTimeout(function () { sh.classList.remove('shake'); }, 400); } }, 380);
  }

  /* Los juegos llaman a esto al terminar una partida: PV_JUEGO.terminar('ogx', 450). Maximo 2 intentos por marca (lo hace cumplir el servidor). */
  window.PV_JUEGO = {
    /* al terminar la partida: guarda el puntaje (local y servidor) */
    guardar: function (m, puntos) { if (!T.cuenta || !marca(m) || cerr()) return; if (/2$/.test(m) && t2info().est !== 'abierta') return; T.setJuego(m, puntos); API.puntaje(m, puntos); },
    /* al cerrar el juego: marca la actividad y muestra el sello si corresponde. yaGuardado evita enviar dos veces */
    terminar: function (m, puntos, yaGuardado) {
      if (!T.cuenta || !marca(m)) return;
      if (!yaGuardado) this.guardar(m, puntos);
      setTimeout(function () { cargarRank(true); }, 1800);
      if (/2$/.test(m)) { render(); toast('Puntaje guardado'); return; }
      if (!T.has(m, 'juego')) ganar(m, 'juego', false, true); else { render(); toast('Puntaje guardado'); }
      setTimeout(avisoT2, 1500);
    }
  };

  /* ---------- escáner ---------- */
  /* mensaje principal de la cámara: arriba al centro, con animación cada vez que cambia; warn = aviso que pulsa */
  function camMsg(t, warn) {
    var m = $('#camMsg'); if (m.textContent === t && m.classList.contains('warn') === !!warn) return;
    m.textContent = t; m.classList.remove('pop', 'warn'); void m.offsetWidth; m.classList.add(warn ? 'warn' : 'pop');
  }
  var avisoT = 0;
  function pistaEspera() { clearTimeout(avisoT); avisoT = setTimeout(function () { if (!$('#camVacio').classList.contains('hide')) return; camMsg('Acerca el celular y que se vea toda la hoja interior, con buena luz', true); }, 9000); }
  function actualizaVacio() { var v = $('#camVacio'); if (T.prueba()) { v.classList.add('hide'); return; } v.classList.toggle('hide', itemsAR().length > 0); }
  /* lo que se proyecta sobre el pasaporte: un sticker por actividad hecha (juego, compra) y el sello de la marca (se gana al jugar) */
  function itemsAR() {
    var out = [];
    C.MARCAS.forEach(function (m) {
      ['juego', 'compra'].forEach(function (a) { var f = T.sellos[m.id + '-' + a]; if (f) out.push({ key: m.id + '-' + a, tipo: 'sticker', marca: m.id, act: a, fecha: fmt(f) }); });
      if (T.completa(m.id)) out.push({ key: m.id, tipo: 'sello', marca: m.id, fecha: fmt(T.sellos[m.id + '-juego']) });
    });
    return out;
  }
  var camGen = 0;
  function startCam() {
    var off = $('#camOff'), gen = ++camGen;
    off.classList.add('hide'); $('#camMsg').classList.remove('hide'); $('#camMsg').textContent = ''; $('#mind').classList.remove('ok'); $('#camLoad').classList.remove('hide'); $('#camVacio').classList.add('hide'); clearTimeout(avisoT);
    function diagnostico(e) {
      var n = (e && e.name) || '', ua = navigator.userAgent, and = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var ajustes = and ? 'Toca el candado (o el icono de ajustes) junto a la dirección, entra a Permisos, activa Cámara y recarga la página.' : ios ? 'En Safari toca "aA" junto a la dirección, entra a Ajustes del sitio web, pon Cámara en Permitir y recarga.' : 'Toca el candado junto a la dirección, activa Cámara y recarga la página.';
      if (enApp()) return ['Estás en el navegador de otra app', 'Abre este enlace en ' + (ios ? 'Safari' : 'Chrome') + ' (menú ⋮ o "Abrir en el navegador"), ahí la cámara sí funciona.'];
      if (n === 'NoMediaDevices' || (window.isSecureContext === false)) return ['El navegador no permite la cámara aquí', 'Abre el pasaporte desde el enlace oficial (https) y con Chrome' + (ios ? ' o Safari' : '') + ' actualizado.'];
      if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') return ['Cámara deshabilitada', ajustes];
      if (n === 'NotFoundError' || n === 'DevicesNotFoundError') return ['No encontramos una cámara', 'Revisa que el teléfono tenga cámara disponible y que no esté desactivada en los ajustes de Android. Si usas un computador, conecta una cámara.'];
      if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return ['La cámara está ocupada', 'Cierra otras apps que la estén usando (videollamadas, linterna, otra pestaña), espera unos segundos y toca "Activar cámara".'];
      if (n === 'OverconstrainedError') return ['La cámara no acepta la configuración', 'Toca "Activar cámara" otra vez. Si sigue igual, actualiza Chrome y prueba sin modo ahorro de batería.'];
      if (n === 'Timeout') return ['La cámara tarda demasiado', 'Revisa tu conexión (se descarga el escáner la primera vez), cierra otras pestañas y toca "Activar cámara".'];
      if (/webgl|context/i.test((e && e.message) || '')) return ['Tu navegador no pudo iniciar los gráficos', 'Actualiza Chrome, activa la aceleración por hardware o cierra otras pestañas y vuelve a intentar.'];
      return ['No pudimos abrir la cámara', 'Toca "Activar cámara". Si sigue igual: recarga la página, revisa el permiso de cámara del sitio o prueba en Chrome actualizado.'];
    }
    function fallo(e) {
      if (gen !== camGen) return;
      clearTimeout(wd);
      off.classList.remove('hide'); $('#camMsg').classList.add('hide'); $('#camLoad').classList.add('hide'); $('#camVacio').classList.add('hide');
      var d = diagnostico(e), tx = $('#camOffTx'); tx.style.whiteSpace = 'pre-line';
      tx.textContent = ''; var h = document.createElement('b'); h.style.fontSize = '1.1em'; h.textContent = d[0]; tx.appendChild(h); tx.appendChild(document.createTextNode('\n' + d[1] + (e && e.name ? '\n(código: ' + e.name + ')' : '')));
      try { console.log('PV fallo camara', e && e.name, e && e.message); } catch (x) {}
    }
    var wd = setTimeout(function () { if (gen === camGen && !$('#camLoad').classList.contains('hide')) { PV_MIND.stop(); fallo({ name: 'Timeout' }); } }, 30000);
    function go() {
      PV_MIND.start($('#mind'), {
        items: itemsAR,
        pegado: function (m) { return T.pegado(m); },
        onPegado: function (k, m) { T.pegar(k); camMsg(marca(m).nombre + (k === m ? ' · sello pegado' : ' · sticker de ' + k.split('-')[1] + ' pegado')); },
        onImpacto: function () { if (navigator.vibrate) navigator.vibrate([25, 40, 25]); },
        onFound: function (n, nuevos) { clearTimeout(avisoT); camMsg(nuevos ? 'Pegando ' + (nuevos > 1 ? nuevos + ' stickers nuevos' : 'tu sticker nuevo') : n ? n + (n > 1 ? ' stickers y sellos pegados' : ' sticker pegado') : 'Pasaporte detectado'); },
        onLost: function () { camMsg('Apunta al pasaporte'); pistaEspera(); },
        onStickerSeen: function (id) { var q = id.split('-'); camMsg('Sticker de ' + marca(q[0]).nombre); },
        onSticker: function (id) { var q = id.split('-'); camMsg(marca(q[0]).nombre + ' · sticker coleccionado'); if (navigator.vibrate) navigator.vibrate(30); }
      }).then(function (video) { clearTimeout(wd); if (gen !== camGen) { PV_MIND.stop(); return; } $('#mind').classList.add('ok'); $('#camLoad').classList.add('hide'); actualizaVacio(); camMsg(itemsAR().length || T.prueba() ? 'Apunta al pasaporte' : 'Apunta al pasaporte para verlo'); pistaEspera(); if (T.prueba()) SC.attach(video, onCode); }).catch(fallo);
    }
    if (window.PV_MIND) go(); else { var t = setTimeout(function () { fallo(); }, 8000); window.addEventListener('pv-mind-ready', function h() { clearTimeout(t); window.removeEventListener('pv-mind-ready', h); go(); }); }
  }
  function onCode(txt) {
    if (!T.prueba()) return;
    var q = SC.parse(txt);
    if (!q) return;
    if (q.tipo === 'actividad') { if (navigator.vibrate) navigator.vibrate(30); ganar(q.marca, q.act, true); }
    else if (q.tipo === 'pasaporte') verPasaporte(q.id);
  }
  function verPasaporte(id) {
    var propio = T.cuenta && T.cuenta.id === id;
    function pinta(nombre, sellos) {
      var set = {}; sellos.forEach(function (x) { set[x.marca + '-' + x.actividad] = 1; });
      var tot = 0, h = '<div class="vwho"><div><small style="font-size:10px;letter-spacing:.12em;color:#6B7794;font-weight:600">PASAPORTE ' + esc(id) + '</small><br><b>' + esc(nombre) + '</b></div></div><div class="mini">';
      C.MARCAS.forEach(function (m) { var ok = ['juego', 'compra'].every(function (t) { return set[m.id + '-' + t]; }); if (ok) tot++; h += '<div>' + ST.svg(m.id, 56, ok ? 'on' : 'vacio', '') + '<div style="color:' + m.color + '">' + m.nombre + '</div><div class="dots">'; ['juego', 'compra'].forEach(function (t) { h += '<i class="' + (set[m.id + '-' + t] ? 'on' : '') + '"></i>'; }); h += '</div></div>'; });
      h += '</div><div style="margin-top:10px;font-size:12px;color:#4C5A7C">' + tot + ' de 4 sellos</div>';
      var o = overlay(h); var b = document.createElement('div'); b.className = 'row2'; b.innerHTML = '<button class="btn w" style="background:#E8EFFF;color:#2F6BFF;box-shadow:none">Cerrar</button>'; $('.sheet', o).appendChild(b); b.firstChild.onclick = closeOv;
    }
    if (propio) { var l = []; Object.keys(T.sellos).forEach(function (k) { var p = k.split('-'); l.push({ marca: p[0], actividad: p[1] }); }); return pinta(T.cuenta.nombre, l); }
    if (!API.activo()) { toast('Modo local: solo se pueden ver pasaportes de este teléfono'); return; }
    camMsg('Buscando pasaporte');
    API.estado(id).then(function (r) { if (r && r.ok) pinta(r.nombre, r.sellos || []); else toast('Pasaporte no encontrado'); camMsg('Apunta al pasaporte'); }).catch(function () { toast('Sin conexión'); });
  }

  /* ---------- Mi QR ---------- */
  function qrCanvas(text, size) {
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), m = 4, cell = Math.max(2, Math.floor(size / (n + m * 2))), px = (n + m * 2) * cell, cv = document.createElement('canvas'); cv.width = cv.height = px;
    var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, px, px); x.fillStyle = '#071536';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + m) * cell, (r + m) * cell, cell, cell);
    return cv;
  }
  /* ---------- navegación ---------- */
  function tab(t) {
    [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
    [].forEach.call(document.querySelectorAll('.view'), function (v) { v.classList.toggle('on', v.id === 'v-' + t); });
    if (t === 'scan') { if (T.cuenta) startCam(); } else { camGen++; SC.stop(); if (window.PV_MIND) PV_MIND.stop(); }
    if (t === 'pas') renderIni();
    if (t === 'mar') renderMar();
    if (t === 'jue') renderJue();
    if (t === 'rk') renderRk();
    var vw = $('#v-' + t); if (vw && t !== 'scan') { vw.classList.remove('enter'); void vw.offsetWidth; vw.classList.add('enter'); clearTimeout(vw._et); vw._et = setTimeout(function () { vw.classList.remove('enter'); }, 1100); }
    window.scrollTo(0, 0);
  }
  function render() { renderIni(); renderMar(); renderJue(); renderRk(); $('#tagPrueba').classList.toggle('hide', !T.prueba()); }

  /* ---------- inicio ---------- */
  function init() {
    [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { if (!T.cuenta) { showReg(); return; } tab(b.dataset.t); }; });
    $('#btnCam').onclick = function () { startCam(); };
    $('#camVacioIc').innerHTML = IC.sello; $('#btnJugar').onclick = function () { tab('jue'); };
    var P = new URLSearchParams(location.search), clean = false;
    if (P.get('prueba') != null) { if (P.get('prueba') === C.CLAVE_PRUEBA) T.setPrueba(true); else if (P.get('prueba') === 'off') T.setPrueba(false); clean = true; }
    var a = P.get('a'), p = P.get('p');
    if (!T.prueba()) { a = null; p = null; } /* los enlaces ?a= y ?p= solo funcionan en modo prueba: si no, cualquiera regalaría actividades compartiendo un enlace */
    if (clean || a || p) history.replaceState(null, '', location.pathname);
    if (T.cuenta) guardarAcceso();
    window.addEventListener('pv-stamps', function () { if (T.cuenta && !$('.ov')) render(); });
    render();
    if (!T.cuenta) { if (a) sessionStorage.setItem('pv_pend', '?a=' + a); showReg(); }
    else {
      syncEstado();
      if (a) { var q = SC.parse('?a=' + a); if (q) ganar(q.marca, q.act); }
      if (p) verPasaporte(p.toUpperCase());
    }
    if (!T.cuenta && p) sessionStorage.setItem('pv_view', p);
    var rt, vert = innerHeight >= innerWidth;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { var p = innerHeight >= innerWidth; if (p === vert) return; vert = p; if ($('#v-scan').classList.contains('on') && T.cuenta) { camGen++; SC.stop(); if (window.PV_MIND) PV_MIND.stop(); startCam(); } }, 450); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { camGen++; SC.stop(); if (window.PV_MIND) PV_MIND.stop(); } else if ($('#v-scan').classList.contains('on') && T.cuenta) startCam(); else syncEstado(); });
    window.PV_DEBUG = { ganar: ganar, tab: tab, parse: SC.parse, verPasaporte: verPasaporte };
  }
  init();
})();
