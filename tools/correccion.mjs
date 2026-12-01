// Corrección del terreno con el levantamiento topográfico: en su zona manda la topografía real.
// build/correccion.json: rejilla de 1 m con el delta (m) a sumar al DTM, que se desvanece a 15 m de los puntos medidos.
import { readFileSync, writeFileSync } from 'node:fs';
import { cargarDTM } from './dtm.mjs';
const T = cargarDTM(true);
const L = JSON.parse(readFileSync('build/levantamiento.json', 'utf8'));
const OFF = 1.74; // msnm -> elipsoidal (mediana medida)
const P = [];
for (const [e, n, z, d] of L.puntos) if (z > 250 && z < 400 && !['PAL', 'ARB', 'TRONCO', 'PST', 'PSTTRANS', 'CAJA', 'CAJA E', 'MURO', 'MUR', 'REJ', 'CASETA', 'COL', 'PORTON', 'PZ'].includes(d)) P.push([e, n, z + OFF]);
for (const l of L.lineas) if (/CONT|_VIA|_AND|_SRDN|BORDE DE VIA/.test(l.capa)) for (const [e, n, z] of l.p) if (z > 250 && z < 400) P.push([e, n, z + OFF]);
let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [e, n] of P) { x0 = Math.min(x0, e); x1 = Math.max(x1, e); y0 = Math.min(y0, n); y1 = Math.max(y1, n); }
const M = 16; x0 = Math.floor(x0 - M); y0 = Math.floor(y0 - M); x1 = Math.ceil(x1 + M); y1 = Math.ceil(y1 + M);
const C = 1, W = (x1 - x0) / C + 1, H = (y1 - y0) / C + 1;
// índice por celdas de 10 m
const idx = new Map(), K = 10; for (const p of P) { const k = Math.floor(p[0] / K) + ',' + Math.floor(p[1] / K); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(p); }
const delta = new Float32Array(W * H);
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const e = x0 + i * C, n = y0 + j * C; let sw = 0, sz = 0, dmin = 1e9;
  const ci = Math.floor(e / K), cj = Math.floor(n / K);
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const p of idx.get(ci + a + ',' + (cj + b)) || []) { const d = Math.hypot(p[0] - e, p[1] - n); dmin = Math.min(dmin, d); if (d > 20) continue; const w = 1 / (d * d + 0.5); sw += w; sz += w * p[2]; }
  if (!sw) continue;
  const fade = Math.max(0, Math.min(1, 1 - (dmin - 6) / 10));
  delta[j * W + i] = (sz / sw - T.h0(e, n)) * fade;
}
writeFileSync('build/correccion.json', JSON.stringify({ x0, y0, c: C, w: W, h: H, d: [...delta].map((v) => +v.toFixed(2)) }));
const a = [...delta].filter((v) => v).sort((p, q) => p - q);
console.log('puntos', P.length, 'rejilla', W, 'x', H, 'delta p10/p50/p90', a[a.length * 0.1 | 0], a[a.length >> 1], a[a.length * 0.9 | 0]);
