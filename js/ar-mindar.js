/* Realidad aumentada con MindAR: la ilustración de la página del pasaporte es el marcador (sin QR).
   Los sellos conseguidos se proyectan sobre la hoja, sin casillas. */
import * as THREE from 'three';
import { MindARThree } from './vendor/mindar/mindar-image-three.prod.js?v=43';

var anchor0 = null, C = window.PV, ST = window.PV_STAMP, mind = null, running = false, stamps = [], group = null, opts = null, texCache = {};

function tex(it) {
  if (it.tipo !== 'sticker') { /* sello de tinta dibujado en un canvas (con la fecha real) */
    var ks = it.key + '|ink|' + (it.fecha || ''); if (texCache[ks]) return texCache[ks];
    var ts = new THREE.CanvasTexture(ST.ink(it.marca, it.fecha)); ts.encoding = THREE.sRGBEncoding; ts.anisotropy = 4; texCache[ks] = ts; return ts;
  }
  var u = 'img/stickers/' + it.marca + '-' + it.act + '.png?v=' + C.VERSION, k = it.key + '|' + u;
  if (texCache[k]) return texCache[k];
  var t = new THREE.TextureLoader().load(u); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; texCache[k] = t; return t;
}
/* brillo: una franja de luz con tono de holograma que cruza el sticker de vez en cuando (solo sobre las zonas opacas) */
var SHEEN_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
var SHEEN_F = 'uniform sampler2D map; uniform float time; uniform float phase; uniform float k; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); float d = vUv.x * .75 + (1. - vUv.y) * .65; float t = fract(time * .24 + phase); float pos = t * 3.4 - .95; float b = smoothstep(.17, .0, abs(d - pos)); vec3 rb = .55 + .45 * cos(6.2832 * (d * 1.2 + vec3(0., .33, .67) + time * .1)); vec3 col = mix(vec3(1.), rb, .5); gl_FragColor = vec4(col, c.a * b * k); }';
var splatTex = {};
function splat(m) { if (!splatTex[m]) { var t = new THREE.CanvasTexture(ST.splat(m)); t.encoding = THREE.sRGBEncoding; splatTex[m] = t; } return splatTex[m]; }
var softTex = null;
function soft() { /* sombra suave (degradado radial) */
  if (softTex) return softTex; var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 14, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,18,30,.95)'); g.addColorStop(.62, 'rgba(20,18,30,.55)'); g.addColorStop(1, 'rgba(20,18,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); softTex = new THREE.CanvasTexture(c); return softTex;
}
function build() {
  while (group.children.length) group.remove(group.children[0]);
  stamps = [];
  var P = C.PAGINA, asp = P.alto / P.ancho, list = opts.items(), nuevos = 0, nIdx = 0, ahora = performance.now(), ids = C.MARCAS.map(function (m) { return m.id; });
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
    var rgM = sticker ? new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }) : new THREE.MeshBasicMaterial({ map: splat(s.marca), transparent: true, opacity: 0, depthWrite: false });
    var rg = new THREE.Mesh(sticker ? new THREE.RingGeometry(size * .5, size * .56, 56) : new THREE.PlaneGeometry(size * 1.5, size * 1.5), rgM);
    var shnM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: mat.map }, time: { value: 0 }, phase: { value: (nIdx++ * .137) % 1 }, k: { value: sticker ? .95 : .3 } }, vertexShader: SHEEN_V, fragmentShader: SHEEN_F });
    var shn = new THREE.Mesh(new THREE.PlaneGeometry(size, size), shnM); shn.position.z = 0.0011; shn.visible = false; mesh.add(shn);
    var px = pos.x - 0.5 + off.dx, py = (0.5 - pos.y) * asp + off.dy, z0 = 0.002 + idx * 0.0005 + (sticker ? 0.0002 : 0), rot = -(sticker ? (pos.r || 0) * .6 + (s.act === 'juego' ? 2 : -3) : pos.r) * Math.PI / 180;
    sh.position.set(px + size * .035, py - size * .06, z0 - 0.0006); rg.position.set(px, py, z0 + 0.001);
    mesh.position.set(px, py, z0); mesh.rotation.z = rot;
    mesh.userData = { rot: rot, t0: 0, i: nuevos, mats: mats, marca: s.marca, key: s.key, sh: sh, shM: shM, rg: rg, rgM: rgM, x: px, y: py, z0: z0, fin: listo, hit: false, size: size, estampa: !sticker, shn: shn, shnM: shnM, pulse: 0 };
    if (listo) { mesh.scale.set(1, 1, 1); shM.opacity = sticker ? .42 : .18; shn.visible = true; mesh.userData.pulse = ahora + 200 + nIdx * 120; } else { mesh.scale.set(0.001, 0.001, 1); mesh.userData.t0 = performance.now(); nuevos++; mats.forEach(function (q) { q[0].opacity = 0; }); }
    group.add(sh); group.add(rg); group.add(mesh); stamps.push(mesh);
  });
  return nuevos;
}
function ease(x) { return 1 - Math.pow(1 - x, 3); }
var cam3 = null, forzado = false, found = false, HOVER = 750, TOTAL = 1500, RETRASO = 450;
/* animación de pegado: el sticker llega desde la cámara girado y grande, se estampa en su lugar con un golpe,
   rebota levemente y deja una onda; luego queda fijo (se marca como pegado y no se anima nunca más). */
