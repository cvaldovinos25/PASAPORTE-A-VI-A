/* Estado local del teléfono + cola de envíos al servidor. */
(function () {
  var KEY = 'pv_estado', KP = 'pv_prueba';
  var S = { cuenta: null, sellos: {}, cola: [] };
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) S = Object.assign(S, o); } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  load();
  var T = window.PV_STORE = {
    get cuenta() { return S.cuenta; },
    get sellos() { return S.sellos; },
    get cola() { return S.cola; },
    setCuenta: function (c) { S.cuenta = c; save(); },
    logout: function () { S = { cuenta: null, sellos: {}, cola: [] }; save(); },
    has: function (marca, act) { return !!S.sellos[marca + '-' + act]; },
    mark: function (marca, act, ts) { var k = marca + '-' + act; if (S.sellos[k]) return false; S.sellos[k] = ts || Date.now(); save(); return true; },
    unmark: function (marca, act) { delete S.sellos[marca + '-' + act]; save(); },
    merge: function (lista) { (lista || []).forEach(function (s) { var k = s.marca + '-' + s.actividad; if (!S.sellos[k]) S.sellos[k] = s.fecha ? new Date(s.fecha).getTime() || Date.now() : Date.now(); }); save(); },
    counts: function () { var c = { juego: 0, social: 0, compra: 0, sellos: 0 }; Object.keys(S.sellos).forEach(function (k) { var t = k.split('-')[1]; if (c[t] != null) c[t]++; }); (window.PV ? window.PV.MARCAS : []).forEach(function (m) { if (T.completa(m.id)) c.sellos++; }); return c; },
    completa: function (m) { return ['juego', 'social', 'compra'].every(function (t) { return !!S.sellos[m + '-' + t]; }); },
    hechas: function (m) { return ['juego', 'social', 'compra'].filter(function (t) { return !!S.sellos[m + '-' + t]; }).length; },
    push: function (op) { S.cola.push(op); save(); },
    shift: function () { S.cola.shift(); save(); },
    prueba: function () { return localStorage.getItem(KP) === '1'; },
    setPrueba: function (v) { if (v) localStorage.setItem(KP, '1'); else localStorage.removeItem(KP); }
  };
})();
