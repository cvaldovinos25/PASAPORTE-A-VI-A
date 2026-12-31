/**
 * Pasaporte a Viña: backend en Google Apps Script + Google Sheets.
 * Pegar este archivo en un proyecto de Apps Script creado desde la hoja (Extensiones > Apps Script).
 * Implementar > Nueva implementación > Aplicación web > Ejecutar como: yo > Acceso: Cualquier usuario.
 */
var HOJAS = {
  Personas: ['id', 'fecha', 'nombre', 'correo', 'telefono', 'origen', 'ultimo_acceso', 'avisos', 'ultimo_aviso'],
  Sellos: ['fecha', 'id', 'marca', 'actividad', 'tipo', 'origen'],
  Eventos: ['fecha', 'id', 'evento', 'detalle'],
  Completos: ['fecha', 'id', 'marca'],
  Puntajes: ['fecha', 'id', 'marca', 'puntaje', 'origen'],
  Puntos: ['fecha', 'id', 'marca', 'tipo', 'puntos', 'estado', 'evidencia', 'origen'],
  Avisos: ['fecha', 'id', 'tipo', 'estado'],
  Errores: ['fecha', 'id', 'origen', 'tipo', 'detalle'],
  Opiniones: ['fecha', 'id', 'puntaje', 'comentario']
};
/* direccion publica de la app (la que va en los correos de aviso) */
var URL_APP = 'https://cvaldovinos25.github.io/PASAPORTE-A-VI-A/';
/* direccion de la aplicacion web (Implementar > Administrar implementaciones); se usa en el enlace de baja de los correos */
var URL_EXEC = 'https://script.google.com/macros/s/AKfycbz6xLSXl7pXLmIdIuPXUO_3akw0IhMSyGquKmo260sunMyNDbSiJUekuUB-Uq3Inu8N/exec';
var MARCAS = ['ogx', 'cluny', 'mossy', 'cacao'];
/* segunda tanda: un juego nuevo por marca (id = marca + '2'), 1 sola oportunidad, se abre T2_DIAS despues de jugar los 4 de la primera */
var MARCAS2 = ['ogx2', 'cluny2', 'mossy2', 'cacao2'];
var T2_DIAS = 7;
var T2_HOLGURA_MS = 15 * 60 * 1000;
var ACTS = ['juego', 'compra'];
/* el concurso cierra al terminar el 18 de febrero (hora de Chile): despues no se aceptan sellos, puntajes ni compras */
var FIN = new Date('2027-02-18T23:59:59-03:00');
function cerrado_() { return new Date() > FIN; }
/* la app deja de funcionar al terminar el 19 de febrero: no se entra a las cuentas ni se guarda nada (los datos se conservan). Solo se aceptan opiniones y la baja de avisos */
var APAGADO = new Date('2027-02-19T23:59:59-03:00');
function apagado_() { return new Date() > APAGADO; }
/* opinion de cierre: puntaje de 1 a 5 y comentario opcional */
function opinion_(d) {
  var p = Math.round(Number(d.puntaje));
  if (!(p >= 1 && p <= 5)) return { ok: false, error: 'datos_invalidos' };
  var c = String(d.comentario || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 500);
  if (/^[=+\-@]/.test(c)) c = "'" + c;
  hoja_('Opiniones').appendRow([new Date(), String(d.id || '').slice(0, 20), p, c]);
  return { ok: true };
}

function hoja_(n) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName(n);
  if (!h) { h = ss.insertSheet(n); h.appendRow(HOJAS[n]); h.setFrozenRows(1); }
  return h;
}
function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function norm_(s) { return String(s || '').trim().toLowerCase(); }
function tel_(s) { return String(s || '').replace(/\D/g, ''); }
function buscar_(h, col, val) {
  var v = h.getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) if (String(v[i][col]) === String(val)) return { fila: i + 1, datos: v[i] };
  return null;
}
function sellosDe_(id) {
  /* actividades del jugador con su estado, para que la app muestre "en validación" o quite una rechazada */
  var out = [], i, vs = hoja_('Sellos').getDataRange().getValues(), vp = hoja_('Puntos').getDataRange().getValues(), est = {};
  for (i = 1; i < vp.length; i++) if (vp[i][1] === id) est[vp[i][2] + '-' + vp[i][3]] = vp[i][5];
  for (i = 1; i < vs.length; i++) if (vs[i][1] === id) { var k = vs[i][2] + '-' + vs[i][3]; out.push({ marca: vs[i][2], actividad: vs[i][3], fecha: vs[i][0], estado: est[k] || 'confirmado' }); }
  return out;
}
function juegosDe_(id) {
  var v = hoja_('Puntajes').getDataRange().getValues(), out = {}, i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id) { var s = Math.min(PTS.juego, Number(v[i][3])); if (out[v[i][2]] === undefined || s > out[v[i][2]]) out[v[i][2]] = s; }
  return out;
}
/** Fecha (ms) en que se abre la segunda tanda: 7 dias despues de la ultima "primera partida" de los 4 juegos base. 0 si aun no los jugo todos. */
function t2De_(id) {
  var v = hoja_('Puntajes').getDataRange().getValues(), prim = {}, i, k;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && MARCAS.indexOf(v[i][2]) >= 0) { var t = new Date(v[i][0]).getTime(); if (prim[v[i][2]] === undefined || t < prim[v[i][2]]) prim[v[i][2]] = t; }
  var mx = 0;
  for (k = 0; k < MARCAS.length; k++) { if (prim[MARCAS[k]] === undefined) return 0; mx = Math.max(mx, prim[MARCAS[k]]); }
  return mx;
}
function t2Iso_(id) { var t = t2De_(id); return t ? new Date(t).toISOString() : ''; }
function intentosDe_(id) {
  var v = hoja_('Puntajes').getDataRange().getValues(), out = {}, i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id) out[v[i][2]] = (out[v[i][2]] || 0) + 1;
  return out;
}
function abreviar_(n) {
  var p = String(n).trim().split(/\s+/);
  return p.length < 2 ? p[0] : p[0] + ' ' + p[p.length - 1].charAt(0) + '.';
}
/** Registra un fallo en la hoja Errores (del servidor o reportado por la app). Tope de filas para que no crezca sin límite. */
function error_(id, origen, tipo, detalle) {
  try {
    var h = hoja_('Errores'); if (h.getLastRow() > 3000) return;
    h.appendRow([new Date(), String(id || '').slice(0, 20), origen, String(tipo || '').slice(0, 40), String(detalle || '').slice(0, 300)]);
  } catch (x) {}
}
function ev_(id, e, d) { hoja_('Eventos').appendRow([new Date(), id || '', e, d || '']); }

