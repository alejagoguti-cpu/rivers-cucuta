/**
 * Altura de cada edificio por la longitud de su sombra en la ortofoto (Esri z18).
 * 1) dirección de la sombra: la dirección en que, junto a las huellas, el suelo es más oscuro;
 * 2) por edificio: rayos desde el lado en sombra; largo de la sombra continua (percentil 75);
 * 3) calibración: las casas de 1-2 plantas (80-220 m²) tienen en promedio 6,3 m.
 * Salida: build/alturas.json  { dir, k, h: [altura o null por huella] }
 */
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { LA0, LO0, toENU } from './geo.mjs';

const Z = 18, n2 = 2 ** Z, LIM = 870;
const tx = (lo) => ((lo + 180) / 360) * n2;
const ty = (la) => ((1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2) * n2;
const X0 = Math.floor(tx(LO0 - LIM / 110275)), Y0 = Math.floor(ty(LA0 + LIM / 110595));
const MPP = (156543.03392 * Math.cos((LA0 * Math.PI) / 180)) / n2; // m por píxel
const { data, info } = await sharp('build/orto/z18.png', { limitInputPixels: false }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const lum = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) lum[i] = 0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2];
const L = (x, y) => { const i = Math.round(y) * W + Math.round(x); return x < 0 || y < 0 || x >= W || y >= H ? 255 : lum[i]; };
const ll2px = (lo, la) => [(tx(lo) - X0) * 256, (ty(la) - Y0) * 256];

const HU = JSON.parse(readFileSync('build/huellas.json', 'utf8'));
const rings = HU.map((r) => r.slice(0, -1).map(([lo, la]) => ll2px(lo, la)));
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2) * MPP * MPP; };
const inside = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };
const cen = (r) => { let x = 0, y = 0; for (const p of r) { x += p[0]; y += p[1]; } return [x / r.length, y / r.length]; };

// puntos del contorno cada ~1 m
const borde = (r) => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round((l * MPP) / 1.0)); for (let k = 0; k < n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); } return o; };

// 1) dirección de la sombra (en píxeles de imagen: x a la derecha, y hacia abajo)
let best = null;
for (let deg = 0; deg < 360; deg += 4) {
  const dx = Math.cos((deg * Math.PI) / 180), dy = Math.sin((deg * Math.PI) / 180);
  let s = 0, n = 0;
  for (let k = 0; k < rings.length; k += 3) {
    const r = rings[k], [cx, cy] = cen(r);
    // punto del contorno más alejado en esa dirección, 3 px afuera
    let m = -1e9, p = null; for (const q of r) { const d = (q[0] - cx) * dx + (q[1] - cy) * dy; if (d > m) { m = d; p = q; } }
    s += L(p[0] + dx * 4, p[1] + dy * 4); n++;
  }
  const v = s / n;
  if (!best || v < best.v) best = { deg, v, dx, dy };
}
console.log('dirección de sombra (imagen):', best.deg, '° · luminancia', best.v.toFixed(1));

// umbral de sombra: percentil bajo de la luminancia
const hist = [...lum].filter((_, i) => i % 7 === 0).sort((a, b) => a - b);
const TH = Math.max(45, hist[Math.floor(hist.length * 0.16)]);
console.log('umbral oscuro', TH.toFixed(0));

// 2) largo de sombra por edificio
const { dx, dy } = best;
const largo = rings.map((r) => {
  const pts = borde(r);
  const [cx, cy] = cen(r);
  const lens = [];
  for (const p of pts) {
    // solo el lado que mira hacia la sombra
    const ox = p[0] - cx, oy = p[1] - cy, ol = Math.hypot(ox, oy) || 1;
    if ((ox * dx + oy * dy) / ol < 0.35) continue;
    let t = 1, lastDark = 0, miss = 0, started = false;
    for (; t < 260; t += 0.7) {
      const x = p[0] + dx * t, y = p[1] + dy * t;
      if (inside(x, y, r)) continue;
      if (L(x, y) < TH) { lastDark = t; started = true; miss = 0; }
      else if (started || t > 4) { if (++miss > 3) break; }
    }
    lens.push(lastDark * MPP);
  }
  if (!lens.length) return null;
  lens.sort((a, b) => a - b);
  return lens[Math.floor(lens.length * 0.75)];
});
// 3) calibración con casas típicas
const casas = [];
rings.forEach((r, i) => { const a = area(r); if (a > 80 && a < 220 && largo[i] > 0.8) casas.push(largo[i]); });
casas.sort((a, b) => a - b);
const medCasa = casas[Math.floor(casas.length / 2)];
const k = 6.3 / medCasa;
console.log('casas', casas.length, 'sombra mediana', medCasa.toFixed(2), 'm → k =', k.toFixed(3), '(altura/sombra)');
const h = largo.map((l, i) => {
  if (l == null || l < 0.8) return null;
  return +(l * k).toFixed(1);
});
writeFileSync('build/alturas.json', JSON.stringify({ dir: best.deg, k, h }));
const s = h.filter((v) => v != null).sort((a, b) => a - b);
console.log('con sombra', s.length, 'de', h.length, '· p50', s[s.length >> 1], 'p90', s[Math.floor(s.length * 0.9)], 'p99', s[Math.floor(s.length * 0.99)], 'máx', s[s.length - 1]);
// las 15 más altas, con su posición ENU para revisar
const top = h.map((v, i) => [v, i]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 15);
for (const [v, i] of top) { const c = HU[i][0]; console.log(v, 'm', toENU(c[0], c[1]).map((x) => Math.round(x)).join(','), Math.round(area(rings[i])) + ' m²'); }