function frame(now) {
  if (forzado && anchor0 && cam3) { var z = 900, sc0 = 2 * z / cam3.projectionMatrix.elements[0] * .8; anchor0.group.visible = true; anchor0.group.matrix.makeScale(sc0, sc0, sc0).setPosition(0, 0, -z); }
  stamps.forEach(function (m) {
    var d = m.userData; d.shnM.uniforms.time.value = now / 1000;
    if (d.fin) {
      d.shn.visible = true;
      if (d.pulse) { /* al volver a ver la página: un pequeño latido de cada sello y sticker */
        var pt = now - d.pulse;
        if (pt >= 0 && pt < 560) { var u0 = pt / 560, kk = 1 + Math.sin(u0 * Math.PI) * (d.estampa ? .07 : .1); m.scale.set(kk, kk, 1); d.rg.scale.set(1 + u0 * .4, 1 + u0 * .4, 1); d.rgM.opacity = (d.estampa ? .55 : .6) * (1 - u0); }
        else if (pt >= 560) { d.pulse = 0; m.scale.set(1, 1, 1); d.rgM.opacity = 0; d.rg.scale.set(1, 1, 1); }
      }
      return;
    }
    if (!d.t0) return;
    var t = now - d.t0 - 350 - d.i * RETRASO;
    if (t < 0) { m.scale.set(.001, .001, 1); return; }
    var HV = d.estampa ? 560 : HOVER, fade = Math.min(1, t / 160), p = Math.min(1, t / HV), q = p * p * p, sx, sy;
    var sc = 1 + (1 - q) * (d.estampa ? 1.15 : .75), zz = d.z0 + (1 - q) * .32, tilt = (1 - q) * (d.estampa ? .45 : .75), rz = d.rot + (1 - q) * (d.estampa ? -.3 : -.5);
    sx = sy = sc;
    if (t >= HV) {
      var u = Math.min(1, (t - HV) / (d.estampa ? 380 : 320)); zz = d.z0; tilt = 0; rz = d.rot;
      if (d.estampa) { var sq = Math.sin(u * Math.PI) * (1 - u * .3); sx = 1 + sq * .1; sy = 1 - sq * .07; } else { sx = sy = 1 + Math.sin(u * Math.PI) * .12 * (1 - u * .4); }
      if (!d.hit) { d.hit = true; opts.onImpacto && opts.onImpacto(d.key); }
      var r = Math.min(1, (t - HV) / (d.estampa ? 700 : 480)), rs = d.estampa ? .85 + ease(r) * .55 : 1 + ease(r) * .9;
      d.rg.scale.set(rs, rs, 1); d.rgM.opacity = (d.estampa ? .95 : .85) * (1 - r);
    }
    m.scale.set(sx, sy, 1); m.position.z = zz; m.rotation.set(tilt, 0, rz);
    d.mats.forEach(function (q2) { q2[0].opacity = q2[1] * fade; });
    var sp = 1 + (1 - q) * .6, sh0 = d.estampa ? .18 : .42; d.sh.scale.set(sp, sp, 1); d.shM.opacity = (d.estampa ? .5 : .42) * q * fade * (t >= HV ? 1 - (d.estampa ? .6 : 0) * Math.min(1, (t - HV) / 300) : 1);
    if (t >= TOTAL) { d.fin = true; d.shM.opacity = sh0; d.rgM.opacity = 0; d.sh.scale.set(1, 1, 1); m.position.z = d.z0; m.rotation.set(0, 0, d.rot); m.scale.set(1, 1, 1); opts.onPegado && opts.onPegado(d.key, d.marca); }
  });
}
/* el seguimiento llega ~15-30 veces por segundo; aquí se interpola a la velocidad de la pantalla para que los sellos sigan la hoja sin saltos */
var SUAV_MIN = 7, SUAV_MAX = 40, SUAV_K = 900, sm = { ok: false, mine: null, p: null, q: null, s: null, tp: null, tq: null, ts: null };
function suavizar(dt) {
  var g = anchor0 && anchor0.group; if (!g || forzado) return;
  if (!sm.p) { sm.mine = new THREE.Matrix4(); sm.p = new THREE.Vector3(); sm.q = new THREE.Quaternion(); sm.s = new THREE.Vector3(); sm.tp = new THREE.Vector3(); sm.tq = new THREE.Quaternion(); sm.ts = new THREE.Vector3(); }
  if (!g.visible) { sm.ok = false; return; }
  if (g.matrix !== sm.mine) { g.matrix.decompose(sm.tp, sm.tq, sm.ts); if (!sm.ok) { sm.p.copy(sm.tp); sm.q.copy(sm.tq); sm.s.copy(sm.ts); sm.ok = true; } }
  else if (!sm.ok) return;
  /* suavizado adaptativo: con la hoja quieta o casi quieta se filtra fuerte (no tirita), si se mueve rapido se sigue casi sin retraso */
  var d = sm.p.distanceTo(sm.tp) / Math.max(1e-6, sm.s.x), k = Math.min(SUAV_MAX, SUAV_MIN + SUAV_K * d);
  var a = 1 - Math.exp(-dt * k); sm.p.lerp(sm.tp, a); sm.q.slerp(sm.tq, a); sm.s.lerp(sm.ts, a);
  sm.mine.compose(sm.p, sm.q, sm.s); g.matrix = sm.mine;
}

