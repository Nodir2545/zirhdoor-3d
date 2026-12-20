import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { DRAFT, TIERS, SIZES, MODELS as M, FACTORS, HANDLES, SMART, CONTACT, VIDEOS, LOCKING } from './data.js';

/* ================= umumiy ================= */
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = m => TIERS[m.tier];
const kind = m => m.double ? 'double' : 'single';
const isStd = (m, w, h) => SIZES[kind(m)].std.some(([a, b]) => a === w && b === h);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;

const AISLE = 3, WT = 0.25, HH = 3.6, F = 0.07, BOT = 0.02, GAP = 0.004, MAINFRAC = 0.68;
const Z0 = 5, Z1 = -48, LAB_GLASS = -38, LAB_DOOR = -43;

const st = {
  cur: 0, mode: 'intro', filter: 'all', lsel: 0, side: 'out', exp: false, factor: null, tour: false, hd: !MOBILE,
  sizes: M.map(m => SIZES[kind(m)].std[SIZES[kind(m)].def].slice()), mirror: M.map(() => false)
};
if (!DRAFT) $('draft').remove();
if (MOBILE) document.body.classList.add('touch');

/* ================= renderer / sahna ================= */
const host = $('view');
const R = new THREE.WebGLRenderer({ antialias: !MOBILE, powerPreference: 'high-performance', preserveDrawingBuffer: true });
R.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 2));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
host.appendChild(R.domElement);
const LR = new CSS2DRenderer(); LR.domElement.className = 'lbl'; host.appendChild(LR.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d0e10');
scene.fog = new THREE.Fog('#0d0e10', 14, 46);
const pm = new THREE.PMREMGenerator(R);
scene.environment = pm.fromScene(new RoomEnvironment(R), 0.04).texture;

const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 90);
cam.position.set(0, 1.75, 4.4);
const ctl = new OrbitControls(cam, R.domElement);
ctl.enableDamping = true; ctl.enablePan = false; ctl.target.set(0, 1.6, -10);
ctl.minDistance = 1.2; ctl.maxDistance = 6; ctl.maxPolarAngle = Math.PI * 0.56; ctl.enabled = false; ctl.rotateSpeed = 0.6;

const composer = new EffectComposer(R);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.35, 1.25);
composer.addPass(bloom); composer.addPass(new OutputPass());

/* chiroqlar */
const hemi = new THREE.HemisphereLight('#fff3e2', '#2a2622', 0); scene.add(hemi);
const fill = new THREE.DirectionalLight('#ffe9d2', 0); fill.position.set(0, 6, 6); scene.add(fill);
const spot = new THREE.SpotLight('#fff1dc', 0, 9, 0.62, 0.65, 1.4);
spot.castShadow = true; spot.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048); spot.shadow.bias = -0.0005; spot.shadow.radius = 3;
scene.add(spot, spot.target);
const roomLight = new THREE.PointLight('#ffc98a', 0, 6, 1.6); scene.add(roomLight);
const labLight = new THREE.DirectionalLight('#ffffff', 0); labLight.position.set(1.5, 5, LAB_GLASS + 1); labLight.target.position.set(0, 1, LAB_DOOR);
labLight.castShadow = true; labLight.shadow.mapSize.set(1024, 1024); Object.assign(labLight.shadow.camera, { left: -4, right: 4, top: 4, bottom: -1, near: 1, far: 14 });
scene.add(labLight, labLight.target);
const homeLight = new THREE.PointLight('#ffb870', 0, 7, 1.5); homeLight.position.set(-1, 2.4, LAB_DOOR - 2.6); scene.add(homeLight);

