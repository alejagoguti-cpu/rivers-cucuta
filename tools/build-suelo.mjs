/**
 * Suelo modelado de Rivers Mall (Cúcuta): terreno, calzadas, andenes, río y puentes.
 * Fuentes: DTM (build/dtm.json, de la malla de Google) + ejes viales de OpenStreetMap (build/osm/osm.json).
 * Salida: public/secciones/suelo_<capa>.glb en ENU (glTF Y-up: x = Este, y = arriba, z = -Norte),
 * alturas relativas a GEO.height (cota del DTM en el centro del lote).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';
import { cargarDTM } from './dtm.mjs';

const T = cargarDTM();
const H0 = +T.h(0, 0).toFixed(2);
const OSM = JSON.parse(readFileSync('build/osm/osm.json', 'utf8'));
const LIM = 880; // ámbito modelado (cuadrado ±LIM)
const dentro = (e, n) => Math.abs(e) <= LIM && Math.abs(n) <= LIM;
const CODIGO = { Terreno: 0, Vias: 1, Andenes: 2, Separadores: 3, Ciclorrutas: 4, Agua: 5, Puentes: 7 };
const acc = Object.fromEntries(Object.keys(CODIGO).map((c) => [c, { P: [], I: [], n: 0 }]));
const hz = (e, n) => T.h(e, n) - H0;

const tri = (capa, a, b, c) => {
  const A = acc[capa];
  for (const [e, n, u] of [a, b, c]) A.P.push(e, u, -n);
  A.I.push(A.n, A.n + 1, A.n + 2); A.n += 3;
};
const quad = (capa, a, b, c, d) => { tri(capa, a, b, c); tri(capa, a, c, d); };

/* ---------- índice espacial de calzadas (para recortar andenes en los cruces) ---------- */
const CEL = 20, idx = new Map();
const key = (i, j) => i * 100000 + j;
const segs = [];
for (const v of OSM.vias) {
  if (v.t === 'footway' || v.t === 'path' || v.tun) continue;
  for (let k = 0; k + 1 < v.pts.length; k++) {
    const [a, b] = [v.pts[k], v.pts[k + 1]];
    const s = { a, b, r: v.w / 2, br: v.br }; segs.push(s);
    const i0 = Math.floor((Math.min(a[0], b[0]) - 12) / CEL), i1 = Math.floor((Math.max(a[0], b[0]) + 12) / CEL);
    const j0 = Math.floor((Math.min(a[1], b[1]) - 12) / CEL), j1 = Math.floor((Math.max(a[1], b[1]) + 12) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const kk = key(i, j); if (!idx.has(kk)) idx.set(kk, []); idx.get(kk).push(s); }
  }
}
const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const enCalzada = (p, marg = 0.1) => { for (const s of idx.get(key(Math.floor(p[0] / CEL), Math.floor(p[1] / CEL))) || []) if (!s.br && dseg(p, s.a, s.b) < s.r + marg) return true; return false; };