window.PV_MIND = {
  start: function (container, o) {
    opts = o; var P = C.PAGINA;
    mind = new MindARThree({ container: container, imageTargetSrc: P.mind, uiLoading: 'no', uiScanning: 'no', uiError: 'no', maxTrack: 1, warmupTolerance: 3, missTolerance: 8, filterMinCF: .002, filterBeta: 1000 });
    var r = mind.renderer, scene = mind.scene, camera = mind.camera; cam3 = camera;
    group = new THREE.Group();
    var anchor = mind.addAnchor(0); anchor0 = anchor; anchor.group.add(group);
    anchor.onTargetFound = function () { found = true; PV_MIND.refresh(); };
    anchor.onTargetLost = function () { found = false; o.onLost && o.onLost(); };
    return mind.start().then(function () {
      running = true;
      var tPrev = performance.now(); sm.ok = false; r.setAnimationLoop(function () { var now = performance.now(), dt = Math.min(.1, (now - tPrev) / 1000); tPrev = now; frame(now); suavizar(dt); r.render(scene, camera); });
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
  /* solo para pruebas: posicion en pantalla (px) del origen del pasaporte, para medir cuanto tirita */
  _pose: function () { var g = anchor0 && anchor0.group; if (!g || !g.visible || !cam3) return null; var v = new THREE.Vector3(0, 0, 0).applyMatrix4(g.matrix); v.project(cam3); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; },
  resize: function () { if (mind) mind.resize(); },
  activo: function () { return running; }
};
window.dispatchEvent(new Event('pv-mind-ready'));