/** Ranking visible para cada persona: su puesto, el top 10 (nombres abreviados, sin datos de contacto) y su puesto en cada marca.
 *  r = resultado de calcular_. Función pura (se prueba sin Sheets). */
function rankingDe_(r, id) {
  var TOP = 10;
  function tabla(lista, campo) {
    var pos = null, i;
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) { pos = i + 1; break; }
    var top = lista.slice(0, TOP).map(function (u, k) { return { pos: k + 1, nombre: abreviar_(u.nombre), puntos: u[campo], yo: u.id === id }; });
    return { pos: pos, total: lista.length, puntos: pos ? lista[pos - 1][campo] : 0, top: top };
  }
  var out = { ok: true, juegos: tabla(r.juegos, 'pjuego'), general: tabla(r.general, 'total'), marcas: {} };
  MARCAS.forEach(function (m) {
    var l = r.lista.filter(function (u) { return u.mejor[m] !== undefined; }).sort(function (a, b) { return (b.mejor[m] - a.mejor[m]) || (a.tmejor[m] - b.tmejor[m]); });
    var pos = null, i;
    for (i = 0; i < l.length; i++) if (l[i].id === id) { pos = i + 1; break; }
    out.marcas[m] = { pos: pos, total: l.length, mejor: pos ? l[pos - 1].mejor[m] : 0 };
  });
  return out;
}

