import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/addons/libs/meshopt_decoder.module.js";
import { PROJECTS, STUDIO } from "./data/projects.js";

// ---------- constants ----------
const R = 10;            // tower radius
const ROWS = 16;         // rings of screens
const PER_ROW = 16;      // screens per ring
const ROW_H = 2.55;
const Y0 = 1.45;
const TOP = Y0 + (ROWS - 1) * ROW_H + 1.4;
const PANEL_W = 3.45, PANEL_H = PANEL_W / 1.6;

const FEATURED = PROJECTS.filter((p) => p.featured);
const NF = FEATURED.length;

// scroll map
const P = { heroEnd: 0.05, descEnd: 0.25, turnEnd: 0.365, galEnd: 0.895, riseMid: 0.94 };
const DESC_Y = 15;

const BG = new THREE.Color("#120a0c");
const BG_OUT = new THREE.Color("#1c0b10");

// part of a page that fits on a 16:10 screen (pages are captured 1280px wide)
const fracOf = (tex) => { const im = tex && tex.image; return im && im.width ? Math.min(1, im.width / 1.6 / im.height) : 1; };

// ---------- renderer / scene ----------
const canvas = document.getElementById("gl");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (err) {
  // no WebGL on this device: show the plain list of projects instead
  location.replace("projects/");
  throw err;
}
const isMobile = matchMedia("(max-width: 760px)").matches || /Mobi|Android/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = BG.clone();
scene.fog = new THREE.Fog(BG.clone(), 12, 52);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);

// ---------- loading ----------
const manager = new THREE.LoadingManager();
const ldBar = document.querySelector(".ld-bar i"), ldPct = document.querySelector(".ld-pct");
manager.onProgress = (_u, l, t) => { const p = Math.round((l / t) * 100); ldBar.style.width = p + "%"; ldPct.textContent = p + "%"; };
let ready = false;
manager.onLoad = () => { ready = true; setTimeout(() => document.getElementById("loader").classList.add("done"), 250); };
const texLoader = new THREE.TextureLoader(manager);

const panels = [];
const screenTex = new Map();
for (const p of PROJECTS) {
  const t = texLoader.load(`assets/screens/${p.id}.webp`, () => {
    // attach the wall copies once the picture exists
    for (const s of panels) if (s.src === t) {
      s.frac = fracOf(t);
      s.map = t.clone(); s.map.repeat.set(1, s.frac);
      s.m.material.map = s.map; s.m.material.color.setHex(0xe8e8e8); s.m.material.needsUpdate = true;
    }
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  screenTex.set(p.id, t);
}

// ---------- the tower ----------
const tower = new THREE.Group();
scene.add(tower);

const wall = new THREE.Mesh(
  new THREE.CylinderGeometry(R + 0.35, R + 0.35, TOP + 2, 64, 1, true),
  new THREE.MeshBasicMaterial({ color: 0x0a0607, side: THREE.BackSide })
);
wall.position.y = (TOP + 2) / 2 - 1;
tower.add(wall);

const rim = new THREE.Mesh(new THREE.RingGeometry(R + 0.35, R + 1.2, 96), new THREE.MeshBasicMaterial({ color: 0x1a0d10, side: THREE.DoubleSide }));
rim.rotation.x = -Math.PI / 2; rim.position.y = TOP + 1;
tower.add(rim);

const panelGeo = new THREE.PlaneGeometry(PANEL_W, PANEL_H);
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const dummyMap = { offset: { y: 0 } };

for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < PER_ROW; c++) {
    const a = ((c + (r % 2) * 0.5) / PER_ROW) * Math.PI * 2 + (rnd() - 0.5) * 0.025;
    const s = 0.92 + rnd() * 0.08;
    const y = Y0 + r * ROW_H + (rnd() - 0.5) * 0.22;
    const proj = PROJECTS[(r * 5 + c * 7 + (r * c) % 3) % PROJECTS.length];
    const mat = new THREE.MeshBasicMaterial({ color: 0x1c1216 });
    const g = new THREE.Group();
    const m = new THREE.Mesh(panelGeo, mat);
    g.add(m);
    g.position.set(Math.cos(a) * (R - 0.02 - rnd() * 0.1), y, Math.sin(a) * R);
    g.scale.setScalar(s);
    g.lookAt(0, y, 0);
    g.rotateY((rnd() - 0.5) * 0.06);
    tower.add(g);
    panels.push({ g, m, map: dummyMap, frac: 1, src: screenTex.get(proj.id), angle: a, row: r, proj, speed: 0.03 + rnd() * 0.045, phase: rnd() });
  }
}

