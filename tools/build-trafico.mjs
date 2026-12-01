// Red vial para el tráfico -> public/secciones/trafico.json
// carriles: cada tramo se recorre por la derecha (sentido de marcha), a 1/4 del ancho desde el eje en vías de doble sentido.
import { readFileSync, writeFileSync } from 'node:fs';
import { cargarDTM } from './dtm.mjs';
const T = cargarDTM();
const H0 = +T.h0(0, 0).toFixed(2);
const { red } = JSON.parse(readFileSync('build/osm/osm.json', 'utf8'));
const LIM = 860;
const out = [];
for (const r of red) {
  let p = r.pts;
  if (!p.some(([e, n]) => Math.abs(e) < LIM && Math.abs(n) < LIM)) continue;
  if (r.rev) p = [...p].reverse();
  // rasante: puente recto entre estribos, si no sobre el terreno + calzada
  let L = 0; const s = [0]; for (let i = 1; i < p.length; i++) s.push((L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
  const zA = T.h0(...p[0]) - H0, zB = T.h0(...p[p.length - 1]) - H0;
  const u = p.map((q, i) => +(r.br ? zA + ((zB - zA) * s[i]) / (L || 1) : T.h(...q) - H0 + 0.1).toFixed(2));
  out.push({ a: r.rev ? r.b : r.a, b: r.rev ? r.a : r.b, ow: r.ow, w: r.w, t: r.t, L: +L.toFixed(1), p: p.map((q, i) => [q[0], q[1], u[i]]) });
}
writeFileSync('public/secciones/trafico.json', JSON.stringify({ tramos: out }));
console.log('tramos', out.length);