/* enlace de baja: firma por cuenta con una clave propia del script (nadie puede dar de baja a otra persona adivinando el id) */
function tokenBaja_(id) {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('baja_clave');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('baja_clave', k); }
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(String(id), k)).slice(0, 22);
}
function urlBaja_(id) { return URL_EXEC + '?accion=baja&id=' + encodeURIComponent(id) + '&t=' + tokenBaja_(id); }
function paginaBaja_(ok) {
  var t = ok ? 'Listo, ya no recibirás avisos' : 'No pudimos darte de baja', m = ok ? 'Apagamos los avisos por correo de tu pasaporte. Si cambias de opinión, puedes volver a activarlos en Tus datos, dentro de la app.' : 'El enlace no es válido. Entra a tu pasaporte y apaga los avisos en Tus datos.';
  return HtmlService.createHtmlOutput('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#EAF3FC;font-family:Poppins,Arial,sans-serif"><div style="max-width:420px;margin:40px auto;padding:0 14px"><div style="background:#fff;border:1px solid #DCE8F6;border-radius:28px;padding:28px 24px;text-align:center"><img src="' + URL_APP + 'img/logo-salcobrand.png" width="52" height="52" alt="Salcobrand" style="border-radius:50%"><h2 style="margin:16px 0 8px;font-size:22px;color:#0A2A5E">' + t + '</h2><p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#586988">' + m + '</p><a href="' + URL_APP + '" target="_top" style="display:inline-block;background:#0A78C8;color:#fff;text-decoration:none;padding:13px 30px;border-radius:99px;font-weight:700;font-size:15px">Ir a mi pasaporte</a></div></div></body></html>').setTitle('Pasaporte a Viña').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
/* ganador que se muestra en la pantalla de cierre: primero de la lista de Finalistas (minimo de sellos de la celda B1). Solo nombre e inicial del apellido */
function ganadorPublico_(id) {
  if (!apagado_()) return { ok: true, ganador: null };
  var ca = CacheService.getScriptCache(), c = ca.get('ganador'), r;
  if (c) r = JSON.parse(c);
  else {
    var d = datos_(), min = Number(hoja_('Finalistas').getRange('B1').getValue()); if (!(min >= 1 && min <= 4)) min = 4;
    var l = d.lista.filter(function (u) { return u.sellos >= min; }).sort(d.orden); r = { ganador: null, id: '' };
    if (l.length) {
      var p = String(l[0].nombre || '').trim().split(/\s+/), cap = function (x) { return x ? x.charAt(0).toUpperCase() + x.slice(1).toLowerCase() : ''; };
      var ap = p.length >= 3 ? p[p.length - 2] : p[1];
      r = { ganador: { nombre: cap(p[0]) + (ap ? ' ' + ap.charAt(0).toUpperCase() + '.' : ''), puntos: l[0].total }, id: String(l[0].id) };
    }
    try { ca.put('ganador', JSON.stringify(r), 600); } catch (x) {}
  }
  /* el id del ganador nunca sale del servidor: solo se responde si quien consulta es el ganador */
  return { ok: true, ganador: r.ganador, soyYo: !!(r.ganador && id && String(id).toUpperCase() === r.id.toUpperCase()) };
}
function doGet(e) {
  var a = e.parameter.accion;
  if (a === 'baja') {
    var bid = String(e.parameter.id || '').toUpperCase(), bp = buscar_(hoja_('Personas'), 0, bid);
    if (!bp || String(e.parameter.t || '') !== tokenBaja_(bid)) return paginaBaja_(false);
    asegurarColumnas_(); hoja_('Personas').getRange(bp.fila, 8).setValue('no'); ev_(bid, 'avisos_no', 'correo');
    return paginaBaja_(true);
  }
  if (a === 'ganador') return salida_(ganadorPublico_(e.parameter.id));
  if (apagado_()) return salida_({ ok: false, error: 'concurso_finalizado' });
  if (a === 'ranking') {
    var rid = String(e.parameter.id || '').toUpperCase();
    if (!buscar_(hoja_('Personas'), 0, rid)) return salida_({ ok: false, error: 'no_existe' });
    return salida_(rankingDe_(datos_(), rid));
  }
  if (a === 'estado') {
    var id = String(e.parameter.id || '').toUpperCase(), p = buscar_(hoja_('Personas'), 0, id);
    if (!p) return salida_({ ok: false, error: 'no_existe' });
    /* vista pública: solo nombre abreviado y sellos, nunca correo ni teléfono */
    return salida_({ ok: true, nombre: abreviar_(p.datos[2]), sellos: sellosDe_(id), juegos: juegosDe_(id), intentos: intentosDe_(id), t2: t2Iso_(id) });
  }
  return salida_({ ok: true, servicio: 'pasaporte-vina' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents), a = d.accion;
    if (a === 'opinion') return salida_(opinion_(d));
    if (a === 'error') { error_(d.id, 'app', d.tipo, d.detalle); return salida_({ ok: true }); }
    if (apagado_()) return salida_({ ok: false, error: 'concurso_finalizado' });
    if (a === 'registrar') return salida_(registrar_(d));
    if (a === 'entrar') return salida_(entrar_(d));
    if (a === 'sello') return salida_(sello_(d));
    if (a === 'puntaje') return salida_(puntaje_(d));
    if (a === 'compra') return salida_(compra_(d));
    if (a === 'avisos') return salida_(avisosPref_(d));
    if (a === 'evento') { ev_(d.id, d.evento, d.detalle); return salida_({ ok: true }); }
    return salida_({ ok: false, error: 'accion_invalida' });
  } catch (err) {
    error_('', 'servidor', 'doPost', (err && err.message ? err.message : String(err)) + ' | ' + String(e && e.postData && e.postData.contents).slice(0, 120));
    return salida_({ ok: false, error: 'error_servidor' });
  } finally { lock.releaseLock(); }
}

function registrar_(d) {
  var h = hoja_('Personas'), id = String(d.id || '').toUpperCase(), correo = norm_(d.correo), tel = tel_(d.telefono), nombre = String(d.nombre || '').trim();
  if (!/^SB-27-[A-Z0-9]{5}$/.test(id)) return { ok: false, error: 'id_invalido' };
  if (nombre.split(/\s+/).length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || tel.length < 8) return { ok: false, error: 'datos_invalidos' };
  var porId = buscar_(h, 0, id);
  if (porId) {
    /* reintento de un registro ya hecho por el mismo correo: es idempotente */
    if (norm_(porId.datos[3]) === correo) return { ok: true, id: id };
    return { ok: false, error: 'existe_id' };
  }
  if (buscar_(h, 3, correo)) return { ok: false, error: 'correo_existe' };
  h.appendRow([id, new Date(), nombre, correo, "'" + tel, 'app', new Date(), d.avisos ? 'si' : 'no', '']);
  ev_(id, 'registro', '');
  return { ok: true, id: id };
}

/** La persona activa o desactiva los recordatorios por correo desde su pasaporte. */
function avisosPref_(d) {
  var h = hoja_('Personas'), p = buscar_(h, 0, String(d.id || '').toUpperCase());
  if (!p) return { ok: false, error: 'no_existe' };
  asegurarColumnas_();
  h.getRange(p.fila, 8).setValue(d.avisos ? 'si' : 'no');
  ev_(p.datos[0], d.avisos ? 'avisos_si' : 'avisos_no', '');
  return { ok: true, avisos: !!d.avisos };
}
/** Si la hoja Personas es anterior a los avisos, agrega las dos columnas nuevas. */
function asegurarColumnas_() {
  var h = hoja_('Personas');
  if (h.getLastColumn() < 9) h.getRange(1, 8, 1, 2).setValues([['avisos', 'ultimo_aviso']]);
}

function entrar_(d) {
  var h = hoja_('Personas'), correo = norm_(d.correo), tel = tel_(d.telefono), p = buscar_(h, 3, correo);
  if (!p || tel_(p.datos[4]) !== tel) { ev_('', 'entrar_fallido', ''); return { ok: false, error: 'no_coincide' }; }
  h.getRange(p.fila, 7).setValue(new Date());
  ev_(p.datos[0], 'entrar', '');
  return { ok: true, cuenta: { id: p.datos[0], nombre: p.datos[2], correo: p.datos[3], telefono: tel_(p.datos[4]), avisos: p.datos[7] === 'si' }, sellos: sellosDe_(p.datos[0]), juegos: juegosDe_(p.datos[0]), intentos: intentosDe_(p.datos[0]), t2: t2Iso_(p.datos[0]) };
}

function sello_(d) {
  if (cerrado_()) return { ok: false, error: 'concurso_cerrado' };
  var id = String(d.id || '').toUpperCase(), marca = norm_(d.marca), act = norm_(d.actividad);
  if (MARCAS.indexOf(marca) < 0 || ACTS.indexOf(act) < 0) return { ok: false, error: 'datos_invalidos' };
  if (d.origen !== 'prueba') return { ok: false, error: 'usar_accion_especifica' }; /* los sellos reales entran por puntaje o compra */
  if (!buscar_(hoja_('Personas'), 0, id)) return { ok: false, error: 'no_existe' };
  var h = hoja_('Sellos'), v = h.getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca && v[i][3] === act) return { ok: true, repetido: true };
  h.appendRow([new Date(), id, marca, act, act, d.origen === 'prueba' ? 'prueba' : 'app']);
  /* el sello de la marca se entrega al completar las 3 actividades */
  var hechas = {}; hechas[act] = 1;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca) hechas[v[i][3]] = 1;
  var completo = ACTS.every(function (a) { return hechas[a]; });
  if (completo) hoja_('Completos').appendRow([new Date(), id, marca]);
  return { ok: true, sello_completo: completo };
}


/**
 * Hoja "Cuentas": una fila por cuenta creada, con contacto, nombre y el estado de cada actividad
 * (Hecha o Pendiente). Se calcula sola con fórmulas desde Personas y Sellos: no escribas en ella.
 * Columnas: A id, B creada, C nombre, D correo, E teléfono, F último acceso, G a N las 8 actividades
 * (por marca: juego, compra), O hechas, P por realizar, Q sellos (juegos jugados).
 */
