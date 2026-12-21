/**
 * Pasaporte a Viña: backend en Google Apps Script + Google Sheets.
 * Pegar este archivo en un proyecto de Apps Script creado desde la hoja (Extensiones > Apps Script).
 * Implementar > Nueva implementación > Aplicación web > Ejecutar como: yo > Acceso: Cualquier usuario.
 */
var HOJAS = {
  Personas: ['id', 'fecha', 'nombre', 'correo', 'telefono', 'origen', 'ultimo_acceso'],
  Sellos: ['fecha', 'id', 'marca', 'actividad', 'tipo', 'origen'],
  Eventos: ['fecha', 'id', 'evento', 'detalle'],
  Completos: ['fecha', 'id', 'marca'],
  Puntajes: ['fecha', 'id', 'marca', 'puntaje', 'origen']
};
var MARCAS = ['ogx', 'cluny', 'mossy', 'cacao'];
var ACTS = ['juego', 'social', 'compra'];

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
  var v = hoja_('Sellos').getDataRange().getValues(), out = [], i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id) out.push({ marca: v[i][2], actividad: v[i][3], fecha: v[i][0] });
  return out;
}
function abreviar_(n) {
  var p = String(n).trim().split(/\s+/);
  return p.length < 2 ? p[0] : p[0] + ' ' + p[p.length - 1].charAt(0) + '.';
}
function ev_(id, e, d) { hoja_('Eventos').appendRow([new Date(), id || '', e, d || '']); }

function doGet(e) {
  var a = e.parameter.accion;
  if (a === 'estado') {
    var id = String(e.parameter.id || '').toUpperCase(), p = buscar_(hoja_('Personas'), 0, id);
    if (!p) return salida_({ ok: false, error: 'no_existe' });
    /* vista pública: solo nombre abreviado y sellos, nunca correo ni teléfono */
    return salida_({ ok: true, nombre: abreviar_(p.datos[2]), sellos: sellosDe_(id) });
  }
  return salida_({ ok: true, servicio: 'pasaporte-vina' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents), a = d.accion;
    if (a === 'registrar') return salida_(registrar_(d));
    if (a === 'entrar') return salida_(entrar_(d));
    if (a === 'sello') return salida_(sello_(d));
    if (a === 'puntaje') return salida_(puntaje_(d));
    if (a === 'evento') { ev_(d.id, d.evento, d.detalle); return salida_({ ok: true }); }
    return salida_({ ok: false, error: 'accion_invalida' });
  } catch (err) {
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
  h.appendRow([id, new Date(), nombre, correo, "'" + tel, 'app', new Date()]);
  ev_(id, 'registro', '');
  return { ok: true, id: id };
}

function entrar_(d) {
  var h = hoja_('Personas'), correo = norm_(d.correo), tel = tel_(d.telefono), p = buscar_(h, 3, correo);
  if (!p || tel_(p.datos[4]) !== tel) { ev_('', 'entrar_fallido', ''); return { ok: false, error: 'no_coincide' }; }
  h.getRange(p.fila, 7).setValue(new Date());
  ev_(p.datos[0], 'entrar', '');
  return { ok: true, cuenta: { id: p.datos[0], nombre: p.datos[2], correo: p.datos[3], telefono: tel_(p.datos[4]) }, sellos: sellosDe_(p.datos[0]) };
}

function sello_(d) {
  var id = String(d.id || '').toUpperCase(), marca = norm_(d.marca), act = norm_(d.actividad);
  if (MARCAS.indexOf(marca) < 0 || ACTS.indexOf(act) < 0) return { ok: false, error: 'datos_invalidos' };
  if (!buscar_(hoja_('Personas'), 0, id)) return { ok: false, error: 'no_existe' };
  var h = hoja_('Sellos'), v = h.getDataRange().getValues(), i;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca && v[i][3] === act) return { ok: true, repetido: true };
  h.appendRow([new Date(), id, marca, act, act, d.origen === 'prueba' ? 'prueba' : 'app']);
  /* el sello de la marca se entrega al completar las 3 actividades */
  var hechas = {}; hechas[act] = 1;
  for (i = 1; i < v.length; i++) if (v[i][1] === id && v[i][2] === marca) hechas[v[i][3]] = 1;
  var completo = ACTS.every(function (a) { return hechas[a]; });
  if (completo) { hoja_('Completos').appendRow([new Date(), id, marca]); finalistas_(); }
  return { ok: true, sello_completo: completo };
}


