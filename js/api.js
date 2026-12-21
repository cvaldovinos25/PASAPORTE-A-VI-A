/* Comunicación con Google Apps Script. Sin URL funciona en modo local. */
(function () {
  var C = window.PV, T = window.PV_STORE;
  function post(data) {
    return fetch(C.URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }
  var busy = false;
  var A = window.PV_API = {
    activo: function () { return !!C.URL; },
    /* envía lo pendiente en orden; si falla, queda en cola */
    flush: function () {
      if (!C.URL || busy) return Promise.resolve();
      busy = true;
      function paso() {
        var op = T.cola[0];
        if (!op) { busy = false; return Promise.resolve(); }
        return post(op).then(function (r) {
          if (r && (r.ok || r.error === 'existe_id')) { T.shift(); return paso(); }
          if (r && r.error) { T.shift(); return paso(); }
          busy = false;
        }).catch(function () { busy = false; });
      }
      return paso();
    },
    enviar: function (op) { op.t = Date.now(); T.push(op); return A.flush(); },
    registrar: function (c) { return post({ accion: 'registrar', id: c.id, nombre: c.nombre, correo: c.correo, telefono: c.telefono }); },
    entrar: function (correo, telefono) { return post({ accion: 'entrar', correo: correo, telefono: telefono }); },
    estado: function (id) { return fetch(C.URL + '?accion=estado&id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }); },
    ranking: function (id) { return fetch(C.URL + '?accion=ranking&id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }); },
    sello: function (marca, act) { var c = T.cuenta; return A.enviar({ accion: 'sello', id: c.id, marca: marca, actividad: act, origen: T.prueba() ? 'prueba' : 'app' }); },
    /* Para los juegos virtuales (aun no integrados): API.puntaje('ogx', 1250) guarda una partida; el ranking usa el mejor puntaje por marca. */
    puntaje: function (marca, puntos) { var c = T.cuenta; if (!c) return Promise.resolve(); return A.enviar({ accion: 'puntaje', id: c.id, marca: marca, puntaje: puntos, origen: T.prueba() ? 'prueba' : 'app' }); },
    /* la compra se envia en el momento (no en cola) para poder avisar errores como folio repetido */
    compra: function (marca, folio) { var c = T.cuenta; return post({ accion: 'compra', id: c.id, marca: marca, folio: folio, origen: T.prueba() ? 'prueba' : 'app' }); },
    evento: function (ev, det) { var c = T.cuenta; if (!C.URL) return; A.enviar({ accion: 'evento', id: c ? c.id : '', evento: ev, detalle: det || '' }); }
  };
  window.addEventListener('online', function () { A.flush(); });
})();
