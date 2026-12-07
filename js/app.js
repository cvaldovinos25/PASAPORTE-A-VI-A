(function () {
  var C = window.PV, T = window.PV_STORE, API = window.PV_API, ST = window.PV_STAMP, SC = window.PV_SCAN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var IC = {
    check: '<svg class="i" viewBox="0 0 24 24" style="stroke-width:3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    trofeo: '<svg class="i" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4v3h-4z"/></svg>',
    go: '<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'
  };
  var TIPO_TXT = { juego: 'Juego virtual', social: 'Post en redes', compra: 'Compra +$5.000' };
  var marca = function (id) { return C.MARCAS.filter(function (m) { return m.id === id; })[0]; };
  var BASE = location.origin + location.pathname.replace(/index\.html$/, '');

  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function beep() { try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, a.currentTime); o.frequency.exponentialRampToValueAtTime(55, a.currentTime + .18); g.gain.setValueAtTime(.5, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .25); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .26); } catch (e) {} if (navigator.vibrate) navigator.vibrate(40); }
  function fmt(ts) { var d = new Date(ts), m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return d.getDate() + ' ' + m[d.getMonth()]; }
  function genId() { var al = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = 'SB-27-', a = new Uint8Array(5); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < 5; i++) s += al[a[i] % al.length]; return s; }
  function premios() { var c = T.counts(); return C.PREMIOS.map(function (p) { return { p: p, ok: p.ok(c), prog: p.prog(c) }; }); }
  function overlay(html, center) { closeOv(); var o = document.createElement('div'); o.className = 'ov' + (center ? ' center' : ''); o.innerHTML = '<div class="sheet">' + html + '</div>'; $('#ovHost').appendChild(o); return o; }
  function closeOv() { $('#ovHost').innerHTML = ''; }

  /* ---------- vista Pasaporte ---------- */
  function renderIni() {
    var c = T.cuenta, root = $('#v-pas');
    if (!c) { root.innerHTML = ''; return; }
    var c3 = T.counts(), pr = premios(), nAct = c3.juego + c3.social + c3.compra;
    var h = '<div class="pass"><div class="tp"><span>PASAPORTE · VIÑA 27</span><span class="chip">' + esc(c.id) + '</span></div>' +
      '<div class="row big"><small>Nombre completo</small><span>' + esc(c.nombre) + '</span></div>' +
      '<div class="cup"><b>' + c3.sellos + '</b><span>de 4 sellos conseguidos</span></div><div class="dm">';
    C.MARCAS.forEach(function (m) {
      h += '<div class="g"><div class="c">';
      ['juego', 'social', 'compra'].forEach(function (t) { h += '<i class="' + (T.has(m.id, t) ? 'on' : '') + '"></i>'; });
      h += '</div></div>';
    });
    h += '</div><div class="dml">';
    C.MARCAS.forEach(function (m) { h += '<span>' + m.nombre.split(' ')[0].toUpperCase() + '</span>'; });
    h += '</div></div>';
    h += '<div class="card datos"><div class="row"><small>Correo</small><span>' + esc(c.correo) + '</span></div>' +
      '<div class="row"><small>Número de teléfono</small><span>' + esc(c.telefono) + '</span></div>' +
      '<div class="row"><small>N° de pasaporte</small><span class="nro">' + esc(c.id) + '</span></div>' +
      '<div class="btns"><button class="pillb" id="bQr">Ver mi QR</button><button class="pillb out" id="bOut">Cerrar sesión</button></div></div>';
    h += '<div class="duo"><div class="gl a"><div class="tt"><i>' + IC.check + '</i>Sellos</div><div><div class="n">' + c3.sellos + '<small>/4</small></div><div class="s">marcas completadas</div></div></div>' +
      '<div class="gl b"><div class="tt"><i>' + IC.check + '</i>Actividades</div><div><div class="n">' + nAct + '<small>/12</small></div><div class="s">actividades realizadas</div></div></div></div>';
    h += '<div class="card"><div class="kpi"><h2><span class="tro">' + IC.trofeo + '</span>Premios</h2><span>' + c3.sellos + ' de 4 sellos</span></div><p class="sb2">Se desbloquean con tus sellos</p>';
    pr.forEach(function (x) {
      var n = x.p.total, on = Math.round(x.prog * n), d = '';
      for (var i = 0; i < n; i++) d += '<i class="' + (i < on ? 'on' : '') + '"></i>';
      h += '<div class="pr' + (x.ok ? ' ok' : '') + '"><div class="t"><span>' + x.p.titulo + '</span>' + (x.ok ? '<em>DESBLOQUEADO</em>' : '<span class="p">' + Math.round(x.prog * 100) + '%</span>') + '</div><div class="r">' + x.p.regla + '</div><div class="dots">' + d + '</div>' + (x.p.id === 'dcto' && x.ok ? '<div class="dc">Válido en: ' + C.MARCAS.filter(function (m) { return T.completa(m.id); }).map(function (m) { return m.nombre; }).join(', ') + '</div>' : '') + '</div>';
    });
    h += '</div><div class="card bases"><h2>Bases del concurso</h2><ul>' + C.BASES.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul><small>Resumen. Las bases legales completas se publicarán antes del lanzamiento.</small></div>';
    if (API.activo()) h += '<div class="net" id="net"></div>';
    root.innerHTML = h;
    $('#bQr').onclick = showQr;
    $('#bOut').onclick = confirmOut;
    var net = $('#net'); if (net) net.textContent = T.cola.length ? 'Pendiente de sincronizar: ' + T.cola.length : 'Sincronizado';
  }
  function renderMar() {
    var root = $('#v-mar'); if (!T.cuenta) { root.innerHTML = ''; return; }
    var h = '<h1 class="t">Marcas</h1><p class="sub">Cada marca entrega 1 sello cuando completas sus 3 actividades. Toca una actividad para ver cómo hacerla.</p>';
    C.MARCAS.forEach(function (m) {
      var n = T.hechas(m.id), ok = T.completa(m.id), dd = '';
      for (var i = 0; i < 3; i++) dd += '<i class="' + (i < n ? 'on' : '') + '"></i>';
      var fecha = ok ? fmt(Math.max.apply(null, ['juego', 'social', 'compra'].map(function (t) { return T.sellos[m.id + '-' + t]; }))) : '';
      h += '<div class="marca" data-m="' + m.id + '"><div class="h" style="--c1:' + m.color + '33;--c2:' + m.color + '1f"><div><h3 style="color:' + m.color + '">' + m.nombre + '</h3><p>' + m.tag + ' · desde ' + m.desde + '</p></div><div class="cnt">' + n + '/3</div></div>' +
        '<div class="sbig"><div class="stw">' + ST.svg(m.id, 104, ok ? 'on' : 'vacio', fecha) + '</div><div class="stx"><b>' + (ok ? 'Sello conseguido' : 'Sello pendiente') + '</b><span>' + (ok ? 'Completaste las 3 actividades' : 'Te faltan ' + (3 - n) + ' actividad' + (3 - n > 1 ? 'es' : '')) + '</span><div class="dots">' + dd + '</div></div></div><ul class="acts">';
      ['juego', 'social', 'compra'].forEach(function (t) {
        var d = T.has(m.id, t), a = m.acts[t];
        h += '<li><button class="act' + (d ? ' done' : '') + '" data-m="' + m.id + '" data-a="' + t + '"><span class="chk">' + (d ? IC.check : '') + '</span><span class="tx"><b>' + esc(a.titulo) + '</b><small>' + TIPO_TXT[t].toUpperCase() + '</small></span><span class="go">' + IC.go + '</span></button></li>';
      });
      h += '</ul></div>';
    });
    root.innerHTML = h;
    [].forEach.call(root.querySelectorAll('.act'), function (b) { b.onclick = function () { actSheet(b.dataset.m, b.dataset.a); }; });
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
      h = '<h2>Crea tu pasaporte</h2><p>Regístrate una vez. Tu cuenta queda guardada en este teléfono y tus sellos siempre aparecen aquí.</p>' + demo + '<div id="em"></div>' +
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
      if (r && r.ok && r.cuenta) { T.setCuenta({ id: r.cuenta.id, nombre: r.cuenta.nombre, correo: r.cuenta.correo, telefono: r.cuenta.telefono, creada: Date.now() }); T.merge(r.sellos); closeOv(); afterLogin(false); }
      else $('#em', o).innerHTML = '<div class="errmsg">No encontramos un pasaporte con esos datos.</div>';
    }).catch(function () { busy(o, false); $('#em', o).innerHTML = '<div class="errmsg">Sin conexión. Intenta de nuevo.</div>'; });
  }
  function afterLogin(nueva) {
    render();
    if (nueva) toast('Pasaporte creado');
    var p = sessionStorage.getItem('pv_pend');
    if (p) { sessionStorage.removeItem('pv_pend'); var q = SC.parse(p); if (q && q.tipo === 'actividad') return ganar(q.marca, q.act); }
    var v = sessionStorage.getItem('pv_view'); if (v) { sessionStorage.removeItem('pv_view'); verPasaporte(v.toUpperCase()); }
    syncEstado();
  }
  function syncEstado() {
    if (!API.activo() || !T.cuenta) return;
    API.flush().then(function () { return API.estado(T.cuenta.id); }).then(function (r) { if (r && r.ok) { T.merge(r.sellos); render(); } }).catch(function () {});
  }

  /* ---------- actividades ---------- */
  function actSheet(mid, t) {
    var m = marca(mid), a = m.acts[t], done = T.has(mid, t), prueba = T.prueba();
    var h = '<div class="ico">' + ST.svg(mid, 80, T.completa(mid) ? 'on' : 'vacio', '') + '</div><h2 style="text-align:center">' + esc(a.titulo) + '</h2>' +
      '<p style="text-align:center"><b style="color:' + m.color + '">' + m.nombre + '</b> · ' + TIPO_TXT[t] + ' · +' + C.TIPOS[t].cupos + ' cupo' + (C.TIPOS[t].cupos > 1 ? 's' : '') + '</p><p>' + esc(a.desc) + '</p>';
    if (done) h += '<div class="demo" style="background:#E3F8EE;color:#0B6B45">Actividad realizada el ' + fmt(T.sellos[mid + '-' + t]) + '.</div>';
    if (a.url && !done) h += '<button class="btn w" id="bOpen" style="margin-bottom:8px">Abrir experiencia</button>';
    if (!done && t !== 'compra') h += '<button class="btn ' + (a.url ? 'ghost' : '') + ' w" id="bScan" ' + (a.url ? 'style="background:#E8EFFF;color:#2F6BFF;box-shadow:none"' : '') + '>Escanear el QR de la actividad</button>';
    if (!done && t === 'compra') h += '<button class="btn w" id="bQr">Mostrar mi QR en caja</button>';
    if (prueba) h += '<button class="btn gold w" id="bTest" style="margin-top:8px">' + (done ? 'Desmarcar (prueba)' : 'Marcar como hecha (prueba)') + '</button>';
    h += '<div class="row2"><button class="btn w" id="bX" style="background:#E8EFFF;color:#2F6BFF;box-shadow:none">Cerrar</button></div>';
    var o = overlay(h);
    $('#bX', o).onclick = closeOv;
    if ($('#bOpen', o)) $('#bOpen', o).onclick = function () { window.open(a.url, '_blank'); };
    if ($('#bScan', o)) $('#bScan', o).onclick = function () { closeOv(); tab('scan'); };
    if ($('#bQr', o)) $('#bQr', o).onclick = function () { closeOv(); tab('pas'); showQr(); };
    if ($('#bTest', o)) $('#bTest', o).onclick = function () { if (done) { T.unmark(mid, t); closeOv(); render(); } else { closeOv(); ganar(mid, t); } };
  }
  function ganar(mid, t) {
    if (!T.cuenta) { sessionStorage.setItem('pv_pend', mid + '-' + t); showReg(); return; }
    var m = marca(mid);
    if (T.has(mid, t)) { toast('Ya hiciste esta actividad'); return; }
    var antes = premios().map(function (x) { return x.ok; });
    T.mark(mid, t); API.sello(mid, t); beep(); render();
    var ok = T.completa(mid), n = T.hechas(mid), nuevo = premios().filter(function (x, i) { return x.ok && !antes[i]; }), h;
    if (ok) {
      h = '<div class="stampbig">' + ST.svg(mid, 150, 'on', fmt(Date.now())) + '</div><h2 style="text-align:center">¡Sello de ' + m.nombre + '!</h2><p style="text-align:center">Completaste las 3 actividades de <b style="color:' + m.color + '">' + m.nombre + '</b>.</p>';
    } else {
      var dd = ''; for (var i = 0; i < 3; i++) dd += '<i class="' + (i < n ? 'on' : '') + '"></i>';
      h = '<div class="ico">' + ST.svg(mid, 84, 'vacio', '') + '</div><h2 style="text-align:center">¡Actividad lista!</h2><p style="text-align:center"><b style="color:' + m.color + '">' + m.nombre + '</b> · ' + esc(m.acts[t].titulo) + '<br>Llevas ' + n + ' de 3 para el sello de ' + m.nombre + '.</p><div class="dots" style="justify-content:center;margin:0 0 14px">' + dd + '</div>';
    }
    nuevo.forEach(function (x) { h += '<div class="demo" style="background:#FFF6E0;color:#7A5A00;text-align:center"><b>Desbloqueaste: ' + x.p.titulo + '</b></div>'; });
    h += '<button class="btn w" id="bOk">' + (ok ? 'Ver mi pasaporte' : 'Seguir') + '</button>';
    var o = overlay(h, true); $('#bOk', o).onclick = function () { closeOv(); tab(ok ? 'pas' : 'mar'); };
  }

  /* ---------- realidad aumentada: sellos sobre la página de pasaporte ---------- */
  var AR = (function () {
    var cvs, ctx, vid, cur = null, pose = null, target = null, seen = 0, raf = 0, cache = {}, imgs = {}, pend = {};
    function img(m, t, on, size) {
      var k = m + t + on; if (imgs[k]) return imgs[k];
      var im = new Image(), svg = ST.svg(m, 120, on ? 'on' : 'vacio', '', t);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); imgs[k] = im; return im;
    }
    function datos(id, cb) {
      if (T.cuenta && T.cuenta.id === id) { var set = {}; Object.keys(T.sellos).forEach(function (k) { set[k] = 1; }); return cb({ nombre: T.cuenta.nombre, set: set }); }
      if (cache[id]) return cb(cache[id]);
      if (!API.activo()) { if (!pend.local) { pend.local = 1; toast('Modo local: solo se pueden ver pasaportes de este teléfono'); } return; }
      if (pend[id]) return; pend[id] = 1;
      API.estado(id).then(function (r) { delete pend[id]; if (r && r.ok) { var set = {}; (r.sellos || []).forEach(function (x) { set[x.marca + '-' + x.actividad] = 1; }); cache[id] = { nombre: r.nombre, set: set }; } else cache[id] = { nombre: 'No encontrado', set: {}, nf: true }; }).catch(function () { delete pend[id]; });
    }
    function lerp(a, b, k) { return a + (b - a) * k; }
    function frame() {
      raf = requestAnimationFrame(frame);
      var w = cvs.clientWidth, h = cvs.clientHeight, d = window.devicePixelRatio || 1;
      if (cvs.width !== Math.round(w * d)) { cvs.width = Math.round(w * d); cvs.height = Math.round(h * d); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cvs.width, cvs.height);
      var age = Date.now() - seen; if (!cur || !target || age > 900 || !vid.videoWidth) return;
      var k = Math.min(w / vid.videoWidth, h / vid.videoHeight), sc = Math.max(w / vid.videoWidth, h / vid.videoHeight), ox = (w - vid.videoWidth * sc) / 2, oy = (h - vid.videoHeight * sc) / 2;
      function map(p) { return { x: p.x * sc + ox, y: p.y * sc + oy }; }
      var tl = map(target.tl), tr = map(target.tr), bl = map(target.bl);
      if (!pose) pose = { tl: tl, tr: tr, bl: bl };
      ['tl', 'tr', 'bl'].forEach(function (n) { var t = n === 'tl' ? tl : n === 'tr' ? tr : bl; pose[n] = { x: lerp(pose[n].x, t.x, .45), y: lerp(pose[n].y, t.y, .45) }; });
      var ux = pose.tr.x - pose.tl.x, uy = pose.tr.y - pose.tl.y, vx = pose.bl.x - pose.tl.x, vy = pose.bl.y - pose.tl.y;
      ctx.setTransform(ux * d, uy * d, vx * d, vy * d, pose.tl.x * d, pose.tl.y * d);
      ctx.globalAlpha = age > 500 ? 1 - (age - 500) / 400 : 1;
      var SZ = .42, G = .05, x0 = 0.5 - (4 * SZ + 3 * G) / 2, y0 = 1.25, now = Date.now() - cur.t0;
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath();
      var px = x0 - .08, py = y0 - .1, pw = 4 * SZ + 3 * G + .16, ph = SZ + .2, r = .1;
      ctx.moveTo(px + r, py); ctx.arcTo(px + pw, py, px + pw, py + ph, r); ctx.arcTo(px + pw, py + ph, px, py + ph, r); ctx.arcTo(px, py + ph, px, py, r); ctx.arcTo(px, py, px + pw, py, r); ctx.fill();
      C.MARCAS.forEach(function (m, ci) {
        var on = ['juego', 'social', 'compra'].every(function (t) { return cur.set[m.id + '-' + t]; }), an = Math.min(1, Math.max(0, (now - ci * 110) / 380)); if (an <= 0) return;
        var e = on ? 1 + (1 - an) * 1.6 : 1, x = x0 + ci * (SZ + G), cx = x + SZ / 2, cy = y0 + SZ / 2, s2 = SZ * e;
        ctx.save(); ctx.globalAlpha *= on ? an : .55; ctx.translate(cx, cy); if (on) ctx.rotate((1 - an) * -.35 - .06); var im = img(m.id, 'x', on);
        if (im.complete) ctx.drawImage(im, -s2 / 2, -s2 / 2, s2, s2); ctx.restore();
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    return {
      start: function () { cvs = $('#ar'); ctx = cvs.getContext('2d'); vid = $('#vid'); cancelAnimationFrame(raf); frame(); },
      stop: function () { cancelAnimationFrame(raf); cur = null; pose = null; target = null; if (ctx) ctx.clearRect(0, 0, cvs.width, cvs.height); },
      track: function (txt, pts) {
        var q = SC.parse(txt); if (!q || q.tipo !== 'pasaporte' || !pts) return;
        if (!cur || cur.id !== q.id) { cur = null; pose = null; datos(q.id, function (d) { cur = { id: q.id, nombre: d.nombre, set: d.set, t0: Date.now() }; }); }
        else { var n = 0; if (T.cuenta && T.cuenta.id === q.id) { cur.set = {}; Object.keys(T.sellos).forEach(function (k) { cur.set[k] = 1; }); } }
        target = pts; seen = Date.now();
        if (cur) { var n2 = C.MARCAS.filter(function (mm) { return ['juego', 'social', 'compra'].every(function (t) { return cur.set[mm.id + '-' + t]; }); }).length, m = cache[cur.id] && cache[cur.id].nf ? 'Pasaporte no encontrado' : 'Pasaporte de ' + cur.nombre + ' · ' + n2 + ' de 4 sellos'; if ($('#camMsg').textContent !== m) camMsg(m); }
      }
    };
  })();

  /* ---------- escáner ---------- */
  function camMsg(t) { $('#camMsg').textContent = t; }
  function startCam() {
    var off = $('#camOff');
    SC.start($('#vid'), onCode, AR.track).then(function () { off.classList.add('hide'); camMsg('Apunta a una página de pasaporte'); AR.start(); }).catch(function (e) {
      off.classList.remove('hide'); $('#camMsg').classList.add('hide');
      $('#camOffTx').textContent = e && e.name === 'NotAllowedError' ? 'La cámara está bloqueada. Permítela en los ajustes del navegador y vuelve a intentar. Mientras tanto puedes escribir el código abajo.' : 'No pudimos abrir la cámara. Puedes escribir el código abajo.';
    });
  }
  function onCode(txt) {
    var q = SC.parse(txt);
    if (!q) { camMsg('Ese QR no es de este pasaporte'); return; }
    if (q.tipo === 'actividad') { if (navigator.vibrate) navigator.vibrate(30); ganar(q.marca, q.act); }
  }
  function verPasaporte(id) {
    var propio = T.cuenta && T.cuenta.id === id;
    function pinta(nombre, sellos) {
      var set = {}; sellos.forEach(function (x) { set[x.marca + '-' + x.actividad] = 1; });
      var tot = 0, h = '<div class="vwho"><div><small style="font-size:10px;letter-spacing:.12em;color:#6B7794;font-weight:600">PASAPORTE ' + esc(id) + '</small><br><b>' + esc(nombre) + '</b></div></div><div class="mini">';
      C.MARCAS.forEach(function (m) { var ok = ['juego', 'social', 'compra'].every(function (t) { return set[m.id + '-' + t]; }); if (ok) tot++; h += '<div>' + ST.svg(m.id, 56, ok ? 'on' : 'vacio', '') + '<div style="color:' + m.color + '">' + m.nombre + '</div><div class="dots">'; ['juego', 'social', 'compra'].forEach(function (t) { h += '<i class="' + (set[m.id + '-' + t] ? 'on' : '') + '"></i>'; }); h += '</div></div>'; });
      h += '</div><div style="margin-top:10px;font-size:12px;color:#4C5A7C">' + tot + ' de 4 sellos</div>';
      var o = overlay(h); var b = document.createElement('div'); b.className = 'row2'; b.innerHTML = '<button class="btn w" style="background:#E8EFFF;color:#2F6BFF;box-shadow:none">Cerrar</button>'; $('.sheet', o).appendChild(b); b.firstChild.onclick = closeOv;
    }
    if (propio) { var l = []; Object.keys(T.sellos).forEach(function (k) { var p = k.split('-'); l.push({ marca: p[0], actividad: p[1] }); }); return pinta(T.cuenta.nombre, l); }
    if (!API.activo()) { toast('Modo local: solo se pueden ver pasaportes de este teléfono'); return; }
    camMsg('Buscando pasaporte');
    API.estado(id).then(function (r) { if (r && r.ok) pinta(r.nombre, r.sellos || []); else toast('Pasaporte no encontrado'); camMsg('Apunta al código QR'); }).catch(function () { toast('Sin conexión'); });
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
    if (t === 'scan') { if (T.cuenta) startCam(); } else { SC.stop(); AR.stop(); }
    if (t === 'pas') renderIni();
    if (t === 'mar') renderMar();
    window.scrollTo(0, 0);
  }
  function render() { renderIni(); renderMar(); $('#tagPrueba').classList.toggle('hide', !T.prueba()); }

  /* ---------- inicio ---------- */
  function init() {
    [].forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { if (!T.cuenta) { showReg(); return; } tab(b.dataset.t); }; });
    $('#btnCam').onclick = function () { $('#camMsg').classList.remove('hide'); startCam(); };
    $('#manualGo').onclick = function () { var v = $('#manualIn').value.trim(); if (!v) return; var q = SC.parse(v); if (q && q.tipo === 'pasaporte') verPasaporte(q.id); else if (q) onCode(v); else toast('Código no válido'); };
    var P = new URLSearchParams(location.search), clean = false;
    if (P.get('prueba') != null) { if (P.get('prueba') === C.CLAVE_PRUEBA) T.setPrueba(true); else if (P.get('prueba') === 'off') T.setPrueba(false); clean = true; }
    var a = P.get('a'), p = P.get('p');
    if (clean || a || p) history.replaceState(null, '', location.pathname);
    render();
    if (!T.cuenta) { if (a) sessionStorage.setItem('pv_pend', '?a=' + a); showReg(); }
    else {
      syncEstado();
      if (a) { var q = SC.parse('?a=' + a); if (q) ganar(q.marca, q.act); }
      if (p) verPasaporte(p.toUpperCase());
    }
    if (!T.cuenta && p) sessionStorage.setItem('pv_view', p);
    document.addEventListener('visibilitychange', function () { if (document.hidden) SC.stop(); else if ($('#v-scan').classList.contains('on') && T.cuenta) startCam(); else syncEstado(); });
    window.PV_DEBUG = { ganar: ganar, tab: tab, parse: SC.parse, verPasaporte: verPasaporte };
  }
  init();
})();
