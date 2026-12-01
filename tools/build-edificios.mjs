/**
 * Edificaciones del contexto de Rivers Mall (Cúcuta) -> secciones GLB.
 * Huellas: Microsoft Global ML Building Footprints (build/huellas.json), las mismas que se midieron.
 * Altura: techo medido en la malla 3D de Google (mediana de 5 puntos interiores) menos el suelo
 * (percentil bajo del anillo exterior a 3 m, y nunca por debajo del DTM).
 * Mismo formato que HLF: TEXCOORD_0 muros (vanos, pisos) / cubierta (E, N); COLOR_0 r=aleatorio g=pisos/32 b=tipo a=aleatorio.
 */
import earcut from 'earcut';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';
import { toENU } from './geo.mjs';
import { cargarDTM } from './dtm.mjs';

const OUT = 'public/secciones/';
const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const HU = JSON.parse(readFileSync('build/huellas.json', 'utf8'));
const SOMBRA = JSON.parse(readFileSync('build/alturas.json', 'utf8')).h;
const REEMPLAZA = new Set(existsSync('build/hitos.json') ? JSON.parse(readFileSync('build/hitos.json', 'utf8')).reemplaza : []);
const prev = existsSync(OUT + 'edificios.json') ? JSON.parse(readFileSync(OUT + 'edificios.json', 'utf8')).edificios : [];
const HITOS_C = existsSync('build/hitos_c.json') ? JSON.parse(readFileSync('build/hitos_c.json', 'utf8')) : prev.filter((b) => REEMPLAZA.has(b.id)).map((b) => { let x = 0, y = 0; for (const p of b.r) { x += p[0]; y += p[1]; } return [x / b.r.length, y / b.r.length]; });
if (!existsSync('build/hitos_c.json')) writeFileSync('build/hitos_c.json', JSON.stringify(HITOS_C));
const LOTE = JSON.parse(readFileSync('build/lote.json', 'utf8')); // [[e,n]...]
const LIM = 880, TILE = 440;
const BAY = 3.3, SKIRT = 4;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const pip = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const pct = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };

