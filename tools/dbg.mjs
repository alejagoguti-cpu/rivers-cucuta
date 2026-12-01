// node tools/dbg.mjs "<expresión JS>" [captura.jpg]
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.setViewport({ width: 1400, height: 800 });
const errs = [];
page.on('console', (m) => {
  if (m.type() !== 'error' && m.type() !== 'warning') return;
  const t = m.text();
  const e = t.match(/ERROR:[^\n]*/g);
  errs.push(e ? e.slice(0, 4).join(' | ') : t.slice(0, 200));
});
await page.goto((process.env.URL || 'http://127.0.0.1:5174/rivers-cucuta/') + '?directo', { timeout: 120000 });
await page.waitForFunction('window.__READY__||window.__LOAD_ERROR__', { timeout: 300000 });
const r = await page.evaluate(process.argv[2] || '1');
console.log(JSON.stringify(r));
if (process.argv[3]) { await new Promise((res) => setTimeout(res, 6000)); await page.screenshot({ path: process.argv[3], type: 'jpeg', quality: 82 }); }
console.log(errs.filter((e) => !e.includes('404')).slice(0, 12).join('\n'));
await browser.close();