function cuentas_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName('Cuentas') || ss.insertSheet('Cuentas', 0);
  h.clear(); h.clearConditionalFormatRules();
  var NOM = { ogx: 'OGX', cluny: 'Cluny', mossy: 'Mossy', cacao: 'Cacao Butter' }, TXT = { juego: 'Juego', compra: 'Compra' };
  var enc = ['ID pasaporte', 'Cuenta creada', 'Nombre', 'Correo', 'Teléfono', 'Último acceso'], m, a, i;
  for (m = 0; m < MARCAS.length; m++) for (a = 0; a < ACTS.length; a++) enc.push(NOM[MARCAS[m]] + ' · ' + TXT[ACTS[a]]);
  enc.push('Actividades hechas', 'Por realizar', 'Sellos (juegos jugados)');
  h.getRange(1, 1, 1, enc.length).setValues([enc]).setFontWeight('bold').setBackground('#0A1F4D').setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  h.setFrozenRows(1); h.setFrozenColumns(3);
  var src = ['A', 'B', 'C', 'D', 'E', 'G'];
  for (i = 0; i < 6; i++) h.getRange(2, i + 1).setFormula('=ARRAYFORMULA(IF(Personas!$A$2:$A="","",Personas!' + src[i] + '$2:' + src[i] + '))');
  /* actividades por marca: "Hecha" o "Pendiente" (columnas G a N) */
  for (m = 0; m < MARCAS.length; m++) for (a = 0; a < ACTS.length; a++) {
    var crit = 'Sellos!$B$2:$B,$A$2:$A,Sellos!$C$2:$C,"' + MARCAS[m] + '",Sellos!$D$2:$D,"' + ACTS[a] + '"';
    h.getRange(2, 7 + m * 2 + a).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",IF(COUNTIFS(' + crit + ')>0,"Hecha","Pendiente")))');
  }
  var L = function (n) { return String.fromCharCode(64 + n); }, cols = [], juegos = [];
  for (i = 7; i <= 14; i++) cols.push('(' + L(i) + '$2:' + L(i) + '="Hecha")');
  for (m = 0; m < MARCAS.length; m++) juegos.push('(' + L(7 + m * 2) + '$2:' + L(7 + m * 2) + '="Hecha")');
  h.getRange(2, 15).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",' + cols.join('+') + '))');
  h.getRange(2, 16).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",8-O$2:O))');
  h.getRange(2, 17).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",' + juegos.join('+') + '))');
  h.getRange('B2:B').setNumberFormat('dd/mm/yyyy hh:mm'); h.getRange('F2:F').setNumberFormat('dd/mm/yyyy hh:mm');
  h.getRange('G2:Q').setHorizontalAlignment('center');
  h.setColumnWidth(1, 110); h.setColumnWidth(2, 125); h.setColumnWidth(3, 190); h.setColumnWidth(4, 220); h.setColumnWidth(5, 120); h.setColumnWidth(6, 125);
  h.setColumnWidths(7, 8, 92); h.setColumnWidths(15, 3, 100); h.setRowHeight(1, 46);
  var rg = h.getRange('G2:N');
  h.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Hecha').setBackground('#D9F2E6').setFontColor('#0B6B45').setRanges([rg]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Pendiente').setBackground('#FFF1D6').setFontColor('#8A5A00').setRanges([rg]).build()
  ]);
  h.getRange('A1').setNote('Hoja automática: se llena sola desde Personas y Sellos. No escribas aquí.');
}



/* ---------- Puntos, rankings y validación ---------- */
/* Reglas (editables):
 *  - Sello de marca = jugar el juego de la marca (al menos 1 partida).
 *  - Compra: no es necesaria; da el mayor puntaje y hace "dorado" el sello de esa marca.
 *  - Puntos por marca: compra 1.000, juego hasta 600 (mejor de 2 partidas). Máximo 6.400.
 *  - Estados en la hoja Puntos: "por validar" (cuenta en el ranking), "confirmado" (cuenta) y "rechazado" (no cuenta). */
var MAX_INTENTOS = 2;
var PTS = { juego: 600, compra: 1000 };
var ESTADOS = ['por validar', 'confirmado', 'rechazado'];

function usuarioDe_(id) { return buscar_(hoja_('Personas'), 0, id); }

/** Juego: { accion:'puntaje', id, marca, puntaje (0 a 600 aprox.; se topa en 600) }. 2 intentos por marca. */
function puntaje_(d) {
  if (cerrado_()) return { ok: false, error: 'concurso_cerrado' };
  var id = String(d.id || '').toUpperCase(), marca = norm_(d.marca), pts = Number(d.puntaje);
  var t2 = MARCAS2.indexOf(marca) >= 0;
  if ((MARCAS.indexOf(marca) < 0 && !t2) || !isFinite(pts) || pts < 0 || pts > 1000000000) return { ok: false, error: 'datos_invalidos' };
  if (!usuarioDe_(id)) return { ok: false, error: 'no_existe' };
  var hp = hoja_('Puntajes'), vp = hp.getDataRange().getValues(), usados = 0, mejor = 0, j, max = t2 ? 1 : MAX_INTENTOS;
  for (j = 1; j < vp.length; j++) if (vp[j][1] === id && vp[j][2] === marca) { usados++; mejor = Math.max(mejor, Math.min(PTS.juego, Number(vp[j][3]))); }
  /* con el puntaje maximo ya no hay segundo intento */
  if (!t2 && mejor >= PTS.juego) return { ok: false, error: 'puntaje_maximo' };
  if (usados >= max) return { ok: false, error: 'sin_intentos', intentos: usados, maximo: max };
  if (t2) {
    var ab = t2De_(id);
    if (!ab || Date.now() + T2_HOLGURA_MS < ab + T2_DIAS * 86400000) return { ok: false, error: 'tanda2_no_abierta' };
  }
  hp.appendRow([new Date(), id, marca, Math.round(pts), d.origen === 'prueba' ? 'prueba' : 'app']);
  if (usados === 0 && !t2) marcarSello_(id, marca, 'juego', d.origen);
  actualizar_();
  return { ok: true, intentos: usados + 1, restantes: max - usados - 1 };
}

function marcarSello_(id, marca, act, origen) {
  var h = hoja_('Sellos'), v = h.getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca && v[i][3] === act) return false;
  h.appendRow([new Date(), id, marca, act, act, origen === 'prueba' ? 'prueba' : 'app']);
  return true;
}
function filaPunto_(id, marca, tipo) {
  var v = hoja_('Puntos').getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca && v[i][3] === tipo) return i + 1;
  return 0;
}
function folioOk_(f) { return /^[0-9]{3,14}$/.test(f); }

