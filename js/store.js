/* Estado local del teléfono + cola de envíos al servidor. */
(function () {
  var KEY = 'pv_estado', KB = 'pv_estado_bk', KP = 'pv_prueba';
  var S = { cuenta: null, sellos: {}, cola: [], est: {}, juegos: {}, intentos: {}, pegados: {} };
  /* la cuenta se guarda dos veces (principal y respaldo): si una copia se corrompe o falta, se recupera de la otra */
  function leer(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function load() { var o = leer(KEY); if (!o || !o.cuenta) { var b = leer(KB); if (b && b.cuenta) o = b; } if (o) S = Object.assign(S, o); }
  function save() { try { var j = JSON.stringify(S); localStorage.setItem(KEY, j); localStorage.setItem(KB, j); } catch (e) {} }
  load();
  var T = window.PV_STORE = {
    get cuenta() { return S.cuenta; },
    get sellos() { return S.sellos; },
    get cola() { return S.cola; },
    juegosLocal: function () { return S.juegos || {}; },
    setCuenta: function (c) { S.cuenta = c; save(); },
    logout: function () { S = { cuenta: null, sellos: {}, cola: [], est: {}, juegos: {}, intentos: {}, pegados: {} }; save(); },
    /* el servidor manda cuántas partidas lleva cada juego: se usa el mayor para no regalar intentos al cambiar de teléfono */
    setIntentos: function (obj) { S.intentos = S.intentos || {}; Object.keys(obj || {}).forEach(function (m) { if ((obj[m] | 0) > (S.intentos[m] || 0)) S.intentos[m] = obj[m] | 0; }); save(); },
    has: function (marca, act) { return !!S.sellos[marca + '-' + act]; },
    mark: function (marca, act, ts) { var k = marca + '-' + act; if (S.sellos[k]) return false; S.sellos[k] = ts || Date.now(); save(); return true; },
    unmark: function (marca, act) { delete S.sellos[marca + '-' + act]; save(); },
    /* estado de una actividad en el servidor: 'por validar', 'confirmado' o 'rechazado' */
    estado: function (marca, act) { return (S.est || {})[marca + '-' + act] || ''; },
    setEstado: function (marca, act, e) { S.est = S.est || {}; S.est[marca + '-' + act] = e; save(); },
    intentos: function (m) { return (S.intentos || {})[m] || 0; },
    usarIntento: function (m) { S.intentos = S.intentos || {}; S.intentos[m] = (S.intentos[m] || 0) + 1; save(); },
    mejor: function (m) { return (S.juegos || {})[m] || 0; },
    setJuego: function (marca, pts) { S.juegos = S.juegos || {}; var v = Math.min(window.PV.PUNTOS.juego, Number(pts) || 0); if (S.juegos[marca] === undefined || v > S.juegos[marca]) S.juegos[marca] = v; save(); },
    merge: function (lista, juegos) {
      S.est = S.est || {}; S.juegos = S.juegos || {};
      (lista || []).forEach(function (s) {
        var k = s.marca + '-' + s.actividad;
        if (s.estado) S.est[k] = s.estado;
        if (s.estado === 'rechazado') { delete S.sellos[k]; return; }
        if (!S.sellos[k]) S.sellos[k] = s.fecha ? new Date(s.fecha).getTime() || Date.now() : Date.now();
      });
      Object.keys(juegos || {}).forEach(function (m) { if (S.juegos[m] === undefined || juegos[m] > S.juegos[m]) S.juegos[m] = juegos[m]; });
      save();
    },
    /* puntos de una marca: compra 1.000, juego hasta 600 (mejor partida) */
    puntos: function (m) { var P = window.PV.PUNTOS, p = 0; if (S.sellos[m + '-compra']) p += P.compra; if (S.sellos[m + '-juego']) p += Math.min(P.juego, (S.juegos || {})[m] || 0); return p; },
    counts: function () {
      var c = { juego: 0, compra: 0, sellos: 0, dorados: 0, puntos: 0 };
      Object.keys(S.sellos).forEach(function (k) { var t = k.split('-')[1]; if (c[t] != null) c[t]++; });
      (window.PV ? window.PV.MARCAS : []).forEach(function (m) { if (T.completa(m.id)) c.sellos++; if (T.dorado(m.id)) c.dorados++; c.puntos += T.puntos(m.id); });
      return c;
    },
    /* sello de marca = haber jugado el juego; la compra no es necesaria y lo vuelve dorado */
    completa: function (m) { return !!S.sellos[m + '-juego']; },
    dorado: function (m) { return !!S.sellos[m + '-compra']; },
    hechas: function (m) { return ['juego'].filter(function (t) { return !!S.sellos[m + '-' + t]; }).length; },
    /* sticker virtual: se pega una sola vez en el pasaporte (animación) y queda fijo para siempre, aunque se juegue de nuevo */
    pegado: function (m) { return !!(S.pegados || {})[m]; },
    pegar: function (m) { S.pegados = S.pegados || {}; if (!S.pegados[m]) { S.pegados[m] = Date.now(); save(); } },
    push: function (op) { S.cola.push(op); save(); },
    shift: function () { S.cola.shift(); save(); },
    prueba: function () { return localStorage.getItem(KP) === '1'; },
    setPrueba: function (v) { if (v) localStorage.setItem(KP, '1'); else localStorage.removeItem(KP); }
  };
})();
