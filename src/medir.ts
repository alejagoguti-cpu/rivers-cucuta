import './cesium-base';
import * as Cesium from 'cesium';
const ASSETS = { googleTiles: 'https://tile.googleapis.com/v1/3dtiles/root.json?key=AIzaSyCF2MXjc0DYRFrHk7j_BCyxVpWOdYqDIC4' };
const W = window as any;
const LA = 7.880597, LO = -72.488668;
async function main() {
  const viewer = new Cesium.Viewer('c', { baseLayer: false, terrain: undefined, animation: false, timeline: false, baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false, navigationHelpButton: false, infoBox: false, selectionIndicator: false, fullscreenButton: false });
  viewer.scene.globe.show = false;
  const ts = await Cesium.Cesium3DTileset.fromUrl(ASSETS.googleTiles, { maximumScreenSpaceError: 2 });
  viewer.scene.primitives.add(ts);
  viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(LO, LA, 2500) });
  const sample = async (pts: number[][]) => {
    const out: (number | null)[] = [];
    for (let i = 0; i < pts.length; i += 400) {
      const c = pts.slice(i, i + 400).map(([lo, la]) => Cesium.Cartographic.fromDegrees(lo, la));
      const r = await viewer.scene.sampleHeightMostDetailed(c);
      for (const x of r) out.push(x && Number.isFinite(x.height) ? +x.height.toFixed(2) : null);
      W.__PROG__ = `${i}/${pts.length}`;
    }
    return out;
  };
  W.__sample = sample;
  W.__READY__ = true;
}
main().catch((e) => { W.__ERR__ = String(e); });
