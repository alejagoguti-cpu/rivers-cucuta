import './cesium-base';
import 'cesium/Build/Cesium/Widgets/widgets.css';
import * as Cesium from 'cesium';
import { ASSETS, PLACES, VIEWS, GEO, LOTE } from './config';
import { ArchCamera } from './arch-camera';
import { loadSite, enuToWorld, siteMatrix, type Site, type Building } from './site';
import { createTrafico, type Trafico } from './trafico';
import { gradeStage, skyStage } from './shaders';
import { createLookStudio, hexToRgbNorm, type LookParams, type PresetId } from './look-studio';
import { luzDeHora, lluviaStage, crearPanelTiempo, aplicarFiltro, type Clima, type Filtro } from './tiempo';

/* ============================================================
   RIVERS MALL · Cúcuta · visor arquitectónico
   CesiumJS + contexto modelado (huellas reales, alturas medidas, vías OSM) + ciudad real de Google afuera
   ============================================================ */

Cesium.Ion.defaultAccessToken = ASSETS.ionToken;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const container = $('cesiumContainer')!;
const loadingEl = $('loading')!;
const loadBar = $('loadBar')!;
const loadLabel = $('loadLabel')!;
const loadPct = $('loadPct')!;

function progress(label: string, ratio: number): void {
  loadLabel.textContent = label;
  const p = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
  loadBar.style.width = p + '%';
  loadPct.textContent = p + '%';
}

/* ------------------------------------------------------------ espectador */

const viewer = new Cesium.Viewer(container, {
  animation: false,
  timeline: false,
  baseLayerPicker: false,
  geocoder: false,
  homeButton: false,
  sceneModePicker: false,
  navigationHelpButton: false,
  fullscreenButton: false,
  infoBox: false,
  selectionIndicator: false,
  shadows: true,
  terrainShadows: Cesium.ShadowMode.RECEIVE_ONLY,
  terrain: Cesium.Terrain.fromWorldTerrain({ requestWaterMask: false, requestVertexNormals: true }),
  baseLayer: Cesium.ImageryLayer.fromProviderAsync(Cesium.IonImageryProvider.fromAssetId(ASSETS.imageryAssetId), {}),
  contextOptions: {
    webgl: { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false },
  },
  requestRenderMode: false,
  useBrowserRecommendedResolution: false,
});

const scene = viewer.scene;
scene.globe.enableLighting = true;
scene.globe.showGroundAtmosphere = true;
scene.globe.depthTestAgainstTerrain = true;
scene.globe.maximumScreenSpaceError = 2;
scene.fog.enabled = false;
scene.fog.density = 0.00018;
scene.fog.minimumBrightness = 0.04;
scene.highDynamicRange = true;
scene.msaaSamples = 4;
scene.postProcessStages.fxaa.enabled = true;
scene.screenSpaceCameraController.enableCollisionDetection = false;
scene.light = new Cesium.SunLight({ intensity: 3.0, color: Cesium.Color.fromCssColorString('#fff4e3') });

// sombras suaves de alta resolución estilo Unreal
const sm = viewer.shadowMap;
sm.softShadows = true;
sm.size = 4096;
sm.maximumDistance = 1200;
sm.darkness = 0.24;
sm.normalOffset = true;
// sesgo de profundidad ajustado: contacto firme en bases y sin rayado en muros/cubiertas
{
  const bias = sm as unknown as { _primitiveBias: { depthBias: number; normalOffsetScale: number; normalShadingSmooth: number }; _terrainBias: { depthBias: number } };
  bias._primitiveBias.depthBias = 0.0008;
  bias._primitiveBias.normalOffsetScale = 1.6;
  bias._primitiveBias.normalShadingSmooth = 0.35;
}

// oclusión ambiental: contacto en aleros, nichos y bases de edificios
const ao = scene.postProcessStages.ambientOcclusion;
ao.enabled = true;
ao.uniforms.intensity = 2.1;
ao.uniforms.bias = 0.08;
ao.uniforms.lengthCap = 0.35;
ao.uniforms.stepSize = 1.4;
ao.uniforms.blurStepSize = 1.0;

// bloom sutil en reflejos solares y ventanas nocturnas
const bloom = scene.postProcessStages.bloom;
bloom.enabled = true;
bloom.uniforms.glowOnly = false;
bloom.uniforms.contrast = 128;
bloom.uniforms.brightness = -0.36;
bloom.uniforms.delta = 1.0;
bloom.uniforms.sigma = 2.6;
bloom.uniforms.stepSize = 1.5;

