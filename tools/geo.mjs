// Marco del proyecto: ENU (m) en el centro del lote de Rivers Mall (Cúcuta).
// Aproximación plana local: error < 1 cm en 1 km a esta latitud.
export const LA0 = 7.880597, LO0 = -72.488668;
const R = 6378137, E2 = 0.00669437999014;
const phi = (LA0 * Math.PI) / 180;
const s = Math.sin(phi);
const N = R / Math.sqrt(1 - E2 * s * s);
const M = (R * (1 - E2)) / Math.pow(1 - E2 * s * s, 1.5);
export const MX = (N * Math.cos(phi) * Math.PI) / 180; // m por grado de longitud
export const MY = (M * Math.PI) / 180; // m por grado de latitud
export const toENU = (lo, la) => [+((lo - LO0) * MX).toFixed(3), +((la - LA0) * MY).toFixed(3)];
export const toLL = (e, n) => [LO0 + e / MX, LA0 + n / MY];