// ---------- floor ----------
const floorMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `varying vec2 vUv;
    void main(){ vec2 p = vUv - .5; float d = length(p) * 2.;
      vec3 c1 = vec3(.13,.33,1.0); vec3 c2 = vec3(.05,.16,.78);
      vec3 col = mix(c1, c2, smoothstep(.0, 1., d));
      col += vec3(.08,.12,.3) * (1. - smoothstep(0., .55, d));
      col *= 1. - .25 * smoothstep(.9, 1., d);
      gl_FragColor = vec4(col, 1.); }`,
  fog: false,
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.4, 128), floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(R, 64), new THREE.ShadowMaterial({ opacity: 0.6, color: 0x000522 }));
shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.y = 0.003; shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

const blobCanvas = document.createElement("canvas"); blobCanvas.width = blobCanvas.height = 128;
{ const x = blobCanvas.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(0,0,20,.75)"); g.addColorStop(1, "rgba(0,0,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(blobCanvas), transparent: true, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006;
scene.add(blob);

// ---------- lights (for the figure) ----------
scene.add(new THREE.HemisphereLight(0x8a90b0, 0x1d3cff, 1.1));
const key = new THREE.DirectionalLight(0xdfe6ff, 2.2);
key.position.set(1.5, 11, -7);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 30 });
key.shadow.bias = -0.0005;
scene.add(key);
const rimLight = new THREE.PointLight(0xffffff, 18, 14, 2);
rimLight.position.set(0, 3.2, -3.5);
scene.add(rimLight);

// ---------- figure ----------
const figure = new THREE.Group();
scene.add(figure);
let mixer = null;
new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).load("assets/models/Soldier.glb", (gltf) => {
  const model = gltf.scene;
  const dark = new THREE.MeshStandardMaterial({ color: 0x0d0e14, roughness: 0.55, metalness: 0.15 });
  model.traverse((o) => { if (o.isMesh) { o.material = dark; o.castShadow = true; o.frustumCulled = false; } });
  const box = new THREE.Box3().setFromObject(model);
  const h = box.max.y - box.min.y;
  model.scale.setScalar(1.78 / h);
  model.position.y = -box.min.y * (1.78 / h);
  figure.add(model);
  mixer = new THREE.AnimationMixer(model);
  const idle = gltf.animations.find((a) => /idle/i.test(a.name)) || gltf.animations[0];
  if (idle) mixer.clipAction(idle).play();
});

// ---------- dust ----------
const dustN = isMobile ? 260 : 480;
const dustPos = new Float32Array(dustN * 3), dustSpd = new Float32Array(dustN);
for (let i = 0; i < dustN; i++) {
  const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (R - 0.8);
  dustPos.set([Math.cos(a) * r, Math.random() * TOP, Math.sin(a) * r], i * 3);
  dustSpd[i] = 0.05 + Math.random() * 0.15;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dotCanvas = document.createElement("canvas"); dotCanvas.width = dotCanvas.height = 32;
{ const x = dotCanvas.getContext("2d"); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.4, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.07, map: new THREE.CanvasTexture(dotCanvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
scene.add(dust);

// ---------- the presented screen ----------
const presenter = new THREE.Group();
const presScreen = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
const presBorder = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W + 0.07, PANEL_H + 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
presBorder.position.z = -0.01;
const glowCanvas = document.createElement("canvas"); glowCanvas.width = 512; glowCanvas.height = 352;
{ const x = glowCanvas.getContext("2d"); x.filter = "blur(26px)"; x.fillStyle = "#fff"; x.fillRect(64, 64, 384, 224); }
const presGlow = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W * 1.34, PANEL_H * 1.47), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.9 }));
presGlow.position.z = -0.03;
presenter.add(presGlow, presBorder, presScreen);
presenter.visible = false;
scene.add(presenter);

const hdCache = new Map();
function hdTexture(p) {
  if (!hdCache.has(p.id)) {
    const t = new THREE.TextureLoader().load(`assets/screens-hd/${p.id}.webp`, () => { t.userData.frac = fracOf(t); t.repeat.set(1, t.userData.frac); });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    hdCache.set(p.id, t);
  }
  return hdCache.get(p.id);
}

