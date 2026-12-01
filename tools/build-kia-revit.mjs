// KIA Motors modelado en Revit (1001_RiversMall_Topografia_1127.rvt) → public/secciones/kia_revit.glb
// Marco: local del DWG en Revit → ENU por el ajuste de palmas (build/ajuste_revit.json); cotas msnm → elipsoidal.
import { readFileSync } from 'node:fs';
import { Glb } from './glb-writer.mjs';
import { cargarDTM } from './dtm.mjs';
const T = cargarDTM(); const H0 = +T.h0(0, 0).toFixed(2); const OFF = 1.74;
const K = JSON.parse(readFileSync('build/kia_revit.json', 'utf8'));
const A = JSON.parse(readFileSync('build/ajuste_revit.json', 'utf8'));
const c = Math.cos(A.r), s = Math.sin(A.r);
const enu = (x, y, z) => [c * x - s * y + A.x, s * x + c * y + A.y, z + OFF - H0];
// PBR por material de Revit (nombre → acabado)
const pbr = (n, col) => {
  const b = col.map((v) => Math.pow(v / 255, 2.2));
  if (/Rojo/i.test(n)) return { b, m: 0.45, r: 0.28 };          // ACM rojo corporativo, satinado
  if (/Plata|Metal/i.test(n)) return { b, m: 0.95, r: 0.22 };    // aluminio
  if (/Alucobond|Blanco/i.test(n)) return { b, m: 0.25, r: 0.32 };
  if (/Porcelanato/i.test(n)) return { b, m: 0.0, r: 0.12 };     // piso brillante del showroom
  if (/Asfalto/i.test(n)) return { b, m: 0.0, r: 0.92 };
  if (/Negro/i.test(n)) return { b, m: 0.6, r: 0.08 };            // vidrio/negro brillante
  return { b, m: 0.1, r: 0.6 };
};
const acc = {};
for (const e of K.els) for (const [mid, v] of Object.entries(e.m)) {
  const a = (acc[mid] ??= { P: [], N: [] });
  for (let i = 0; i < v.length; i += 9) {
    const p = [0, 3, 6].map((k) => enu(v[i + k], v[i + k + 1], v[i + k + 2]));
    const ux = p[1][0] - p[0][0], uy = p[1][1] - p[0][1], uz = p[1][2] - p[0][2], vx = p[2][0] - p[0][0], vy = p[2][1] - p[0][1], vz = p[2][2] - p[0][2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1;
    for (const q of p) { a.P.push(q[0], q[2], -q[1]); a.N.push(nx / l, nz / l, -ny / l); }
  }
}
const g = new Glb(); const prims = [];
for (const [mid, a] of Object.entries(acc)) {
  const m = K.mats[mid] || { n: 'sin', c: [200, 200, 200] };
  const p = pbr(m.n, m.c);
  g.j.materials.push({ name: m.n, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [...p.b, 1], metallicFactor: p.m, roughnessFactor: p.r } });
  const n = a.P.length / 3;
  prims.push({ attributes: { POSITION: g.acc(new Float32Array(a.P), 'VEC3', { target: 34962, minmax: true }), NORMAL: g.acc(new Float32Array(a.N), 'VEC3', { target: 34962 }) }, indices: g.acc(Uint32Array.from({ length: n }, (_, i) => i), 'SCALAR', { target: 34963 }), material: g.j.materials.length - 1 });
}
g.j.meshes.push({ name: 'KIA_Revit', primitives: prims }); g.j.nodes.push({ name: 'KIA_Revit', mesh: 0 }); g.j.scenes[0].nodes.push(0);
const bytes = g.write('public/secciones/kia_revit.glb');
let mn = [1e9, 1e9], mx = [-1e9, -1e9]; for (const a of Object.values(acc)) for (let i = 0; i < a.P.length; i += 3) { mn[0] = Math.min(mn[0], a.P[i]); mx[0] = Math.max(mx[0], a.P[i]); mn[1] = Math.min(mn[1], -a.P[i + 2]); mx[1] = Math.max(mx[1], -a.P[i + 2]); }
console.log('kia_revit.glb', (bytes / 1024).toFixed(0), 'KB · E', mn[0].toFixed(1), mx[0].toFixed(1), 'N', mn[1].toFixed(1), mx[1].toFixed(1));
