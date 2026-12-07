/* Realidad aumentada con MindAR: la ilustración de la página del pasaporte es el marcador (sin QR).
   Los sellos conseguidos se proyectan sobre la hoja, sin casillas. */
import * as THREE from 'three';
import { MindARThree } from './vendor/mindar/mindar-image-three.prod.js';

var C = window.PV, ST = window.PV_STAMP, mind = null, running = false, stamps = [], group = null, opts = null, texCache = {};

function tex(marca, fecha) {
  var k = marca + fecha; if (texCache[k] && texCache[k].src === ST.url(marca, fecha)) return texCache[k].t;
  var u = ST.url(marca, fecha), t = new THREE.TextureLoader().load(u);
  t.encoding = THREE.sRGBEncoding; texCache[k] = { t: t, src: u }; return t;
}
function build() {
  while (group.children.length) group.remove(group.children[0]);
  stamps = [];
  var P = C.PAGINA, asp = P.alto / P.ancho, list = opts.sellos();
  list.forEach(function (s, i) {
    var pos = P.sellos[C.MARCAS.map(function (m) { return m.id; }).indexOf(s.marca)]; if (!pos) return;
    var size = P.tamano, mesh = new THREE.Group(), mats = [];
    if (P.fondoSello !== false) { var dm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .88, depthWrite: false }); var disc = new THREE.Mesh(new THREE.CircleGeometry(size * .5, 48), dm); mesh.add(disc); mats.push([dm, .88]); }
    var mat = new THREE.MeshBasicMaterial({ map: tex(s.marca, s.fecha), transparent: true, opacity: 1, depthWrite: false });
    var pl = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat); pl.position.z = 0.0005; mesh.add(pl); mats.push([mat, 1]);
    mesh.position.set(pos.x - 0.5, (0.5 - pos.y) * asp, 0.002 + i * 0.0005);
    mesh.rotation.z = -pos.r * Math.PI / 180;
    mesh.userData = { rot: mesh.rotation.z, t0: 0, i: i, mats: mats };
    mesh.scale.set(0.001, 0.001, 1); group.add(mesh); stamps.push(mesh);
  });
}
function ease(x) { return 1 - Math.pow(1 - x, 3); }
function frame(now) {
  stamps.forEach(function (m) {
    var d = m.userData; if (!d.t0) return;
    var a = Math.min(1, Math.max(0, (now - d.t0 - d.i * 220) / 420));
    var s = a <= 0 ? .001 : 1 + (1 - ease(a)) * 1.5;
    m.scale.set(s, s, 1); d.mats.forEach(function (q) { q[0].opacity = q[1] * ease(a); }); m.rotation.z = d.rot + (1 - ease(a)) * -.4;
  });
}

window.PV_MIND = {
  start: function (container, o) {
    opts = o; var P = C.PAGINA;
    mind = new MindARThree({ container: container, imageTargetSrc: P.mind, uiLoading: 'no', uiScanning: 'no', uiError: 'no', maxTrack: 1, filterMinCF: .0005, filterBeta: 20 });
    var r = mind.renderer, scene = mind.scene, camera = mind.camera;
    group = new THREE.Group();
    var anchor = mind.addAnchor(0); anchor.group.add(group);
    anchor.onTargetFound = function () { build(); var n = performance.now(); stamps.forEach(function (m) { m.userData.t0 = n; }); o.onFound && o.onFound(stamps.length); };
    anchor.onTargetLost = function () { o.onLost && o.onLost(); };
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
  activo: function () { return running; }
};
window.dispatchEvent(new Event('pv-mind-ready'));