/* ================= teksturalar ================= */
const MAXA = R.capabilities.getMaxAnisotropy();
function ctex(w, h, draw, rep, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(...rep); t.anisotropy = MAXA; return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function speck(g, w, h, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } }
const tx = {
  terrazzo: ctex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#c9c5be'; g.fillRect(0, 0, w, h); speck(g, w, h, 30000, .06);
    for (let i = 0; i < 900; i++) { const c = ['#8d8a85', '#e8e5df', '#6f6c68', '#b0a89c', '#d9d4cb'][i % 5]; g.fillStyle = c; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(2, 7), rnd(2, 6), rnd(0, 3), 0, 7); g.fill(); }
    g.fillStyle = 'rgba(80,76,70,.35)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
  }, [3, 23]),
  micro: ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#2d3035'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const r = g.createRadialGradient(rnd(0, w), rnd(0, h), 1, rnd(0, w), rnd(0, h), rnd(30, 120)); r.addColorStop(0, 'rgba(255,255,255,.014)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
    speck(g, w, h, 20000, .05);
  }, [6, 2]),
  oak: ctex(512, 512, (g, w, h) => {
    const pw = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const off = (i % 2) * h / 6, v = rnd(-14, 14); g.fillStyle = `rgb(${170 + v},${122 + v},${78 + v})`; g.fillRect(i * pw, j * h / 3 + off, pw, h / 3);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(90,55,25,${rnd(.04, .14)})`; g.beginPath(); const x = i * pw + rnd(0, pw); g.moveTo(x, j * h / 3 + off); g.lineTo(x + rnd(-6, 6), (j + 1) * h / 3 + off); g.stroke(); }
      g.fillStyle = 'rgba(60,35,15,.5)'; g.fillRect(i * pw, j * h / 3 + off, 2, h / 3); g.fillRect(i * pw, j * h / 3 + off, pw, 2);
    }
  }, [2, 2]),
  plaster: ctex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d8'; g.fillRect(0, 0, w, h); speck(g, w, h, 6000, .04); }, [3, 2]),
  asphalt: ctex(512, 512, (g, w, h) => { g.fillStyle = '#3b3d40'; g.fillRect(0, 0, w, h); speck(g, w, h, 40000, .18); }, [4, 4]),
  powder: ctex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, .16); }, [4, 8], false),
  wool: ctex(512, 512, (g, w, h) => { g.fillStyle = '#d6bf86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.strokeStyle = `rgba(${130 + rnd(0, 60)},${100 + rnd(0, 40)},40,${rnd(.15, .4)})`; g.beginPath(); const x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-15, 15), y + rnd(-5, 5), x + rnd(-20, 20), y + rnd(-4, 4)); g.stroke(); } }, [2, 4]),
  frost: ctex(512, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = rnd(0, w), y = rnd(0, h), l = rnd(10, 60); g.strokeStyle = `rgba(235,246,255,${rnd(.25, .7)})`; g.lineWidth = rnd(.5, 1.6); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + rnd(-.2, .2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(230,242,255,.05)'); gr.addColorStop(1, 'rgba(230,242,255,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, null),
  dot: ctex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }, null)
};
tx.frost.wrapS = tx.frost.wrapT = THREE.ClampToEdgeWrapping;

const loader = new THREE.TextureLoader(); const tcache = {};
let loadN = 0, loadDone = 0;
function img(name) {
  if (!tcache[name]) {
    loadN++;
    tcache[name] = loader.load(`tex/${name}`, () => { loadDone++; progress(); }, undefined, () => { loadDone++; progress(); });
    tcache[name].colorSpace = THREE.SRGBColorSpace; tcache[name].anisotropy = MAXA;
  }
  return tcache[name];
}
function progress() { const p = loadN ? loadDone / loadN : 1; $('bar').style.width = (p * 100).toFixed(0) + '%'; if (p >= 1) $('enter').disabled = false; }

const mat = {
  floor: new THREE.MeshStandardMaterial({ map: tx.terrazzo, color: '#b9b5ae', roughness: .3, metalness: 0, envMapIntensity: .35 }),
  wall: new THREE.MeshStandardMaterial({ map: tx.micro, roughness: .85, envMapIntensity: .25 }),
  ceil: new THREE.MeshStandardMaterial({ color: '#131416', roughness: .9 }),
  slat: new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: .7, envMapIntensity: .3 }),
  frame: new THREE.MeshStandardMaterial({ color: '#383c42', metalness: .55, roughness: .5, bumpMap: tx.powder, bumpScale: .6 }),
  edge: new THREE.MeshStandardMaterial({ color: '#2f3338', metalness: .5, roughness: .5, bumpMap: tx.powder, bumpScale: .4 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#0e0e0f', roughness: .9 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d3d6da', metalness: 1, roughness: .18 }),
  dark: new THREE.MeshStandardMaterial({ color: '#2a2d31', metalness: .85, roughness: .32 }),
  portal: new THREE.MeshStandardMaterial({ color: '#17181b', metalness: .6, roughness: .35 }),
  steel: new THREE.MeshStandardMaterial({ color: '#9aa1a9', metalness: .9, roughness: .38 }),
  steelD: new THREE.MeshStandardMaterial({ color: '#6d747c', metalness: .85, roughness: .42 }),
  wool: new THREE.MeshStandardMaterial({ map: tx.wool, roughness: 1 }),
  mdf: new THREE.MeshStandardMaterial({ color: '#b48a62', roughness: .85 }),
  roomFloor: new THREE.MeshLambertMaterial({ map: tx.oak, emissive: '#3a2410', emissiveIntensity: .35 }),
  roomCeil: new THREE.MeshLambertMaterial({ color: '#f3ede4', emissive: '#4a3a28', emissiveIntensity: .5 }),
  wood: new THREE.MeshStandardMaterial({ color: '#7a4f2c', roughness: .6 }),
  white: new THREE.MeshStandardMaterial({ color: '#f1eee8', roughness: .6 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#2f5d36', roughness: .7, side: THREE.DoubleSide }),
  pot: new THREE.MeshStandardMaterial({ color: '#6e6760', roughness: .8 }),
  glass: new THREE.MeshStandardMaterial({ color: '#b9d6e6', transparent: true, opacity: .12, roughness: .05, metalness: .1, depthWrite: false }),
  asphalt: new THREE.MeshStandardMaterial({ map: tx.asphalt, roughness: .75 }),
  fabric: new THREE.MeshStandardMaterial({ color: '#6f7b86', roughness: .95 }),
  rug: new THREE.MeshStandardMaterial({ color: '#a98d6e', roughness: 1 })
};
const led = (c, i = 3) => new THREE.MeshStandardMaterial({ color: '#000', emissive: c, emissiveIntensity: i });
const faceMat = name => { const m = new THREE.MeshStandardMaterial({ map: img(name + '.jpg'), roughness: .55, metalness: 0, envMapIntensity: .5 }); m.userData.tex = name; return m; };
/* yaqin ko'rish uchun yuqori aniqlikdagi teksturalar (faqat tanlangan eshikka) */
const hdCache = {};
function setHD(d, on) {
  if (!d) return;
  d.leaves.forEach(l => l.mats.slice(0, 2).forEach(m => {
    const n = m.userData.tex; if (!n) return;
    if (on) { if (!hdCache[n]) { hdCache[n] = loader.load(`tex/hd/${n}.jpg`, t => { if (m.userData.hd) { m.map = t; m.needsUpdate = true; } }); hdCache[n].colorSpace = THREE.SRGBColorSpace; hdCache[n].anisotropy = MAXA; }
      m.userData.hd = true; if (hdCache[n].image) { m.map = hdCache[n]; m.needsUpdate = true; } }
    else if (m.userData.hd) { m.userData.hd = false; m.map = img(n + '.jpg'); m.needsUpdate = true; }
  }));
}
function hdOnly(list) { const keep = new Set(); list.forEach(d => d && d.leaves.forEach(l => l.mats.slice(0, 2).forEach(m => m.userData.hd && keep.add(m.userData.tex)))); for (const k in hdCache) if (!keep.has(k)) { hdCache[k].dispose(); delete hdCache[k]; } }

function box(w, h, d, m, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
  const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o;
}
const at = (o, x, y, z) => (o.position.set(x, y, z), o);
function label(html, cls, cx = .5) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; const o = new CSS2DObject(d); o.center.set(cx, .5); return o; }
function showLabels(g, v) { g.visible = v; g.traverse(o => { if (o.isCSS2DObject) o.visible = v; }); }
function dispose(g) { if (!g) return; g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isCSS2DObject) o.element.remove(); }); g.parent && g.parent.remove(g); }

/* ================= eshik bloki ================= */
function leafDims(m, w, h) {
  const lw = w - 2 * F * 1000 - 2 * GAP * 1000, lh = h - F * 1000 - BOT * 1000 - 2 * GAP * 1000;
  if (!m.double) return { main: [lw, lh] };
  const s = lw - GAP * 1000, f = m.mainFrac || MAINFRAC; return { main: [s * f, lh], narrow: [s * (1 - f), lh] };
}
/* oldi tomoni lokal +z ga qaragan, quti oldi z=0 da */
function buildDoor(m, w, h, mirror, opt = {}) {
  const t = T(m), W = w / 1000, H = h / 1000, D = t.frameDepth / 1000, LT = t.leafThk / 1000;
  const g = new THREE.Group(), leaves = [], pick = [];
  const fz = -D / 2;
  g.add(at(box(F, H, D, mat.frame, .004), -W / 2 + F / 2, H / 2, fz), at(box(F, H, D, mat.frame, .004), W / 2 - F / 2, H / 2, fz),
    at(box(W, F, D, mat.frame, .004), 0, H - F / 2, fz), at(box(W - 2 * F, BOT, D, mat.frame, .002), 0, BOT / 2, fz));
  const iw = W - 2 * F, ih = H - F - BOT;
  for (let c = 0; c < t.contours; c++) {
    const z = -0.012 - (c + .5) * (Math.min(D, LT) - .02) / t.contours;
    g.add(at(box(.006, ih, .012, mat.rubber), -iw / 2 + .003, BOT + ih / 2, z), at(box(.006, ih, .012, mat.rubber), iw / 2 - .003, BOT + ih / 2, z), at(box(iw, .006, .012, mat.rubber), 0, H - F - .003, z));
  }
  const L = leafDims(m, w, h), lh = L.main[1] / 1000, y0 = BOT + GAP, p = m.id.replace('-', '');
  const mk = (lw, fN, bN, side, xEdge, nH, narrow) => {
    const piv = new THREE.Group(); piv.position.set(xEdge, 0, 0);
    const sgn = side === 'L' ? 1 : -1;
    const fm = faceMat(fN), bm = faceMat(bN), em = opt.xray ? mat.edge.clone() : mat.edge;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, LT), [em, em, em, em, fm, bm]);
    leaf.castShadow = leaf.receiveShadow = true; leaf.position.set(sgn * lw / 2, y0 + lh / 2, -LT / 2 - .003); piv.add(leaf);
    const rig = new THREE.Group(); piv.add(rig);
    const nb = narrow ? 3 : t.bolts;
    for (let k = 0; k < nb; k++) {
      const fy = narrow ? [.06, .5, .94][k] : .36 + k * (.32 / (nb - 1));
      const rg = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, narrow ? .02 : .05, 16), mat.chrome);
      rg.rotation.z = narrow && k !== 1 ? 0 : Math.PI / 2;
      if (narrow && k !== 1) rg.position.set(sgn * lw * .85, k === 0 ? y0 - .002 : y0 + lh + .002, -LT / 2);
      else rg.position.set(sgn * (lw - .02), y0 + lh * fy, -LT / 2);
      rig.add(rg);
    }
    const handles = [];
    if (m.hand && !narrow) {
      const [u, v] = m.hand, hx = sgn > 0 ? u * lw : -(1 - u) * lw, hy = y0 + (1 - v) * lh;
      for (const back of [false, true]) { const hd = makeHandle(m.handle, back ? sgn : -sgn); hd.position.set(hx, hy, back ? -LT - .003 : -.003); if (back) hd.rotation.y = Math.PI; piv.add(hd); handles.push(hd); }
    }
    let xr = null;
    if (opt.xray) {
      xr = new THREE.Group(); xr.visible = false; piv.add(xr);
      const nv = t.tier === 'premium' ? 4 : 3;
      for (let i = 0; i < nv; i++) xr.add(at(box(.02, lh - .04, LT * .7, mat.steelD), sgn * (.04 + i * (lw - .08) / (nv - 1)), y0 + lh / 2, -LT / 2));
      for (let i = 0; i < 3; i++) xr.add(at(box(lw - .08, .02, LT * .7, mat.steelD), sgn * lw / 2, y0 + .3 + i * (lh - .6) / 2, -LT / 2));
      xr.add(at(box(.035, .36, LT * .6, mat.steel), sgn * (lw - .07), y0 + lh * .45, -LT / 2));
      xr.add(at(box(.012, .3, .004, mat.chrome), sgn * (lw - .07), y0 + lh * .45, .003));
      fm.transparent = bm.transparent = em.transparent = true;
    }
    leaf.userData = { leafRef: null };
    const o = { piv, sgn, narrow, mesh: leaf, rig, xr, mats: [fm, bm, em], target: 0, t: 0, max: narrow ? 1.25 : 1.4, lw, handles, hang: 0 };
    leaf.userData.leafRef = o; pick.push(leaf); leaves.push(o); g.add(piv);
    const hm = m.hw === 'chrome' ? mat.chrome : mat.dark, fr = nH === 3 ? [.1, .5, .9] : [.1, .9];
    for (const f of fr) {
      const hg = new THREE.Mesh(new THREE.CylinderGeometry(.0095, .0095, .13, 20), hm); hg.castShadow = true;
      hg.position.set(xEdge - sgn * .004, y0 + lh * f, .006); g.add(hg);
    }
    return o;
  };
  const x0 = -W / 2 + F + GAP, x1 = W / 2 - F - GAP;
  if (!m.double) { m.hinge === 'L' ? mk(L.main[0] / 1000, p + '_f', p + '_b', 'L', x0, m.n) : mk(L.main[0] / 1000, p + '_f', p + '_b', 'R', x1, m.n); }
  else if (m.hinge === 'L') { mk(L.main[0] / 1000, p + '_f_main', p + '_b_main', 'L', x0, 2, false); mk(L.narrow[0] / 1000, p + '_f_narrow', p + '_b_narrow', 'R', x1, 2, true); }
  else { mk(L.main[0] / 1000, p + '_f_main', p + '_b_main', 'R', x1, 2, false); mk(L.narrow[0] / 1000, p + '_f_narrow', p + '_b_narrow', 'L', x0, 2, true); }
  g.scale.x = mirror ? -1 : 1;
  return { g, leaves, pick, W, H, LT, lh, y0, L };
}

/* ruchkalar: klassik (xrom, dumaloq rozetka) va hi-tech (qora mat, kvadrat rozetka) */
const hMat = { klassik: new THREE.MeshStandardMaterial({ color: '#d9dcdf', metalness: 1, roughness: .16 }), hitech: new THREE.MeshStandardMaterial({ color: '#1c1e21', metalness: .6, roughness: .38 }) };
function makeHandle(style, dir) {
  const g = new THREE.Group(), mm = hMat[style] || hMat.hitech, lev = new THREE.Group();
  if (style === 'klassik') { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .032, .012, 32), mm); r.rotation.x = Math.PI / 2; r.position.z = .006; g.add(r); }
  else g.add(at(box(.056, .056, .01, mm, .004), 0, 0, .005));
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .045, 16), mm); nk.rotation.x = Math.PI / 2; nk.position.z = .032; lev.add(nk);
  if (style === 'klassik') { const b = box(.13, .019, .016, mm, .007); b.position.set(dir * .062, -.004, .055); b.rotation.z = dir * -.08; lev.add(b); const e = new THREE.Mesh(new THREE.SphereGeometry(.012, 16, 10), mm); e.position.set(dir * .125, -.009, .055); lev.add(e); }
  else lev.add(at(box(.145, .018, .022, mm, .005), dir * .07, 0, .055));
  lev.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(lev); g.userData = { lev, dir }; return g;
}

/* qatlamlarga ajratilgan ko'rinish (lokal: oldi +z) */
function buildLayers(m, w, h) {
  const t = T(m), L = leafDims(m, w, h), lw = L.main[0] / 1000, lh = L.main[1] / 1000, p = m.id.replace('-', '');
  const fN = (m.double ? p + '_f_main' : p + '_f'), bN = (m.double ? p + '_b_main' : p + '_b');
  const G = new THREE.Group(), layers = [];
  const face = (d, a, b) => { const o = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, d), [mat.mdf, mat.mdf, mat.mdf, mat.mdf, a, b]); o.castShadow = true; return o; };
  const meta = [];
  const add = (name, sub, obj, mm, key, color) => {
    const i = layers.length;
    const bd = label(`${i + 1}`, 'lnum', .5); bd.position.set(lw / 2 - .1, lh / 2 - .12, .03); obj.add(bd);
    const ol = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(lw + .03, lh + .03)), new THREE.LineBasicMaterial({ color: '#ffd9a8', transparent: true, opacity: 0, depthTest: false, toneMapped: false }));
    ol.position.z = .02; ol.renderOrder = 4; obj.add(ol);
    obj.userData.info = { bd, ol, i, pop: 0 };
    meta.push({ name, sub, mm, key, color }); layers.push(obj); G.add(obj); };
  const thk = mm => Math.max(mm / 1000, .004);
  if (m.out.k === 'mdf') { add('Tashqi panel', `MDF ${m.out.mm} mm`, face(thk(m.out.mm), faceMat(fN), mat.mdf), m.out.mm, 'panel', '#8b6a4a'); add('Tashqi po‘lat list', `${t.steelOut} mm sovuq prokat`, face(thk(t.steelOut * 2), mat.steel, mat.steel), t.steelOut, 'steel', '#8a929b'); }
  else add('Tashqi po‘lat list + bo‘yoq', `${t.steelOut} mm, kukunli bo‘yoq`, face(thk(t.steelOut * 2), faceMat(fN), mat.steel), t.steelOut, 'steelp', '#8a929b');
  const rk = new THREE.Group(), isP = m.tier === 'premium', nV = isP ? 4 : 3, nH = isP ? 3 : 2;
  for (let i = 0; i < nV; i++) rk.add(at(box(.02, lh - .02, .04, mat.steelD, .002), -lw / 2 + .03 + i * (lw - .06) / (nV - 1), 0, 0));
  for (let i = 0; i < nH; i++) rk.add(at(box(lw - .06, .02, .032, mat.steelD, .002), 0, -lh / 2 + .25 + i * (lh - .5) / (nH - 1), 0));
  const ls = m.hinge === 'L' ? 1 : -1; rk.add(at(box(.03, .32, .06, mat.steel, .003), ls * (lw / 2 - .06), -lh * .02, 0));
  for (let k = 0; k < t.bolts; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .07, 14), mat.chrome); r.rotation.z = Math.PI / 2; r.position.set(ls * (lw / 2 - .01), -lh * .12 + k * lh * .32 / (t.bolts - 1), 0); rk.add(r); }
  add('Karkas va qulf bloki', `${t.ribs}; ${t.bolts} ta rigel`, rk, 0, 'frame', '#5d646c');
  add('To‘ldirgich', t.filler, box(lw - .07, lh - .06, Math.max(.03, (t.leafThk - 40) / 1000 * .6), mat.wool, .004), Math.max(10, t.leafThk - (m.out.k === 'mdf' ? m.out.mm : 0) - m.inn.mm - t.steelOut - t.steelIn), 'fill', '#d6bf86');
  const sg = new THREE.Group();
  for (let c = 0; c < t.contours; c++) { const k = .012 * c, a = lw - .02 - 2 * k, b = lh - .02 - 2 * k; for (const [x, y, sw, sh] of [[0, b / 2, a, .008], [0, -b / 2, a, .008], [a / 2, 0, .008, b], [-a / 2, 0, .008, b]]) sg.add(at(box(sw, sh, .01, mat.rubber), x, y, c * .012)); }
  add('Zichlagich (rezina)', t.seal, sg, 0, 'seal', '#222');
  add('Ichki po‘lat list', `${t.steelIn} mm sovuq prokat`, face(thk(t.steelIn * 2), mat.steel, mat.steel), t.steelIn, 'steelin', '#8a929b');
  add('Ichki panel', `MDF ${m.inn.mm} mm`, face(thk(m.inn.mm), mat.mdf, faceMat(bN)), m.inn.mm, 'inner', '#e9e2d6');
  G.userData.layers = layers; G.userData.meta = meta; G.userData.lh = lh; G.userData.lw = lw; return G;
}
function layoutLayers(G, k) {
  /* qatlamlar mijozga nisbatan diagonal: tashqi qatlam oldinda-chapda, ichkisi orqada-o'ngda.
     Tanlangan qatlam oldinga chiqib, sariq ramka bilan ajralib turadi */
  const ls = G.userData.layers, n = ls.length;
  ls.forEach((o, i) => {
    const f = o.userData.info; f.pop += ((st.lsel === i && k > .7 ? 1 : 0) - f.pop) * .14;
    o.position.x = (i - (n - 1) / 2) * .36 * k - f.pop * .12; o.position.z = (n - 1 - i) * (.012 + .26 * k) + .3 * k + f.pop * .55; o.position.y = f.pop * .05;
    o.rotation.y = -.42 * k + f.pop * .18;
    f.bd.visible = k > .7; f.bd.element.classList.toggle('on', st.lsel === i); f.ol.material.opacity = f.pop;
  });
}
const LROLE = {
  panel: 'Eshikning yuzi: rang, naqsh va dizayn. Chizilish va namlikdan himoya qiladi.',
  steelp: 'Asosiy zirh va eshik yuzi birga: zarba va buzishga qarshi birinchi to‘siq, kukunli bo‘yoq zangdan saqlaydi.',
  steel: 'Asosiy zirh: zarba, lom va buzishga qarshi birinchi to‘siq.',
  frame: 'Eshikni qiyshaymasdan ushlab turadi. Ichida qulf bloki va qutiga kiradigan rigellar joylashgan.',
  fill: 'Issiqlik va tovushni ushlab qoladi: qishda issiq, yozda salqin, ko‘cha shovqini kirmaydi.',
  seal: 'Tirqishlarni yopadi: sovuq havo, chang, hid va shovqin ichkariga kirmaydi.',
  steelin: 'Ikkinchi metall qatlam: eshikka qattiqlik beradi, ichki tomonni mustahkamlaydi.',
  inner: 'Uy ichidan ko‘rinadigan tomon: dahliz interyeriga mos bezak.'
};
/* ichki tuzilish paneli (infografika) */
let layTimer = null;
function laySelect(i, user) {
  if (!layersG) return; const meta = layersG.userData.meta, n = meta.length; st.lsel = (i + n) % n;
  if (user) { clearInterval(layTimer); layTimer = null; }
  const m = M[st.cur], t = T(m), it = meta[st.lsel];
  $('laylist').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-current', k === st.lsel); if (k === st.lsel) b.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); });
  $('laybar').querySelectorAll('i').forEach((b, k) => b.classList.toggle('on', k === st.lsel));
  $('laycard').innerHTML = `<span class="ln">${st.lsel + 1}</span><div><b>${esc(it.name)}</b><small>${esc(it.sub)}</small><p>${esc(LROLE[it.key] || '')}</p></div>`;
  $('laycount').textContent = `${st.lsel + 1} / ${n}`;
}
function layOpen() {
  const meta = layersG.userData.meta, t = T(M[st.cur]);
  $('laythk').textContent = `Tavaqa qalinligi ${t.leafThk} mm · ${meta.length} qatlam`;
  const tot = meta.reduce((a, x) => a + Math.max(x.mm, 3), 0);
  $('laybar').innerHTML = meta.map((x, k) => `<i style="flex:${Math.max(x.mm, 3) / tot};background:${x.color}" title="${esc(x.name)}" data-k="${k}"><em>${k + 1}</em></i>`).join('');
  $('laylist').innerHTML = meta.map((x, k) => `<li><button data-k="${k}"><span class="ln" style="--c:${x.color}">${k + 1}</span><span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><em>${esc(LROLE[x.key] || '')}</em></span></button></li>`).join('');
  $('lay').hidden = false; document.body.classList.add('inexp'); $('lower').classList.remove('on');
  laySelect(0); clearInterval(layTimer); let k = 0;
  layTimer = setInterval(() => { if (!st.exp) { clearInterval(layTimer); return; } k++; if (k >= meta.length) { clearInterval(layTimer); layTimer = null; return; } laySelect(k); }, 3200);
}
function layClose() { $('lay').hidden = true; document.body.classList.remove('inexp'); clearInterval(layTimer); layTimer = null; }
$('laylist').addEventListener('click', e => { const b = e.target.closest('button'); if (b) laySelect(+b.dataset.k, true); });
$('laybar').addEventListener('click', e => { const b = e.target.closest('i'); if (b) laySelect(+b.dataset.k, true); });
$('layp').onclick = () => laySelect(st.lsel - 1, true); $('layn').onclick = () => laySelect(st.lsel + 1, true);
$('layx').onclick = () => toggleExp(false);

/* ================= showroom ================= */
const world = new THREE.Group(); scene.add(world);
const bays = [];
function bayBase(i) { const left = i % 2 === 0, z = -1.6 - i * 3.2; return { left, z, x: left ? -AISLE : AISLE, rot: left ? Math.PI / 2 : -Math.PI / 2, n: new THREE.Vector3(left ? 1 : -1, 0, 0) }; }
const toWorld = (b, v) => v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), b.rot).add(new THREE.Vector3(b.x, 0, b.z));

function signTex(lines, w = 1024, h = 256, bg = '#111214') {
  return ctex(w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    lines.forEach(([txt, size, color, weight, y]) => { g.fillStyle = color; g.font = `${weight || 700} ${size}px Montserrat, Inter, sans-serif`; g.textBaseline = 'middle'; g.fillText(txt, 40, y); });
  }, null);
}
const ledMats = [], FLOORS = {};
function buildHall() {
  const L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * AISLE, L), mat.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zc); fl.receiveShadow = true; world.add(fl); FLOORS.hall = fl;
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(2 * AISLE + .6, L), mat.ceil); ce.rotation.x = Math.PI / 2; ce.position.set(0, HH, zc); world.add(ce);
  // yog'och reykalar
  const n = Math.floor((Z0 - LAB_GLASS) / .16), sg = new THREE.BoxGeometry(2 * AISLE - .4, .09, .05), im = new THREE.InstancedMesh(sg, mat.slat, n), mm = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { mm.makeTranslation(0, HH - .05, Z0 - .2 - i * .16); im.setMatrixAt(i, mm); } world.add(im);
  // LED chiziqlar (ketma-ket yonadi)
  for (let z = Z0 - .5; z > Z1 + 1; z -= 3.5) for (const x of [-1.7, 1.7]) {
    const m = led('#fff2df', 0); m.userData.z = z; ledMats.push(m);
    world.add(at(new THREE.Mesh(new THREE.BoxGeometry(.05, .02, 3.1), m), x, HH - .12, z - 1.6));
    if (x < 0 && z - 3.2 > LAB_GLASS) { const fm = led('#ffd9a8', 0); fm.userData.z = z; fm.userData.floor = 1; ledMats.push(fm); world.add(at(new THREE.Mesh(new THREE.BoxGeometry(.03, .004, 1.4), fm), 0, .002, z - 1.6)); }
  }
  // kirish: vitrina va qabulxona
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(2 * AISLE, HH), mat.glass); gw.position.set(0, HH / 2, Z0); gw.rotation.y = Math.PI; world.add(gw);
  for (const x of [-AISLE, -1, 1, AISLE]) world.add(at(box(.06, HH, .08, mat.portal), x, HH / 2, Z0));
  const night = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ map: ctex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1220'); gr.addColorStop(.7, '#1d2a3d'); gr.addColorStop(1, '#2b2a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,${200 + rnd(0, 55)},150,${rnd(.2, .7)})`; g.beginPath(); g.arc(rnd(0, w), rnd(h * .55, h * .8), rnd(1, 3), 0, 7); g.fill(); } }, null), fog: false }));
  night.position.set(0, 4, Z0 + 9); night.rotation.y = Math.PI; world.add(night);
  const desk = box(2.2, 1.05, .7, mat.portal, .02); at(desk, -1.3, .525, 3.3); world.add(desk);
  world.add(at(box(2.2, .04, .74, mat.slat, .01), -1.3, 1.07, 3.3));
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(.7, .55), new THREE.MeshStandardMaterial({ map: img('logo_w.png'), transparent: true, emissive: '#ffffff', emissiveMap: img('logo_w.png'), emissiveIntensity: .8, color: '#000' }));
  lg.position.set(-1.3, .55, 3.3 - .352); lg.rotation.y = Math.PI; world.add(lg);
  // oxirgi devor logotipi
  const big = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.52), new THREE.MeshStandardMaterial({ map: img('logo_w.png'), transparent: true, emissive: '#ffffff', emissiveMap: img('logo_w.png'), emissiveIntensity: 1.0, color: '#000' }));
  big.position.set(0, 2.2, Z1 + .02); world.add(big);
  world.add(at(box(2 * AISLE, HH, WT, mat.wall), 0, HH / 2, Z1 - WT / 2));
  // skameykalar va o'simliklar
  for (const z of [-5.6, -18.4, -31.2]) { world.add(at(box(1.8, .42, .5, mat.slat, .03), 0, .45, z)); world.add(at(box(.08, .42, .44, mat.portal), -.8, .21, z), at(box(.08, .42, .44, mat.portal), .8, .21, z)); }
  for (let i = 0; i < 10; i++) plant(i % 2 === 0 ? -AISLE + .45 : AISLE - .45, -4.8 - i * 3.2);
  plant(1.6, 3.6); plant(-2.6, 2.4);
}
function plant(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(at(box(.42, .55, .42, mat.pot, .05), 0, .275, 0));
  const lg = new THREE.SphereGeometry(.5, 8, 6);
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(lg, mat.leaf); l.scale.set(.07, .5, .2); const a = i / 14 * Math.PI * 2; l.position.set(Math.cos(a) * .12, .85 + rnd(0, .25), Math.sin(a) * .12); l.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); l.castShadow = true; g.add(l); }
  world.add(g);
}
let sideWalls = [];
function buildSideWalls() {
  sideWalls.forEach(dispose); sideWalls = [];
  for (const left of [true, false]) {
    const G = new THREE.Group(); const x = (left ? -1 : 1) * (AISLE + WT / 2);
    const ops = bays.filter(b => b.base.left === left).map(b => [b.base.z, st.sizes[b.i][0] / 1000, st.sizes[b.i][1] / 1000]).sort((a, b) => b[0] - a[0]);
    let z = Z0;
    const seg = (za, zb) => { if (za - zb > .001) G.add(at(box(WT, HH, za - zb, mat.wall), x, HH / 2, (za + zb) / 2)); };
    for (const [zc, w, h] of ops) { seg(z, zc + w / 2); G.add(at(box(WT, HH - h, w, mat.wall), x, h + (HH - h) / 2, zc)); z = zc - w / 2; }
    seg(z, Z1);
    world.add(G); sideWalls.push(G);
  }
}
function buildBay(i) {
  const m = M[i], b = bays[i] || (bays[i] = { i, base: bayBase(i) }); const base = b.base;
  dispose(b.g);
  const [w, h] = st.sizes[i], W = w / 1000, H = h / 1000;
  const g = new THREE.Group(); g.position.set(base.x, 0, base.z); g.rotation.y = base.rot; world.add(g); b.g = g;
  const d = buildDoor(m, w, h, st.mirror[i]); g.add(d.g); b.door = d;
  // portal ramka va LED
  const pw = .16, pd = .08;
  g.add(at(box(pw, H + pw, pd, mat.portal, .01), -W / 2 - pw / 2, (H + pw) / 2, pd / 2), at(box(pw, H + pw, pd, mat.portal, .01), W / 2 + pw / 2, (H + pw) / 2, pd / 2), at(box(W + 2 * pw, pw, pd, mat.portal, .01), 0, H + pw / 2, pd / 2));
  const lm = led('#ffd6a6', .55);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(.007, H, .006), lm), -W / 2 - .02, H / 2, pd + .002), at(new THREE.Mesh(new THREE.BoxGeometry(.007, H, .006), lm), W / 2 + .02, H / 2, pd + .002), at(new THREE.Mesh(new THREE.BoxGeometry(W + .05, .007, .006), lm), 0, H + .02, pd + .002));
  // nom tablosi
  const t = T(m);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .3), new THREE.MeshStandardMaterial({ map: signTex([[m.name, 92, '#ffffff', 800, 100], [`${t.label} · ${HANDLES[m.handle].label} · po‘lat ${t.steelOut} mm`, 50, '#9fd0f2', 500, 200]]), emissive: '#ffffff', emissiveIntensity: .22, emissiveMap: null, roughness: .5 }));
  sg.material.emissiveMap = sg.material.map; sg.position.set(0, Math.min(HH - .35, H + .55), .02); g.add(sg);
  // ma'lumot ustuni
  const px = (W / 2 + .62) * (m.hinge === 'L' !== st.mirror[i] ? 1 : -1);
  g.add(at(box(.36, 1.2, .12, mat.portal, .02), px, .6, .35));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.3, .44), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveIntensity: .5, emissiveMap: ctex(300, 440, (c, cw, chh) => {
    c.fillStyle = '#0f1114'; c.fillRect(0, 0, cw, chh); c.fillStyle = '#fff'; c.font = '800 30px Montserrat,Inter,sans-serif'; c.fillText(m.id.toUpperCase(), 20, 50);
    c.fillStyle = '#1f8fd6'; c.fillRect(20, 66, 60, 4); c.font = '500 19px Inter,sans-serif'; c.fillStyle = '#cfd3d8';
    [[`Po‘lat`, `${t.steelOut}/${t.steelIn} mm`], ['Tavaqa', `${t.leafThk} mm`], ['Rezina', `${t.contours} kontur`], ['Qulf', HANDLES[m.handle].label], ['O‘lcham', `${w}×${h}`]].forEach(([a, bb], k) => { c.fillStyle = '#8a9099'; c.fillText(a, 20, 120 + k * 62); c.fillStyle = '#fff'; c.font = '700 24px Inter,sans-serif'; c.fillText(bb, 20, 148 + k * 62); c.font = '500 19px Inter,sans-serif'; });
  }, null) }));
  scr.position.set(px, .92, .415); g.add(scr);
  // ortidagi xona
  const RW = Math.max(2.6, W + .8), RD = 3.2, RH = 2.8, zb = -WT;
  const tint = ['#efe2cf', '#e8e4dc', '#e9dccb', '#e4e7e2', '#efe6da'][i % 5];
  const wm = new THREE.MeshLambertMaterial({ color: tint, emissive: '#5a4128', emissiveIntensity: .3 });
  const rf = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), mat.roomFloor); rf.rotation.x = -Math.PI / 2; rf.position.set(0, .001, zb - RD / 2); rf.receiveShadow = true; g.add(rf); b.floor = rf;
  const rc = new THREE.Mesh(new THREE.PlaneGeometry(RW, RD), mat.roomCeil); rc.rotation.x = Math.PI / 2; rc.position.set(0, RH, zb - RD / 2); g.add(rc);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(RW, RH), wm); bw.position.set(0, RH / 2, zb - RD); g.add(bw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(RD, RH), wm); sw.rotation.y = -s * Math.PI / 2; sw.position.set(s * RW / 2, RH / 2, zb - RD / 2); g.add(sw); }
  const fw = (a, bx, c, d2) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(a, c), wm); o.rotation.y = Math.PI; o.position.set(bx, d2, zb - .001); g.add(o); };
  fw((RW - W) / 2, -(W / 2 + (RW - W) / 4), RH, RH / 2); fw((RW - W) / 2, W / 2 + (RW - W) / 4, RH, RH / 2); fw(W, 0, RH - H, H + (RH - H) / 2);
  // xona jihozlari
  const rug = box(1.3, .01, 1.8, mat.rug); at(rug, 0, .006, zb - 1.5); g.add(rug);
  const cs = (i % 2 ? 1 : -1);
  g.add(at(box(.35, .8, 1.0, mat.wood, .02), cs * (RW / 2 - .2), .4, zb - 1.6));
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .28, 20), mat.pot); at(vase, cs * (RW / 2 - .2), .94, zb - 1.4); g.add(vase);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(.9, .62), new THREE.MeshLambertMaterial({ map: ctex(256, 180, (c, cw, chh) => { const gr = c.createLinearGradient(0, 0, cw, chh); gr.addColorStop(0, ['#c96f3d', '#3d6c8c', '#7c8f5a', '#9a6c8f'][i % 4]); gr.addColorStop(1, '#f1e6d6'); c.fillStyle = gr; c.fillRect(0, 0, cw, chh); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(cw * .65, chh * .45, 40, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 14; c.strokeRect(0, 0, cw, chh); }, null), emissive: '#332211', emissiveIntensity: .3 }));
  art.position.set(0, 1.55, zb - RD + .01); g.add(art);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), led('#ffcf8f', 1.1)); lamp.position.set(0, RH - .55, zb - 1.6); g.add(lamp);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .42, 6), mat.dark), 0, RH - .21, zb - 1.6));
  g.add(at(box(.5, .04, .04, mat.wood), -cs * (RW / 2 - .03), 1.65, zb - 1.0));
  b.room = { zb, RD, RH, RW };
  return b;
}

