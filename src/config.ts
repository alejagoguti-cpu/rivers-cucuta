/**
 * Configuración del sitio: Rivers Mall · Cúcuta.
 *
 * Origen ENU en el centro del lote (mismo punto del mapa de github.io/rivers-mall).
 * +X = Este, +Y = Norte, +Z = arriba. Todas las secciones GLB están en metros respecto a este origen.
 * La altura es elipsoidal: la cota del terreno en el origen medida sobre la malla 3D de Google.
 */
import { H0, LOTE } from './geo-datos';

export const GEO = {
  longitude: -72.488668,
  latitude: 7.880597,
  height: H0,
} as const;

export { LOTE };

/** Puntos de interés en metros ENU (este, norte, altura sobre el origen) */
export const PLACES = {
  lote: { name: 'Rivers Mall', e: -8, n: -4, u: 6 },
} as const;

export const VIEWS = {
  general: { place: 'lote', range: 1300, pitch: -0.5, heading: 0.35 },
  aerial: { place: 'lote', range: 420, pitch: -0.95, heading: 0.0 },
  lote: { place: 'lote', range: 260, pitch: -0.42, heading: 0.55 },
} as const;

export const ASSETS = {
  secciones: 'secciones/',
  /** Imágenes 3D de Google: ciudad real fuera del ámbito modelado */
  googleTiles:
    'https://tile.googleapis.com/v1/3dtiles/root.json?key=AIzaSyCF2MXjc0DYRFrHk7j_BCyxVpWOdYqDIC4',
  /** Token de Cesium ion: terreno mundial y ortoimagen */
  ionToken:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6ImF2ZnN2RnJVaUNyUzJBMUUiLCJqdGkiOiJjY2I2YjZkYy00MzVlLTRkN2QtOWE1OC1kYjc3ODgxNTIwZTMiLCJpZCI6NTE4MTQ4LCJzdWIiOiJhbGVqYW5kcmFnb21lemciLCJpc3MiOiJodHRwczovL2FwaS5jZXNpdW0uY29tIiwiYXVkIjoiVW50aXRsZWQiLCJpYXQiOjE3OTQxMDYyMjF9.ZiqV9XpE9kYg8-lutOYpMnZxhtiKBPlZHpv2Eg983ts',
  imageryAssetId: 2,
} as const;