/** Compra: { accion:'compra', id, marca, folio (de la boleta) }. Una por marca y cuenta; el folio no se puede repetir. Queda "por validar" para TI. */
function compra_(d) {
  if (cerrado_()) return { ok: false, error: 'concurso_cerrado' };
  var id = String(d.id || '').toUpperCase(), marca = norm_(d.marca), folio = String(d.folio || '').replace(/\D/g, '');
  if (MARCAS.indexOf(marca) < 0 || !folioOk_(folio)) return { ok: false, error: 'folio_invalido' };
  if (!usuarioDe_(id)) return { ok: false, error: 'no_existe' };
  var h = hoja_('Puntos'), v = h.getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) {
    if (v[i][3] !== 'compra') continue;
    if (v[i][1] === id && v[i][2] === marca && v[i][5] !== 'rechazado') return { ok: true, repetido: true };
    if (String(v[i][6]).split(' ')[0] === folio && v[i][5] !== 'rechazado') return { ok: false, error: 'folio_repetido' };
  }
  h.appendRow([new Date(), id, marca, 'compra', PTS.compra, 'por validar', folio, d.origen === 'prueba' ? 'prueba' : 'app']);
  marcarSello_(id, marca, 'compra', d.origen);
  actualizar_();
  return { ok: true, estado: 'por validar' };
}

/** Lógica pura (se prueba sin Sheets). Entradas sin encabezado:
 *  personas [id, fecha, nombre, correo, telefono, ...], puntajes [fecha, id, marca, puntaje], puntos [fecha, id, marca, tipo, puntos, estado, evidencia]. */
