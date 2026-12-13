import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({viewport:{width:412,height:915}});
await p.goto('http://localhost:38540/#/carte'); await p.waitForSelector('#map'); await p.waitForTimeout(500);
await p.$eval('#rot', (e) => { e.value = 90; e.dispatchEvent(new Event('input', { bubbles: true })); });
console.log(await p.evaluate(()=>{const s=document.querySelector('#map');const B=s.getBoundingClientRect();return JSON.stringify({B:[B.left,B.right],l:[...s.querySelectorAll('.mk')].map(g=>{const t=g.querySelector('.ml');const r=t.getBoundingClientRect();return [g.dataset.mk,g.getAttribute('transform'),t.getAttribute('x'),t.getAttribute('y'),t.getAttribute('text-anchor'),Math.round(r.left),Math.round(r.right),t.getBBox().width.toFixed(0)]})})}));
await b.close();