/* ================= laboratoriya ================= */
const lab = { g: new THREE.Group(), door: null, fx: new THREE.Group(), labels: new THREE.Group() };
world.add(lab.g); world.add(lab.fx); world.add(lab.labels);
function buildLabStatic() {
  const g = lab.g;
  // shisha devor + yozuv
  for (const [a, b] of [[-AISLE, -1.4], [1.4, AISLE]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, HH), mat.glass); p.position.set((a + b) / 2, HH / 2, LAB_GLASS); g.add(p); g.add(at(box(.05, HH, .06, mat.portal), a, HH / 2, LAB_GLASS), at(box(.05, HH, .06, mat.portal), b, HH / 2, LAB_GLASS)); }
  g.add(at(box(2.8, HH - 2.6, .1, mat.portal), 0, 2.6 + (HH - 2.6) / 2, LAB_GLASS));
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: .4, emissiveMap: signTex([['ZIRH LAB', 110, '#ffffff', 800, 90], ['Tashqi omillar sinov zonasi', 52, '#9fd0f2', 500, 196]]) }));
  s.position.set(0, 3.05, LAB_GLASS + .06); g.add(s);
  // tashqi zona: ko'cha qoplamasi; ichki: uy
  const st1 = new THREE.Mesh(new THREE.PlaneGeometry(2 * AISLE, LAB_GLASS - LAB_DOOR), mat.asphalt); st1.rotation.x = -Math.PI / 2; st1.position.set(0, .003, (LAB_GLASS + LAB_DOOR) / 2); st1.receiveShadow = true; g.add(st1); FLOORS.labA = st1;
  const hm = new THREE.Mesh(new THREE.PlaneGeometry(2 * AISLE, LAB_DOOR - Z1), mat.roomFloor); hm.rotation.x = -Math.PI / 2; hm.position.set(0, .003, (LAB_DOOR + Z1) / 2); g.add(hm); FLOORS.labB = hm;
  g.add(at(box(2.2, .4, .9, mat.fabric, .08), -1.4, .2, LAB_DOOR - 3.6), at(box(2.2, .5, .2, mat.fabric, .06), -1.4, .55, LAB_DOOR - 4.0), at(box(1.6, .01, 2.2, mat.rug), -.6, .008, LAB_DOOR - 2.6));
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.5, 8), mat.dark); fl.position.set(1.6, .75, LAB_DOOR - 3.8); g.add(fl);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, .28, 24, 1, true), led('#ffd29a', .9)); sh.position.set(1.6, 1.6, LAB_DOOR - 3.8); g.add(sh);
  
}
function buildLabDoor() {
  dispose(lab.wallG); const i = st.cur, m = M[i], [w, h] = st.sizes[i], W = w / 1000, H = h / 1000;
  const G = new THREE.Group(); G.position.set(0, 0, LAB_DOOR); lab.wallG = G; lab.g.add(G);
  const PW = Math.max(3.2, W + 1.4), side = (PW - W) / 2, WH = 2.85, cm = new THREE.MeshStandardMaterial({ color: '#8d8a84', roughness: .9, map: tx.micro });
  G.add(at(box(side, WH, WT, cm), -(W / 2 + side / 2), WH / 2, -WT / 2), at(box(side, WH, WT, cm), W / 2 + side / 2, WH / 2, -WT / 2), at(box(W, WH - H, WT, cm), 0, H + (WH - H) / 2, -WT / 2));
  const d = buildDoor(m, w, h, st.mirror[i], { xray: true }); G.add(d.g); lab.door = d;
  // ayoz qatlami
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(W - .1, H - .1), new THREE.MeshStandardMaterial({ map: tx.frost, transparent: true, opacity: 0, roughness: .3, depthWrite: false }));
  fr.position.set(0, H / 2, .012); G.add(fr); lab.frost = fr;
  const snowPile = box(W + .3, .06, .3, new THREE.MeshStandardMaterial({ color: '#cfd8e4', roughness: .95 }), .03); at(snowPile, 0, .0, .2); snowPile.scale.y = .01; G.add(snowPile); lab.pile = snowPile;
  // lom
  const cb = new THREE.Group(); const cm2 = new THREE.MeshStandardMaterial({ color: '#b3271e', metalness: .6, roughness: .4 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .9, 10), cm2); bar.rotation.z = Math.PI / 2; bar.position.x = .45; cb.add(bar);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(.014, .01, .12, 10), cm2); tip.rotation.x = Math.PI / 2; tip.position.set(0, 0, -.05); cb.add(tip);
  const mw = leafDims(m, w, h).main[0] / 1000, hl = (m.hinge === 'L') !== st.mirror[i]; const lx = m.double ? (hl ? -W / 2 + F + mw : W / 2 - F - mw) : (hl ? W / 2 - F : -(W / 2 - F)); cb.position.set(lx, H * .48, .06); cb.rotation.y = lx > 0 ? -.5 : Math.PI + .5; cb.visible = false; G.add(cb); lab.bar = cb;
  // yorliqlar
  dispose(lab.labels); lab.labels = new THREE.Group(); world.add(lab.labels);
  lab.lOut = label('', 'temp'); lab.lOut.position.set(-W / 2 - .7, 2.3, LAB_DOOR + 2.2);
  lab.lIn = label('', 'temp in'); lab.lIn.position.set(-W / 2 - .7, 2.3, LAB_DOOR - 1.6);
  lab.labels.add(lab.lOut, lab.lIn); showLabels(lab.labels, st.mode === 'lab');
}