// cielo andino con nubes animadas + etalonaje fílmico estilo Unreal
const smat = siteMatrix();
const axis = (col: number) => {
  const c = Cesium.Matrix4.getColumn(smat, col, new Cesium.Cartesian4());
  return new Cesium.Cartesian3(c.x, c.y, c.z);
};
const sky = skyStage(axis(0), axis(1), axis(2));
scene.postProcessStages.add(sky);
const grade = gradeStage();
scene.postProcessStages.add(grade);

(viewer.camera.frustum as Cesium.PerspectiveFrustum).fov = Cesium.Math.toRadians(48);

/* ------------------------------------------------------------ calidad adaptable */

// gráficas integradas: arranca en calidad media para que orbitar sea fluido
const glInfo = (() => { try { const gl = (scene as unknown as { context: { _gl: WebGL2RenderingContext } }).context._gl; const e = gl.getExtension("WEBGL_debug_renderer_info"); return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ""; } catch { return ""; } })();
const integrated = /Intel|UHD|Iris|Mali|Adreno|Apple GPU|SwiftShader/i.test(glInfo) && !/Arc/i.test(glInfo);
let site: Site | null = null;
/** celular o tableta: perfil liviano (resolución acotada, sin AO, sombras 1024, menos tráfico) */
const movil = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
(window as unknown as { __MOVIL__?: boolean }).__MOVIL__ = movil;
let quality = movil ? 0.25 : integrated ? 0.5 : 1;
function applyQuality(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // nunca por debajo de la resolución nativa de la pantalla (si no, se ve pixeleado)
  // escritorio: resolución nativa; celular: máx. 1,5x (las pantallas 3x matan la GPU sin ganar nitidez visible)
  viewer.resolutionScale = movil ? Math.min(dpr, 1.5) : dpr;
  sm.size = quality >= 1 ? 4096 : quality >= 0.5 ? 2048 : 1024;
  sm.softShadows = quality >= 0.5;
  ao.enabled = quality >= 1;
  bloom.enabled = quality >= 0.5;
  scene.msaaSamples = quality >= 0.5 ? 4 : 2; // bordes y hojas sin escalones
  viewer.shadows = quality >= 0.5;
  if (site?.tileset) site.tileset.maximumScreenSpaceError = quality >= 1 ? 8 : quality >= 0.5 ? 12 : 24;
  scene.globe.maximumScreenSpaceError = quality >= 0.5 ? 2 : 4;
}
applyQuality();

viewer.clock.shouldAnimate = false;
viewer.clock.currentTime = Cesium.JulianDate.fromIso8601('2026-06-21T16:50:00-05:00');

const cam = new ArchCamera(viewer);
const placeWorld = (key: keyof typeof PLACES) => enuToWorld(PLACES[key].e, PLACES[key].n, PLACES[key].u);
cam.flyTo({ pivot: placeWorld('lote'), heading: VIEWS.lote.heading, pitch: VIEWS.lote.pitch, range: VIEWS.lote.range }, 0);
cam.groundHeight = (c) => scene.globe.getHeight(c);

/* ------------------------------------------------------------ luz / hora */

interface LightingPreset { id: string; iso: string; night: number; tarde: number; fog: number; label: string; sun: number; color: string }
const PRESETS: LightingPreset[] = [
  { id: 'dia', iso: '2026-06-21T16:50:00-05:00', night: 0.04, tarde: 1, fog: 0.00022, label: '10:10', sun: 5.75, color: '#ffe3c4' },
  { id: 'tarde', iso: '2026-06-21T16:50:00-05:00', night: 0.04, tarde: 1, fog: 0.00022, label: '16:50', sun: 5.75, color: '#ffe3c4' },
  { id: 'noche', iso: '2026-06-21T19:35:00-05:00', night: 1, tarde: 0, fog: 0.00022, label: '19:35', sun: 0.6, color: '#6b8fd4' },
];

let currentNight = 0.04;
let currentTarde = 1;
let clockTween: { from: number; to: number; start: number; dur: number } | null = null;

