import { chromium } from 'playwright-core';
import fs from 'node:fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [src, out, s] of [['icon.svg','icon-192.png',192],['icon.svg','icon-512.png',512],['maskable.svg','maskable-512.png',512]]) {
  const p = await b.newPage({ viewport: { width: s, height: s } });
  const svg = fs.readFileSync('icons/' + src, 'utf8').replace('<svg ', '<svg width="' + s + '" height="' + s + '" ');
  await p.setContent('<html><body style="margin:0;background:transparent">' + svg + '</body></html>');
  await p.screenshot({ path: 'icons/' + out, omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } }); await p.close();
}
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const ic = fs.readFileSync('icons/icon.svg', 'utf8').replace('<svg ', '<svg width="380" height="380" ');
await p.setContent('<html><body style="margin:0;width:1200px;height:630px;background:#f6efe2;display:flex;align-items:center;gap:60px;padding:0 90px;box-sizing:border-box;font-family:Palatino,Georgia,serif;color:#1e1915">' + ic + '<div><div style="font:600 30px system-ui,sans-serif;color:#9a6b2f;letter-spacing:.08em">CABINET DE CURIOSITÉS</div><div style="font-size:84px;line-height:1.05;margin:14px 0">Cabinet des <span style="color:#7c2d23">6</span> sources</div><div style="font:400 32px/1.35 system-ui,sans-serif;color:#5d5246">Carte de Fra Mauro (1450) à faire pivoter, extraits vérifiés. À vous de juger.</div></div></body></html>');
await p.screenshot({ path: 'og.png' }); await b.close();