/* ---------- effektlar ---------- */
const FX = {};
function points(n, color, size, opacity, blending = THREE.NormalBlending) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: tx.dot, transparent: true, opacity, depthWrite: false, blending, sizeAttenuation: true }));
  p.frustumCulled = false; p.visible = false; lab.fx.add(p); return p;
}
const OUT = { x: [-2.6, 2.6], y: [0, 3.3], z: [LAB_DOOR + .15, LAB_GLASS - .3] };
const rin = r => rnd(r[0], r[1]);
function initFX() {
  { const n = MOBILE ? 600 : 1100, geo = new THREE.BufferGeometry(), a = new Float32Array(n * 6); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#b8d4f0', transparent: true, opacity: .55 })); l.frustumCulled = false; l.visible = false; lab.fx.add(l);
    const d = []; for (let i = 0; i < n; i++) d.push([rin(OUT.x), rin(OUT.y), rin(OUT.z), rnd(7, 10)]); FX.rain = { o: l, d }; }
  { const p = points(MOBILE ? 700 : 1400, '#ffffff', .045, .9), d = []; for (let i = 0; i < p.geometry.attributes.position.count; i++) d.push([rin(OUT.x), rin(OUT.y), rin(OUT.z), rnd(.4, .9), rnd(0, 6)]); FX.snow = { o: p, d }; }
  { const p = points(400, '#ffb067', .09, .35, THREE.AdditiveBlending), d = []; for (let i = 0; i < 400; i++) d.push([rin(OUT.x), rnd(0, 3), rin(OUT.z), rnd(.3, .7), rnd(0, 6)]); FX.heat = { o: p, d };
    const sun = new THREE.Mesh(new THREE.SphereGeometry(.35, 24, 16), led('#ffcf7a', 6)); sun.position.set(2.2, 3.1, LAB_GLASS - .8); sun.visible = false; lab.fx.add(sun); FX.heat.sun = sun; }
  { const p = points(MOBILE ? 900 : 1800, '#b59a72', .035, .7), d = []; for (let i = 0; i < p.geometry.attributes.position.count; i++) d.push([rin(OUT.x), rnd(0, 2.6), rin(OUT.z), rnd(4, 8), rnd(0, 6)]); FX.wind = { o: p, d }; }
  { const g = new THREE.Group(); g.visible = false; lab.fx.add(g); const rings = [];
    const sp = at(box(.5, .8, .4, mat.portal, .04), 1.6, .4, LAB_GLASS - .9); g.add(sp); const cone = new THREE.Mesh(new THREE.CircleGeometry(.17, 32), mat.dark); cone.position.set(1.6, .55, LAB_GLASS - 1.105); cone.rotation.y = Math.PI; g.add(cone);
    for (let k = 0; k < 7; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(.2, .214, 64), new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false })); r.userData.k = k; rings.push(r); g.add(r); }
    for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(.1, .115, 48), new THREE.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false })); r.userData.k = k; r.userData.inner = 1; rings.push(r); g.add(r); }
    FX.noise = { o: g, rings }; }
}
const MOOD = {
  null: { hemi: '#fff3e2', lab: '#ffffff', li: 1.4, fog: '#0d0e10' },
  rain: { hemi: '#9fb4cc', lab: '#9fc0e6', li: .9 }, snow: { hemi: '#cfe3ff', lab: '#cfe3ff', li: 1.6 },
  heat: { hemi: '#ffd0a0', lab: '#ffb45e', li: 3.2 }, noise: { hemi: '#d8d2ff', lab: '#e2dcff', li: 1.3 },
  wind: { hemi: '#e6cfa5', lab: '#f0d6a8', li: 1.5 }, break: { hemi: '#ffd6d0', lab: '#ffffff', li: 1.2 }
};
function setFactor(id) {
  st.factor = id || null;
  for (const k of ['rain', 'snow', 'heat', 'wind']) FX[k].o.visible = st.factor === k;
  FX.heat.sun.visible = st.factor === 'heat'; FX.noise.o.visible = st.factor === 'noise';
  const d = lab.door; if (d) { const x = st.factor === 'break'; d.leaves.forEach(l => { l.xr.visible = x; l.mats.forEach(mm => { mm.opacity = x ? .14 : 1; mm.depthWrite = !x; }); }); lab.bar.visible = x; }
  const md = MOOD[st.factor] || MOOD.null; labLight.color.set(md.lab); hemi.color.set(md.hemi);
  const f = FACTORS.find(x => x.id === st.factor);
  lab.lOut.element.innerHTML = f ? `<small>Tashqarida</small>${esc(f.out)}` : '<small>Tashqarida</small>Ko‘cha';
  lab.lIn.element.innerHTML = f ? `<small>Uy ichida</small>${esc(f.inn)}` : '<small>Uy ichida</small>+22°C';
  ui.factors();
}
function stepFX(dt, time) {
  if (st.mode !== 'lab') return;
  const f = st.factor, d = lab.door;
  lab.frost.material.opacity += ((f === 'snow' ? .75 : 0) - lab.frost.material.opacity) * Math.min(1, dt * .8);
  lab.pile.scale.y += ((f === 'snow' ? 1 : .01) - lab.pile.scale.y) * Math.min(1, dt * .4); lab.pile.position.y = .03 * lab.pile.scale.y;
  if (d) d.leaves.forEach(l => { const ext = f === 'break' ? (.5 + .5 * Math.sin(time * 1.6)) * .03 : 0; l.rig.position.x = l.sgn * ext; });
  if (f === 'break' && lab.bar) { lab.bar.rotation.z = Math.sin(time * 7) * .05; lab.bar.position.z = .06 + Math.abs(Math.sin(time * 3.5)) * .03; }
  if (f === 'rain') { const a = FX.rain.o.geometry.attributes.position.array; FX.rain.d.forEach((p, i) => { p[1] -= p[3] * dt; p[2] -= 1.6 * dt; p[0] += .4 * dt; if (p[1] < 0 || p[2] < OUT.z[0]) { p[0] = rin(OUT.x); p[1] = 3.3; p[2] = rin(OUT.z); } a.set([p[0], p[1], p[2], p[0] - .02, p[1] + .2, p[2] + .035], i * 6); }); FX.rain.o.geometry.attributes.position.needsUpdate = true; }
  const pts = (k, fn) => { const a = FX[k].o.geometry.attributes.position.array; FX[k].d.forEach((p, i) => { fn(p); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; }); FX[k].o.geometry.attributes.position.needsUpdate = true; };
  if (f === 'snow') pts('snow', p => { p[1] -= p[3] * dt; p[0] += Math.sin(time + p[4]) * .25 * dt; p[2] -= .5 * dt; if (p[1] < .02 || p[2] < OUT.z[0]) { p[1] = 3.3; p[0] = rin(OUT.x); p[2] = rin(OUT.z); } });
  if (f === 'heat') pts('heat', p => { p[1] += p[3] * dt; p[0] += Math.sin(time * 2 + p[4]) * .1 * dt; if (p[1] > 3) { p[1] = 0; p[0] = rin(OUT.x); p[2] = rin(OUT.z); } });
  if (f === 'wind') pts('wind', p => { p[2] -= p[3] * dt; p[1] += Math.sin(time * 3 + p[4]) * .3 * dt; p[0] += Math.cos(time * 2 + p[4]) * .4 * dt; if (p[2] < OUT.z[0]) { p[2] = OUT.z[1]; p[0] = rin(OUT.x); p[1] = rnd(0, 2.6); } });
  if (f === 'noise') FX.noise.rings.forEach(r => {
    const k = r.userData.k, ph = ((time * .45 + k / (r.userData.inner ? 3 : 7)) % 1);
    if (r.userData.inner) { r.position.set(.2, 1.2, LAB_DOOR - .3 - ph * 1.6); r.scale.setScalar(1 + ph * 3); r.material.opacity = .18 * (1 - ph); }
    else { const z0 = LAB_GLASS - 1.12, z1 = LAB_DOOR + .05; r.position.set(1.6 - ph * 1.4, .55 + ph * .6, z0 + (z1 - z0) * ph); r.scale.setScalar(1 + ph * 3.6); r.material.opacity = .5 * (1 - ph * .7); }
  });
}

