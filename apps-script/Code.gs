/**
 * Pasaporte a Viña: backend en Google Apps Script + Google Sheets.
 * Pegar este archivo en un proyecto de Apps Script creado desde la hoja (Extensiones > Apps Script).
 * Implementar > Nueva implementación > Aplicación web > Ejecutar como: yo > Acceso: Cualquier usuario.
 */
var HOJAS = {
  Personas: ['id', 'fecha', 'nombre', 'correo', 'telefono', 'origen', 'ultimo_acceso'],
  Sellos: ['fecha', 'id', 'marca', 'actividad', 'tipo', 'origen'],
  Eventos: ['fecha', 'id', 'evento', 'detalle'],
  Completos: ['fecha', 'id', 'marca']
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
  if (completo) hoja_('Completos').appendRow([new Date(), id, marca]);
  return { ok: true, sello_completo: completo };
}

/** Ejecutar una vez a mano: crea las hojas y la hoja Resumen. */
function preparar() {
  Object.keys(HOJAS).forEach(hoja_);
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