// ---------- camera poses ----------
const tmpCam = new THREE.PerspectiveCamera();
function poseQuat(pos, target, up) { tmpCam.position.copy(pos); tmpCam.up.copy(up); tmpCam.lookAt(target); return tmpCam.quaternion.clone(); }
const UP = new THREE.Vector3(0, 1, 0), NZ = new THREE.Vector3(0, 0, -1);
const qDown = poseQuat(new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, 0, 0), NZ);
const galPos = new THREE.Vector3(0, 1.85, 5.2);
const galTarget = new THREE.Vector3(0, 3.05, -10);
const qGal = poseQuat(galPos, galTarget, UP);
const outPos = new THREE.Vector3(0, 86, 21);
const qOut = poseQuat(outPos, new THREE.Vector3(0, 19, 0), NZ);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;
const heroY = () => TOP + 7.5;

// ---------- DOM ----------
const overlays = [...document.querySelectorAll(".ov")];
const $ = (id) => document.getElementById(id);
const indexEl = $("index");
FEATURED.forEach((p, i) => {
  const li = document.createElement("li");
  li.textContent = p.name;
  li.addEventListener("click", () => scrollToProgress(projectCenter(i)));
  indexEl.appendChild(li);
});
$("p-total").textContent = String(NF).padStart(2, "0");
$("contact").href = STUDIO.contact;
$("github").href = STUDIO.github;

function projectCenter(i) { return P.turnEnd + ((i + 0.5) / NF) * (P.galEnd - P.turnEnd); }
function scrollToProgress(p) {
  const max = document.documentElement.scrollHeight - innerHeight;
  window.scrollTo({ top: p * max, behavior: Math.abs(p - progress) > 0.25 ? "auto" : "smooth" });
}
$("btn-index").addEventListener("click", () => scrollToProgress(projectCenter(0)));
document.querySelector(".brand").addEventListener("click", (e) => { e.preventDefault(); scrollToProgress(0); });

let shownProject = -1;
function showProject(i) {
  if (i === shownProject) return;
  const first = shownProject < 0;
  shownProject = i;
  const p = FEATURED[i];
  const els = ["p-name", "p-kind", "p-tags", "p-quote"].map($).concat(document.querySelector(".project .count"));
  const apply = () => {
    $("p-num").textContent = String(i + 1).padStart(2, "0");
    $("p-name").textContent = p.name;
    $("p-kind").textContent = p.kind;
    $("p-tags").textContent = p.tags || "";
    $("p-quote").textContent = p.quote ? `“${p.quote}”` : "";
    $("p-open").href = p.url;
    $("p-open").textContent = `${p.linkLabel || "Open"} ↗`;
    els.forEach((e) => e.classList.remove("fade"));
  };
  [...indexEl.children].forEach((li, k) => li.classList.toggle("act", k === i));
  if (first) return apply();
  els.forEach((e) => e.classList.add("fade"));
  clearTimeout(showProject.t);
  showProject.t = setTimeout(apply, 260);
}
showProject(0);

let sheetOpen = false;
function showSheet(el) {
  for (const s of document.querySelectorAll(".sheet")) s.hidden = s !== el;
  sheetOpen = true; document.body.style.overflow = "hidden";
}
function closeSheets() {
  for (const s of document.querySelectorAll(".sheet")) s.hidden = true;
  sheetOpen = false; document.body.style.overflow = "";
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
}
function openModal(p) {
  const st = p.story || {};
  const i = FEATURED.indexOf(p);
  const label = `${p.linkLabel || "Open"} ↗`;
  $("m-title").textContent = p.name;
  $("m-open").href = p.url; $("m-open").textContent = label;
  $("c-eyebrow").textContent = i >= 0 ? `Project ${String(i + 1).padStart(2, "0")} of ${String(NF).padStart(2, "0")}` : "Project";
  $("c-name").textContent = p.name;
  $("c-brief").textContent = st.brief || p.kind;
  $("c-role").textContent = st.role || "—";
  $("c-when").textContent = st.when || "";
  $("c-when-row").hidden = !st.when;
  $("c-status").textContent = st.status || "—";
  $("c-stack").textContent = p.tags || "";
  $("c-built").replaceChildren(...(st.built || []).map((t) => { const li = document.createElement("li"); li.textContent = t; return li; }));
  $("c-link").href = p.url; $("c-link").textContent = label;
  document.querySelector("#modal .case").style.setProperty("--accent", p.glow);
  $("m-img").src = `assets/full/${p.id}.webp`;
  $("m-img").alt = `Full-page capture of ${p.name}`;
  showSheet($("modal"));
  $("m-scroll").scrollTop = 0;
}
function openAbout() {
  showSheet($("about"));
  $("about").querySelector(".m-body").scrollTop = 0;
  history.replaceState(null, "", "#about");
}
$("p-step").addEventListener("click", () => openModal(FEATURED[Math.max(0, shownProject)]));
$("m-close").addEventListener("click", closeSheets);
$("a-close").addEventListener("click", closeSheets);
$("btn-about").addEventListener("click", openAbout);
$("outro-about").addEventListener("click", openAbout);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheets(); });
if (location.hash === "#about") openAbout();