/* ================= kamera va o'tishlar ================= */
let fly = null;
function fitDist(h, w, fov) { const f = THREE.MathUtils.degToRad(fov) / 2; return Math.max(h / (2 * Math.tan(f)), w / (2 * Math.tan(f) * cam.aspect)); }
function poseDoor(i, side = 'out', exp = false) {
  const b = bays[i].base, [w, h] = st.sizes[i], W = w / 1000, H = h / 1000;
  const fov = side === 'in' ? 56 : 40;
  if (side === 'in') { const r = bays[i].room; return { p: toWorld(b, new THREE.Vector3(.25, 1.5, r.zb - r.RD + .35)), t: toWorld(b, new THREE.Vector3(0, H * .5, 0)), fov }; }
  const along = new THREE.Vector3(0, 0, 1);
  if (exp) { const dd = 5.3; return MOBILE ? { p: toWorld(b, V3(-.3, 1.55, dd)), t: toWorld(b, V3(-.08, H * .1, 1.1)), fov: 78 } : { p: toWorld(b, V3(-.2, 1.55, dd)), t: toWorld(b, V3(-.6, H * .5, 1.1)), fov: 52 }; }
  const d = Math.min(5.2, fitDist(H + .8, W + 1.5, fov));
  const c = toWorld(b, new THREE.Vector3(0, 0, 0));
  return { p: c.clone().add(b.n.clone().multiplyScalar(d)).add(along.clone().multiplyScalar(.55)).setY(Math.min(1.9, H * .56 + .2)), t: c.clone().setY(H * .5), fov };
}
function poseLab(side = 'out') {
  return side === 'in' ? { p: new THREE.Vector3(-1.7, 1.55, LAB_DOOR - 4.2), t: new THREE.Vector3(0, 1.1, LAB_DOOR), fov: 52 }
    : { p: new THREE.Vector3(MOBILE ? 2.1 : 2.4, 1.8, LAB_GLASS - .6), t: new THREE.Vector3(-.1, 1.15, LAB_DOOR + .3), fov: MOBILE ? 52 : 44 };
}
function flyTo(pose, dur = 2.2, via) {
  return new Promise(res => {
    if (fly) { const r0 = fly.res; fly = null; r0(); }
    const p0 = cam.position.clone(), t0 = ctl.target.clone(), f0 = cam.fov;
    const pts = [p0]; if (via) via.forEach(v => pts.push(v)); else { const mid = p0.clone().lerp(pose.p, .5); mid.x *= .35; mid.y = Math.max(mid.y, 1.75); pts.push(mid); } pts.push(pose.p);
    fly = { curve: new THREE.CatmullRomCurve3(pts), t0, t1: pose.t, f0, f1: pose.fov, T: 0, dur: RM ? .01 : dur, res };
    ctl.enabled = false; ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity; ctl.maxDistance = 8; document.body.classList.add('cine');
  });
}
function stepFly(dt) {
  if (!fly) return; fly.T += dt / fly.dur; const k = ease(Math.min(1, fly.T));
  cam.position.copy(fly.curve.getPoint(k)); ctl.target.lerpVectors(fly.t0, fly.t1, k); cam.fov = fly.f0 + (fly.f1 - fly.f0) * k; cam.updateProjectionMatrix();
  cam.lookAt(ctl.target);
  if (fly.T >= 1) { const r = fly.res; fly = null; fpSync(); document.body.classList.remove('cine'); r(); return true; }
}
function limitOrbit() { return;
  if (st.mode === 'door' && st.side === 'out') { const n = bays[st.cur].base.n; const az = Math.atan2(n.x, n.z); ctl.minAzimuthAngle = az - .9; ctl.maxAzimuthAngle = az + .9; ctl.maxDistance = 5.4; }
  else { ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity; ctl.maxDistance = st.mode === 'lab' ? 7 : st.mode === 'video' ? 6 : 3.2; }
}

/* ================= harakatlar ================= */
let busy = false;
function activeDoor() { return st.mode === 'lab' ? lab.door : bays[st.cur] && bays[st.cur].door; }
function setLeaf(which, v) {
  const d = activeDoor(); if (!d) return;
  d.leaves.forEach(l => { if (which === 'all' || (which === 'narrow') === !!l.narrow) l.target = v === undefined ? (l.target ? 0 : 1) : v; });
  ui.leafBtns();
}
async function goDoor(i, opts = {}) {
  if (busy && !opts.force) return; busy = true;
  const prev = st.cur; const wasLab = st.mode === 'lab';
  if (bays[prev] && bays[prev].door) bays[prev].door.leaves.forEach(l => l.target = 0);
  if (st.exp) toggleExp(false);
  const wasVid = st.mode === 'video'; st.cur = i; st.mode = 'door'; st.side = 'out'; setFactor(null);
  showLabels(lab.labels, false); ui.model(); hashSet(M[i].id);
  moveLights(i); setHD(bays[prev] && bays[prev].door, prev === i); setHD(bays[i].door, true); hdOnly([bays[i].door]);
  const pose = poseDoor(i);
  const via = wasLab ? [new THREE.Vector3(0, 1.8, LAB_GLASS + 1.5), new THREE.Vector3(0, 1.8, pose.p.z - 1.5)] : null;
  await flyTo(pose, opts.dur || (Math.abs(prev - i) > 2 || wasLab ? 3.2 : 2.2), via);
  limitOrbit(); ui.lower(true); busy = false;
}
function moveLights(i) {
  const b = bays[i].base, c = toWorld(b, new THREE.Vector3(0, 0, 0));
  spot.position.copy(c.clone().add(b.n.clone().multiplyScalar(2.2))).setY(HH - .15); spot.target.position.copy(c).setY(1.0);
  spot.intensity = 20;
  roomLight.position.copy(toWorld(b, new THREE.Vector3(0, 2.2, bays[i].room.zb - 1.6))); roomLight.intensity = 2.4;
}
async function toggleSide() {
  if (busy || st.exp) return; busy = true;
  if (st.mode === 'lab') { st.side = st.side === 'out' ? 'in' : 'out'; await flyTo(poseLab(st.side), 2.4, [new THREE.Vector3(3.1, 1.8, LAB_DOOR + 1.2), new THREE.Vector3(3.1, 1.8, LAB_DOOR - 1.6)]); limitOrbit(); busy = false; ui.model(); return; }
  const b = bays[st.cur], base = b.base, d = b.door;
  const goingIn = st.side === 'out';
  d.leaves.forEach(l => l.target = l.narrow ? 0 : 1); ui.leafBtns();
  await new Promise(r => setTimeout(r, RM ? 0 : 900));
  const H = st.sizes[st.cur][1] / 1000;
  const front = toWorld(base, new THREE.Vector3(.1, 1.35, 1.6)), thr = toWorld(base, new THREE.Vector3(.1, 1.3, -.1)), inner = toWorld(base, new THREE.Vector3(.1, 1.4, b.room.zb - 1.2));
  st.side = goingIn ? 'in' : 'out';
  const pose = poseDoor(st.cur, st.side);
  await flyTo(pose, 3, goingIn ? [front, thr, inner] : [inner, thr, front]);
  d.leaves.forEach(l => l.target = 0); ui.leafBtns(); limitOrbit(); ui.model(); busy = false;
}
let layersG = null, expT = 0;
function toggleExp(v) {
  st.exp = v === undefined ? !st.exp : v;
  if (st.mode === 'lab') { st.exp = false; return; }
  const b = bays[st.cur];
  if (st.exp) {
    dispose(layersG); layersG = buildLayers(M[st.cur], ...st.sizes[st.cur]);
    layersG.position.set(0, layersG.userData.lh / 2 + .03, .15); layersG.rotation.y = 0; b.g.add(layersG); layoutLayers(layersG, 0);
    st.lsel = 0; layOpen(); flyTo(poseDoor(st.cur, 'out', true), 1.8).then(limitOrbit);
  } else { layClose(); flyTo(poseDoor(st.cur), 1.6).then(limitOrbit); }
  ui.model();
}
async function goLab() {
  if (busy) return; busy = true; if (st.exp) toggleExp(false);
  if (bays[st.cur]) bays[st.cur].door.leaves.forEach(l => l.target = 0);
  st.mode = 'lab'; st.side = 'out'; buildLabDoor(); setHD(lab.door, true); hdOnly([lab.door]); setFactor(st.factor); showLabels(lab.labels, true); spot.intensity = 0; roomLight.intensity = 0;
  ui.model(); hashSet('lab');
  await flyTo(poseLab(), 3.4, [new THREE.Vector3(0, 1.8, Math.min(cam.position.z, -6) - 3), new THREE.Vector3(0, 1.9, LAB_GLASS + 2)]);
  limitOrbit(); busy = false; ui.lower(true);
}

/* sayohat (kino rejim) */
let tourTok = 0;
async function tour(on) {
  st.tour = on === undefined ? !st.tour : on; ui.model(); const tok = ++tourTok; if (!st.tour) return;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let i = st.mode === 'door' ? st.cur : 0;
  while (st.tour && tok === tourTok) {
    await goDoor(i, { force: true }); if (!st.tour || tok !== tourTok) break;
    await wait(1200); setLeaf('all', 0); activeDoor().leaves.forEach(l => { if (!l.narrow) l.target = 1; }); ui.leafBtns();
    await wait(2200); if (M[i].double && st.tour) { setLeaf('narrow', 1); await wait(1800); }
    if (!st.tour || tok !== tourTok) break; setLeaf('all', 0); await wait(1300);
    const v = visIdx(); i = v[(v.indexOf(i) + 1) % v.length] ?? (i + 1) % M.length;
  }
}

/* ================= o'lcham va hisob ================= */
function weight(m, w, h) {
  const t = T(m), L = leafDims(m, w, h); let A = 0, P = 0; for (const k in L) { const [a, b] = L[k]; A += a * b / 1e6; P += 2 * (a + b) / 1000; }
  return A * (t.steelOut + t.steelIn) * 7.85 * 1.12 + P * (t.leafThk / 1000) * t.steelOut * 7.85 + A * ((m.out.k === 'mdf' ? m.out.mm : 0) + m.inn.mm) / 1000 * 750 + A * (t.leafThk - 26) / 1000 * 45 + (2 * h + w) / 1000 * .26 * t.frameSteel * 7.85 + 7;
}
function specRows(i) {
  const m = M[i], t = T(m), [w, h] = st.sizes[i], L = leafDims(m, w, h), mir = st.mirror[i];
  const lf = m.double ? `${fmt(L.main[0])} + ${fmt(L.narrow[0])} × ${fmt(L.main[1])}` : `${fmt(L.main[0])} × ${fmt(L.main[1])}`;
  const hs = (m.hinge === 'L') !== mir ? 'Chap' : 'O‘ng';
  return [['Turi', m.double ? '1,5 tavaqali: katta tavaqa + kichik tavaqa (alohida ochiladi, shpingalet bilan)' : 'Bir tavaqali'], ['Tashqi po‘lat list', `${t.steelOut} mm, sovuq prokat`], ['Ichki po‘lat list', `${t.steelIn} mm, sovuq prokat`],
    ['Quti (korobka)', `egilgan profil ${t.frameSteel} mm, chuqurligi ${t.frameDepth} mm`], ['Tavaqa qalinligi', `${t.leafThk} mm`], ['Zichlagich (rezina)', t.seal], ['To‘ldirgich', t.filler], ['Qovurg‘alar', t.ribs],
    ['Ruchka / qulf turi', `${HANDLES[m.handle].long} — ${HANDLES[m.handle].desc}`],
    ['Qulflash tartibi', m.handle === 'smart' ? LOCKING.smart : LOCKING.mech],
    ['Qulflar', m.handle === 'smart' ? `Aqlli elektron qulf: ${SMART.join(', ')}; ${t.bolts} ta rigel` : `2 ta mustaqil: silindrli + suvaldali, ${t.bolts} ta rigel, zirhli qoplama; ichkaridan tungi zasov`], ['Petlyalar', `${m.double ? '2+2' : m.n} ta, ${t.hingeTxt}; ${t.pins} ta yechilishga qarshi shtir`],
    ['Tashqi bezak', m.out.t], ['Ichki bezak', m.inn.t], ['O‘lcham (quti)', `${fmt(w)} × ${fmt(h)} mm`], ['Tavaqa', `${lf} mm`], ['Ochilish', `${hs}, tashqariga`], ['Taxminiy og‘irlik', `≈ ${fmt(weight(m, w, h))} kg`]];
}
function clampSize(m, w, h) { const S = SIZES[kind(m)]; return [clamp(Math.round(w / 10) * 10 || S.std[0][0], S.w[0], S.w[1]), clamp(Math.round(h / 10) * 10 || S.std[0][1], S.h[0], S.h[1])]; }
let rebuildT = null;
function setSize(w, h) {
  const i = st.cur; st.sizes[i] = clampSize(M[i], w, h); ui.panel();
  clearTimeout(rebuildT); rebuildT = setTimeout(() => { buildBay(i); buildSideWalls(); if (st.mode === 'lab') { buildLabDoor(); setHD(lab.door, true); setFactor(st.factor); } else { moveLights(i); setHD(bays[i].door, true); } }, 120);
}
function setHinge(side) { const i = st.cur, m = M[i]; st.mirror[i] = m.hinge !== side; buildBay(i); setHD(bays[i].door, true); if (st.mode === 'lab') { buildLabDoor(); setFactor(st.factor); } ui.panel(); }