function applyLook(p: LookParams): void {
  (scene.light as Cesium.SunLight).intensity = p.sunIntensity;
  (scene.light as Cesium.SunLight).color = Cesium.Color.fromCssColorString(p.sunColor);
  sm.darkness = p.shadowDarkness;
  ao.uniforms.intensity = p.aoIntensity;
  bloom.uniforms.brightness = p.bloomBrightness;
  grade.uniforms.uExposure = p.exposure;
  grade.uniforms.uContrast = p.contrast;
  grade.uniforms.uSaturation = p.saturation;
  const [tr, tg, tb] = hexToRgbNorm(p.tintColor);
  grade.uniforms.uTint = new Cesium.Cartesian3(tr, tg, tb);
  grade.uniforms.uVignette = p.vignette;
  const [zr, zg, zb] = hexToRgbNorm(p.skyZenith);
  sky.uniforms.uSkyZenith = new Cesium.Cartesian3(zr, zg, zb);
  const [hr, hg, hb] = hexToRgbNorm(p.skyHorizon);
  sky.uniforms.uSkyHorizon = new Cesium.Cartesian3(hr, hg, hb);
  sky.uniforms.uCloudDensity = p.cloudDensity;
  sky.uniforms.uCloudSpeed = p.cloudSpeed;
  site?.setLook({ skyFill: p.skyFill, groundFill: p.groundFill, hazeAmount: p.hazeAmount, hazeStart: p.hazeStart });
}

const lookStudio = createLookStudio((_id, params) => applyLook(params));
applyLook(lookStudio.getPreset('dia'));
sky.uniforms.uNight = currentNight;
sky.uniforms.uTarde = currentTarde;
grade.uniforms.uNight = currentNight;
grade.uniforms.uTarde = currentTarde;
if (scene.skyAtmosphere) {
  scene.skyAtmosphere.hueShift = 0;
  scene.skyAtmosphere.saturationShift = 0.08;
  scene.skyAtmosphere.brightnessShift = -0.04;
}

/* ------------------------------------------------------------ reloj de 24 h y clima (como el simulador) */

const HORA_PRESET: Record<string, number> = { dia: 10.17, tarde: 16.83, noche: 19.58 };
let hora = 10.17;
let clima: Clima = 'sol';
let filtro: Filtro = 'planos';
let horaPlay = false;          // arranca al terminar la transición inicial
let horaTween: { from: number; to: number; start: number } | null = null;
let horaAplicada = -1;
const lluvia = scene.postProcessStages.add(lluviaStage());
const panelTiempo = crearPanelTiempo({
  hora,
  onHora: (h) => { hora = h; horaTween = null; horaPlay = false; panelTiempo.setPlay(false); },
  onClima: (c) => { clima = c; horaAplicada = -1; },
  onPlay: (on) => { horaPlay = on; },
  onFiltro: (f) => { filtro = f; horaAplicada = -1; },
});

/** Aplica la luz de la hora actual: sol real sobre Cúcuta, cielo, sombras, ciudad y clima. */
function aplicarHora(): void {
  const est = luzDeHora(hora, clima, lookStudio.getPreset('dia'), lookStudio.getPreset('tarde'), lookStudio.getPreset('noche'));
  viewer.clock.currentTime = est.fecha;
  applyLook(aplicarFiltro(est.look, filtro, est.night));
  currentNight = est.night;
  currentTarde = est.tarde;
  site?.setNight(currentNight);
  site?.setTarde(currentTarde);
  sky.uniforms.uNight = currentNight;
  sky.uniforms.uTarde = currentTarde;
  grade.uniforms.uNight = currentNight;
  grade.uniforms.uTarde = currentTarde;
  lluvia.uniforms.uRain = est.lluvia;
  if (scene.skyAtmosphere) {
    scene.skyAtmosphere.brightnessShift = -0.55 * currentNight - (clima === 'lluvia' ? 0.2 : clima === 'nublado' ? 0.08 : 0);
    scene.skyAtmosphere.saturationShift = 0.06 - 0.3 * currentNight - (clima === 'sol' ? 0 : 0.35);
  }
  const clockEl = $('clockLabel');
  if (clockEl) clockEl.textContent = est.etiqueta;
  panelTiempo.setHora(hora, est.etiqueta);
  const id = currentNight > 0.5 ? 'noche' : currentTarde > 0.5 ? 'tarde' : 'dia';
  document.querySelectorAll<HTMLButtonElement>('[data-light]').forEach((b) => b.classList.toggle('on', b.dataset.light === id));
}

function applyPreset(p: LightingPreset): void {
  horaPlay = false;
  panelTiempo.setPlay(false);
  horaTween = { from: hora, to: HORA_PRESET[p.id] ?? hora, start: performance.now() };
}
document.querySelectorAll<HTMLButtonElement>('[data-light]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = PRESETS.find((x) => x.id === btn.dataset.light);
    if (p) applyPreset(p);
  });
});

