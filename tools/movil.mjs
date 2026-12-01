// node tools/movil.mjs salida.jpg [url]  → captura en celular emulado (390x844 @2x, táctil) + FPS y tiempo de carga
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1');
const t0 = Date.now();
await page.goto((process.argv[3] || 'http://127.0.0.1:5174/rivers-cucuta/') + '?directo', { timeout: 120000 });
await page.waitForFunction('window.__READY__||window.__LOAD_ERROR__', { timeout: 300000 });
const tl = ((Date.now() - t0) / 1000).toFixed(1);
await new Promise((r) => setTimeout(r, 9000));
const info = await page.evaluate(() => ({ fps: window.__FPS__, movil: window.__MOVIL__, err: window.__LOAD_ERROR__ || null }));
await page.screenshot({ path: process.argv[2], type: 'jpeg', quality: 80 });
console.log(JSON.stringify({ carga_s: tl, ...info }));
await browser.close();