function calcular_(personas, puntajes, puntos) {
  var por = {};
  personas.forEach(function (p) { if (p[0]) por[p[0]] = { id: p[0], nombre: p[2], correo: p[3], telefono: String(p[4] || '').replace(/^'/, ''), mejor: {}, tmejor: {}, partidas: 0, comp: {}, tcomp: {} }; });
  puntajes.forEach(function (r) {
    var u = por[r[1]]; if (!u) return;
    var m = r[2], v = Math.min(PTS.juego, Number(r[3])), t = new Date(r[0]).getTime();
    u.partidas++;
    if (u.mejor[m] === undefined || v > u.mejor[m]) { u.mejor[m] = v; u.tmejor[m] = t; }
  });
  puntos.forEach(function (r) {
    var u = por[r[1]]; if (!u || r[5] === 'rechazado') return;
    if (r[3] === 'compra') { u.comp[r[2]] = r[5]; u.tcomp[r[2]] = new Date(r[0]).getTime(); }
  });
  var lista = Object.keys(por).map(function (id) {
    var u = por[id]; u.pjuego = 0; u.pcomp = 0; u.sellos = 0; u.dorados = 0; u.porValidar = 0; u.tiempo = 0;
    MARCAS.forEach(function (m) {
      if (u.mejor[m] !== undefined) { u.pjuego += u.mejor[m]; u.sellos++; u.tiempo = Math.max(u.tiempo, u.tmejor[m]); }
      if (u.mejor[m + '2'] !== undefined) { u.pjuego += u.mejor[m + '2']; u.tiempo = Math.max(u.tiempo, u.tmejor[m + '2']); }
      if (u.comp[m]) { u.pcomp += PTS.compra; u.tiempo = Math.max(u.tiempo, u.tcomp[m]); u.dorados++; if (u.comp[m] === 'por validar') u.porValidar++; }
    });
    u.total = u.pjuego + u.pcomp;
    return u;
  });
  var orden = function (a, b) { return (b.total - a.total) || (b.pjuego - a.pjuego) || (a.tiempo - b.tiempo) || String(a.nombre).localeCompare(String(b.nombre)); };
  return {
    lista: lista,
    juegos: lista.filter(function (u) { return u.partidas > 0; }).sort(function (a, b) { return (b.pjuego - a.pjuego) || (a.tiempo - b.tiempo) || String(a.nombre).localeCompare(String(b.nombre)); }),
    general: lista.filter(function (u) { return u.total > 0; }).sort(orden),
    orden: orden
  };
}
function datos_() {
  var f = function (n) { var v = hoja_(n).getDataRange().getValues(); v.shift(); return v; };
  return calcular_(f('Personas'), f('Puntajes'), f('Puntos'));
}
function encabezado_(h, fila, textos) {
  h.getRange(fila, 1, 1, textos.length).setValues([textos]).setFontWeight('bold').setBackground('#0A1F4D').setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  h.setRowHeight(fila, 44);
}
function hojaR_(n) { var ss = SpreadsheetApp.getActiveSpreadsheet(); return ss.getSheetByName(n) || ss.insertSheet(n); }

/** Recalcula todas las hojas derivadas. Se llama sola; también desde el menú Pasaporte > Recalcular. */
function actualizar_() { var d = datos_(); ranking_(d); general_(d); finalistas_(d); }

/** "Ranking juegos": mejor partida por marca (tope 600), la segunda tanda en columnas aparte, y el puntaje total de juegos (ambas tandas). */
function ranking_(d) {
  d = d || datos_(); var h = hojaR_('Ranking juegos'), r = d.juegos;
  h.clear(); h.setFrozenRows(1);
  encabezado_(h, 1, ['Puesto', 'ID pasaporte', 'Nombre', 'OGX', 'Cluny', 'Mossy', 'Cacao Butter', 'OGX 2', 'Cluny 2', 'Mossy 2', 'Cacao Butter 2', 'Puntaje juegos', 'Partidas']);
  if (r.length) {
    var filas = r.map(function (u, i) {
      return [i + 1, u.id, u.nombre].concat(MARCAS.map(function (m) { return u.mejor[m] === undefined ? '' : u.mejor[m]; }))
        .concat(MARCAS2.map(function (m) { return u.mejor[m] === undefined ? '' : u.mejor[m]; })).concat([u.pjuego, u.partidas]);
    });
    h.getRange(2, 1, filas.length, 13).setValues(filas);
    h.getRange(2, 1, filas.length, 1).setHorizontalAlignment('center'); h.getRange(2, 4, filas.length, 10).setHorizontalAlignment('center');
    h.getRange(2, 8, filas.length, 4).setBackground('#F1ECFF');
    h.getRange(2, 12, filas.length, 1).setFontWeight('bold').setBackground('#E8EFFF');
  }
  h.setColumnWidth(1, 60); h.setColumnWidth(2, 110); h.setColumnWidth(3, 200); h.setColumnWidths(4, 10, 105);
  h.getRange('O1').setValue('Primera tanda: mejor de 2 partidas por marca. Segunda tanda (columnas con 2): 1 partida. Tope 600 en cada juego. El puntaje suma ambas tandas. Empate: gana quien lo logró antes.').setFontColor('#6B7A99');
}

/** "Ranking general": puntos totales (juegos + compras, sin las rechazadas). */
function general_(d) {
  d = d || datos_(); var h = hojaR_('Ranking general'), r = d.general;
  h.clear(); h.setFrozenRows(1);
  encabezado_(h, 1, ['Puesto', 'ID pasaporte', 'Nombre', 'Sellos', 'Sellos dorados', 'Puntos juegos', 'Puntos compras', 'Puntos totales', 'Por validar']);
  if (r.length) {
    var filas = r.map(function (u, i) { return [i + 1, u.id, u.nombre, u.sellos, u.dorados, u.pjuego, u.pcomp, u.total, u.porValidar]; });
    h.getRange(2, 1, filas.length, 9).setValues(filas);
    h.getRange(2, 6, filas.length, 3).setNumberFormat('#,##0'); h.getRange(2, 1, filas.length, 1).setHorizontalAlignment('center'); h.getRange(2, 4, filas.length, 6).setHorizontalAlignment('center');
    h.getRange(2, 8, filas.length, 1).setFontWeight('bold').setBackground('#E8EFFF');
  }
  h.setColumnWidth(1, 60); h.setColumnWidth(2, 110); h.setColumnWidth(3, 200); h.setColumnWidths(4, 6, 105);
  h.getRange('K1').setValue('Desempate: puntos de juegos y luego quien llegó antes. "Por validar" = compras aún sin revisar.').setFontColor('#6B7A99');
}

/** "Finalistas": quienes tienen al menos N sellos (celda B1, por defecto 4), por puntos totales. Es la lista que TI y tú revisan antes de premiar. */
function finalistas_(d) {
  d = d || datos_(); var h = hojaR_('Finalistas');
  var min = Number(h.getRange('B1').getValue()); if (!(min >= 1 && min <= 4)) min = 4;
  var l = d.lista.filter(function (u) { return u.sellos >= min; }).sort(d.orden);
  h.clear(); h.setFrozenRows(3);
  h.getRange('A1').setValue('Mínimo de sellos de marca:').setFontWeight('bold'); h.getRange('B1').setValue(min).setBackground('#FFF1D6').setFontWeight('bold').setHorizontalAlignment('center');
  h.getRange('C1').setValue('Cambia este número (1 a 4). Orden: puntos totales; desempate por puntos de juegos y luego quien llegó antes. Valida las compras en la hoja Puntos antes de premiar.').setFontColor('#6B7A99');
  h.getRange('A2').setValue('Personas que cumplen:').setFontColor('#6B7A99'); h.getRange('B2').setValue(l.length).setHorizontalAlignment('center').setFontColor('#6B7A99');
  encabezado_(h, 3, ['Puesto', 'ID pasaporte', 'Nombre', 'Correo', 'Teléfono', 'Sellos', 'Sellos dorados', 'Puntos juegos', 'Puntos totales', 'Por validar']);
  if (l.length) {
    var filas = l.map(function (u, i) { return [i + 1, u.id, u.nombre, u.correo, u.telefono, u.sellos, u.dorados, u.pjuego, u.total, u.porValidar]; });
    h.getRange(4, 1, filas.length, 10).setValues(filas);
    h.getRange(4, 5, filas.length, 1).setNumberFormat('@');
    h.getRange(4, 8, filas.length, 2).setNumberFormat('#,##0'); h.getRange(4, 9, filas.length, 1).setFontWeight('bold').setBackground('#E8EFFF');
    h.getRange(4, 1, filas.length, 1).setHorizontalAlignment('center'); h.getRange(4, 6, filas.length, 5).setHorizontalAlignment('center');
  }
  h.setColumnWidth(1, 150); h.setColumnWidth(2, 110); h.setColumnWidth(3, 200); h.setColumnWidth(4, 220); h.setColumnWidth(5, 120); h.setColumnWidths(6, 5, 110);
}

/** Dropdown de estado en la hoja Puntos y colores (se llama desde preparar). */
function formatoPuntos_() {
  var h = hoja_('Puntos'), regla = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
  h.getRange('F2:F').setDataValidation(regla);
  h.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm'); h.setColumnWidth(7, 260);
  h.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('por validar').setBackground('#FFF1D6').setRanges([h.getRange('F2:F')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('confirmado').setBackground('#D9F2E6').setRanges([h.getRange('F2:F')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('rechazado').setBackground('#FBD9D9').setRanges([h.getRange('F2:F')]).build()
  ]);
}

/** Al cambiar el estado en Puntos o editar Puntajes, se recalcula todo. (Se activa con la función instalar.) */
function alEditar_(e) {
  var n = e && e.range && e.range.getSheet().getName();
  if (n === 'Puntos' || n === 'Puntajes') actualizar_();
}
function onOpen() { SpreadsheetApp.getUi().createMenu('Pasaporte').addItem('Recalcular rankings', 'actualizar_').addItem('Enviar avisos ahora', 'enviarAvisos').addItem('Probar aviso en mi correo', 'probarAviso').addItem('Por qué no llegó un aviso', 'diagnosticoAvisos').addToUi(); }
/** Ejecutar una vez a mano: instala el recálculo automático al editar. */
function instalar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'alEditar_') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('alEditar_').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
}

/** Ejecutar una vez a mano: crea las hojas, la hoja Cuentas y la hoja Resumen. */
function preparar() {
  Object.keys(HOJAS).forEach(hoja_); asegurarColumnas_();
  cuentas_(); formatoPuntos_(); actualizar_();
  var ss = SpreadsheetApp.getActiveSpreadsheet(), r = ss.getSheetByName('Resumen') || ss.insertSheet('Resumen');
  r.clear();
  r.getRange('A1:B1').setValues([['Marca-actividad', 'Sellos']]);
  var filas = [], m, a;
  for (m = 0; m < MARCAS.length; m++) for (a = 0; a < ACTS.length; a++)
    filas.push([MARCAS[m] + '-' + ACTS[a], '=COUNTIFS(Sellos!C:C,"' + MARCAS[m] + '",Sellos!D:D,"' + ACTS[a] + '",Sellos!F:F,"app")']);
  r.getRange(2, 1, filas.length, 2).setFormulas(filas.map(function (f) { return [f[0], f[1]]; }));
  r.getRange('D1').setValue('Pasaportes'); r.getRange('E1').setFormula('=COUNTA(Personas!A:A)-1');
  r.getRange('D2').setValue('Sellos completos (marca)'); r.getRange('E2').setFormula('=COUNTA(Completos!A:A)-1');
}


/* ---------- avisos por correo (solo a quien los activó) ---------- */
var NOMBRES = { ogx: 'OGX', cluny: 'Cluny', mossy: 'Mossy', cacao: 'Cocoa Butter' };
var DIA_MS = 86400000;
function plantilla_(titulo, parrafos, boton, stats, baja) {
  var AZ = '#0A78C8', NV = '#0A2A5E', MU = '#586988', F = 'Poppins,Arial,Helvetica,sans-serif';
  var n = (stats || []).length, ancho = n ? Math.floor(100 / n) : 100;
  var chips = (stats || []).map(function (c) { return '<td align="center" width="' + ancho + '%" style="padding:0 4px"><div style="background:#F1F7FD;border:1px solid #DCE8F6;border-radius:16px;padding:12px 6px"><div style="font-size:24px;font-weight:700;color:' + AZ + ';line-height:1.1">' + c[0] + '</div><div style="font-size:12px;color:' + MU + ';margin-top:3px">' + c[1] + '</div></div></td>'; });
  var fila = chips.length ? '<table width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 16px"><tr>' + chips.join('') + '</tr></table>' : '';
  var cuerpo = parrafos.map(function (t) { return '<p style="margin:0 0 12px;font-size:15px;line-height:1.55;color:' + MU + '">' + t + '</p>'; }).join('');
  return '<div style="background:#EAF3FC;padding:24px 10px;font-family:' + F + '"><div style="max-width:460px;margin:0 auto">' +
    '<div style="background:#FFFFFF;border:1px solid #DCE8F6;border-radius:28px;overflow:hidden">' +
    '<table width="100%" cellspacing="0" cellpadding="0" style="padding:22px 24px 0"><tr>' +
    '<td width="48" style="padding:22px 0 0 24px"><img src="' + URL_APP + 'img/logo-salcobrand.png" alt="Salcobrand" width="44" height="44" style="display:block;border-radius:50%"></td>' +
    '<td style="padding:22px 12px 0"><div style="border-bottom:2px dotted #B9D3EE;height:1px;line-height:1px;font-size:1px">&nbsp;</div></td>' +
    '<td width="92" align="right" style="padding:22px 24px 0 0"><img src="' + URL_APP + 'img/logo-vina27-azul.png" alt="Viña 27" width="92" style="display:block"></td></tr></table>' +
    '<div style="padding:20px 24px 4px"><div style="font-size:13px;font-weight:700;color:' + AZ + ';margin-bottom:4px">Pasaporte a Viña</div>' +
    '<h2 style="margin:0 0 16px;font-size:24px;line-height:1.2;color:' + NV + '">' + titulo + '</h2>' + fila + cuerpo +
    '<p style="margin:18px 0 8px;text-align:center"><a href="' + URL_APP + '" style="display:inline-block;background:' + AZ + ';color:#FFFFFF;text-decoration:none;padding:14px 34px;border-radius:99px;font-weight:700;font-size:15px">' + boton + '</a></p></div>' +
    '<div style="border-top:2px dashed #DCE8F6;margin:18px 18px 0"></div>' +
    '<div style="padding:16px 24px 22px;text-align:center"><div style="font-size:14px;font-weight:700;color:' + NV + '">Pide tu pasaporte en cualquier Salcobrand</div>' +
    '<div style="font-size:12px;color:' + MU + ';margin-top:4px">Juega y concursa por 2 entradas al Festival de Viña 2027</div></div></div>' +
    (baja ? '<div style="text-align:center;padding:18px 10px 0"><a href="' + baja + '" style="display:inline-block;border:1px solid #B9D3EE;background:#FFFFFF;color:' + MU + ';text-decoration:none;padding:9px 22px;border-radius:99px;font-weight:700;font-size:13px">Dejar de recibir avisos</a></div>' : '') +
    '<div style="text-align:center;font-size:11px;color:#8A97B1;padding:12px 10px 0">También puedes apagarlos en Tus datos, dentro de tu pasaporte.</div></div></div>';
}
function miles_(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function enviar_(p, tipo, asunto, titulo, parrafos, boton, stats) {
  var baja = urlBaja_(p.id);
  var texto = titulo + '\n\n' + parrafos.join('\n\n').replace(/<[^>]+>/g, '') + '\n\n' + URL_APP + '\n\nPide tu pasaporte en cualquier Salcobrand.\n\nDejar de recibir avisos: ' + baja;
  MailApp.sendEmail({ to: p.correo, subject: asunto, body: texto, htmlBody: plantilla_(titulo, parrafos, boton, stats, baja), name: 'Pasaporte a Viña' });
  hoja_('Avisos').appendRow([new Date(), p.id, tipo, 'enviado']);
}
/** Se ejecuta sola una vez al día (ver instalarAvisos). Envía solo a quien activó los recordatorios, y solo dos avisos: segunda tanda abierta y últimos días. */
function enviarAvisos() {
  if (cerrado_()) return;
  asegurarColumnas_();
  var ahora = Date.now(), hp = hoja_('Personas'), filas = hp.getDataRange().getValues(); filas.shift();
  var d = datos_(), por = {}, pos = {}, ult = {};
  d.lista.forEach(function (u) { por[u.id] = u; });
  d.general.forEach(function (u, i) { pos[u.id] = i + 1; });
  var lv = hoja_('Avisos').getDataRange().getValues(); lv.shift();
  lv.forEach(function (r) { var k = r[1] + '|' + r[2], t = new Date(r[0]).getTime(); if (!ult[k] || t > ult[k]) ult[k] = t; });
  var quedan = FIN.getTime() - ahora, enviados = 0, cupo = MailApp.getRemainingDailyQuota() - 2;
  filas.forEach(function (f, i) {
    if (enviados >= cupo) return;
    var id = f[0], u = por[id]; if (!id || f[7] !== 'si' || !u) return;
    var p = { id: id, correo: f[3] }, nombre = String(f[2]).split(' ')[0], acceso = f[6] ? new Date(f[6]).getTime() : 0, tipo = '', a, t, falt;
    falt = MARCAS.filter(function (m) { return u.mejor[m] === undefined; }).map(function (m) { return NOMBRES[m]; });
    t = t2De_(id); var abre = t ? t + T2_DIAS * DIA_MS : 0;
    if (abre && abre <= ahora && ahora - abre < 2 * DIA_MS && abre < FIN.getTime() && !ult[id + '|t2abre']) {
      enviar_(p, 't2abre', nombre + ', ¡ya puedes seguir jugando!', 'Ya puedes jugar los 4 juegos nuevos', ['Hola ' + nombre + ', pasaron 7 días desde que completaste tus 4 sellos y hoy se abre tu segunda tanda. Son 4 juegos más difíciles, con una sola partida en cada uno.'], 'Jugar ahora', [[u.sellos + '/4', 'sellos'], [miles_(u.total), 'puntos'], [pos[id] ? '#' + pos[id] : '-', 'ranking']]); tipo = 't2abre';
    } else if (quedan > 0 && quedan <= 3 * DIA_MS && !ult[id + '|ultimos']) {
      var q = falt.length ? ' y te faltan los sellos de ' + falt.join(', ') : (abre && abre <= ahora ? ' y aún puedes jugar tu segunda tanda' : '');
      enviar_(p, 'ultimos', nombre + ', quedan 3 días', 'Últimos días del concurso', ['Hola ' + nombre + ', el concurso cierra el 18 de febrero a las 23:59' + q + '.'], 'Entrar a mi pasaporte', [[u.sellos + '/4', 'sellos'], [pos[id] ? '#' + pos[id] : '-', 'ranking']]); tipo = 'ultimos';
    }
    if (tipo) { hp.getRange(i + 2, 9).setValue(tipo + ' ' + new Date().toISOString().slice(0, 10)); enviados++; }
  });
}
/** Ejecutar una vez a mano: programa la revisión de avisos cada hora (el correo llega dentro de la hora en que se abre la segunda tanda). */
function instalarAvisos() {
  ScriptApp.getProjectTriggers().forEach(function (t) { var f = t.getHandlerFunction(); if (f === 'enviarAvisos' || f === 'resumenErrores') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('enviarAvisos').timeBased().everyHours(1).create();
}
/** Muestra, por cuenta, por qué se envió o no el aviso de segunda tanda. */
function diagnosticoAvisos() {
  var ahora = Date.now(), filas = hoja_('Personas').getDataRange().getValues(); filas.shift();
  var lv = hoja_('Avisos').getDataRange().getValues(); lv.shift();
  var env = {}; lv.forEach(function (r) { env[r[1] + '|' + r[2]] = true; });
  var hay = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'enviarAvisos'; });
  var out = ['Revisión automática instalada: ' + (hay ? 'sí' : 'NO (ejecuta instalarAvisos)'), 'Correos que puede enviar hoy: ' + MailApp.getRemainingDailyQuota(), ''];
  filas.slice(0, 25).forEach(function (f) {
    var id = f[0]; if (!id) return;
    var t = t2De_(id), abre = t ? t + T2_DIAS * DIA_MS : 0, m;
    if (f[7] !== 'si') m = 'avisos apagados (columna avisos = ' + (f[7] || 'vacío') + ')';
    else if (!f[3]) m = 'sin correo';
    else if (!t) m = 'aún no juega los 4 juegos de la primera tanda';
    else if (abre > ahora) m = 'la segunda tanda se abre ' + Utilities.formatDate(new Date(abre), 'America/Santiago', 'dd-MM HH:mm');
    else if (env[id + '|t2abre']) m = 'aviso ya enviado';
    else if (ahora - abre >= 2 * DIA_MS) m = 'se abrió hace más de 2 días (ya no se envía)';
    else m = 'debería enviarse en la próxima revisión';
    out.push(id + ' (' + String(f[2]).split(' ')[0] + '): ' + m);
  });
  Logger.log(out.join('\n'));
  try { SpreadsheetApp.getUi().alert(out.join('\n')); } catch (e) {}
}
/** Ejecutar a mano para ver cómo se ve un aviso: lo manda solo a tu propio correo. */
function probarAviso() {
  var yo = Session.getEffectiveUser().getEmail(), filas = hoja_('Personas').getDataRange().getValues(); filas.shift();
  var f = filas.filter(function (r) { return String(r[3]).toLowerCase() === yo.toLowerCase(); })[0] || filas[0];
  var nombre = f ? String(f[2]).split(' ')[0] : 'amiga', d = datos_(), u = f ? d.lista.filter(function (x) { return x.id === f[0]; })[0] : null, pos = 0;
  d.general.forEach(function (x, i) { if (f && x.id === f[0]) pos = i + 1; });
  var stats = u ? [[u.sellos + '/4', 'sellos'], [miles_(u.total), 'puntos'], [pos ? '#' + pos : '-', 'ranking']] : [['4', 'juegos nuevos'], ['+600', 'pts c/u']];
  MailApp.sendEmail({ to: yo, subject: 'Prueba: ' + nombre + ', ¡ya puedes seguir jugando!', body: 'Prueba de aviso.\n' + URL_APP, htmlBody: plantilla_('Ya puedes jugar los 4 juegos nuevos', ['Hola ' + nombre + ', pasaron 7 días desde que completaste tus 4 sellos y hoy se abre tu segunda tanda. Son 4 juegos más difíciles, con una sola partida en cada uno.'], 'Jugar ahora', stats, f ? urlBaja_(f[0]) : ''), name: 'Pasaporte a Viña' });
}