/* ------------------------------------------------------------ vistas */

let autoOrbit = false;
const btnOrbit = $<HTMLButtonElement>('btnOrbit');
const btnPed = $<HTMLButtonElement>('btnPedestrian');
function stopOrbit(): void {
  autoOrbit = false;
  btnOrbit?.classList.remove('on');
}
function marcar(id: string): void {
  document.querySelectorAll<HTMLButtonElement>('.dock [data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === id));
}
function setView(key: keyof typeof VIEWS, dur = 2.0): void {
  stopOrbit();
  if (cam.isWalking) cam.exitWalk();
  marcar(key);
  const v = VIEWS[key];
  cam.flyTo({ pivot: placeWorld(v.place as keyof typeof PLACES), heading: v.heading, pitch: v.pitch, range: v.range }, dur);
}
document.querySelectorAll<HTMLButtonElement>('.dock [data-view]').forEach((b) =>
  b.addEventListener('click', () => setView(b.dataset.view as keyof typeof VIEWS, b.dataset.view === 'general' ? 2.4 : 2.0)),
);
btnPed?.addEventListener('click', () => {
  stopOrbit();
  if (cam.isWalking) cam.exitWalk();
  else cam.enterWalk(selected ? buildingDoor(selected) : enuToWorld(34, 0, 0));
});
cam.onModeChange = (walking) => {
  btnPed?.classList.toggle('on', walking);
  const hint = $('hint');
  if (hint && walking) {
    hint.textContent = 'Peatonal: arrastra para mirar · WASD o flechas para caminar · Shift para correr · Doble clic para ir a un punto';
    hint.classList.remove('fade');
    setTimeout(() => hint.classList.add('fade'), 7000);
  }
};
btnOrbit?.addEventListener('click', () => {
  autoOrbit = !autoOrbit;
  btnOrbit.classList.toggle('on', autoOrbit);
  if (autoOrbit && cam.isWalking) cam.exitWalk();
});
container.addEventListener('pointerdown', stopOrbit);
container.addEventListener('wheel', stopOrbit, { passive: true });
addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (cam.isWalking) cam.exitWalk();
    else select(null);
  }
  if (e.code === 'KeyH' || e.code === 'Home') setView('general', 2.2);
  if (e.code === 'KeyP') btnPed?.click();
});

/* ------------------------------------------------------------ lote del proyecto */

const loteEnt: Cesium.Entity[] = [];
function dibujarLote(): void {
  if (!LOTE.length) return;
  const pos = LOTE.map(([e, n]) => Cesium.Cartographic.fromCartesian(enuToWorld(e, n, 0)));
  const deg = pos.flatMap((c) => [Cesium.Math.toDegrees(c.longitude), Cesium.Math.toDegrees(c.latitude)]);
  const h = GEO.height;
  // lámina translúcida y borde luminoso, a ras del terreno del lote
  loteEnt.push(viewer.entities.add({
    polygon: {
      hierarchy: Cesium.Cartesian3.fromDegreesArray(deg),
      height: h + 0.25,
      material: Cesium.Color.fromCssColorString('#3b76a8').withAlpha(0.28),
      shadows: Cesium.ShadowMode.DISABLED,
    },
  }));
  const ring = [...deg, deg[0], deg[1]];
  loteEnt.push(viewer.entities.add({
    polyline: {
      positions: Cesium.Cartesian3.fromDegreesArrayHeights(ring.flatMap((v, i) => (i % 2 ? [v, h + 0.6] : [v]))),
      width: 4,
      material: new Cesium.PolylineGlowMaterialProperty({ glowPower: 0.25, color: Cesium.Color.fromCssColorString('#7fb6e6') }),
    },
  }));
  // marca con el logo de Rivers Mall
  loteEnt.push(viewer.entities.add({
    position: enuToWorld(PLACES.lote.e, PLACES.lote.n, 42),
    billboard: { image: './logos/pin-rivers.svg', width: 58, height: 70, verticalOrigin: Cesium.VerticalOrigin.BOTTOM, disableDepthTestDistance: Number.POSITIVE_INFINITY },
  }));
}

/* ------------------------------------------------------------ selección */

let selected: Building | null = null;
let trafico: Trafico | null = null;
let highlight: Cesium.Entity | null = null;
const card = $('card');

