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
          if (r && r.ok) { T.shift(); return paso(); }
          var e = r && r.error;
          /* el servidor no tiene la cuenta (p. ej. se borró la fila de la hoja): se vuelve a crear y se reintenta esta operación */
          if (e === 'no_existe' && T.cuenta && (op.rr = (op.rr || 0) + 1) <= 2) return A.reparar().then(paso);
          /* errores definitivos: se descarta; cualquier otro (servidor ocupado, etc.) queda en cola para reintentar */
          if (e && ['sin_intentos', 'datos_invalidos', 'existe_id', 'correo_existe', 'id_invalido', 'accion_invalida', 'no_existe', 'tanda2_no_abierta', 'puntaje_maximo'].indexOf(e) >= 0) { T.shift(); return paso(); }
          if (e && (op.n = (op.n || 0) + 1) > 8) { A.error('cola_descartada', op.accion + ' ' + e); T.shift(); return paso(); }
          busy = false;
        }).catch(function () { busy = false; });
      }
      return paso();
    },
    /* si el servidor perdió la cuenta de este teléfono: la crea de nuevo y reenvía la mejor partida de cada juego */
    reparar: function () {
      var c = T.cuenta; if (!c || !C.URL) return Promise.resolve();
      return post({ accion: 'registrar', id: c.id, nombre: c.nombre, correo: c.correo, telefono: c.telefono, avisos: !!c.avisos }).then(function (r) {
        if (!r || !r.ok) return;
        var j = T.juegosLocal(); Object.keys(j).forEach(function (m) { if (j[m] > 0 && !T.cola.some(function (o) { return o.accion === 'puntaje' && o.marca === m; })) T.push({ accion: 'puntaje', id: c.id, marca: m, puntaje: j[m], origen: T.prueba() ? 'prueba' : 'app', t: Date.now() }); });
      }).catch(function () {});
    },
    enviar: function (op) { op.t = Date.now(); T.push(op); return A.flush(); },
    registrar: function (c) { return post({ accion: 'registrar', id: c.id, nombre: c.nombre, correo: c.correo, telefono: c.telefono, avisos: !!c.avisos }); },
    /* activa o apaga los recordatorios por correo */
    avisos: function (v) { var c = T.cuenta; if (!c) return Promise.resolve(); return A.enviar({ accion: 'avisos', id: c.id, avisos: !!v }); },
    entrar: function (correo, telefono) { return post({ accion: 'entrar', correo: correo, telefono: telefono }); },
    estado: function (id) { return fetch(C.URL + '?accion=estado&id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }); },
    ranking: function (id) { return fetch(C.URL + '?accion=ranking&id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }); },
    sello: function (marca, act) { var c = T.cuenta; return A.enviar({ accion: 'sello', id: c.id, marca: marca, actividad: act, origen: T.prueba() ? 'prueba' : 'app' }); },
    /* Para los juegos virtuales (aun no integrados): API.puntaje('ogx', 1250) guarda una partida; el ranking usa el mejor puntaje por marca. */
    puntaje: function (marca, puntos) { var c = T.cuenta; if (!c) return Promise.resolve(); return A.enviar({ accion: 'puntaje', id: c.id, marca: marca, puntaje: puntos, origen: T.prueba() ? 'prueba' : 'app' }); },
    /* la compra se envia en el momento (no en cola) para poder avisar errores como folio repetido */
    compra: function (marca, folio) { var c = T.cuenta; return post({ accion: 'compra', id: c.id, marca: marca, folio: folio, origen: T.prueba() ? 'prueba' : 'app' }); },
    /* reporta un fallo a la hoja Errores (sin cola, máx. 5 por visita, sin repetir) */
    error: function (tipo, det) {
      if (!C.URL || A._ne >= 5) return; det = String(det || '').slice(0, 250); var k = tipo + det; A._ek = A._ek || {}; if (A._ek[k]) return; A._ek[k] = 1; A._ne = (A._ne || 0) + 1;
      var c = T.cuenta; post({ accion: 'error', id: c ? c.id : '', tipo: tipo, detalle: det + ' | v' + C.VERSION }).catch(function () {});
    },
    /* opinion de cierre: se envia directo (sin cola) para poder avisar si falla */
    opinion: function (puntaje, comentario, prueba) { var c = T.cuenta; return post({ accion: 'opinion', id: prueba ? 'PRUEBA' : c ? c.id : '', puntaje: puntaje, comentario: comentario || '' }); },
    ganador: function (id) { return fetch(C.URL + '?accion=ganador' + (id ? '&id=' + encodeURIComponent(id) : '')).then(function (r) { return r.json(); }); },
    evento: function (ev, det) { var c = T.cuenta; if (!C.URL) return; A.enviar({ accion: 'evento', id: c ? c.id : '', evento: ev, detalle: det || '' }); }
  };
  window.addEventListener('online', function () { A.flush(); });
  window.addEventListener('error', function (e) { A.error('js', (e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); });
  window.addEventListener('unhandledrejection', function (e) { A.error('promesa', e.reason && e.reason.message ? e.reason.message : e.reason); });
})();