/* ================= UI ================= */
const FILTERS = [['all', 'Hammasi'], ['standart', 'Standart'], ['comfort', 'Comfort'], ['premium', 'Premium'], ['klassik', 'Klassik ruchka'], ['hitech', 'Hi-tech ruchka'], ['smart', 'Elektron · Face ID'], ['double', '1,5 tavaqali']];
const passes = m => st.filter === 'all' || m.tier === st.filter || m.handle === st.filter || (st.filter === 'double' && m.double);
const visIdx = () => M.map((m, i) => i).filter(i => passes(M[i]));
let hashLock = false;
function hashSet(h) { if (location.hash !== '#' + h) { hashLock = true; history.replaceState(null, '', '#' + h); } }
const ui = {
  strip() {
    $('filt').innerHTML = FILTERS.map(([k, n]) => `<button data-f="${k}" aria-pressed="${st.filter === k}">${n}</button>`).join('');
    $('strip').innerHTML = M.map((m, i) => passes(m) ? `<button class="card" data-i="${i}" aria-current="${st.mode === 'door' && i === st.cur}"><img src="tex/${m.id.replace('-', '')}_thumb.jpg" alt=""><span><b>${esc(m.name)}</b><small>${T(m).label} · ${HANDLES[m.handle].label}${m.double ? ' · 1,5' : ''}</small></span></button>` : '').join('')
      + `<button class="card lab" data-vid="1" aria-current="${st.mode === 'video'}"><span class="ico">▶</span><span><b>Smart lock videolar</b><small>Face ID, barmoq izi</small></span></button>`
      + `<button class="card lab" data-lab="1" aria-current="${st.mode === 'lab'}"><span class="ico">LAB</span><span><b>Tashqi omillar</b><small>sinov zonasi</small></span></button>`
      + `<button class="card lab" data-con="1"><span class="ico">☎</span><span><b>Bog‘lanish</b><small>manzil, telefon</small></span></button>`;
  },
  model() {
    const m = M[st.cur], lab_ = st.mode === 'lab';
    ui.strip();
    $('bSide').textContent = st.side === 'out' ? 'Ichki tomon' : 'Tashqi tomon';
    $('bExp').hidden = lab_; $('bExp').setAttribute('aria-pressed', st.exp);
    $('bLab').textContent = lab_ ? 'Showroomga qaytish' : 'Tashqi omillar';
    $('bTour').setAttribute('aria-pressed', st.tour); $('bTour').textContent = st.tour ? 'Kino rejimni to‘xtatish' : 'Kino rejim';
    $('factors').hidden = !lab_; document.body.classList.toggle('inlab', lab_); document.body.classList.toggle('invid', st.mode === 'video');
    $('bFace').hidden = !(m.handle === 'smart' && st.mode === 'door' && st.side === 'out' && !st.exp);
    ui.leafBtns(); ui.panel(); ui.factors(); ui.lower(false);
  },
  leafBtns() {
    const m = M[st.cur], d = activeDoor(); const dbl = !!m.double;
    const main = d && d.leaves.find(l => !l.narrow), nar = d && d.leaves.find(l => l.narrow);
    $('bMain').textContent = dbl ? (main && main.target ? 'Katta tavaqani yopish' : 'Katta tavaqani ochish') : (main && main.target ? 'Yopish' : 'Ochish');
    $('bMain').setAttribute('aria-pressed', !!(main && main.target));
    $('bNarrow').hidden = !dbl; $('bBoth').hidden = !dbl;
    if (nar) { $('bNarrow').textContent = nar.target ? 'Kichik tavaqani yopish' : 'Kichik tavaqani ochish'; $('bNarrow').setAttribute('aria-pressed', !!nar.target); }
    if (dbl) { const both = main && nar && main.target && nar.target; $('bBoth').textContent = both ? 'Ikkalasini yopish' : 'Ikkalasini ochish'; $('bBoth').setAttribute('aria-pressed', !!both); }
  },
  lower(show) {
    const el = $('lower'); const m = M[st.cur], t = T(m);
    if (!show) { el.classList.remove('on'); return; }
    if (st.mode === 'lab') el.innerHTML = `<small>ZIRH LAB · ${esc(m.name)}</small><h2>Eshik tashqi omillarga qarshi</h2><p>Quyidagi omillardan birini tanlang — eshik qanday himoya qilishini ko‘ring</p>`;
    else if (st.mode === 'video') el.innerHTML = `<small>Smart lock zonasi</small><h2>Kalitsiz eshik</h2><p>${esc(SMART.slice(0, 5).join(' · '))}. Ekranga bosing — video katta ochiladi.</p>`;
    else el.innerHTML = `<small>${esc(t.label)} · ${m.double ? '1,5 tavaqa' : '1 tavaqa'} · ${esc(HANDLES[m.handle].long)}</small><h2>${esc(m.name)}</h2><p>po‘lat ${t.steelOut}/${t.steelIn} mm · tavaqa ${t.leafThk} mm · ${t.contours} kontur rezina · ${t.bolts} rigel</p>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(ui.lt); if (MOBILE) ui.lt = setTimeout(() => el.classList.remove('on'), 4500);
  },
  factors() {
    const t = T(M[st.cur]);
    $('fchips').innerHTML = FACTORS.map(f => `<button data-f="${f.id}" aria-pressed="${st.factor === f.id}">${esc(f.name)}</button>`).join('');
    const f = FACTORS.find(x => x.id === st.factor);
    $('fcard').innerHTML = f ? `<b>${esc(f.name)}: nima himoya qiladi</b><ul>${f.how(t).map(x => `<li>${esc(x)}</li>`).join('')}</ul><small>Namoyish uchun vizualizatsiya — laboratoriya sinovi natijasi emas.</small>` : '<b>Omilni tanlang</b><small>Eshikka bosib, tavaqani ochib-yopishingiz ham mumkin.</small>';
  },
  panel() {
    const i = st.cur, m = M[i], t = T(m), S = SIZES[kind(m)], [w, h] = st.sizes[i];
    $('pName').textContent = m.name + (m.code ? ' · ' + m.code : ''); $('pTier').textContent = t.label; $('pDesc').textContent = m.desc;
    $('presets').innerHTML = S.std.map(([a, b]) => `<button data-w="${a}" data-h="${b}" aria-pressed="${a === w && b === h}">${a} × ${b}</button>`).join('');
    for (const [id, v, r] of [['inW', w, S.w], ['inH', h, S.h], ['rgW', w, S.w], ['rgH', h, S.h]]) { const el = $(id); el.min = r[0]; el.max = r[1]; el.step = 10; if (document.activeElement !== el) el.value = v; }
    const std = isStd(m, w, h), fl = $('sizeFlag'); fl.className = 'flag' + (std ? '' : ' ns');
    fl.textContent = std ? 'Standart o‘lcham.' : `Nostandart — buyurtma asosida (ruxsat: ${S.w[0]}–${S.w[1]} × ${S.h[0]}–${S.h[1]} mm). Narx va muddat menejer bilan kelishiladi.`;
    const hs = (m.hinge === 'L') !== st.mirror[i] ? 'L' : 'R'; $('hL').setAttribute('aria-pressed', hs === 'L'); $('hR').setAttribute('aria-pressed', hs === 'R');
    $('spec').innerHTML = specRows(i).map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
    drawProfile(m);
  }
};
function drawProfile(m) {
  const t = T(m), k = 1.7, x0 = 150, top = 40, th = t.leafThk * k, outMM = m.out.k === 'mdf' ? m.out.mm : 0, inMM = m.inn.mm;
  const s = t.steelOut * k * 2.2, si = t.steelIn * k * 2.2, po = outMM * k, pi = inMM * k; let y = top; const o = [];
  const fd = t.frameDepth * k * .95, fs = Math.max(3, t.frameSteel * 2.2);
  o.push(`<path d="M30 ${top - 6} h80 v${fs} h${-80 + fs} v${fd - 2 * fs} h${80 - fs} v${fs} h-80 z" fill="#5b6067"/>`);
  for (let c = 0; c < t.contours; c++) o.push(`<circle cx="${112 + (c % 2 ? 0 : 6)}" cy="${top + ((c + 1) / (t.contours + 1)) * th}" r="6" fill="#111"/>`);
  const L = []; if (po) L.push(['Tashqi MDF ' + outMM + ' mm', po, '#8b6a4a']); L.push(['Po‘lat ' + t.steelOut + ' mm', s, '#7c838c']);
  L.push(['To‘ldirgich', th - po - pi - s - si, '#e5c46b']); L.push(['Po‘lat ' + t.steelIn + ' mm', si, '#7c838c']); L.push(['Ichki MDF ' + inMM + ' mm', pi, '#f1ede6']);
  const cs = []; for (const [n, hh, c] of L) { o.push(`<rect x="${x0 - 24}" y="${y}" width="110" height="${hh}" fill="${c}" stroke="#333" stroke-width=".5"/>`); cs.push([n, y + hh / 2]); y += hh; }
  let ly = top - 4; const step = Math.max(14, (th + 8) / cs.length);
  cs.forEach(([n, cy], i) => { const yy = Math.max(ly, top - 4 + i * step); ly = yy + 14; o.push(`<path d="M${x0 + 86} ${cy} L${x0 + 100} ${cy} L${x0 + 108} ${yy}" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-width=".8"/><text x="${x0 + 111}" y="${yy + 4}" font-size="11" fill="currentColor">${esc(n)}</text>`); });
  o.push(`<text x="30" y="${top - 14}" font-size="11" fill="currentColor" opacity=".7">Quti ${t.frameSteel} mm</text><text x="${x0 - 24}" y="${top - 14}" font-size="11" fill="currentColor" opacity=".7">Tavaqa ${t.leafThk} mm</text>`);
  o.push(`<text x="30" y="${top + th + 30}" font-size="11" fill="currentColor" opacity=".7">● ${t.contours} ta rezina kontur · tashqi tomon yuqorida</text>`);
  $('prof').setAttribute('viewBox', `0 0 365 ${top + th + 42}`); $('prof').innerHTML = o.join('');
}

/* hodisalar */
$('filt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.filter = b.dataset.f; ui.strip(); const v = visIdx(); if (st.mode === 'door' && v.length && !v.includes(st.cur)) goDoor(v[0]); $('strip').scrollTo({ left: 0, behavior: 'smooth' }); });
$('strip').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; tour(false); if (b.dataset.con) { openContact(); return; } if (b.dataset.vid) { goVideo(); return; } if (b.dataset.lab) { st.mode === 'lab' ? null : goLab(); return; } const i = +b.dataset.i; if (st.mode === 'lab') { st.cur = i; buildLabDoor(); setFactor(st.factor); ui.model(); ui.lower(true); } else goDoor(i); });
function step(d) { const v = visIdx().length ? visIdx() : M.map((m, i) => i); const k = v.indexOf(st.cur); goDoor(v[((k < 0 ? 0 : k + d) + v.length) % v.length]); }
$('prev').onclick = () => { tour(false); step(-1); };
$('next').onclick = () => { tour(false); step(1); };
$('bFace').onclick = () => { tour(false); faceScan(); };
$('bContact').onclick = () => openContact();
$('cClose').onclick = () => $('cmodal').close();
$('vClose').onclick = () => { $('vplayer').pause(); $('vmodal').close(); };
$('bMain').onclick = () => { tour(false); const d = activeDoor(); const l = d.leaves.find(x => !x.narrow); l.target = l.target ? 0 : 1; if (!l.target) d.leaves.forEach(x => { if (x.narrow) x.target = 0; }); ui.leafBtns(); };
$('bNarrow').onclick = () => { tour(false); setLeaf('narrow'); };
$('bBoth').onclick = () => { tour(false); const d = activeDoor(); const all = d.leaves.every(l => l.target); setLeaf('all', all ? 0 : 1); };
$('bSide').onclick = () => { tour(false); toggleSide(); };
$('bExp').onclick = () => { tour(false); toggleExp(); };
$('bLab').onclick = () => { tour(false); st.mode === 'lab' ? goDoor(st.cur) : goLab(); };
$('bTour').onclick = () => tour();
$('fchips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFactor(st.factor === b.dataset.f ? null : b.dataset.f); });
$('bInfo').onclick = () => { document.body.classList.toggle('drawer'); $('bInfo').setAttribute('aria-pressed', document.body.classList.contains('drawer')); };
$('closeDrawer').onclick = () => { document.body.classList.remove('drawer'); $('bInfo').setAttribute('aria-pressed', 'false'); };
$('bQ').onclick = () => { st.hd = !st.hd; $('bQ').textContent = st.hd ? 'HD' : 'Tez'; $('bQ').setAttribute('aria-pressed', st.hd); R.setPixelRatio(Math.min(devicePixelRatio, st.hd ? 2 : 1.25)); resize(); };
$('presets').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setSize(+b.dataset.w, +b.dataset.h); });
$('inW').addEventListener('change', e => setSize(+e.target.value, st.sizes[st.cur][1])); $('inH').addEventListener('change', e => setSize(st.sizes[st.cur][0], +e.target.value));
$('rgW').addEventListener('input', e => setSize(+e.target.value, st.sizes[st.cur][1])); $('rgH').addEventListener('input', e => setSize(st.sizes[st.cur][0], +e.target.value));
$('hL').onclick = () => setHinge('L'); $('hR').onclick = () => setHinge('R');
async function copy(txt, msg) { try { await navigator.clipboard.writeText(txt); $('toast').textContent = msg; } catch (e) { $('toast').textContent = 'Nusxalab bo‘lmadi — matnni qo‘lda belgilang.'; } }
$('bCopy').onclick = () => copy([`ZIRHDOOR — ${M[st.cur].name}`, ...specRows(st.cur).map(([a, b]) => `${a}: ${b}`)].join('\n'), 'Tavsif nusxalandi.');
$('bLink').onclick = () => copy(location.href.split('#')[0] + '#' + M[st.cur].id, 'Havola nusxalandi.');
addEventListener('hashchange', () => { if (hashLock) { hashLock = false; return; } const h = location.hash.slice(1); if (h === 'lab') goLab(); else if (h === 'video') goVideo(); else { const i = M.findIndex(m => m.id === h); if (i >= 0) goDoor(i); } });
addEventListener('claude:export', e => e.detail.setRows('#strip', M.map((m, i) => ({ Model: m.name, Daraja: T(m).label, 'Po‘lat, mm': `${T(m).steelOut}/${T(m).steelIn}`, Kontur: T(m).contours, 'Tavaqa, mm': T(m).leafThk, 'O‘lcham': st.sizes[i].join('×'), Tashqi: m.out.t, Ichki: m.inn.t }))));

/* ================= erkin yurish (birinchi shaxs) ================= */
const fp = { yaw: 0, pitch: 0, keys: {}, vel: V3(0, 0, 0), joy: { x: 0, y: 0 }, walkTo: null, push: 0, ptrs: new Map(), pinch: 0, look: null, moved: 0 };
function fpSync() { const d = ctl.target.clone().sub(cam.position).normalize(); fp.yaw = Math.atan2(-d.x, -d.z); fp.pitch = Math.asin(clamp(d.y, -1, 1)); fp.vel.set(0, 0, 0); }
function toLocal(b, p) { return p.clone().sub(V3(b.x, 0, b.z)).applyAxisAngle(V3(0, 1, 0), -b.rot); }
function inRoom(i, p, pad = .3) {
  const b = bays[i], r = b.room, v = toLocal(b.base, p), W = st.sizes[i][0] / 1000;
  if (v.x > -r.RW / 2 + pad && v.x < r.RW / 2 - pad && v.z < r.zb - pad && v.z > r.zb - r.RD + pad) return 'room';
  const open = b.door.leaves.some(l => !l.narrow && l.t > .75);
  if (open && Math.abs(v.x) < W / 2 - .18 && v.z <= .9 && v.z >= r.zb - .4) return 'door';
  return null;
}
function allowed(p) {
  const inHall = p.x > -AISLE + .35 && p.x < AISLE - .35 && p.z < Z0 - .6 && p.z > Z1 + .5;
  if (inHall) { const half = lab.wallG ? (Math.max(3.2, st.sizes[st.cur][0] / 1000 + 1.4)) / 2 + .15 : 0; if (Math.abs(p.x) < half && Math.abs(p.z - LAB_DOOR) < .4) return false; return true; }
  for (const i of nearBays(p)) if (inRoom(i, p)) return true;
  return false;
}
function nearBays(p) { return bays.filter(b => Math.abs(b.base.z - p.z) < 3).map(b => b.i); }
function stepFP(dt) {
  if (busy && !face) { cam.lookAt(ctl.target); return; }
  const k = fp.keys, speed = (k.shift ? 4 : 2.2);
  let mz = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - fp.joy.y, mx = (k.d ? 1 : 0) - (k.a ? 1 : 0) + fp.joy.x;
  fp.yaw += ((k.arrowleft || k.q ? 1 : 0) - (k.arrowright || k.e ? 1 : 0)) * 1.7 * dt;
  const fwd = V3(-Math.sin(fp.yaw), 0, -Math.cos(fp.yaw)), right = V3(Math.cos(fp.yaw), 0, -Math.sin(fp.yaw));
  const want = fwd.clone().multiplyScalar(mz).add(right.clone().multiplyScalar(mx)); if (want.lengthSq() > 1) want.normalize(); want.multiplyScalar(speed);
  if (fp.walkTo) { const d = fp.walkTo.clone().sub(cam.position); d.y = 0; const L = d.length(); if (L < .08 || want.lengthSq() > .01) fp.walkTo = null; else want.copy(d.normalize().multiplyScalar(Math.min(2.6, L * 2.2))); }
  if (Math.abs(fp.push) > .001) { want.add(fwd.clone().multiplyScalar(fp.push * 7)); fp.push *= Math.pow(.02, dt); }
  fp.vel.lerp(want, Math.min(1, dt * 8));
  const p = cam.position;
  if (fp.vel.lengthSq() > 1e-5) {
    const step = fp.vel.clone().multiplyScalar(dt), n = p.clone().add(step);
    if (allowed(n) || !allowed(p)) p.copy(n); else { const nx = p.clone(); nx.x += step.x; const nz = p.clone(); nz.z += step.z; if (allowed(nx)) p.copy(nx); else if (allowed(nz)) p.copy(nz); else fp.vel.set(0, 0, 0); }
    p.y += (1.6 - p.y) * Math.min(1, dt * 2); fp.moved += fp.vel.length() * dt;
    if (fp.moved > .3) { fp.moved = 0; if (st.tour) tour(false); $('lower').classList.remove('on'); }
  }
  fp.pitch = clamp(fp.pitch, -1.15, 1.1);
  const dir = V3(-Math.sin(fp.yaw) * Math.cos(fp.pitch), Math.sin(fp.pitch), -Math.cos(fp.yaw) * Math.cos(fp.pitch));
  ctl.target.copy(p).addScaledVector(dir, 2.5); cam.lookAt(ctl.target);
  { const fv = st.exp ? (MOBILE ? 78 : 52) : 50; if (cam.fov !== fv && !fly) { cam.fov += (fv - cam.fov) * Math.min(1, dt * 1.5); if (Math.abs(cam.fov - fv) < .01) cam.fov = fv; cam.updateProjectionMatrix(); } }
  zoneT += dt; if (zoneT > .35) { zoneT = 0; zoneUpdate(); }
}
/* yurganda qaysi eshik oldida turganini aniqlash */
let zoneT = 0;
function zoneUpdate() {
  if (busy || fly || !entered) return; const p = cam.position;
  if (p.z < LAB_GLASS - .3 && st.mode !== 'lab') { if (st.exp) toggleExp(false); st.mode = 'lab'; st.side = p.z < LAB_DOOR ? 'in' : 'out'; buildLabDoor(); setHD(lab.door, true); hdOnly([lab.door]); setFactor(st.factor); showLabels(lab.labels, true); spot.intensity = 0; roomLight.intensity = 0; ui.model(); hashSet('lab'); return; }
  if (st.mode === 'lab') { if (p.z > LAB_GLASS + .3) { st.mode = 'door'; setFactor(null); showLabels(lab.labels, false); ui.model(); } else { const s2 = p.z < LAB_DOOR ? 'in' : 'out'; if (s2 !== st.side) { st.side = s2; ui.model(); } return; } }
  if (p.x > 1.2 && p.z > 1.2 && p.z < 4.6) { if (st.mode !== 'video') { st.mode = 'video'; ui.model(); hashSet('video'); } return; }
  if (st.mode === 'video') { st.mode = 'door'; ui.model(); }
  let best = -1, bd = 9;
  bays.forEach(b => { const c = V3(b.base.x, 1, b.base.z), v = c.clone().sub(p); v.y = 0; const d = v.length(); const f = V3(-Math.sin(fp.yaw), 0, -Math.cos(fp.yaw)); const facing = v.normalize().dot(f); const r = inRoom(b.i, p); if (r) { best = b.i; bd = 0; } else if (d < 3.6 && facing > .35 && d < bd) { bd = d; best = b.i; } });
  const side = best >= 0 && inRoom(best, p) ? 'in' : 'out';
  if (best >= 0 && best !== st.cur) { const prev = st.cur; st.cur = best; if (st.exp) toggleExp(false); moveLights(best); setHD(bays[best].door, true); hdOnly([bays[best].door, bays[prev] && bays[prev].door]); st.side = side; ui.model(); ui.lower(true); hashSet(M[best].id); if (MOBILE) setTimeout(() => $('lower').classList.remove('on'), 3500); }
  else if (best >= 0 && side !== st.side) { st.side = side; ui.model(); }
}
/* boshqaruv: sichqoncha / barmoq / klaviatura / g'ildirak / joystik */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
const cvs = R.domElement;
cvs.addEventListener('pointerdown', e => { cvs.setPointerCapture(e.pointerId); fp.ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (fp.ptrs.size === 1) { down = [e.clientX, e.clientY]; fp.look = [e.clientX, e.clientY]; } else { down = null; fp.look = null; const [a, b] = [...fp.ptrs.values()]; fp.pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
cvs.addEventListener('pointermove', e => {
  if (!fp.ptrs.has(e.pointerId)) return; fp.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (fp.ptrs.size === 2) { const [a, b] = [...fp.ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); fp.push += (d - fp.pinch) * .0025; fp.pinch = d; return; }
  if (fp.look && !fly && !(busy && !face)) { const sp = e.pointerType === 'touch' ? .006 : .0042; fp.yaw += (e.clientX - fp.look[0]) * sp; fp.pitch += (e.clientY - fp.look[1]) * sp * .8; fp.look = [e.clientX, e.clientY]; if (st.tour) tour(false); }
});
const ptrEnd = e => { fp.ptrs.delete(e.pointerId); if (fp.ptrs.size < 2) fp.pinch = 0; if (!fp.ptrs.size) fp.look = null; };
cvs.addEventListener('pointercancel', ptrEnd);
cvs.addEventListener('pointerup', e => {
  ptrEnd(e);
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || busy || fly) return; down = null;
  const r = cvs.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam);
  if (st.exp && layersG) { const lh2 = ray.intersectObject(layersG, true)[0]; if (lh2) { let o = lh2.object; while (o && !(o.userData.info && o.userData.info.bd)) o = o.parent; if (o) { laySelect(o.userData.info.i, true); return; } } }
  const doors = st.mode === 'lab' && lab.door ? lab.door.pick : bays.flatMap(b => b.door.pick);
  const floors = [FLOORS.hall, FLOORS.labA, FLOORS.labB, ...bays.map(b => b.floor)].filter(Boolean);
  const hit = ray.intersectObjects([...vids.map(o => o.mesh), board, ...doors, ...floors].filter(Boolean), false)[0]; if (!hit) return;
  const o = hit.object; tour(false);
  if (o === board) { if (hit.distance < 7) openContact(); else walkTo(hit.point, true); return; }
  if (o.userData.vid !== undefined) { if (hit.distance < 7) openVideo(o.userData.vid); else walkTo(hit.point, true); return; }
  if (floors.includes(o)) { walkTo(hit.point); return; }
  const L = o.userData.leafRef; if (!L) return;
  if (st.mode === 'door') { const bi = bays.findIndex(b => b.door.pick.includes(o)); if (bi !== st.cur || hit.distance > 4.5) { goDoor(bi); return; } }
  L.target = L.target ? 0 : 1; if (!L.narrow && !L.target) activeDoor().leaves.forEach(x => { if (x.narrow) x.target = 0; }); ui.leafBtns();
});
const marker = new THREE.Mesh(new THREE.RingGeometry(.16, .2, 40), new THREE.MeshBasicMaterial({ color: '#ffd9a8', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
marker.rotation.x = -Math.PI / 2; scene.add(marker);
function walkTo(pt, stopShort) {
  const t = V3(pt.x, cam.position.y, pt.z); if (stopShort) { const d = t.clone().sub(cam.position); d.y = 0; t.sub(d.normalize().multiplyScalar(2.2)); }
  for (let k = 0; k < 20 && !allowed(t); k++) t.lerp(cam.position, .15);
  if (!allowed(t)) return; fp.walkTo = t; marker.position.set(pt.x, .012, pt.z); marker.material.opacity = .9;
}
cvs.addEventListener('wheel', e => { e.preventDefault(); if (fly || (busy && !face)) return; fp.push += -e.deltaY * .0012; if (st.tour) tour(false); }, { passive: false });
addEventListener('keydown', e => { if ((e.target.closest && e.target.closest('input,textarea')) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { fp.keys[k] = true; if (k.startsWith('arrow')) e.preventDefault(); if (st.tour) tour(false); } });
addEventListener('keyup', e => { fp.keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { fp.keys = {}; });
/* joystik (telefon) */
{
  const j = $('joy'), kn = $('knob'); let id = null, c = [0, 0];
  const mv = e => { const dx = e.clientX - c[0], dy = e.clientY - c[1], L = Math.min(46, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); const x = Math.cos(a) * L, y = Math.sin(a) * L; kn.style.transform = `translate(${x}px,${y}px)`; fp.joy.x = x / 46; fp.joy.y = y / 46; };
  j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); const r = j.getBoundingClientRect(); c = [r.left + r.width / 2, r.top + r.height / 2]; mv(e); if (st.tour) tour(false); });
  j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
  const up = e => { if (e.pointerId !== id) return; id = null; fp.joy.x = fp.joy.y = 0; kn.style.transform = ''; };
  j.addEventListener('pointerup', up); j.addEventListener('pointercancel', up);
}
/* pastdagi katalog: sichqoncha g'ildiragi bilan gorizontal suriladi */
for (const id of ['strip', 'filt']) { const el = $(id); el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); el.scrollBy({ left: e.deltaY * 1.2, behavior: 'auto' }); } }, { passive: false }); }
{ const el = document.querySelector('.ctrl'); el.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); el.scrollBy({ left: e.deltaY }); } }, { passive: false }); }
$('sl').onclick = () => $('strip').scrollBy({ left: -$('strip').clientWidth * .8, behavior: 'smooth' });
$('sr').onclick = () => $('strip').scrollBy({ left: $('strip').clientWidth * .8, behavior: 'smooth' });

/* ================= zona bannerlari ================= */
function buildZones() {
  const seen = {};
  M.forEach((m, i) => { if (seen[m.tier]) return; seen[m.tier] = 1;
    const z = bays[i].base.z + 1.35, t = T(m);
    const sub = { standart: 'Ishonchli va hamyonbop', comfort: 'Qalinroq po‘lat, 3 kontur rezina', premium: 'Eng yuqori himoya va dizayn, aqlli qulflar' }[m.tier];
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: .35, emissiveMap: signTex([[t.label.toUpperCase(), 120, '#ffffff', 800, 92], [sub, 46, '#ffd9a8', 500, 196]]), side: THREE.DoubleSide }));
    sg.position.set(0, HH - .62, z); world.add(sg);
    world.add(at(box(2.64, .54, .02, mat.portal), 0, HH - .62, z - .015));
    for (const x of [-1.1, 1.1]) world.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .37, 6), mat.dark), x, HH - .185, z));
  });
}

/* ================= Face ID namoyishi ================= */
let face = null;
async function faceScan() {
  if (busy || face || st.mode !== 'door') return; const m = M[st.cur]; if (m.handle !== 'smart') return;
  const d = bays[st.cur].door, l = d.leaves.find(x => !x.narrow);
  if (l.target) { l.target = 0; ui.leafBtns(); await new Promise(r => setTimeout(r, 900)); }
  busy = true;
  const [u, v] = m.lock || [.08, .55], x = l.sgn > 0 ? u * l.lw : -(1 - u) * l.lw;
  const g = new THREE.Group(); g.position.set(x, d.y0 + v * d.lh, .014); l.piv.add(g);
  const add = (geo, op) => { const mm = new THREE.MeshBasicMaterial({ color: '#3fb6ff', transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }); const o = new THREE.Mesh(geo, mm); g.add(o); return o; };
  const ring = add(new THREE.RingGeometry(.03, .036, 40), .9);
  const sweep = add(new THREE.PlaneGeometry(.22, .006), .9); sweep.position.z = .06;
  const corners = [];
  for (const [cx, cy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const a = add(new THREE.PlaneGeometry(.05, .006), .9), b = add(new THREE.PlaneGeometry(.006, .05), .9); a.position.set(cx * .1, cy * .14, .06); b.position.set(cx * .122, cy * .12, .06); corners.push(a, b); }
  const lb = label('Yuz skanerlanmoqda…', 'scan'); lb.position.set(0, .24, .06); g.add(lb);
  face = { g, t: 0, l, lb, run: false, parts: [ring, sweep, ...corners], sweep, ring };
  const wp = g.getWorldPosition(new THREE.Vector3()), n = bays[st.cur].base.n;
  await flyTo({ p: wp.clone().add(n.clone().multiplyScalar(MOBILE ? 1.6 : 1.25)).add(V3(0, .06, .25)), t: wp.clone().add(V3(0, -.05, 0)), fov: 40 }, 1.5);
  face.run = true; ui.lower(false);
}
function stepFace(dt) {
  if (!face || !face.run) return; face.t += dt; const t = face.t, ok = t > 2;
  const c = ok ? '#3fe08a' : '#3fb6ff'; face.parts.forEach(o => o.material.color.set(c));
  face.sweep.position.y = ok ? 0 : Math.sin(t * 4.2) * .12; face.sweep.visible = !ok;
  face.ring.scale.setScalar(1 + .15 * Math.sin(t * 6));
  face.lb.element.textContent = ok ? 'Yuz tanildi ✓ Eshik ochilmoqda' : 'Yuz skanerlanmoqda…'; face.lb.element.classList.toggle('ok', ok);
  if (t > 2.4 && !face.opened) { face.opened = true; face.l.target = 1; ui.leafBtns(); }
  if (t > 4) { const f = face; face = null; dispose(f.g); flyTo(poseDoor(st.cur), 1.8).then(() => { limitOrbit(); busy = false; ui.lower(true); }); }
}

/* ================= smart lock video devori ================= */
const vids = []; let vidWall = null, entered = false;
const VZ = [3.95, 3.28, 2.61, 1.94], VC = 2.95;
function buildVideoWall() {
  VIDEOS.forEach((v, k) => {
    const el = document.createElement('video'); el.src = v.src; el.muted = true; el.loop = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'none';
    const pt = loader.load(v.poster); pt.colorSpace = THREE.SRGBColorSpace;
    const vt = new THREE.VideoTexture(el); vt.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(.56, .995), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false }));
    mesh.position.set(AISLE - .06, 1.5, VZ[k]); mesh.rotation.y = -Math.PI / 2; mesh.userData.vid = k; world.add(mesh);
    el.addEventListener('playing', () => { mesh.material.map = vt; mesh.material.needsUpdate = true; });
    world.add(at(box(.05, 1.07, .64, mat.portal, .01), AISLE - .02, 1.5, VZ[k]));
    vids.push({ el, mesh, v });
  });
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .36), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: .4, emissiveMap: signTex([['SMART LOCK · Face ID', 78, '#ffffff', 800, 90], ['Yuz · barmoq izi · PIN · karta · ilova · kalit', 40, '#9fd0f2', 500, 192]]) }));
  hs.position.set(AISLE - .03, 2.36, VC); hs.rotation.y = -Math.PI / 2; world.add(hs);
}
let vTick = 0;
function stepVideos(dt) {
  if (!entered || (vTick += dt) < .5) return; vTick = 0;
  const near = !document.hidden && !$('vmodal').open && cam.position.distanceTo(V3(AISLE, 1.5, VC)) < 9;
  vids.forEach(o => { if (near && o.el.paused) { o.el.preload = 'auto'; o.el.play().catch(() => {}); } else if (!near && !o.el.paused) o.el.pause(); });
}
function openVideo(k) { const p = $('vplayer'); p.src = VIDEOS[k].src; p.poster = VIDEOS[k].poster; $('vtitle').textContent = VIDEOS[k].t; $('vmodal').showModal(); p.play().catch(() => {}); }
async function goVideo() {
  if (busy) return; busy = true; if (st.exp) toggleExp(false);
  const wasLab = st.mode === 'lab'; if (bays[st.cur]) bays[st.cur].door.leaves.forEach(l => l.target = 0);
  st.mode = 'video'; st.side = 'out'; setFactor(null); showLabels(lab.labels, false); ui.model(); hashSet('video');
  spot.position.set(.6, HH - .15, VC); spot.target.position.set(AISLE, 1.4, VC); spot.intensity = 10; roomLight.intensity = 0;
  const via = wasLab ? [V3(0, 1.8, LAB_GLASS + 1.5), V3(0, 1.8, VC - 3)] : null;
  await flyTo({ p: V3(MOBILE ? -2.5 : -1.3, 1.55, VC), t: V3(AISLE, 1.45, VC), fov: MOBILE ? 62 : 46 }, wasLab ? 4 : 2.6, via);
  limitOrbit(); busy = false; ui.lower(true);
}

/* ================= bog'lanish ================= */
let board = null;
function buildContactBoard() {
  const c = document.createElement('canvas'); c.width = 1100; c.height = 650; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAXA;
  const imgs = {}; let left = 3;
  const draw = () => {
    g.fillStyle = '#121316'; g.fillRect(0, 0, 1100, 650); g.fillStyle = '#1f8fd6'; g.fillRect(60, 150, 90, 6);
    if (imgs.logo) g.drawImage(imgs.logo, 60, 40, 120, 95);
    g.fillStyle = '#fff'; g.font = '800 64px Montserrat,Inter,sans-serif'; g.fillText('Bog‘lanish', 200, 110);
    g.font = '500 30px Inter,sans-serif'; g.fillStyle = '#9aa0a8'; g.fillText('Showroom manzili', 60, 210);
    g.fillStyle = '#fff'; g.font = '700 36px Inter,sans-serif'; g.fillText(CONTACT.address, 60, 255);
    g.fillStyle = '#9aa0a8'; g.font = '500 30px Inter,sans-serif'; g.fillText('Telefon', 60, 320);
    g.fillStyle = '#fff'; g.font = '700 40px Inter,sans-serif'; CONTACT.phones.forEach((ph, k) => g.fillText(ph, 60, 370 + k * 52));
    g.fillStyle = '#ffd9a8'; g.font = '600 30px Inter,sans-serif'; g.fillText('Instagram va Telegram: @zirhdoor', 60, 500);
    g.fillStyle = '#9aa0a8'; g.font = '500 26px Inter,sans-serif'; g.fillText('Kanal: ' + CONTACT.tgChannel.replace('https://', ''), 60, 545);
    if (imgs.ig) { g.fillStyle = '#fff'; g.fillRect(720, 200, 170, 170); g.drawImage(imgs.ig, 725, 205, 160, 160); }
    if (imgs.tg) { g.fillStyle = '#fff'; g.fillRect(900, 200, 170, 170); g.drawImage(imgs.tg, 905, 205, 160, 160); }
    g.fillStyle = '#cfd3d8'; g.font = '600 26px Inter,sans-serif'; g.fillText('Instagram', 745, 405); g.fillText('Telegram', 930, 405);
    tex.needsUpdate = true;
  };
  for (const [k, src] of [['logo', 'tex/logo_w.png'], ['ig', 'tex/qr_ig.png'], ['tg', 'tex/qr_tg.png']]) { const im = new Image(); im.onload = () => { imgs[k] = im; draw(); }; im.src = src; }
  draw();
  board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, emissiveIntensity: .75, roughness: .6 }));
  board.position.set(-AISLE + .065, 1.85, 3.15); board.rotation.y = Math.PI / 2; world.add(board);
  world.add(at(box(.05, 1.38, 2.28, mat.portal, .01), -AISLE + .02, 1.85, 3.15));
}
function openContact() {
  const C = CONTACT, a = (h, t, cls = '') => `<a class="cbtn ${cls}" href="${esc(h)}" target="_blank" rel="noopener">${t}</a>`;
  $('cbody').innerHTML = `<p class="cl">Showroom manzili</p><p class="cv">${esc(C.address)}</p>
    <p class="cl">Telefon</p>${C.phones.map(p => `<p class="cv"><a href="tel:${esc(p.replace(/\s/g, ''))}">${esc(p)}</a></p>`).join('')}
    <div class="cacts">${a(C.tgManager, 'Menejerga yozish (Telegram)', 'pri')}${a(C.instagram, 'Instagram')}${a(C.tgChannel, 'Telegram kanal')}${a(`https://yandex.uz/maps/?rtext=~${C.geo[0]},${C.geo[1]}&rtt=auto`, 'Yandex Navigator: yo‘l')}${a(`yandexnavi://build_route_on_map?lat_to=${C.geo[0]}&lon_to=${C.geo[1]}`, 'Navigator ilovasida ochish')}</div>
    <p class="cn">Instagram: ${esc(C.instagram.replace('https://www.', ''))} · Telegram: ${esc(C.tgManager.replace('https://', ''))} · Kanal: ${esc(C.tgChannel.replace('https://', ''))}</p>`;
  $('cmodal').showModal();
}

/* ================= sikl ================= */
function resize() {
  const w = host.clientWidth, h = host.clientHeight; R.setSize(w, h); LR.setSize(w, h); composer.setSize(w, h); composer.setPixelRatio(R.getPixelRatio());
  cam.aspect = w / h; cam.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(host);
const clock = new THREE.Clock(); let introT = -1, time = 0, busyT = 0;
function stepLeaves(d, dt) { if (!d) return; d.leaves.forEach(l => {
  if (l.handles.length) { const want = (l.target === 1 && l.t < .12) || (l.target === 0 && l.t > .02 && l.t < .1) ? -.55 : 0; l.hang += (want - l.hang) * Math.min(1, dt * 12); l.handles.forEach(h => h.userData.lev.rotation.z = l.hang * h.userData.dir); }
  const lag = l.handles.length && l.target === 1 && l.t < .02 && l.hang > -.4 ? 0 : 1;
  l.t += (l.target - l.t) * Math.min(1, dt * 2.6) * lag; l.piv.rotation.y = -l.sgn * l.t * l.max; }); }
function tick() {
  const dt = Math.min(clock.getDelta(), .05); time += dt;
  if (introT >= 0) {
    introT += dt;
    ledMats.forEach(m => { const k = clamp((introT * 1.4 - (Z0 - m.userData.z) / 46 * 2.2 - .2) * 2, 0, 1); m.emissiveIntensity = k * (m.userData.floor ? .5 : 1.3); });
    const k = clamp(introT / 2.6, 0, 1); hemi.intensity = .38 * k; fill.intensity = .3 * k; labLight.intensity = 1.4 * k;
    if (introT > 4) introT = -1;
  }
  const md = MOOD[st.factor] || MOOD.null; if (introT < 0) labLight.intensity += ((st.mode === 'lab' ? md.li : .6) - labLight.intensity) * Math.min(1, dt * 2);
  homeLight.intensity = st.mode === 'lab' ? 3 : .8;
  if (busy && !fly && !face) { if ((busyT += dt) > 2.5) busy = false; } else busyT = 0;
  if (!stepFly(dt) && !fly) stepFP(dt);
  bays.forEach(b => stepLeaves(b.door, dt)); stepLeaves(lab.door, dt);
  if (layersG) { expT += ((st.exp ? 1 : 0) - expT) * Math.min(1, dt * 2.8); layoutLayers(layersG, expT); const b = bays[st.cur]; if (b) b.door.leaves.forEach(l => l.piv.visible = expT < .05); if (!st.exp && expT < .01) { dispose(layersG); layersG = null; } }
  stepFX(dt, time); stepFace(dt); stepVideos(dt); if (marker.material.opacity > 0) marker.material.opacity = fp.walkTo ? .9 : Math.max(0, marker.material.opacity - dt * 2);
  if (st.hd) { bloom.enabled = true; composer.render(); } else R.render(scene, cam);
  LR.render(scene, cam); requestAnimationFrame(tick);
}

/* ================= ishga tushirish ================= */
buildHall(); M.forEach((m, i) => buildBay(i)); buildSideWalls(); buildLabStatic(); initFX(); buildZones(); buildVideoWall(); buildContactBoard();
st.cur = 0; buildLabDoor(); setFactor(null); showLabels(lab.labels, false);
$('bQ').textContent = st.hd ? 'HD' : 'Tez'; $('bQ').setAttribute('aria-pressed', st.hd);
ui.model(); resize(); progress(); tick();
cam.lookAt(ctl.target);
async function enter() {
  if (entered) return; entered = true;
  document.body.classList.add('in'); introT = 0;
  const h = location.hash.slice(1); const target = h === 'lab' || h === 'video' ? h : Math.max(0, M.findIndex(m => m.id === h));
  await new Promise(r => setTimeout(r, RM ? 0 : 1400));
  if (target === 'lab') { st.mode = 'door'; await goLab(); }
  else if (target === 'video') { st.mode = 'door'; await goVideo(); }
  else { st.cur = target; st.mode = 'door'; moveLights(target); setHD(bays[target].door, true); ui.model(); busy = true; const lw = $('lower'); lw.innerHTML = '<small>ZIRHDOOR showroom</small><h2>Xush kelibsiz!</h2><p>Eshiklarni ochib ko‘ring, ichiga kiring va sinab ko‘ring</p>'; lw.classList.add('on'); setTimeout(() => lw.classList.remove('on'), 3200); await flyTo(poseDoor(target), RM ? .01 : 4.2, [new THREE.Vector3(0, 1.7, 1.5), new THREE.Vector3(0, 1.75, bays[target].base.z + 2.6)]); busy = false; limitOrbit(); ui.lower(true); hashSet(M[target].id); }
  showHint();
}
function showHint() { const h = $('hint'); h.textContent = MOBILE ? 'Chapdagi joystik bilan yuring · ekranni suring — atrofga qarang · polga bosing — o‘sha joyga borasiz' : 'W A S D yoki strelkalar — yurish · sichqonchani bosib suring — atrofga qarash · g‘ildirak — oldinga/orqaga · polga bosing — o‘sha joyga borasiz'; h.classList.add('on'); setTimeout(() => h.classList.remove('on'), 9000); }
$('enter').onclick = enter;
setTimeout(() => { $('enter').disabled = false; }, 7000);
window.__zd = { fp, fpSync, walkTo, bays, V3, faceScan, goVideo, openContact, ff: () => { if (fly) fly.T = 1; }, st, cam, ctl, goDoor, goLab, setFactor, setLeaf, toggleSide, toggleExp, enter, R };