/* ---------- polilínea remuestreada con normales ---------- */
function remuestrear(pts, paso) {
  const o = [pts[0]];
  for (let k = 0; k + 1 < pts.length; k++) {
    const [a, b] = [pts[k], pts[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / paso));
    for (let i = 1; i <= n; i++) o.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  return o;
}
function normales(p) {
  return p.map((_, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [-dy / L, dx / L];
  });
}

/* ---------- vías ---------- */
const PUENTE_ALTO = 1.2;
let nv = 0;
for (const v of OSM.vias) {
  if (v.tun || v.pts.length < 2) continue;
  const p = remuestrear(v.pts, 3), nr = normales(p);
  if (!p.some(([e, n]) => dentro(e, n))) continue;
  nv++;
  // rasante: sobre el terreno; en puentes, recta entre estribos (+ tablero)
  let L = 0; const s = [0]; for (let i = 1; i < p.length; i++) s.push((L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
  const zA = hz(...p[0]), zB = hz(...p[p.length - 1]);
  const z = (i) => (v.br ? zA + ((zB - zA) * s[i]) / (L || 1) + PUENTE_ALTO * Math.sin((Math.PI * s[i]) / (L || 1)) * 0 : hz(...p[i]));
  const peat = v.t === 'footway' || v.t === 'path' || v.t === 'steps' || v.t === 'pedestrian';
  const capa = v.br ? 'Puentes' : v.t === 'cycleway' ? 'Ciclorrutas' : peat ? 'Andenes' : 'Vias';
  const lev = v.br ? 0.0 : peat ? 0.2 : 0.1;
  const r = v.w / 2;
  for (let i = 0; i + 1 < p.length; i++) {
    if (!dentro(...p[i]) && !dentro(...p[i + 1])) continue;
    const at = (k, off, h) => [p[k][0] + nr[k][0] * off, p[k][1] + nr[k][1] * off, z(k) + h];
    if (peat && enCalzada(p[i], 0) && enCalzada(p[i + 1], 0)) continue; // cruce peatonal sobre calzada: lo pinta la vía
    quad(capa, at(i, -r, lev), at(i + 1, -r, lev), at(i + 1, r, lev), at(i, r, lev));
    if (v.br) {
      // tablero con canto y antepecho
      quad('Puentes', at(i, -r, -0.9), at(i + 1, -r, -0.9), at(i + 1, -r, 0), at(i, -r, 0));
      quad('Puentes', at(i, r, 0), at(i + 1, r, 0), at(i + 1, r, -0.9), at(i, r, -0.9));
      quad('Puentes', at(i, -r - 0.3, 1.0), at(i + 1, -r - 0.3, 1.0), at(i + 1, -r, 1.0), at(i, -r, 1.0));
      quad('Puentes', at(i, r, 1.0), at(i + 1, r, 1.0), at(i + 1, r + 0.3, 1.0), at(i, r + 0.3, 1.0));
      quad('Puentes', at(i, -r, 0), at(i + 1, -r, 0), at(i + 1, -r, 1.0), at(i, -r, 1.0));
      quad('Puentes', at(i, r, 1.0), at(i + 1, r, 1.0), at(i + 1, r, 0), at(i, r, 0));
    }
    // andenes a ambos lados (+ sardinel), recortados donde cruzan otra calzada
    if (v.a > 0 && !v.br) {
      for (const sg of [-1, 1]) {
        const o1 = sg * r, o2 = sg * (r + v.a);
        const m = [(p[i][0] + p[i + 1][0]) / 2 + (nr[i][0] * (o1 + o2)) / 2, (p[i][1] + p[i + 1][1]) / 2 + (nr[i][1] * (o1 + o2)) / 2];
        if (enCalzada(m, 0.2)) continue;
        const A = at(i, o1, 0.18), B = at(i + 1, o1, 0.18), C = at(i + 1, o2, 0.18), D = at(i, o2, 0.18);
        if (sg < 0) quad('Andenes', A, B, C, D); else quad('Andenes', D, C, B, A);
        // sardinel (cara vertical hacia la calzada)
        const a0 = at(i, o1, lev), b0 = at(i + 1, o1, lev);
        if (sg < 0) quad('Andenes', a0, b0, B, A); else quad('Andenes', A, B, b0, a0);
      }
    }
  }
}

/* ---------- terreno: rejilla del DTM, 4 m ---------- */
const GT = 5, NT = Math.round((2 * LIM) / GT);
{
  const A = acc.Terreno;
  for (let j = 0; j <= NT; j++) for (let i = 0; i <= NT; i++) { const e = -LIM + i * GT, n = -LIM + j * GT; A.P.push(e, hz(e, n) - 0.02, -n); }
  for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
    const a = j * (NT + 1) + i, b = a + 1, c = a + NT + 2, d = a + NT + 1;
    A.I.push(a, b, c, a, c, d);
  }
  A.n = (NT + 1) * (NT + 1);
}

/* ---------- agua del río (polígonos OSM rasterizados a 2 m sobre el DTM) ---------- */
const pip = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };
const GA = 2;
for (const r of OSM.agua) {
  if (r.length < 4) continue;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(x0, -LIM); x1 = Math.min(x1, LIM); y0 = Math.max(y0, -LIM); y1 = Math.min(y1, LIM);
  for (let x = Math.floor(x0 / GA) * GA; x < x1; x += GA) for (let y = Math.floor(y0 / GA) * GA; y < y1; y += GA) {
    if (!pip(x + GA / 2, y + GA / 2, r)) continue;
    const c = (e, n) => [e, n, hz(e, n) + 0.06];
    quad('Agua', c(x, y), c(x + GA, y), c(x + GA, y + GA), c(x, y + GA));
  }
}

/* ---------- escritura ---------- */
const manifest = [];
for (const capa of Object.keys(CODIGO)) {
  const a = acc[capa];
  if (!a.n) { console.log(capa, 'sin datos'); continue; }
  const P = new Float32Array(a.P);
  // normales planas por triángulo
  const N = new Float32Array(P.length);
  for (let t = 0; t < a.I.length; t += 3) {
    const [i, j, k] = [a.I[t] * 3, a.I[t + 1] * 3, a.I[t + 2] * 3];
    const ux = P[j] - P[i], uy = P[j + 1] - P[i + 1], uz = P[j + 2] - P[i + 2], vx = P[k] - P[i], vy = P[k + 1] - P[i + 1], vz = P[k + 2] - P[i + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
    if (ny < 0 && capa !== 'Puentes' && capa !== 'Andenes') { nx = -nx; ny = -ny; nz = -nz; }
    for (const q of [i, j, k]) { N[q] += nx / l; N[q + 1] += ny / l; N[q + 2] += nz / l; }
  }
  for (let q = 0; q < N.length; q += 3) { const l = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1; N[q] /= l; N[q + 1] /= l; N[q + 2] /= l; }
  const g = new Glb();
  g.j.materials.push({ name: capa, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.9 } });
  g.j.meshes.push({ name: capa, primitives: [{ attributes: { POSITION: g.acc(P, 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(N, 'VEC3', { target: 34962 }), COLOR_0: g.acc(new Uint8Array(a.n * 4).map((_, i) => (i % 4 === 0 ? CODIGO[capa] * 32 : 255)), 'VEC4', { target: 34962, normalized: true }) }, indices: g.acc(new Uint32Array(a.I), 'SCALAR', { target: 34963 }), material: 0 }] });
  g.j.nodes.push({ name: 'Suelo_' + capa, mesh: 0 });
  g.j.scenes[0].nodes.push(0);
  const file = `suelo_${capa}.glb`;
  const bytes = g.write('public/secciones/' + file);
  manifest.push({ key: capa, file, tris: a.I.length / 3, kb: Math.round(bytes / 1024) });
  console.log(capa.padEnd(12), 'tris', a.I.length / 3, (bytes / 1024).toFixed(0) + ' KB');
}
writeFileSync('public/secciones/suelo.json', JSON.stringify({ H0, secciones: manifest }));
console.log('vías', nv, 'H0 (elipsoidal)', H0);
