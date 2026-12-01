/**
 * Suelo modelado de Rivers Mall (Cúcuta): terreno, calzadas, andenes, río y puentes.
 * Fuentes: DTM (build/dtm.json, de la malla de Google) + ejes viales de OpenStreetMap (build/osm/osm.json).
 * Salida: public/secciones/suelo_<capa>.glb en ENU (glTF Y-up: x = Este, y = arriba, z = -Norte),
 * alturas relativas a GEO.height (cota del DTM en el centro del lote).
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import earcut from 'earcut';
import { Glb } from './glb-writer.mjs';
import { cargarDTM } from './dtm.mjs';

const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const OSM = JSON.parse(readFileSync('build/osm/osm.json', 'utf8'));
const LEV = existsSync('build/levantamiento.json') ? JSON.parse(readFileSync('build/levantamiento.json', 'utf8')) : null;
const OFF_LEV = 1.74; // msnm -> elipsoidal
// casco convexo de los puntos levantados (ahí mandan los andenes/sardineles del levantamiento)
const casco = (() => { if (!LEV) return []; const P = LEV.puntos.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of [...P].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); })();
const enCasco = (e, n) => { let s2 = false; for (let i = 0, j = casco.length - 1; i < casco.length; j = i++) { const [xi, yi] = casco[i], [xj, yj] = casco[j]; if (yi > n !== yj > n && e < ((xj - xi) * (n - yi)) / (yj - yi) + xi) s2 = !s2; } return s2; };
const LIM = 880; // ámbito modelado (cuadrado ±LIM)
const dentro = (e, n) => Math.abs(e) <= LIM && Math.abs(n) <= LIM;
const CODIGO = { Terreno: 0, Vias: 1, Andenes: 2, Separadores: 3, Ciclorrutas: 4, Agua: 5, Puentes: 7 };
const acc = Object.fromEntries(Object.keys(CODIGO).map((c) => [c, { P: [], I: [], n: 0 }]));
const hz = (e, n) => T.h(e, n) - H0;
const hz0 = (e, n) => T.h0(e, n) - H0; // sin excavar (estribos de puentes)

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
  const zA = hz0(...p[0]), zB = hz0(...p[p.length - 1]);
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
        if (enCalzada(m, 0.2) || enCasco(m[0], m[1])) continue;
        const A = at(i, o1, 0.18), B = at(i + 1, o1, 0.18), C = at(i + 1, o2, 0.18), D = at(i, o2, 0.18);
        if (sg < 0) quad('Andenes', A, B, C, D); else quad('Andenes', D, C, B, A);
        // sardinel (cara vertical hacia la calzada)
        const a0 = at(i, o1, lev), b0 = at(i + 1, o1, lev);
        if (sg < 0) quad('Andenes', a0, b0, B, A); else quad('Andenes', A, B, b0, a0);
      }
    }
  }
}

/* ---------- levantamiento topográfico: andenes, sardineles y separadores reales ---------- */
if (LEV) {
  const zl = (z) => z + OFF_LEV - H0;
  const SR = LEV.lineas.filter((l) => l.capa === '_SRDN');
  const AN = LEV.lineas.filter((l) => l.capa === '_AND');
  const proy = (p, l) => { let best = null, bd = 1e9; for (let k = 0; k + 1 < l.p.length; k++) { const a = l.p[k], b = l.p[k + 1]; const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); const q = [a[0] + t * dx, a[1] + t * dy, a[2] + t * (b[2] - a[2])]; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = q; } } return [best, bd]; };
  let nA = 0;
  for (const a of AN) {
    // sardinel pareja: el más cercano en promedio
    let par = null, pd = 1e9; for (const sr of SR) { const d = a.p.reduce((s3, p) => s3 + proy(p, sr)[1], 0) / a.p.length; if (d < pd) { pd = d; par = sr; } }
    if (!par || pd > 8) continue;
    const pr = a.p.map((p) => proy(p, par));
    for (let k = 0; k + 1 < a.p.length; k++) {
      const [q0, d0] = pr[k], [q1, d1] = pr[k + 1]; if (d0 > 9 || d1 > 9) continue;
      const A = [a.p[k][0], a.p[k][1], zl(a.p[k][2]) + 0.02], B = [a.p[k + 1][0], a.p[k + 1][1], zl(a.p[k + 1][2]) + 0.02];
      const C2 = [q1[0], q1[1], B[2]], D2 = [q0[0], q0[1], A[2]];
      quad('Andenes', A, B, C2, D2); quad('Andenes', D2, C2, B, A); nA++;
    }
  }
  // cara del sardinel (17 cm) a lo largo de cada línea de sardinel
  for (const sr of SR) for (let k = 0; k + 1 < sr.p.length; k++) {
    const a = sr.p[k], b = sr.p[k + 1];
    const A = [a[0], a[1], zl(a[2]) + 0.02], B = [b[0], b[1], zl(b[2]) + 0.02];
    quad('Andenes', [A[0], A[1], A[2] - 0.19], [B[0], B[1], B[2] - 0.19], B, A);
  }
  // separadores cerrados: prado con borde (se toma el anillo más alto de cada pareja)
  const cerr = SR.filter((l) => { const a = l.p[0], b = l.p[l.p.length - 1]; return l.cerrada || Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.3; });
  for (const l of cerr) {
    const ring = l.p.map(([e, n, z]) => [e, n, zl(z) + 0.03]);
    const flat = ring.flatMap(([e, n]) => [e, n]);
    const tris = earcut(flat, [], 2);
    for (let t = 0; t < tris.length; t += 3) tri('Separadores', ring[tris[t]], ring[tris[t + 1]], ring[tris[t + 2]]);
  }
  console.log('levantamiento: tramos de andén', nA, '· sardineles', SR.length, '· separadores', cerr.length);
}

