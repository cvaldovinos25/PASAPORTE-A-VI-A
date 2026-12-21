/* Realidad aumentada con MindAR: la ilustración de la página del pasaporte es el marcador (sin QR).
   Los sellos conseguidos se proyectan sobre la hoja, sin casillas. */
import * as THREE from 'three';
import { MindARThree } from './vendor/mindar/mindar-image-three.prod.js';

var anchor0 = null, C = window.PV, ST = window.PV_STAMP, mind = null, running = false, stamps = [], group = null, opts = null, texCache = {};

function tex(marca, fecha) {
  var k = marca + fecha; if (texCache[k] && texCache[k].src === ST.url(marca, fecha)) return texCache[k].t;
  var u = ST.url(marca, fecha), t = new THREE.TextureLoader().load(u);
  t.encoding = THREE.sRGBEncoding; texCache[k] = { t: t, src: u }; return t;
}
function build() {
  while (group.children.length) group.remove(group.children[0]);
  stamps = [];
  var P = C.PAGINA, asp = P.alto / P.ancho, list = opts.sellos(), nuevos = 0;
  list.forEach(function (s) {
    var idx = C.MARCAS.map(function (m) { return m.id; }).indexOf(s.marca), pos = P.sellos[idx]; if (!pos) return;
    var size = P.tamano, mesh = new THREE.Group(), mats = [], listo = opts.pegado ? opts.pegado(s.marca) : false;
    if (P.fondoSello !== false) { var dm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .88, depthWrite: false }); mesh.add(new THREE.Mesh(new THREE.CircleGeometry(size * .5, 48), dm)); mats.push([dm, .88]); }
    var mat = new THREE.MeshBasicMaterial({ map: tex(s.marca, s.fecha), transparent: true, opacity: 1, depthWrite: false });
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); pl.position.z = 0.0005; mesh.add(pl); mats.push([mat, 1]);
    /* sombra sobre la hoja y onda de impacto (solo al pegar) */
    var shM = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false });
    var sh = new THREE.Mesh(new THREE.CircleGeometry(size * .5, 40), shM);
    var rgM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    var rg = new THREE.Mesh(new THREE.RingGeometry(size * .5, size * .56, 56), rgM);
    var px = pos.x - 0.5, py = (0.5 - pos.y) * asp, z0 = 0.002 + idx * 0.0005, rot = -pos.r * Math.PI / 180;
    sh.position.set(px, py, z0 - 0.0006); rg.position.set(px, py, z0 + 0.001);
    mesh.position.set(px, py, z0); mesh.rotation.z = rot;
    mesh.userData = { rot: rot, t0: 0, i: nuevos, mats: mats, marca: s.marca, sh: sh, shM: shM, rg: rg, rgM: rgM, x: px, y: py, z0: z0, fin: listo, hit: false, size: size };
    if (listo) { mesh.scale.set(1, 1, 1); } else { mesh.scale.set(0.001, 0.001, 1); mesh.userData.t0 = performance.now(); nuevos++; mats.forEach(function (q) { q[0].opacity = 0; }); }
    group.add(sh); group.add(rg); group.add(mesh); stamps.push(mesh);
  });
  return nuevos;
}
function ease(x) { return 1 - Math.pow(1 - x, 3); }
var forzado = false, seen = {}, fired = {}, found = false, HOVER = 750, TOTAL = 1500, RETRASO = 450;
/* animación de pegado: el sticker llega desde la cámara girado y grande, se estampa en su lugar con un golpe,
   rebota levemente y deja una onda; luego queda fijo (se marca como pegado y no se anima nunca más). */