const secs = new Map();
const index = [];
let id = 0, sinMedida = 0, enLote = 0;
const alturas = [];
HU.forEach((ll, k) => {
  let ring = ll.slice(0, -1).map(([lo, la]) => toENU(lo, la));
  if (ring.length < 3) return;
  if (area(ring) < 0) ring.reverse();
  let cx = 0, cy = 0; for (const p of ring) { cx += p[0]; cy += p[1]; } cx /= ring.length; cy /= ring.length;
  if (Math.abs(cx) > LIM || Math.abs(cy) > LIM) return;
  if (pip(cx, cy, LOTE)) { enLote++; return; }
  if (HITOS_C.some(([x, y]) => Math.hypot(cx - x, cy - y) < 3)) return; // la reemplaza un edificio de detalle // el lote del proyecto queda libre
  // suelo: cota más baja del terreno bajo la huella (el muro baja con faldón hasta ahí)
  const suelo = Math.min(...ring.map(([e, n]) => T.h(e, n)));
  // la malla de Google en Cúcuta es solo terreno: la altura sale de la sombra en la ortofoto
  const a = area(ring);
  let h = SOMBRA[k];
  // tope por tamaño de huella (las huellas chicas reciben sombra de árboles vecinos)
  const tope = a < 90 ? 7.5 : a < 200 ? 10.5 : a < 400 ? 16 : a < 900 ? 40 : 140;
  if (h == null || !(h > 2.6)) { sinMedida++; h = a > 600 ? 7.5 : 6.0; }
  h = Math.min(h, tope);
  if (h < 3.2) h = 3.2;
  // casas: 2,8 m por piso; locales grandes de una planta con cubierta alta
  const fh = h < 8 && a > 900 ? h : 2.9;
  const pisos = Math.max(1, Math.round(h / fh));
  alturas.push(h);
  const key = `T${Math.floor((cx + LIM) / TILE)}${Math.floor((cy + LIM) / TILE)}`;
  if (!secs.has(key)) secs.set(key, { P: [], N: [], UV: [], C: [], I: [], n: 0 });
  const m = secs.get(key);
  const z0 = suelo - H0, z1 = z0 + h;
  const parapet = pisos >= 3 ? 0.9 : 0.3;
  const fhh = h / pisos;
  const col = [Math.round(hash(id * 3.1 + 7) * 255), Math.round(Math.min(1, pisos / 32) * 255), 0, Math.round(hash(id + 1) * 255)];
  const vert = (x, y, z, nx, ny, nz, u, v, type) => { m.P.push(x, z, -y); m.N.push(nx, nz, -ny); m.UV.push(u, v); m.C.push(col[0], col[1], type, col[3]); return m.n++; };
  for (let q = 0; q < ring.length; q++) {
    const [x0, y0] = ring[q], [x1, y1] = ring[(q + 1) % ring.length];
    const L = Math.hypot(x1 - x0, y1 - y0); if (L < 0.05) continue;
    const nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
    const nb = L < 1.8 ? 0 : Math.max(1, Math.round(L / BAY));
    const vb = -SKIRT / fhh, vt = (h + parapet) / fhh;
    const A = vert(x0, y0, z0 - SKIRT, nx, ny, 0, 0, vb, 0), B = vert(x1, y1, z0 - SKIRT, nx, ny, 0, nb, vb, 0);
    const C = vert(x1, y1, z1 + parapet, nx, ny, 0, nb, vt, 0), D = vert(x0, y0, z1 + parapet, nx, ny, 0, 0, vt, 0);
    m.I.push(A, B, C, A, C, D);
  }
  const flat = ring.flat();
  const tris = earcut(flat, [], 2);
  const base = m.n;
  for (let i = 0; i < flat.length; i += 2) vert(flat[i], flat[i + 1], z1, 0, 0, 1, flat[i], flat[i + 1], 255);
  for (let i = 0; i < tris.length; i += 3) m.I.push(base + tris[i], base + tris[i + 1], base + tris[i + 2]);
  let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
  for (const p of ring) { mnx = Math.min(mnx, p[0]); mny = Math.min(mny, p[1]); mxx = Math.max(mxx, p[0]); mxy = Math.max(mxy, p[1]); }
  index.push({ id, s: key, p: pisos, b: +z0.toFixed(2), h: +h.toFixed(2), bb: [mnx, mny, mxx, mxy].map((v) => +v.toFixed(1)), r: ring.map((p) => [+p[0].toFixed(2), +p[1].toFixed(2)]) });
  id++;
});

mkdirSync(OUT, { recursive: true });
const manifest = [];
for (const [key, m] of [...secs].sort()) {
  const g = new Glb();
  const P = new Float32Array(m.P);
  g.j.materials.push({ name: 'Fachada', doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.85 } });
  g.j.meshes.push({ name: 'Edificios_' + key, primitives: [{ attributes: { POSITION: g.acc(P, 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(new Float32Array(m.N), 'VEC3', { target: 34962 }), TEXCOORD_0: g.acc(new Float32Array(m.UV), 'VEC2', { target: 34962 }), COLOR_0: g.acc(new Uint8Array(m.C), 'VEC4', { target: 34962, normalized: true }) }, indices: g.acc(m.n > 65535 ? new Uint32Array(m.I) : new Uint16Array(m.I), 'SCALAR', { target: 34963 }), material: 0 }] });
  g.j.nodes.push({ name: 'Edificios_' + key, mesh: 0 });
  g.j.scenes[0].nodes.push(0);
  const file = `edificios_${key}.glb`;
  const bytes = g.write(OUT + file);
  let c = [0, 0], n = 0; for (let i = 0; i < P.length; i += 3) { c[0] += P[i]; c[1] -= P[i + 2]; n++; }
  manifest.push({ key, file, tris: m.I.length / 3, kb: Math.round(bytes / 1024), c: [Math.round(c[0] / n), Math.round(c[1] / n)] });
  console.log(key, 'tris', m.I.length / 3, (bytes / 1024).toFixed(0) + ' KB');
}
writeFileSync(OUT + 'edificios.json', JSON.stringify({ secciones: manifest, edificios: index }));
const s = [...alturas].sort((a, b) => a - b);
console.log('edificios', index.length, '· sin medida', sinMedida, '· en el lote (omitidos)', enLote, '· altura p50', s[s.length >> 1]?.toFixed(1), 'p90', s[Math.floor(s.length * 0.9)]?.toFixed(1), 'máx', s[s.length - 1]?.toFixed(1));