/**
 * Hoja "Cuentas": una fila por cuenta creada, con contacto, nombre y el estado de cada actividad
 * (Hecha o Pendiente). Se calcula sola con fórmulas desde Personas y Sellos: no escribas en ella.
 * Columnas: A id, B creada, C nombre, D correo, E teléfono, F último acceso, G a R las 12 actividades
 * (por marca: juego, post, compra), S hechas, T por realizar, U sellos de marca completos.
 */
function cuentas_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName('Cuentas') || ss.insertSheet('Cuentas', 0);
  h.clear(); h.clearConditionalFormatRules();
  var NOM = { ogx: 'OGX', cluny: 'Cluny', mossy: 'Mossy', cacao: 'Cacao Butter' }, TXT = { juego: 'Juego', social: 'Historia', compra: 'Compra' };
  var enc = ['ID pasaporte', 'Cuenta creada', 'Nombre', 'Correo', 'Teléfono', 'Último acceso'], f = [], cols = [], m, a, c = 7;
  for (m = 0; m < MARCAS.length; m++) for (a = 0; a < ACTS.length; a++) { enc.push(NOM[MARCAS[m]] + ' · ' + TXT[ACTS[a]]); cols.push(c++); }
  enc.push('Actividades hechas', 'Por realizar', 'Sellos completos');
  h.getRange(1, 1, 1, enc.length).setValues([enc]).setFontWeight('bold').setBackground('#0A1F4D').setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  h.setFrozenRows(1); h.setFrozenColumns(3);
  var base = ['A', 'B', 'C', 'D', 'E', 'F'], i;
  var src = ['A', 'B', 'C', 'D', 'E', 'G'];
  for (i = 0; i < 6; i++) h.getRange(2, i + 1).setFormula('=ARRAYFORMULA(IF(Personas!$A$2:$A="","",Personas!' + src[i] + '$2:' + src[i] + '))');
  /* actividades: "Hecha" o "Pendiente" */
  for (m = 0; m < MARCAS.length; m++) for (a = 0; a < ACTS.length; a++) {
    var crit = 'Sellos!$B$2:$B,$A$2:$A,Sellos!$C$2:$C,"' + MARCAS[m] + '",Sellos!$D$2:$D,"' + ACTS[a] + '"';
    h.getRange(2, 7 + m * 3 + a).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",IF(COUNTIFS(' + crit + ')>0,"Hecha","Pendiente")))');
  }
  var L = function (n) { return String.fromCharCode(64 + n); }, hechas = cols.map(function (n) { return '(' + L(n) + '$2:' + L(n) + '="Hecha")'; }).join('+');
  h.getRange(2, 19).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",' + hechas + '))');
  h.getRange(2, 20).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",12-S$2:S))');
  var comp = [], k; for (m = 0; m < MARCAS.length; m++) comp.push('(' + L(7 + m * 3) + '$2:' + L(7 + m * 3) + '="Hecha")*(' + L(8 + m * 3) + '$2:' + L(8 + m * 3) + '="Hecha")*(' + L(9 + m * 3) + '$2:' + L(9 + m * 3) + '="Hecha")');
  h.getRange(2, 21).setFormula('=ARRAYFORMULA(IF($A$2:$A="","",' + comp.join('+') + '))');
  /* formato */
  h.getRange('B2:B').setNumberFormat('dd/mm/yyyy hh:mm'); h.getRange('F2:F').setNumberFormat('dd/mm/yyyy hh:mm');
  h.getRange('G2:U').setHorizontalAlignment('center');
  h.setColumnWidth(1, 110); h.setColumnWidth(2, 125); h.setColumnWidth(3, 190); h.setColumnWidth(4, 220); h.setColumnWidth(5, 120); h.setColumnWidth(6, 125);
  h.setColumnWidths(7, 12, 92); h.setColumnWidths(19, 3, 100); h.setRowHeight(1, 46);
  var rg = h.getRange('G2:R'), reglas = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Hecha').setBackground('#D9F2E6').setFontColor('#0B6B45').setRanges([rg]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Pendiente').setBackground('#FFF1D6').setFontColor('#8A5A00').setRanges([rg]).build()
  ];
  h.setConditionalFormatRules(reglas);
  h.getRange('A1').setNote('Hoja automática: se llena sola desde Personas y Sellos. No escribas aquí.');
}


