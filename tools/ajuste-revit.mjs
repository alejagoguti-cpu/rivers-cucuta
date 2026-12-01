// Ajuste 2D (giro + traslación) marco local del Revit → ENU, por ICP entre palmas del Revit y palmas del levantamiento.
import { readFileSync, writeFileSync } from 'node:fs';
const A = JSON.parse(readFileSync('build/revit_palmas.json', 'utf8')).map((p) => [p[0], p[1], p[2]]);
const L = JSON.parse(readFileSync('build/levantamiento.json', 'utf8'));
const B = L.puntos.filter((p) => p[3] === 'PAL').map((p) => [p[0], p[1], p[2]]);
const cen = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const [ca, cb] = [cen(A), cen(B)];
const ap = (t, p) => [Math.cos(t.r) * p[0] - Math.sin(t.r) * p[1] + t.x, Math.sin(t.r) * p[0] + Math.cos(t.r) * p[1] + t.y];
const nn = (q) => { let b = 1e9, bi = -1; B.forEach((p, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < b) { b = d; bi = i; } }); return [b, bi]; };
let best = null;
for (let deg = 0; deg < 360; deg += 0.5) {
  let t = { r: (deg * Math.PI) / 180 }; const c = ap({ ...t, x: 0, y: 0 }, ca); t.x = cb[0] - c[0]; t.y = cb[1] - c[1];
  for (let it = 0; it < 30; it++) {
    // Procrustes con pares más cercanos (descarta pares > 6 m)
    const pr = A.map((p) => { const q = ap(t, p); const [d, i] = nn(q); return [p, B[i], d]; }).filter((x) => x[2] < 6);
    if (pr.length < 6) break;
    const ma = cen(pr.map((x) => x[0])), mb = cen(pr.map((x) => x[1]));
    let sxx = 0, sxy = 0; for (const [p, q] of pr) { const ax = p[0] - ma[0], ay = p[1] - ma[1], bx = q[0] - mb[0], by = q[1] - mb[1]; sxx += ax * bx + ay * by; sxy += ax * by - ay * bx; }
    const r = Math.atan2(sxy, sxx); const c2 = ap({ r, x: 0, y: 0 }, ma); t = { r, x: mb[0] - c2[0], y: mb[1] - c2[1] };
  }
  const ds = A.map((p) => nn(ap(t, p))[0]).sort((a, b) => a - b);
  const score = ds.slice(0, 25).reduce((s, d) => s + d, 0) / 25;
  if (!best || score < best.score) best = { ...t, score, med: ds[ds.length >> 1], max25: ds[24] };
}
// cota: diferencia z Revit (palma) vs z levantamiento
const dz = A.map((p) => { const q = ap(best, p); const [, i] = nn(q); return B[i][2] - p[2]; }).sort((a, b) => a - b);
best.dz = dz[dz.length >> 1];
writeFileSync('build/ajuste_revit.json', JSON.stringify(best));
console.log('giro', ((best.r * 180) / Math.PI).toFixed(3), '° · tras', best.x.toFixed(2), best.y.toFixed(2), '· error medio (25 mejores)', best.score.toFixed(2), 'm · mediana', best.med.toFixed(2), '· dz', best.dz.toFixed(2));
