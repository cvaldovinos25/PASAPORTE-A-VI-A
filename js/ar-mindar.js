/* Realidad aumentada con MindAR: la ilustración de la página del pasaporte es el marcador (sin QR).
   Los sellos conseguidos se proyectan sobre la hoja, sin casillas. */
import * as THREE from 'three';
import { MindARThree } from './vendor/mindar/mindar-image-three.prod.js';

var anchor0 = null, C = window.PV, ST = window.PV_STAMP, mind = null, running = false, stamps = [], group = null, opts = null, texCache = {};

function tex(it) {
  var u = it.tipo === 'sticker' ? 'img/stickers/' + it.marca + '-' + it.act + '.png?v=' + C.VERSION : ST.url(it.marca, it.fecha), k = it.key + '|' + u;
  if (texCache[k]) return texCache[k];
  var t = new THREE.TextureLoader().load(u); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; texCache[k] = t; return t;
}
var softTex = null;
function soft() { /* sombra suave (degradado radial) */
  if (softTex) return softTex; var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 14, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,18,30,.95)'); g.addColorStop(.62, 'rgba(20,18,30,.55)'); g.addColorStop(1, 'rgba(20,18,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); softTex = new THREE.CanvasTexture(c); return softTex;
}
function build() {
  while (group.children.length) group.remove(group.children[0]);
  stamps = [];
  var P = C.PAGINA, asp = P.alto / P.ancho, list = opts.items(), nuevos = 0, ids = C.MARCAS.map(function (m) { return m.id; });
  list.forEach(function (s) {
    var idx = ids.indexOf(s.marca), pos = P.sellos[idx]; if (!pos) return;
    var sticker = s.tipo === 'sticker', off = sticker ? P.stickers[s.act === 'juego' ? 0 : 1] : { dx: 0, dy: 0 };
    var size = sticker ? P.tamanoSticker : P.tamano, mesh = new THREE.Group(), mats = [], listo = opts.pegado ? opts.pegado(s.key) : false;
    if (!sticker && P.fondoSello !== false) { var dm = new THREE.MeshBasicMaterial({ color: 0xf5f2e8, transparent: true, opacity: .97, depthWrite: false }); mesh.add(new THREE.Mesh(new THREE.CircleGeometry(size * .5, 64), dm)); mats.push([dm, .97]); }
    var mat = new THREE.MeshBasicMaterial({ map: tex(s), transparent: true, opacity: 1, depthWrite: false });
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); pl.position.z = 0.0005; mesh.add(pl); mats.push([mat, 1]);
    /* sombra suave sobre la hoja (queda siempre, muy tenue, para que parezca pegado en el papel) y onda de impacto (solo al pegar) */
    var shM = new THREE.MeshBasicMaterial({ map: soft(), transparent: true, opacity: 0, depthWrite: false });
    var sh = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.22, size * 1.22), shM);
    var rgM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    var rg = new THREE.Mesh(new THREE.RingGeometry(size * .5, size * .56, 56), rgM);
    var px = pos.x - 0.5 + off.dx, py = (0.5 - pos.y) * asp + off.dy, z0 = 0.002 + idx * 0.0005 + (sticker ? 0.0002 : 0), rot = -(sticker ? (pos.r || 0) * .6 + (s.act === 'juego' ? 2 : -3) : pos.r) * Math.PI / 180;
    sh.position.set(px + size * .035, py - size * .06, z0 - 0.0006); rg.position.set(px, py, z0 + 0.001);
    mesh.position.set(px, py, z0); mesh.rotation.z = rot;
    mesh.userData = { rot: rot, t0: 0, i: nuevos, mats: mats, marca: s.marca, key: s.key, sh: sh, shM: shM, rg: rg, rgM: rgM, x: px, y: py, z0: z0, fin: listo, hit: false, size: size };
    if (listo) { mesh.scale.set(1, 1, 1); shM.opacity = .42; } else { mesh.scale.set(0.001, 0.001, 1); mesh.userData.t0 = performance.now(); nuevos++; mats.forEach(function (q) { q[0].opacity = 0; }); }
    group.add(sh); group.add(rg); group.add(mesh); stamps.push(mesh);
  });
  return nuevos;
}
function ease(x) { return 1 - Math.pow(1 - x, 3); }
var cam3 = null, forzado = false, seen = {}, fired = {}, found = false, HOVER = 750, TOTAL = 1500, RETRASO = 450;
/* animación de pegado: el sticker llega desde la cámara girado y grande, se estampa en su lugar con un golpe,
   rebota levemente y deja una onda; luego queda fijo (se marca como pegado y no se anima nunca más). */
function frame(now) {
  if (forzado && anchor0 && cam3) { var z = 900, sc0 = 2 * z / cam3.projectionMatrix.elements[0] * .8; anchor0.group.visible = true; anchor0.group.matrix.makeScale(sc0, sc0, sc0).setPosition(0, 0, -z); }
  Object.keys(seen).forEach(function (k) { if (seen[k] && !fired[k] && now - seen[k] >= (C.STICKER_MS || 1000)) { fired[k] = true; opts.onSticker && opts.onSticker(C.STICKERS[k]); } });
  stamps.forEach(function (m) {
    var d = m.userData; if (d.fin || !d.t0) return;
    var t = now - d.t0 - 350 - d.i * RETRASO;
    if (t < 0) { m.scale.set(.001, .001, 1); return; }
    var fade = Math.min(1, t / 180), p = Math.min(1, t / HOVER), q = p * p * p;
    var sc = 1 + (1 - q) * .75, z = d.z0 + (1 - q) * .32, tilt = (1 - q) * .75, rz = d.rot + (1 - q) * -.5;
    if (t >= HOVER) {
      var u = Math.min(1, (t - HOVER) / 320); sc = 1 + Math.sin(u * Math.PI) * .12 * (1 - u * .4); z = d.z0; tilt = 0; rz = d.rot;
      if (!d.hit) { d.hit = true; opts.onImpacto && opts.onImpacto(d.key); }
      var r = Math.min(1, (t - HOVER) / 480), rs = 1 + ease(r) * .9;
      d.rg.scale.set(rs, rs, 1); d.rgM.opacity = .85 * (1 - r);
    }
    m.scale.set(sc, sc, 1); m.position.z = z; m.rotation.set(tilt, 0, rz);
    d.mats.forEach(function (q2) { q2[0].opacity = q2[1] * fade; });
    var sp = 1 + (1 - q) * .6; d.sh.scale.set(sp, sp, 1); d.shM.opacity = .42 * q * fade;
    if (t >= TOTAL) { d.fin = true; d.shM.opacity = .42; d.rgM.opacity = 0; d.sh.scale.set(1, 1, 1); m.position.z = d.z0; m.rotation.set(0, 0, d.rot); m.scale.set(1, 1, 1); opts.onPegado && opts.onPegado(d.key, d.marca); }
  });
}

window.PV_MIND = {
  start: function (container, o) {
    opts = o; var P = C.PAGINA;
    mind = new MindARThree({ container: container, imageTargetSrc: P.mind, uiLoading: 'no', uiScanning: 'no', uiError: 'no', maxTrack: 4, warmupTolerance: 4, missTolerance: 8, filterMinCF: .0008, filterBeta: 1000 });
    var r = mind.renderer, scene = mind.scene, camera = mind.camera; cam3 = camera;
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
  resize: function () { if (mind) mind.resize(); },
  activo: function () { return running; }
};
window.dispatchEvent(new Event('pv-mind-ready'));