// "Now showing" ticker during the descent
let tick = 0;
setInterval(() => { tick = (tick + 1) % PROJECTS.length; $("now-name").textContent = PROJECTS[tick].name; }, 1700);

// click the floating screen to step inside
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener("click", (e) => {
  if (!presenter.visible) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.intersectObject(presScreen).length) openModal(FEATURED[Math.max(0, shownProject)]);
});

// ---------- sound (procedural drone) ----------
let audio = null;
$("btn-sound").addEventListener("click", () => {
  if (!audio) {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 0.7; lp.connect(master);
    [55, 82.41, 110.3, 164.8].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = (i - 1.5) * 6;
      const g = ctx.createGain(); g.gain.value = [0.5, 0.25, 0.18, 0.08][i]; o.connect(g); g.connect(lp); o.start();
    });
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    audio = { ctx, master, on: false };
  }
  audio.on = !audio.on;
  audio.ctx.resume();
  audio.master.gain.setTargetAtTime(audio.on ? 0.16 : 0, audio.ctx.currentTime, 0.6);
  $("btn-sound").textContent = audio.on ? "Sound on" : "Sound off";
});

// ---------- scroll ----------
let target = 0, progress = 0;
function readScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  target = max > 0 ? clamp01(scrollY / max) : 0;
}
addEventListener("scroll", readScroll, { passive: true });

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // keep roughly the same horizontal view on tall screens
  const hfov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(27.5)) * Math.max(camera.aspect, 1.15));
  camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hfov / 2) / camera.aspect)), 55, 92);
  camera.updateProjectionMatrix();
  readScroll();
}
addEventListener("resize", resize);
resize();

// ---------- per-frame ----------
const clock = new THREE.Clock();
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), c1 = new THREE.Color();
const ZA = new THREE.Vector3(0, 0, 1), XA = new THREE.Vector3(1, 0, 0);
let slot = null, slotFor = -1, figYaw = 0;
const portrait = () => camera.aspect < 0.9;

