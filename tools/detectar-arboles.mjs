/**
 * Árboles reales del sector: donde la ortofoto (Esri z18, ~0,6 m/px) es follaje
 * y la superficie medida en la malla de Google está > 2,5 m sobre el terreno.
 * Se reparten con separación mínima según la altura de la copa; especie según porte.
 * Salida en el formato de instancias de HLF: build/ue/Arboles_<especie>.json  (x,y,z cm Unreal [Y=Sur], giro°, escala h, escala v)
 */
import sharp from 'sharp';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { toENU, LA0, LO0 } from './geo.mjs';
import { cargarDTM } from './dtm.mjs';

const LIM = 870, Z = 18;
const n2 = 2 ** Z;
const tx = (lo) => ((lo + 180) / 360) * n2;
const ty = (la) => ((1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2) * n2;
const lo0 = LO0 - LIM / 110275, lo1 = LO0 + LIM / 110275, la0 = LA0 - LIM / 110595, la1 = LA0 + LIM / 110595;
const X0 = Math.floor(tx(lo0)), X1 = Math.floor(tx(lo1)), Y0 = Math.floor(ty(la1)), Y1 = Math.floor(ty(la0));
const W = (X1 - X0 + 1) * 256, H = (Y1 - Y0 + 1) * 256;
mkdirSync('build/orto', { recursive: true });
const ORTO = 'build/orto/z18.png';
if (!existsSync(ORTO)) {
  const comps = [];
  const jobs = [];
  for (let x = X0; x <= X1; x++) for (let y = Y0; y <= Y1; y++) jobs.push([x, y]);
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (jobs.length) {
      const [x, y] = jobs.shift();
      for (let k = 0; k < 3; k++) {
        try {
          const b = Buffer.from(await (await fetch(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${y}/${x}`)).arrayBuffer());
          comps.push({ input: b, left: (x - X0) * 256, top: (y - Y0) * 256 }); break;
        } catch { /* reintento */ }
      }
    }
  }));
  await sharp({ create: { width: W, height: H, channels: 3, background: '#000' }, limitInputPixels: false }).composite(comps).png().toFile(ORTO);
  console.log('ortofoto', W, 'x', H, comps.length, 'teselas');
}
if (process.argv[2] === 'orto') process.exit(0);
const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const { data, info } = await sharp(ORTO, { limitInputPixels: false }).removeAlpha().blur(1.2).raw().toBuffer({ resolveWithObject: true });
// px -> ENU
const px2enu = (px, py) => {
  const lo = ((X0 + px / 256) / n2) * 360 - 180;
  const la = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (Y0 + py / 256)) / n2))) * 180) / Math.PI;
  return toENU(lo, la);
};
const enu2px = (e, n) => { const lo = LO0 + e / 110275.12, la = LA0 + n / 110595.15; return [(tx(lo) - X0) * 256, (ty(la) - Y0) * 256]; };

// máscara de huellas y calzadas (no hay árboles ahí)
const ocup = new Uint8Array(info.width * info.height);
const edif = JSON.parse(readFileSync('build/huellas.json', 'utf8'));
const fill = (ring) => {
  const P = ring.map(([e, n]) => enu2px(e, n));
  let y0 = 1e9, y1 = -1e9; for (const [, y] of P) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(info.height - 1, Math.ceil(y1)); y++) {
    const xs = [];
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi)); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.floor(xs[k])); x <= Math.min(info.width - 1, Math.ceil(xs[k + 1])); x++) ocup[y * info.width + x] = 1;
  }
};
for (const r of edif) fill(r.map(([lo, la]) => toENU(lo, la)));
const osm = JSON.parse(readFileSync('build/osm/osm.json', 'utf8'));
for (const v of osm.vias) {
  if (v.t === 'footway' || v.t === 'path') continue;
  const r = v.w / 2 + 0.3;
  for (let k = 0; k + 1 < v.pts.length; k++) {
    const [a, b] = [v.pts[k], v.pts[k + 1]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.1) continue;
    const nx = (-(b[1] - a[1]) / L) * r, ny = ((b[0] - a[0]) / L) * r;
    fill([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
  }
}
for (const r of osm.agua) if (r.length > 3) fill(r);
const LOTE = JSON.parse(readFileSync('build/lote.json', 'utf8'));
// zona del levantamiento: ahí la vegetación es la levantada (palmas, ARB), no la detectada en la foto
const LEVJ = existsSync('build/levantamiento.json') ? JSON.parse(readFileSync('build/levantamiento.json', 'utf8')) : null;
const CASCO = (() => { if (!LEVJ) return []; const P = LEVJ.puntos.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of [...P].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); })();
const PALMAS = existsSync('build/palmas.json') ? JSON.parse(readFileSync('build/palmas.json', 'utf8')) : [];
const pip = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };

// candidatos: follaje (verde dominante) con copa > 2,5 m sobre el DTM
const STEP = 3; // px (~1,8 m)
const cand = [];
for (let y = 0; y < info.height; y += STEP) for (let x = 0; x < info.width; x += STEP) {
  const i = (y * info.width + x) * 3, R = data[i], G = data[i + 1], B = data[i + 2];
  if (ocup[y * info.width + x]) continue;
  const exg = 2 * G - R - B, lum = (R + G + B) / 3;
  if (exg < 9 || lum > 165 || G < R * 1.0 || G < B) continue;
  const [e, n] = px2enu(x, y);
  if (Math.abs(e) > LIM || Math.abs(n) > LIM) continue;
  if (pip(e, n, LOTE)) continue;
  if (CASCO.length && pip(e, n, CASCO)) continue;
  if (PALMAS.some(([pe, pn]) => Math.hypot(pe - e, pn - n) < 4)) continue; // ahí está la palma real del levantamiento
  // porte por densidad de follaje alrededor (15 m): bosque alto, árbol de calle más bajo
  let v = 0, tt = 0;
  for (let oy = -24; oy <= 24; oy += 6) for (let ox = -24; ox <= 24; ox += 6) {
    const xx = x + ox, yy = y + oy; if (xx < 0 || yy < 0 || xx >= info.width || yy >= info.height) continue;
    const j = (yy * info.width + xx) * 3; tt++; if (2 * data[j + 1] - data[j] - data[j + 2] >= 9 && data[j + 1] >= data[j]) v++;
  }
  const dens = v / tt;
  const alto = 4.5 + dens * 11 + Math.random() * 4;
  cand.push([e, n, alto, exg - lum * 0.3 + Math.random() * 8]);
}
cand.sort((a, b) => b[3] - a[3]);
// separación mínima ~ radio de copa (rejilla hash)
const C = 4, hashG = new Map();
const kk = (i, j) => i * 100003 + j;
const elegidos = [];
for (const c of cand) {
  const sep = Math.max(3.2, Math.min(7.5, c[2] * 0.42));
  const i0 = Math.floor(c[0] / C), j0 = Math.floor(c[1] / C);
  let ok = true;
  for (let i = i0 - 2; i <= i0 + 2 && ok; i++) for (let j = j0 - 2; j <= j0 + 2 && ok; j++) for (const o of hashG.get(kk(i, j)) || []) if (Math.hypot(o[0] - c[0], o[1] - c[1]) < Math.max(sep, o[3])) { ok = false; break; }
  if (!ok) continue;
  const t = [c[0], c[1], c[2], sep];
  elegidos.push(t);
  const k = kk(i0, j0); if (!hashG.has(k)) hashG.set(k, []); hashG.get(k).push(t);
}
// en el predio se demuele todo: solo se conservan las palmas del levantamiento
// especie por porte (trópico: copas anchas y redondas)
const META = { ...JSON.parse(readFileSync('C:/Users/aleja/Documents/Codex/2026-11-06/co/web/build/impostors/meta.json', 'utf8')), ...JSON.parse(readFileSync('build/impostors/meta.json', 'utf8')) };
const out = {};
const rnd = ((s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296))(4242);
// especie según el contexto (especies urbanas de Cúcuta): vías principales, conjuntos residenciales, río/bosque
const vprin = osm.vias.filter((v) => /primary|secondary|tertiary/.test(v.t));
const dVia = (e, n) => { let m = 1e9; for (const v of vprin) for (let k = 0; k + 1 < v.pts.length; k++) { const [p, q] = [v.pts[k], v.pts[k + 1]]; if (Math.abs(p[0] - e) > 60 && Math.abs(q[0] - e) > 60) continue; const dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((e - p[0]) * dx + (n - p[1]) * dy) / L2)); m = Math.min(m, Math.hypot(e - p[0] - t * dx, n - p[1] - t * dy)); } return m; };
const huellasENU = edif.map((r) => r.map(([lo, la]) => toENU(lo, la)));
const casasCerca = new Map(); for (const r of huellasENU) { const k = Math.floor(r[0][0] / 25) + ',' + Math.floor(r[0][1] / 25); casasCerca.set(k, (casasCerca.get(k) || 0) + 1); }
const densidadCasas = (e, n) => { let c = 0; for (let a = -1; a <= 1; a++) for (let b2 = -1; b2 <= 1; b2++) c += casasCerca.get(Math.floor(e / 25) + a + ',' + (Math.floor(n / 25) + b2)) || 0; return c; };
const pick = (tabla) => { let r = rnd(), acc2 = 0; for (const [sp, w] of tabla) { acc2 += w; if (r <= acc2) return sp; } return tabla[tabla.length - 1][0]; };
// solo especies escaneadas reales (Poly Haven) + palmas modeladas
const VIA = [['jacaranda_tree', 0.42], ['island_tree_02', 0.14], ['tree_small_02', 0.12], ['palma_real', 0.14], ['cocotero', 0.1], ['searsia_burchellii', 0.08]];
const CASAS = [['jacaranda_tree', 0.3], ['tree_small_02', 0.16], ['island_tree_02', 0.12], ['areca', 0.14], ['cocotero', 0.12], ['searsia_burchellii', 0.1], ['shrub_02', 0.06]];
const BOSQUE = [['jacaranda_tree', 0.5], ['island_tree_02', 0.22], ['tree_small_02', 0.14], ['searsia_burchellii', 0.08], ['cocotero', 0.06]];
const PEQ = [['searsia_burchellii', 0.35], ['areca', 0.25], ['shrub_02', 0.2], ['searsia_lucida', 0.2]];
let nEsp = {};
const ARB_FIJO = new Set((LEVJ ? LEVJ.puntos.filter((q) => q[3] === 'ARB') : []).map((p) => p[0].toFixed(2)));
for (const [e, n, alto] of elegidos) {
  const dv = dVia(e, n), dc = densidadCasas(e, n);
  const sp = ARB_FIJO.has(e.toFixed(2)) ? 'jacaranda_tree' : alto < 6 ? pick(PEQ) : dv < 14 ? pick(VIA) : dc > 6 ? pick(CASAS) : pick(BOSQUE);
  nEsp[sp] = (nEsp[sp] || 0) + 1;
  const m = META[sp];
  const objetivo = /palma|cocotero/.test(sp) ? m.height_m * (0.85 + rnd() * 0.3) : /areca|shrub/.test(sp) ? m.height_m * (0.8 + rnd() * 0.4) : Math.max(alto, m.height_m * 0.7);
  const sz = (objetivo / m.height_m) * (0.92 + rnd() * 0.16);
  const sx = sz * (0.88 + rnd() * 0.24);
  const u = T.h(e, n) - H0 - 0.1;
  (out[sp] ??= []).push(+(e * 100).toFixed(1), +(-n * 100).toFixed(1), +(u * 100).toFixed(1), +(rnd() * 360).toFixed(1), +sx.toFixed(4), +sz.toFixed(4));
}
console.log('especies', JSON.stringify(nEsp));
// palmas del levantamiento (posición exacta), con el modelo realista de palma real
if (LEVJ) for (const [e, n, z, ds] of LEVJ.puntos) if (ds === 'PAL') {
  const m = META.palma_real; const sz = (10.5 + rnd() * 2) / m.height_m;
  (out.palma_real ??= []).push(+(e * 100).toFixed(1), +(-n * 100).toFixed(1), +((T.h(e, n) - H0 - 0.1) * 100).toFixed(1), +(rnd() * 360).toFixed(1), +sz.toFixed(4), +sz.toFixed(4));
}
mkdirSync('build/ue', { recursive: true });
for (const [sp, inst] of Object.entries(out)) {
  writeFileSync(`build/ue/Arboles_${sp}.json`, JSON.stringify({ actor: 'Arboles_' + sp, n: inst.length / 6, inst }));
  console.log(sp, inst.length / 6);
}
console.log('candidatos', cand.length, 'árboles', elegidos.length);