/* ---------- Puntajes de los juegos virtuales y rankings ---------- */
var NOMBRE_MARCA = { ogx: 'OGX', cluny: 'Cluny', mossy: 'Mossy', cacao: 'Cacao Butter' };

/** Registra el puntaje de una partida: { accion:'puntaje', id, marca, puntaje }. Cada partida queda guardada; el ranking usa el mejor puntaje por marca. */
function puntaje_(d) {
  var id = String(d.id || '').toUpperCase(), marca = norm_(d.marca), pts = Number(d.puntaje);
  if (MARCAS.indexOf(marca) < 0 || !isFinite(pts) || pts < 0 || pts > 1000000000) return { ok: false, error: 'datos_invalidos' };
  if (!buscar_(hoja_('Personas'), 0, id)) return { ok: false, error: 'no_existe' };
  hoja_('Puntajes').appendRow([new Date(), id, marca, Math.round(pts), d.origen === 'prueba' ? 'prueba' : 'app']);
  ranking_(); finalistas_();
  return { ok: true };
}

/** Lógica pura (se puede probar sin Sheets). personas: filas de Personas; sellos: filas de Sellos; puntajes: filas de Puntajes (sin encabezado). */
function calcular_(personas, sellos, puntajes) {
  var por = {}, i, k;
  personas.forEach(function (p) { if (p[0]) por[p[0]] = { id: p[0], nombre: p[2], correo: p[3], telefono: String(p[4] || '').replace(/^'/, ''), mejor: {}, tmejor: {}, partidas: 0, acts: {}, completos: [] }; });
  puntajes.forEach(function (r) {
    var u = por[r[1]]; if (!u) return;
    var m = r[2], v = Number(r[3]), t = new Date(r[0]).getTime();
    u.partidas++;
    if (u.mejor[m] === undefined || v > u.mejor[m]) { u.mejor[m] = v; u.tmejor[m] = t; }
  });
  sellos.forEach(function (r) { var u = por[r[1]]; if (!u) return; u.acts[r[2] + '-' + r[3]] = new Date(r[0]).getTime(); });
  var lista = Object.keys(por).map(function (id) {
    var u = por[id], tot = 0, tiempo = 0, t = 0;
    MARCAS.forEach(function (m) { if (u.mejor[m] !== undefined) { tot += u.mejor[m]; tiempo = Math.max(tiempo, u.tmejor[m]); } });
    u.total = tot; u.tiempo = tiempo;
    u.sellos = 0; u.fcompleto = 0;
    MARCAS.forEach(function (m) {
      var ok = ACTS.every(function (a) { return u.acts[m + '-' + a] !== undefined; });
      if (ok) { u.sellos++; u.fcompleto = Math.max(u.fcompleto, Math.max.apply(null, ACTS.map(function (a) { return u.acts[m + '-' + a]; }))); }
    });
    return u;
  });
  var ranking = lista.filter(function (u) { return u.partidas > 0; }).sort(function (a, b) { return (b.total - a.total) || (a.tiempo - b.tiempo) || String(a.nombre).localeCompare(String(b.nombre)); });
  return { ranking: ranking, lista: lista };
}
function datos_() {
  var f = function (n) { var v = hoja_(n).getDataRange().getValues(); v.shift(); return v; };
  return calcular_(f('Personas'), f('Sellos'), f('Puntajes'));
}
function encabezado_(h, fila, textos) {
  h.getRange(fila, 1, 1, textos.length).setValues([textos]).setFontWeight('bold').setBackground('#0A1F4D').setFontColor('#FFFFFF').setWrap(true).setVerticalAlignment('middle');
  h.setRowHeight(fila, 44);
}

/** Hoja "Ranking juegos": mejor puntaje de cada jugador en el juego de cada marca y puntaje total. Se reescribe sola. */
function ranking_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName('Ranking juegos') || ss.insertSheet('Ranking juegos');
  var r = datos_().ranking;
  h.clear(); h.setFrozenRows(1);
  encabezado_(h, 1, ['Puesto', 'ID pasaporte', 'Nombre', 'OGX', 'Cluny', 'Mossy', 'Cacao Butter', 'Puntaje total', 'Partidas']);
  if (r.length) {
    var filas = r.map(function (u, i) { return [i + 1, u.id, u.nombre].concat(MARCAS.map(function (m) { return u.mejor[m] === undefined ? '' : u.mejor[m]; })).concat([u.total, u.partidas]); });
    h.getRange(2, 1, filas.length, 9).setValues(filas);
    h.getRange(2, 4, filas.length, 5).setNumberFormat('#,##0'); h.getRange(2, 1, filas.length, 1).setHorizontalAlignment('center'); h.getRange(2, 4, filas.length, 6).setHorizontalAlignment('center');
    h.getRange(2, 8, filas.length, 1).setFontWeight('bold').setBackground('#E8EFFF');
  }
  h.setColumnWidth(1, 60); h.setColumnWidth(2, 110); h.setColumnWidth(3, 200); h.setColumnWidths(4, 6, 105);
  h.getRange('K1').setValue('Mejor puntaje por marca. Total = suma de los 4 mejores. Empate: gana quien lo logró antes.').setFontColor('#6B7A99');
}

/** Hoja "Finalistas": quienes completaron al menos N sellos de marca (por defecto 4), ordenados por puntaje total de los juegos.
 *  Cambia el mínimo en la celda B1 y se vuelve a calcular con el siguiente puntaje o sello. */
function finalistas_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName('Finalistas') || ss.insertSheet('Finalistas');
  var min = Number(h.getRange('B1').getValue()); if (!(min >= 1 && min <= 4)) min = 4;
  var l = datos_().lista.filter(function (u) { return u.sellos >= min; })
    .sort(function (a, b) { return (b.total - a.total) || (a.fcompleto - b.fcompleto) || String(a.nombre).localeCompare(String(b.nombre)); });
  h.clear(); h.setFrozenRows(3);
  h.getRange('A1').setValue('Mínimo de sellos de marca:').setFontWeight('bold'); h.getRange('B1').setValue(min).setBackground('#FFF1D6').setFontWeight('bold').setHorizontalAlignment('center');
  h.getRange('C1').setValue('Cambia este número (1 a 4). Se actualiza con el próximo puntaje o sello. Orden: puntaje total de los juegos; empate gana quien completó antes.').setFontColor('#6B7A99');
  h.getRange('A2').setValue('Personas que cumplen:').setFontColor('#6B7A99'); h.getRange('B2').setValue(l.length).setHorizontalAlignment('center').setFontColor('#6B7A99');
  encabezado_(h, 3, ['Puesto', 'ID pasaporte', 'Nombre', 'Correo', 'Teléfono', 'Sellos completos', 'Puntaje total juegos', 'Completó el', 'Partidas']);
  if (l.length) {
    var filas = l.map(function (u, i) { return [i + 1, u.id, u.nombre, u.correo, u.telefono, u.sellos, u.total, u.fcompleto ? new Date(u.fcompleto) : '', u.partidas]; });
    h.getRange(4, 1, filas.length, 9).setValues(filas);
    h.getRange(4, 5, filas.length, 1).setNumberFormat('@');
    h.getRange(4, 7, filas.length, 1).setNumberFormat('#,##0').setFontWeight('bold').setBackground('#E8EFFF');
    h.getRange(4, 8, filas.length, 1).setNumberFormat('dd/mm/yyyy hh:mm');
    h.getRange(4, 1, filas.length, 1).setHorizontalAlignment('center'); h.getRange(4, 6, filas.length, 4).setHorizontalAlignment('center');
  }
  h.setColumnWidth(1, 150); h.setColumnWidth(2, 110); h.setColumnWidth(3, 200); h.setColumnWidth(4, 220); h.setColumnWidth(5, 120); h.setColumnWidths(6, 4, 115);
}

/** Ejecutar una vez a mano: crea las hojas, la hoja Cuentas y la hoja Resumen. */
function preparar() {
  Object.keys(HOJAS).forEach(hoja_);
  cuentas_(); ranking_(); finalistas_();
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