function pickSlot(i) {
  // the wall screen on row 1/2 closest to the front of the camera becomes project i
  if (slot) slot.g.visible = true;
  const row = 1 + (i % 2);
  const want = -Math.PI / 2 + ((i % 3) - 1) * 0.42;
  let best = null, bd = 1e9;
  for (const p of panels) {
    if (p.row !== row) continue;
    p.g.getWorldPosition(v1);
    const world = Math.atan2(v1.z, v1.x);
    const d = Math.abs(Math.atan2(Math.sin(world - want), Math.cos(world - want)));
    if (d < bd) { bd = d; best = p; }
  }
  slot = best; slotFor = i;
  const p = FEATURED[i];
  slot.src = screenTex.get(p.id);
  slot.frac = fracOf(slot.src);
  slot.map = slot.src.clone(); slot.map.repeat.set(1, slot.frac);
  slot.m.material.map = slot.map; slot.m.material.color.setHex(0xe8e8e8); slot.m.material.needsUpdate = true;
  slot.proj = p;
}

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (sheetOpen) return; // nothing to draw behind an open sheet
  const time = clock.elapsedTime;
  progress += (target - progress) * (1 - Math.exp(-dt * 5));
  const p = progress;

  for (const el of overlays) el.classList.toggle("on", ready && p >= +el.dataset.from && p < +el.dataset.to);

  // tower spin: slow idle spin plus scroll-driven twist
  const galT = seg(p, P.turnEnd, P.galEnd);
  tower.rotation.y = time * 0.035 + p * 2.2 + galT * 0.6;

  // screens scroll top -> bottom like recordings
  for (const s of panels) {
    const u = (time * s.speed + s.phase) % 1.4;
    const k = u < 0.15 ? 0 : u > 1.15 ? 1 : (u - 0.15);
    s.map.offset.y = (1 - s.frac) * (1 - k);
  }

  // ---- camera path ----
  const pos = v1, q = q1;
  if (p < P.descEnd) {
    const t = ease(seg(p, P.heroEnd * 0.3, P.descEnd));
    pos.set(0, lerp(heroY(), DESC_Y, t), 0);
    q.copy(qDown).multiply(q2.setFromAxisAngle(ZA, Math.sin(time * 0.2) * 0.02));
  } else if (p < P.turnEnd) {
    const raw = seg(p, P.descEnd, P.turnEnd);
    const t = ease(raw);
    const ty = ease(Math.pow(raw, 1.25));
    pos.set(0, lerp(DESC_Y, galPos.y, ty), lerp(0, galPos.z + (portrait() ? 2.2 : 0), t));
    q.copy(qDown).slerp(qGal, 1 - Math.pow(1 - raw, 2.2));
  } else if (p < P.galEnd) {
    pos.copy(galPos);
    pos.x += Math.sin(time * 0.25) * 0.15;
    pos.y += Math.sin(time * 0.31) * 0.05;
    if (portrait()) pos.z += 2.2;
    q.copy(qGal);
  } else if (p < P.riseMid) {
    const t = ease(seg(p, P.galEnd, P.riseMid));
    const gp = portrait() ? galPos.z + 2.2 : galPos.z;
    pos.set(0, lerp(galPos.y, 30, t), lerp(gp, 0, t));
    q.copy(qGal).slerp(qDown, Math.min(1, t * 1.6));
  } else {
    const t = ease(seg(p, P.riseMid, 1));
    pos.set(0, lerp(30, outPos.y, t), lerp(0, outPos.z, t));
    q.copy(qDown).slerp(qOut, t);
  }
  if (p >= P.turnEnd && p < P.galEnd && portrait()) q.multiply(q2.setFromAxisAngle(XA, 0.08));
  camera.position.copy(pos);
  camera.quaternion.copy(q);

  // background warms in the outro
  const outT = seg(p, P.riseMid, 1);
  scene.background.copy(BG).lerp(BG_OUT, outT);
  scene.fog.color.copy(scene.background);
  scene.fog.near = lerp(12, 60, outT); scene.fog.far = lerp(52, 160, outT);

  // ---- gallery: take one off the wall ----
  let wantYaw = 0;
  if (ready && p > P.turnEnd - 0.01 && p < P.galEnd + 0.005) {
    const x = galT * NF;
    const i = Math.min(NF - 1, Math.floor(x));
    const s = x - i;
    if (slotFor !== i) pickSlot(i);
    showProject(i);
    const p0 = FEATURED[i];
    const out = s < 0.3 ? easeOut(s / 0.3) : s > 0.8 ? 1 - ease((s - 0.8) / 0.2) : 1;
    const from = slot.g.getWorldPosition(v2);
    const fq = slot.g.getWorldQuaternion(q3);
    const scaleBig = portrait() ? 1.45 : 1.55;
    const to = v3.set(0, portrait() ? 3.75 : 3.6, -2.4);
    presenter.position.copy(from).lerp(to, out);
    presenter.quaternion.copy(fq).slerp(camera.quaternion, out);
    presenter.scale.setScalar(lerp(slot.g.scale.x, scaleBig, out));
    presenter.visible = out > 0.002;
    slot.g.visible = !presenter.visible;
    const hd = hdTexture(p0);
    const hdReady = hd.image && hd.image.width && hd.userData.frac;
    const map = hdReady ? hd : slot.map;
    const f = hdReady ? hd.userData.frac : slot.frac;
    if (presScreen.material.map !== map) { presScreen.material.map = map; presScreen.material.needsUpdate = true; }
    map.offset.y = (1 - f) * (1 - clamp01((s - 0.22) / 0.62));
    const glow = c1.set(p0.glow);
    presBorder.material.color.copy(glow);
    presGlow.material.color.copy(glow);
    presGlow.material.opacity = 0.85 * out;
    rimLight.color.copy(glow);
    rimLight.intensity = 6 + 16 * out;
    if (s < 0.3) wantYaw = Math.atan2(from.x, -from.z) * -0.35 * (1 - out);
  } else {
    presenter.visible = false;
    if (slot) slot.g.visible = true;
    rimLight.intensity = 10;
  }
  figYaw += (wantYaw - figYaw) * (1 - Math.exp(-dt * 3));
  figure.rotation.y = figYaw;

  // dust
  const arr = dustGeo.attributes.position.array;
  for (let i = 0; i < dustN; i++) { arr[i * 3 + 1] += dustSpd[i] * dt; if (arr[i * 3 + 1] > TOP) arr[i * 3 + 1] = 0; }
  dustGeo.attributes.position.needsUpdate = true;

  if (mixer) mixer.update(dt);
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(frame);
// hook for automated screenshots
window.__zoe = { setProgress: (v) => { target = progress = v; }, get ready() { return ready; } };