function frame(now) {
  if (forzado && anchor0) { anchor0.group.visible = true; anchor0.group.matrix.makeTranslation(0, 0, -1.6); }
  Object.keys(seen).forEach(function (k) { if (seen[k] && !fired[k] && now - seen[k] >= (C.STICKER_MS || 1000)) { fired[k] = true; opts.onSticker && opts.onSticker(C.STICKERS[k]); } });
  stamps.forEach(function (m) {
    var d = m.userData; if (d.fin || !d.t0) return;
    var t = now - d.t0 - 350 - d.i * RETRASO;
    if (t < 0) { m.scale.set(.001, .001, 1); return; }
    var fade = Math.min(1, t / 180), p = Math.min(1, t / HOVER), q = p * p * p;
    var sc = 1 + (1 - q) * .75, z = d.z0 + (1 - q) * .32, tilt = (1 - q) * .75, rz = d.rot + (1 - q) * -.5;
    if (t >= HOVER) {
      var u = Math.min(1, (t - HOVER) / 320); sc = 1 + Math.sin(u * Math.PI) * .12 * (1 - u * .4); z = d.z0; tilt = 0; rz = d.rot;
      if (!d.hit) { d.hit = true; opts.onImpacto && opts.onImpacto(d.marca); }
      var r = Math.min(1, (t - HOVER) / 480), rs = 1 + ease(r) * .9;
      d.rg.scale.set(rs, rs, 1); d.rgM.opacity = .85 * (1 - r);
    }
    m.scale.set(sc, sc, 1); m.position.z = z; m.rotation.set(tilt, 0, rz);
    d.mats.forEach(function (q2) { q2[0].opacity = q2[1] * fade; });
    var sp = 1 + (1 - q) * .6; d.sh.scale.set(sp, sp, 1); d.shM.opacity = .34 * q * fade;
    if (t >= TOTAL) { d.fin = true; d.shM.opacity = 0; d.rgM.opacity = 0; m.position.z = d.z0; m.rotation.set(0, 0, d.rot); m.scale.set(1, 1, 1); opts.onPegado && opts.onPegado(d.marca); }
  });
}

window.PV_MIND = {
  start: function (container, o) {
    opts = o; var P = C.PAGINA;
    mind = new MindARThree({ container: container, imageTargetSrc: P.mind, uiLoading: 'no', uiScanning: 'no', uiError: 'no', maxTrack: 4, warmupTolerance: 8, missTolerance: 3, filterMinCF: .0005, filterBeta: 20 });
    var r = mind.renderer, scene = mind.scene, camera = mind.camera;
    group = new THREE.Group();
    var anchor = mind.addAnchor(0); anchor0 = anchor; anchor.group.add(group);
    anchor.onTargetFound = function () { found = true; PV_MIND.refresh(); };
    anchor.onTargetLost = function () { found = false; o.onLost && o.onLost(); };
    seen = {}; fired = {};
    (C.STICKERS || []).forEach(function (id, i) {
      var an = mind.addAnchor(i + 1);
      an.onTargetFound = function () { seen[i] = performance.now(); fired[i] = false; o.onStickerSeen && o.onStickerSeen(id); };
      an.onTargetLost = function () { seen[i] = 0; };
    });
    return mind.start().then(function () {
      running = true;
      r.setAnimationLoop(function () { frame(performance.now()); r.render(scene, camera); });
      return mind.video;
    });
  },
  stop: function () {
    if (!mind) return;
    try { mind.renderer.setAnimationLoop(null); mind.stop(); } catch (e) {}
    try { mind.renderer.dispose(); } catch (e) {}
    mind = null; running = false; stamps = [];
    var c = document.getElementById('mind'); if (c) c.innerHTML = '';
  },
  /* reconstruye los stickers del pasaporte: los ya pegados quedan fijos; los nuevos hacen la animación de pegado */
  refresh: function () {
    if (!group) return; var nuevos = build();
    if (found && opts && opts.onFound) opts.onFound(stamps.length, nuevos);
  },
  /* solo para pruebas automáticas: simula que la cámara ve la página a 1,6 de distancia */
  _forzar: function () { if (!anchor0) return; forzado = true; found = true; anchor0.group.matrixAutoUpdate = false; PV_MIND.refresh(); },
  activo: function () { return running; }
};
window.dispatchEvent(new Event('pv-mind-ready'));
