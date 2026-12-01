// OSM XML (build/osm/osm_*.xml) -> build/osm/osm.json  { vias:[{t,w,ow,br,pts:[[e,n]]}], agua:[[e,n][]], verde:[...], rio:[...] }
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { toENU } from './geo.mjs';

const nodes = new Map();
const ways = new Map();
for (const f of readdirSync('build/osm').filter((x) => x.endsWith('.xml'))) {
  const x = readFileSync('build/osm/' + f, 'utf8');
  for (const m of x.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) nodes.set(m[1], [+m[3], +m[2]]);
  for (const m of x.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    if (ways.has(m[1])) continue;
    const nd = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((a) => a[1]);
    const tags = Object.fromEntries([...m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"/g)].map((a) => [a[1], a[2]]));
    ways.set(m[1], { nd, tags });
  }
}
const pts = (w) => w.nd.map((id) => nodes.get(id)).filter(Boolean).map(([lo, la]) => toENU(lo, la));

// ancho de calzada por tipo (m); vías de doble calzada en OSM vienen como dos vías de un sentido
const ANCHO = { primary: 10.5, secondary: 9, tertiary: 8, residential: 6.5, unclassified: 6, service: 4.5, primary_link: 6, secondary_link: 5.5, tertiary_link: 5.5, living_street: 5, pedestrian: 5, footway: 2, cycleway: 2.5, path: 1.6, steps: 2 };
const ANDEN = { primary: 3, secondary: 2.6, tertiary: 2.4, residential: 2, unclassified: 1.6, primary_link: 1.5, secondary_link: 1.5, tertiary_link: 1.5, living_street: 1.5 };
const vias = [], agua = [], verde = [], rio = [], pisc = [], cancha = [];
for (const [id, w] of ways) {
  const t = w.tags;
  if (t.highway && ANCHO[t.highway] && t.area !== 'yes') {
    const ow = t.oneway === 'yes' || t.junction === 'roundabout';
    let ancho = ANCHO[t.highway];
    if (t.lanes) ancho = Math.max(+t.lanes * 3.3, 3.3);
    else if (ow && ancho > 7) ancho *= 0.68;
    if (t.width && !isNaN(+t.width)) ancho = +t.width;
    vias.push({ id, t: t.highway, w: +ancho.toFixed(2), a: ANDEN[t.highway] ?? 0, ow, br: t.bridge === 'yes' ? 1 : 0, tun: t.tunnel === 'yes' ? 1 : 0, name: t.name || '', pts: pts(w) });
  } else if (t.natural === 'water' || t.waterway === 'riverbank' || t.water) agua.push(pts(w));
  else if (t.waterway === 'river' || t.waterway === 'stream') rio.push(pts(w));
  else if (t.leisure === 'swimming_pool') pisc.push(pts(w));
  else if (t.leisure === 'pitch') cancha.push(pts(w));
  else if (t.leisure === 'park' || t.landuse === 'grass' || t.landuse === 'meadow' || t.leisure === 'golf_course' || t.natural === 'scrub' || t.natural === 'wood') verde.push(pts(w));
}
// red para el tráfico: vías vehiculares partidas en cada nodo compartido (grafo nodo-a-nodo)
const CARRO = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'primary_link', 'secondary_link', 'tertiary_link', 'living_street']);
const uso = new Map();
for (const [, w] of ways) if (CARRO.has(w.tags.highway)) for (const id of w.nd) uso.set(id, (uso.get(id) || 0) + 1);
const red = [];
for (const [id, w] of ways) {
  const t = w.tags; if (!CARRO.has(t.highway) || t.tunnel === 'yes') continue;
  const v = vias.find((x) => x.id === id);
  let cur = [w.nd[0]];
  for (let k = 1; k < w.nd.length; k++) {
    cur.push(w.nd[k]);
    if (k === w.nd.length - 1 || uso.get(w.nd[k]) > 1) {
      const p = cur.map((n) => nodes.get(n)).filter(Boolean).map(([lo, la]) => toENU(lo, la));
      if (p.length >= 2) red.push({ a: cur[0], b: cur[cur.length - 1], t: t.highway, w: v.w, ow: v.ow ? 1 : 0, rev: t.oneway === '-1' ? 1 : 0, br: v.br, pts: p });
      cur = [w.nd[k]];
    }
  }
}
writeFileSync('build/osm/osm.json', JSON.stringify({ vias, agua, rio, verde, pisc, cancha, red }));
console.log('tramos de red', red.length);
console.log('vías', vias.length, 'agua', agua.length, 'río', rio.length, 'verde', verde.length, 'piscinas', pisc.length, 'canchas', cancha.length);
