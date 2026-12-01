/**
 * Cauce del río Pamplonita a partir de la ortofoto: dentro de 85 m del eje (OSM), lo que no es
 * vegetación, vía ni edificio es lecho (arena/agua). Se excava con taludes según la distancia a la orilla
 * y se marca como agua lo oscuro del lecho. Salida: build/cauce.json (rejilla ENU de 2 m).
 */
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { LA0, LO0 } from './geo.mjs';

const LIM = 880, CELL = 2, N = (2 * LIM) / CELL;
const Z = 18, n2 = 2 ** Z;
const tx = (lo) => ((lo + 180) / 360) * n2;
const ty = (la) => ((1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2) * n2;
const X0 = Math.floor(tx(LO0 - 870 / 110275)), Y0 = Math.floor(ty(LA0 + 870 / 110595));
const enu2px = (e, n) => [(tx(LO0 + e / 110275.12) - X0) * 256, (ty(LA0 + n / 110595.15) - Y0) * 256];
const { data, info } = await sharp('build/orto/z18.png', { limitInputPixels: false }).removeAlpha().blur(1.5).raw().toBuffer({ resolveWithObject: true });
const px = (e, n) => { const [x, y] = enu2px(e, n); const i = (Math.round(y) * info.width + Math.round(x)) * 3; return x < 0 || y < 0 || x >= info.width || y >= info.height ? null : [data[i], data[i + 1], data[i + 2]]; };

const osm = JSON.parse(readFileSync('build/osm/osm.json', 'utf8'));
const rio = osm.rio.flat ? osm.rio : [];
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const dRio = (p) => { let m = 1e9; for (const r of rio) for (let k = 0; k + 1 < r.length; k++) m = Math.min(m, dseg(p, r[k], r[k + 1])); return m; };
// calzadas (no son lecho)
const segs = []; for (const v of osm.vias) if (v.t !== 'footway' && v.t !== 'path' && !v.br) for (let k = 0; k + 1 < v.pts.length; k++) segs.push([v.pts[k], v.pts[k + 1], v.w / 2 + 2.5]);
const enVia = (p) => segs.some(([a, b, r]) => Math.abs(a[0] - p[0]) < 200 && Math.abs(a[1] - p[1]) < 200 && dseg(p, a, b) < r);

const lecho = new Uint8Array(N * N), agua = new Uint8Array(N * N);
let nl = 0;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const p = [-LIM + (i + 0.5) * CELL, -LIM + (j + 0.5) * CELL];
  const dr = dRio(p); if (dr > 85) continue;
  const c = px(...p); if (!c) continue;
  const [R, G, B] = c, exg = 2 * G - R - B, lum = (R + G + B) / 3;
  if (exg > 10 && G > R) continue; // vegetación
  if (enVia(p)) continue;
  lecho[j * N + i] = 1; nl++;
  // agua: gris verdoso/oscuro y poco saturado, cerca del eje
  if (lum < 138 && dr < 40 && Math.max(R, G, B) - Math.min(R, G, B) < 45) agua[j * N + i] = 1;
}
// limpieza: el lecho debe ser continuo con el eje (relleno por inundación desde las celdas sobre el eje)
const conectado = new Uint8Array(N * N); const pila = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (lecho[j * N + i] && dRio([-LIM + (i + 0.5) * CELL, -LIM + (j + 0.5) * CELL]) < 6) { conectado[j * N + i] = 1; pila.push(j * N + i); }
while (pila.length) { const k = pila.pop(), i = k % N, j = (k / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= N || y >= N) continue; const q = y * N + x; if (lecho[q] && !conectado[q]) { conectado[q] = 1; pila.push(q); } } }
// distancia a la orilla (chamfer) dentro del lecho
const D = new Float32Array(N * N); for (let k = 0; k < N * N; k++) D[k] = conectado[k] ? 1e6 : 0;
const rel = (k, q, w) => { if (D[q] + w < D[k]) D[k] = D[q] + w; };
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; if (!D[k]) continue; if (i) rel(k, k - 1, 1); if (j) { rel(k, k - N, 1); if (i) rel(k, k - N - 1, 1.414); if (i < N - 1) rel(k, k - N + 1, 1.414); } }
for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const k = j * N + i; if (!D[k]) continue; if (i < N - 1) rel(k, k + 1, 1); if (j < N - 1) { rel(k, k + N, 1); if (i < N - 1) rel(k, k + N + 1, 1.414); if (i) rel(k, k + N - 1, 1.414); } }
const PROF = 4.2, TALUD = 9; // m
const prof = new Float32Array(N * N);
let na = 0;
for (let k = 0; k < N * N; k++) {
  if (!conectado[k]) { agua[k] = 0; continue; }
  const d = D[k] * CELL, t = Math.min(1, d / TALUD);
  prof[k] = PROF * t * t * (3 - 2 * t) + (agua[k] ? 0.4 : 0);
  if (agua[k]) na++;
}
writeFileSync('build/cauce.json', JSON.stringify({ x0: -LIM, y0: -LIM, cell: CELL, n: N, prof: [...prof].map((v) => +v.toFixed(2)), agua: [...agua] }));
console.log('lecho', nl, 'conectado', conectado.reduce((a, b) => a + b, 0), 'agua', na, 'celdas de', CELL, 'm');
