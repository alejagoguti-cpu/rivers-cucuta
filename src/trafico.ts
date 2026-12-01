import * as Cesium from 'cesium';
import { ASSETS } from './config';

/**
 * Tráfico sobre la red vial real (OpenStreetMap) del entorno de Rivers Mall.
 * Cada carro recorre un tramo por su carril derecho y al llegar al nodo elige otro tramo
 * que salga de ese nodo (sin devolverse si hay alternativa). Respeta los sentidos únicos.
 */
interface Tramo { a: string; b: string; ow: number; w: number; t: string; L: number; p: [number, number, number][] }
interface Paso { tramo: Tramo; inv: boolean }
interface Carro { model?: Cesium.Model; paso: Paso; s: number; v: number; vAct: number; lado: number }

export interface Trafico { ready: Promise<void>; update(dt: number): void; setVisible(v: boolean): void }

const COLORES = ['#e9ecef', '#1d1f22', '#8a9199', '#b8bec4', '#7b1b1b', '#22344f', '#f2f2ee', '#3d4a3a', '#5b6066', '#c9ccce'];

export async function createTrafico(viewer: Cesium.Viewer, matrix: Cesium.Matrix4, total = 90): Promise<Trafico | null> {
  const base = ASSETS.secciones;
  let tramos: Tramo[];
  try { tramos = ((await fetch(base + 'trafico.json').then((r) => r.json())) as { tramos: Tramo[] }).tramos; } catch { return null; }
  if (!tramos.length) return null;
  // salidas por nodo
  const sale = new Map<string, Paso[]>();
  const add = (k: string, p: Paso) => { if (!sale.has(k)) sale.set(k, []); sale.get(k)!.push(p); };
  for (const t of tramos) { add(t.a, { tramo: t, inv: false }); if (!t.ow) add(t.b, { tramo: t, inv: true }); }

  const rnd = (() => { let s = 98765; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
  const peso = (t: Tramo) => (t.t.startsWith('primary') ? 6 : t.t.startsWith('secondary') ? 4 : t.t.startsWith('tertiary') ? 3 : 1) * Math.max(10, t.L);
  const pesos = tramos.map(peso); const sum = pesos.reduce((a, b) => a + b, 0);
  const elegirTramo = () => { let r = rnd() * sum; for (let i = 0; i < tramos.length; i++) { r -= pesos[i]; if (r <= 0) return tramos[i]; } return tramos[0]; };

  /** punto (e, n, u) y rumbo a distancia s del inicio del paso, desplazado al carril */
  const sc = { e: 0, n: 0, u: 0, th: 0 };
  const muestra = (paso: Paso, s: number, lado: number) => {
    const p = paso.tramo.p, L = paso.tramo.L;
    let d = paso.inv ? L - s : s;
    let i = 0;
    for (; i < p.length - 2; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (d <= l) break; d -= l; }
    const a = p[i], b = p[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = Math.max(0, Math.min(1, d / l));
    let dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
    if (paso.inv) { dx = -dx; dy = -dy; }
    // carril derecho: normal derecha = (dy, -dx)
    sc.e = a[0] + (b[0] - a[0]) * f + dy * lado;
    sc.n = a[1] + (b[1] - a[1]) * f - dx * lado;
    sc.u = a[2] + (b[2] - a[2]) * f;
    sc.th = Math.atan2(dy, dx);
    return sc;
  };
  const ladoDe = (t: Tramo) => (t.ow ? (t.w > 7 ? (rnd() < 0.5 ? -t.w / 4 : t.w / 4) : 0) : t.w / 4);

  const carros: Carro[] = [];
  for (let i = 0; i < total; i++) {
    const t = elegirTramo();
    const paso = { tramo: t, inv: !t.ow && rnd() < 0.5 };
    const v = t.t.startsWith('primary') ? 11 + rnd() * 4 : t.t === 'residential' ? 6 + rnd() * 3 : 8 + rnd() * 4;
    carros.push({ paso, s: rnd() * t.L, v, vAct: v, lado: ladoDe(t) });
  }

  const GLB = ['carro.glb', 'carro_suv.glb', 'carro_hatch.glb', 'carro_taxi.glb', 'carro_moto.glb', 'carro.glb', 'carro_suv.glb'];
  const R = new Cesium.Matrix3(), Tt = new Cesium.Cartesian3(), L = new Cesium.Matrix4();
  const place = (c: Carro) => {
    if (!c.model) return;
    const q = muestra(c.paso, c.s, c.lado);
    Cesium.Matrix3.fromRotationZ(q.th, R);
    Tt.x = q.e; Tt.y = q.n; Tt.z = q.u;
    Cesium.Matrix4.fromRotationTranslation(R, Tt, L);
    c.model.modelMatrix = Cesium.Matrix4.multiply(matrix, L, c.model.modelMatrix ?? new Cesium.Matrix4());
  };
  const ready = (async () => {
    for (let i = 0; i < carros.length; i++) {
      const glb = GLB[i % GLB.length];
      const taxi = glb === 'carro_taxi.glb';
      try {
        const model = await Cesium.Model.fromGltfAsync({
          url: base + glb, upAxis: Cesium.Axis.Y, forwardAxis: Cesium.Axis.X, shadows: Cesium.ShadowMode.ENABLED,
          color: taxi ? Cesium.Color.WHITE : Cesium.Color.fromCssColorString(COLORES[i % COLORES.length]),
          colorBlendMode: Cesium.ColorBlendMode.MIX, colorBlendAmount: taxi ? 0 : 0.32,
        });
        viewer.scene.primitives.add(model);
        carros[i].model = model;
        place(carros[i]);
      } catch { /* sin carro */ }
      if (i % 6 === 5) await new Promise((r) => setTimeout(r, 30));
    }
  })();

  const siguiente = (c: Carro) => {
    const nodo = c.paso.inv ? c.paso.tramo.a : c.paso.tramo.b;
    const ops = (sale.get(nodo) || []).filter((p) => p.tramo !== c.paso.tramo);
    if (!ops.length) {
      // calle sin salida o borde del modelo: da la vuelta si es doble sentido, si no reaparece en otro tramo
      if (!c.paso.tramo.ow) { c.paso = { tramo: c.paso.tramo, inv: !c.paso.inv }; c.s = 0; return; }
      const t = elegirTramo(); c.paso = { tramo: t, inv: !t.ow && rnd() < 0.5 }; c.s = 0; c.lado = ladoDe(t); return;
    }
    // preferencia por vías principales
    const w = ops.map((p) => peso(p.tramo) / Math.max(10, p.tramo.L)); const tot = w.reduce((a, b) => a + b, 0);
    let r = rnd() * tot, k = 0; for (; k < ops.length - 1; k++) { r -= w[k]; if (r <= 0) break; }
    c.paso = ops[k]; c.s = 0; c.lado = ladoDe(ops[k].tramo);
  };

  let visible = true;
  return {
    ready,
    setVisible(v) { visible = v; for (const c of carros) if (c.model) c.model.show = v; },
    update(dt) {
      if (!visible) return;
      // separación: frena si tiene un carro delante en el mismo paso
      for (const c of carros) {
        let lim = c.v;
        for (const o of carros) {
          if (o === c || o.paso.tramo !== c.paso.tramo || o.paso.inv !== c.paso.inv || o.lado !== c.lado) continue;
          const gap = o.s - c.s;
          if (gap > 0 && gap < 14) lim = Math.min(lim, Math.max(0, (gap - 6) * 1.2));
        }
        c.vAct += (lim - c.vAct) * Math.min(1, dt * 3);
        c.s += c.vAct * dt;
        while (c.s > c.paso.tramo.L) { const sobra = c.s - c.paso.tramo.L; siguiente(c); c.s = sobra; }
        place(c);
      }
    },
  };
}