function buildingCenter(b: Building): Cesium.Cartesian3 {
  return enuToWorld((b.bb[0] + b.bb[2]) / 2, (b.bb[1] + b.bb[3]) / 2, b.b + b.h * 0.5);
}
/** Un punto en la calle junto al edificio, para bajar a pie. */
function buildingDoor(b: Building): Cesium.Cartesian3 {
  return enuToWorld((b.bb[0] + b.bb[2]) / 2, b.bb[1] - 9, b.b);
}

function select(b: Building | null): void {
  selected = b;
  if (highlight) { viewer.entities.remove(highlight); highlight = null; }
  if (!b || !site) { if (card) card.hidden = true; return; }
  const pos = b.r.map(([e, n]) => enuToWorld(e, n, 0, site!.matrix));
  const hBase = GEO.height + b.b - 0.5;
  highlight = viewer.entities.add({
    polygon: {
      hierarchy: new Cesium.PolygonHierarchy(pos),
      height: hBase,
      extrudedHeight: hBase + b.h + 1.6,
      material: Cesium.Color.fromCssColorString('#9dc4ea').withAlpha(0.2),
      outline: true,
      outlineColor: Cesium.Color.fromCssColorString('#d7ebff'),
      shadows: Cesium.ShadowMode.DISABLED,
    },
  });
  const area = Math.abs(b.r.reduce((s, p, i) => { const q = b.r[(i + 1) % b.r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  $('cardKind')!.textContent = 'Contexto';
  $('cardTitle')!.textContent = `Edificación ${b.id + 1}`;
  $('cardData')!.innerHTML =
    `<dt>Pisos aprox.</dt><dd>${b.p}</dd>` +
    `<dt>Altura</dt><dd>${b.h.toFixed(1)} m</dd>` +
    `<dt>Huella</dt><dd>${Math.round(area).toLocaleString('es-CO')} m²</dd>` +
    `<dt>Área aprox.</dt><dd>${Math.round(area * b.p).toLocaleString('es-CO')} m²</dd>`;
  if (card) card.hidden = false;
}

cam.onPick = (world) => {
  if (!site) return;
  select(world ? site.buildingAt(world) : null);
};
$('cardClose')?.addEventListener('click', () => select(null));
$('cardFocus')?.addEventListener('click', () => {
  if (!selected) return;
  stopOrbit();
  const size = Math.max(selected.bb[2] - selected.bb[0], selected.bb[3] - selected.bb[1], selected.h);
  cam.flyTo({ pivot: buildingCenter(selected), pitch: -0.42, range: Math.max(60, size * 2.1) }, 1.7);
});
$('cardWalk')?.addEventListener('click', () => {
  if (!selected) return;
  stopOrbit();
  cam.enterWalk(buildingDoor(selected));
});

/* ------------------------------------------------------------ carga */

const statusEl = $('status');
const statusText = $('statusText');

async function waitForSceneReady(maxMs = 25000): Promise<void> {
  const deadline = performance.now() + maxMs;
  let stableSince = 0;
  while (performance.now() < deadline) {
    const globeOk = scene.globe.tilesLoaded;
    const tilesOk = !site?.tileset || site.tileset.tilesLoaded;
    if (globeOk && tilesOk) {
      if (!stableSince) stableSince = performance.now();
      if (performance.now() - stableSince >= 600) break;
    } else stableSince = 0;
    await new Promise((r) => setTimeout(r, 150));
  }
  for (let i = 0; i < 8; i++) await new Promise((r) => requestAnimationFrame(r));
}

async function boot(): Promise<void> {
  progress('Cargando el contexto de Rivers Mall...', 0.05);
  await new Promise((r) => setTimeout(r, 30));
  site = await loadSite(
    viewer,
    (label, ratio) => progress(label, 0.05 + ratio * 0.2),
    (loaded, total, label) => {
      progress(`Cargando secciones (${loaded}/${total}) · ${label}`, 0.25 + (loaded / Math.max(1, total)) * 0.45);
      if (!statusEl || !statusText) return;
      statusEl.hidden = false;
      statusText.textContent = loaded < total ? `Cargando secciones ${loaded}/${total} · ${label}` : `Modelo completo · ${total} secciones`;
      if (loaded >= total) setTimeout(() => statusEl.classList.add('fade'), 2600);
    },
  );
  site.setNight(currentNight);
  site.setTarde(currentTarde);
  const activeId = (document.querySelector<HTMLButtonElement>('[data-light].on')?.dataset.light as PresetId) || 'dia';
  applyLook(lookStudio.getPreset(activeId));
  applyQuality();
  dibujarLote();
  cam.flyTo({ pivot: placeWorld('lote'), heading: VIEWS.general.heading, pitch: VIEWS.general.pitch, range: VIEWS.general.range }, 0);
  site.startBackground();
  // celular: se entra con el entorno cercano; la ciudad, la vegetación lejana y el tráfico siguen por detrás
  const resto = (async () => {
    await site!.done;
    trafico = await createTrafico(viewer, site!.matrix, movil ? 30 : 90);
    if (trafico) await trafico.ready;
  })();
  if (!movil) {
    progress('Cargando la ciudad y la vegetación...', 0.7);
    await resto;
  } else {
    progress('Cargando la foto aérea...', 0.8);
    await Promise.race([site.aerial, new Promise((r) => setTimeout(r, 20000))]);
  }
  (window as unknown as { __ALL__?: boolean }).__ALL__ = true;
  progress('Renderizando...', 0.94);
  await waitForSceneReady(movil ? 4000 : 12000);
  progress('Listo', 1);
  const entrar = $<HTMLButtonElement>('btnEntrar');
  if (entrar && !new URLSearchParams(location.search).has('directo')) {
    entrar.disabled = false;
    entrar.textContent = 'Entrar';
    await new Promise<void>((r) => entrar.addEventListener('click', () => r(), { once: true }));
  }
  loadingEl.classList.add('done');
  setTimeout(() => loadingEl.remove(), 900);
  // llegada: de la vista de ciudad baja suave sobre el lote
  setView('lote', 4.2);
  const hint = $('hint');
  if (hint) setTimeout(() => hint.classList.add('fade'), 9000);
  (window as unknown as { __READY__?: boolean }).__READY__ = true;
}

const stats = { fps: 0, frames: 0, t0: performance.now(), low: 0 };
(window as unknown as { __DBG__?: unknown }).__DBG__ = {
  Cesium, viewer, cam, getSite: () => site, enuToWorld, select, stats, getTrafico: () => trafico,
  setQuality: (q: number) => { quality = q; applyQuality(); },
};

boot().catch((err: unknown) => {
  console.error(err);
  loadLabel.textContent = 'No se pudo cargar la escena';
  (window as unknown as { __LOAD_ERROR__?: string }).__LOAD_ERROR__ = String((err as Error)?.message ?? err);
});

/* ------------------------------------------------------------ bucle */

let last = performance.now();
let settledAt = 0;
function tick(): void {
  const now = performance.now();
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (horaTween) {
    const t = Math.min(1, (now - horaTween.start) / 1800);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    hora = horaTween.from + (horaTween.to - horaTween.from) * e;
    if (t >= 1) horaTween = null;
  } else if (horaPlay) {
    hora += dt / 7;
    if (hora > 20.6) hora = 5.6;
  }
  if (Math.abs(hora - horaAplicada) > 0.004 || horaAplicada < 0) { horaAplicada = hora; aplicarHora(); }
  lluvia.uniforms.uTime = now * 0.001;
  if (clockTween) {
    const t = Math.min(1, (now - clockTween.start) / clockTween.dur);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    viewer.clock.currentTime = Cesium.JulianDate.fromDate(new Date(clockTween.from + (clockTween.to - clockTween.from) * e));
    if (t >= 1) clockTween = null;
  }
  trafico?.update(dt);
  const tSec = now * 0.001;
  site?.setTime(tSec);
  sky.uniforms.uTime = tSec;
  if (autoOrbit && !cam.isWalking) cam.flyTo({ heading: cam.state.heading + 0.16 * dt }, 0);
  cam.update(dt);
  stats.frames++;
  if (now - stats.t0 >= 2000) {
    stats.fps = Math.round((stats.frames * 1000) / (now - stats.t0));
    stats.frames = 0;
    stats.t0 = now;
    (window as unknown as { __FPS__?: number }).__FPS__ = stats.fps;
    const settled = !!site && site.sections.loaded >= site.sections.total && now - settledAt > 8000;
    if (site && site.sections.loaded >= site.sections.total && !settledAt) settledAt = now;
    if (settled && document.visibilityState === 'visible') {
      if (stats.fps < 20 && quality > 0.25 && !(window as unknown as { __DBG__: { lock?: boolean } }).__DBG__.lock) {
        if (++stats.low >= 3) { quality = quality >= 1 ? 0.5 : 0.25; stats.low = 0; applyQuality(); }
      } else stats.low = 0;
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

addEventListener('resize', applyQuality);