/* ---------- terreno: rejilla del DTM, 4 m ---------- */
const GT = 4, NT = Math.round((2 * LIM) / GT);
{
  const A = acc.Terreno;
  for (let j = 0; j <= NT; j++) for (let i = 0; i <= NT; i++) { const e = -LIM + i * GT, n = -LIM + j * GT; A.P.push(e, hz(e, n) - 0.02, -n); }
  for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
    const a = j * (NT + 1) + i, b = a + 1, c = a + NT + 2, d = a + NT + 1;
    A.I.push(a, b, c, a, c, d);
  }
  A.n = (NT + 1) * (NT + 1);
}

/* ---------- agua del río: malla continua sobre el lecho; la orilla la recorta el shader
   con la máscara de agua suavizada (canal verde del color), así el borde es curvo y no en escalera ---------- */
const MASK = [];
if (T.cauce) {
  const C = T.cauce, n = C.n;
  let m = Float32Array.from(C.agua);
  for (let it = 0; it < 3; it++) { const o = new Float32Array(n * n); for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { let t = 0; for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) t += m[(j + b2) * n + i + a2]; o[j * n + i] = t / 9; } m = o; }
  const lechoV = (i, j) => C.prof[j * n + i] > 0.05;
  const A = acc.Agua, idx = new Int32Array((n + 1) * (n + 1)).fill(-1);
  const vtx = (i, j) => {
    const k = j * (n + 1) + i; if (idx[k] >= 0) return idx[k];
    const e = C.x0 + i * C.cell, nn = C.y0 + j * C.cell;
    const ii = Math.min(n - 1, i), jj = Math.min(n - 1, j);
    A.P.push(e, hz(e, nn) + 0.4, -nn); MASK.push(Math.round(Math.min(1, m[jj * n + ii] * 1.25) * 255));
    return (idx[k] = A.n++);
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (!lechoV(i, j) || m[j * n + i] < 0.08) continue;
    const a1 = vtx(i, j), b1 = vtx(i + 1, j), c1 = vtx(i + 1, j + 1), d1 = vtx(i, j + 1);
    A.I.push(a1, b1, c1, a1, c1, d1);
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
  g.j.meshes.push({ name: capa, primitives: [{ attributes: { POSITION: g.acc(P, 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(N, 'VEC3', { target: 34962 }), COLOR_0: g.acc(new Uint8Array(a.n * 4).map((_, i) => (i % 4 === 0 ? CODIGO[capa] * 32 : i % 4 === 1 && capa === 'Agua' ? MASK[i >> 2] : 255)), 'VEC4', { target: 34962, normalized: true }) }, indices: g.acc(new Uint32Array(a.I), 'SCALAR', { target: 34963 }), material: 0 }] });
  g.j.nodes.push({ name: 'Suelo_' + capa, mesh: 0 });
  g.j.scenes[0].nodes.push(0);
  const file = `suelo_${capa}.glb`;
  const bytes = g.write('public/secciones/' + file);
  manifest.push({ key: capa, file, tris: a.I.length / 3, kb: Math.round(bytes / 1024) });
  console.log(capa.padEnd(12), 'tris', a.I.length / 3, (bytes / 1024).toFixed(0) + ' KB');
}
writeFileSync('public/secciones/suelo.json', JSON.stringify({ H0, secciones: manifest }));
console.log('vías', nv, 'H0 (elipsoidal)', H0);
