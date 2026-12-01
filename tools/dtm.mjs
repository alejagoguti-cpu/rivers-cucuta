// Modelo digital de terreno a partir de las muestras de la malla de Google (build/medidas.json).
// La rejilla trae superficie (techos, copas): apertura morfológica (mín luego máx) y suavizado.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { MY } from './geo.mjs';

export function cargarDTM(sinCorreccion = false) {
  if (existsSync('build/dtm.json')) return wrap(JSON.parse(readFileSync('build/dtm.json', 'utf8')), sinCorreccion);
  const M = JSON.parse(readFileSync('build/medidas.json', 'utf8'));
  const { g0, G, N } = M;
  const dsm = new Float64Array(N * N);
  // medir.mjs usó 111320 m/° para la latitud: se corrige la posición norte de cada fila
  const fy = MY / 111320;
  let fill = 0;
  for (let k = 0; k < N * N; k++) { const v = M.h[g0 + k]; dsm[k] = v == null ? NaN : v; }
  // huecos: vecino válido
  for (let it = 0; it < 6; it++) for (let k = 0; k < N * N; k++) if (isNaN(dsm[k])) {
    const i = k % N, j = (k / N) | 0; let s = 0, c = 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N && b < N && !isNaN(dsm[b * N + a])) { s += dsm[b * N + a]; c++; } }
    if (c) { dsm[k] = s / c; fill++; }
  }
  const filt = (src, r, fn) => {
    const tmp = new Float64Array(N * N), out = new Float64Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = fn === 'min' ? 1e9 : -1e9; for (let d = -r; d <= r; d++) { const a = Math.min(N - 1, Math.max(0, i + d)); v = fn === 'min' ? Math.min(v, src[j * N + a]) : Math.max(v, src[j * N + a]); } tmp[j * N + i] = v; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = fn === 'min' ? 1e9 : -1e9; for (let d = -r; d <= r; d++) { const b = Math.min(N - 1, Math.max(0, j + d)); v = fn === 'min' ? Math.min(v, tmp[b * N + i]) : Math.max(v, tmp[b * N + i]); } out[j * N + i] = v; }
    return out;
  };
  const R = Math.round(36 / G); // quita objetos de hasta ~70 m
  let dtm = filt(filt(dsm, R, 'min'), R, 'max');
  // suavizado 3x3 dos veces
  for (let it = 0; it < 2; it++) {
    const o = new Float64Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < N && y < N) { s += dtm[y * N + x]; c++; } } o[j * N + i] = s / c; }
    dtm = o;
  }
  const d = { N, G, e0: -900, n0: -900 * fy, gy: G * fy, dtm: [...dtm].map((v) => +v.toFixed(2)), dsm: [...dsm].map((v) => +v.toFixed(2)) };
  writeFileSync('build/dtm.json', JSON.stringify(d));
  console.log('DTM', N, 'x', N, 'huecos rellenos', fill);
  return wrap(d);
}

function wrap(d, sinCorreccion = false) {
  const { N, G, e0, n0, gy, dtm, dsm } = d;
  // corrección con el levantamiento topográfico (tools/correccion.mjs)
  const K = !sinCorreccion && existsSync('build/correccion.json') ? JSON.parse(readFileSync('build/correccion.json', 'utf8')) : null;
  const corr = (e, n) => { if (!K) return 0; const x = (e - K.x0) / K.c, y = (n - K.y0) / K.c; const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= K.w - 1 || j >= K.h - 1) return 0; const fx = x - i, fy = y - j, D = K.d, k = j * K.w + i; return (D[k] * (1 - fx) + D[k + 1] * fx) * (1 - fy) + (D[k + K.w] * (1 - fx) + D[k + K.w + 1] * fx) * fy; };
  const bil = (A, e, n) => {
    const x = Math.min(N - 1.001, Math.max(0, (e - e0) / G)), y = Math.min(N - 1.001, Math.max(0, (n - n0) / gy));
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const a = A[j * N + i], b = A[j * N + i + 1], c = A[(j + 1) * N + i], dd = A[(j + 1) * N + i + 1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + dd * fx) * fy;
  };
  // cauce del río (tools/cauce.mjs): se resta a la cota del terreno
  let C = null;
  if (existsSync('build/cauce.json')) C = JSON.parse(readFileSync('build/cauce.json', 'utf8'));
  const carve = (e, n) => {
    if (!C) return 0;
    const x = (e - C.x0) / C.cell - 0.5, y = (n - C.y0) / C.cell - 0.5;
    const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= C.n - 1 || j >= C.n - 1) return 0;
    const fx = x - i, fy = y - j, P = C.prof, k = j * C.n + i;
    return (P[k] * (1 - fx) + P[k + 1] * fx) * (1 - fy) + (P[k + C.n] * (1 - fx) + P[k + C.n + 1] * fx) * fy;
  };
  const esAgua = (e, n) => { if (!C) return false; const i = Math.floor((e - C.x0) / C.cell), j = Math.floor((n - C.y0) / C.cell); return i >= 0 && j >= 0 && i < C.n && j < C.n && C.agua[j * C.n + i] === 1; };
  return { ...d, h: (e, n) => bil(dtm, e, n) + corr(e, n) - carve(e, n), h0: (e, n) => bil(dtm, e, n) + corr(e, n), corr, carve, esAgua, cauce: C, s: (e, n) => bil(dsm, e, n) };
}
