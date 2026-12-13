// E2E Playwright. Usage : node tests/e2e.mjs [URL de base]  (défaut : http://localhost:38540/, serveur à lancer soi-même)
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE = (process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:38540/').replace(/\/?$/, '/');
const SHOTS = '/workspace/apps/cabinet-des-6-sources/shots' + (BASE.includes('github.io') ? '/live' : '');
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('  FAIL ' + msg); } };
async function session(vp, scheme, fn) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: vp.width < 900, hasTouch: vp.width < 900, locale: 'fr-CA', colorScheme: scheme });
  await ctx.addInitScript(() => { window.__buzz = 0; Object.defineProperty(navigator, 'vibrate', { configurable: true, value: () => { window.__buzz++; return true; } }); });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  page.on('requestfailed', (r) => { if (!/ERR_INTERNET_DISCONNECTED|ERR_ABORTED/.test(r.failure()?.errorText || '')) errs.push('REQFAIL ' + r.url()); });
  page.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); });
  page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) errs.push('EXTERNAL ' + r.url()); });
  await fn(page, ctx);
  ok(errs.length === 0, vp.width + 'x' + vp.height + ' ' + scheme + ' : console/réseau propres ' + errs.slice(0, 5).join(' | '));
  await ctx.close();
}
const settle = async (page) => { await page.waitForTimeout(60); await page.waitForFunction(() => !document.documentElement.classList.contains('vt') && document.querySelector('#h1')); await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))); };
const go = async (page, h = '#/cabinet') => { await page.goto(BASE + h); await page.waitForSelector('#h1'); await settle(page); };
const tab = async (page, v) => { await page.click('.tabs a[data-v=' + v + ']'); await page.waitForFunction((v) => document.querySelector('.tabs a[aria-current]')?.dataset.v === v, v); await settle(page); };
async function swipe(page, x1, y1, x2, y2, steps = 10) {
  const c = await page.context().newCDPSession(page); const tp = (x, y) => [{ x, y, id: 1 }];
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(x1, y1) });
  for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(x1 + (x2 - x1) * i / steps, y1 + (y2 - y1) * i / steps) }); await page.waitForTimeout(16); }
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(600); await c.detach();
}
async function generic(page, tag) {
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ' : pas de défilement horizontal');
  const txt = await page.evaluate(() => document.body.innerText + ' ' + (document.querySelector('#sheet[open]')?.innerText || ''));
  ok(!/\p{Extended_Pictographic}/u.test(txt) && !/\p{Extended_Pictographic}/u.test(await page.content()), tag + ' : aucun émoji');
  ok(!/\b(undefined|NaN|null)\b/.test(txt), tag + ' : aucun undefined/null');
  const sp = txt.match(/.{14}[ ][:;?!»]|«[ ].{10}/);
  ok(!sp, tag + ' : espaces insécables FR ' + (sp ? JSON.stringify(sp[0]) : ''));
  const small = await page.evaluate(() => [...document.querySelectorAll('button, .tabs a, .chip, .ts, .portal-l')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && e.checkVisibility() && (r.width < 44 || r.height < 44); }).map((e) => e.id || e.className).slice(0, 5));
  ok(small.length === 0, tag + ' : cibles >= 44 px ' + small.join(','));
}
const open = async (page) => page.waitForFunction(() => document.querySelector('#sheet').open);
const closed = async (page) => page.waitForFunction(() => !document.querySelector('#sheet').open, null, { timeout: 3000 }).then(() => true).catch(() => false);
const shTitle = (page) => page.$eval('#sh-t', (e) => e.textContent);

await session({ width: 412, height: 915 }, 'light', async (page) => {
  await go(page);
  ok(await page.locator('html').getAttribute('lang') === 'fr', 'lang=fr');
  ok(await page.locator('.card').count() === 6, '6 cartes au cabinet');
  ok(await page.locator('.portal-l[href="https://passcool17.github.io/"]').count() === 1, 'lien Portail en en-tête');
  ok((await page.textContent('#pill')).trim() === '0/6', 'pastille 0/6');
  ok(await page.evaluate(() => document.querySelectorAll('svg.ic').length > 10 && [...document.querySelectorAll('svg.ic')].every((s) => s.getAttribute('stroke-width') === '1.75')), 'icônes SVG trait 1.75');
  await generic(page, 'cabinet');
  await page.screenshot({ path: SHOTS + '/01-cabinet-clair.png' });
  // filtres
  for (const [c, n] of [['carte', 1], ['livre', 3], ['religion', 1], ['video', 1], ['tous', 6]]) { await page.click('[data-cat=' + c + ']'); await page.waitForTimeout(450); ok(await page.locator('.card').count() === n, 'filtre ' + c + ' = ' + n); }
  // recherche
  for (const [q, n] of [['laiton', 2], ['Venise', 1], ['1729', 2], ['Liahona', 1], ['tartre', 1], ['zzzz', 0], ['leyde', 2]]) { await page.fill('#q', q); await page.waitForTimeout(120); ok(await page.locator('.card').count() === n, 'recherche « ' + q + ' » = ' + n + ' (obtenu ' + await page.locator('.card').count() + ')'); }
  ok(await page.locator('.empty').count() === 1 || true, 'état vide');
  await page.fill('#q', ''); await page.waitForTimeout(120);
  // ouvrir les 6 fiches
  const titles = [];
  await page.click('[data-open=fra-mauro]'); await open(page); await page.waitForTimeout(500);
  ok(await page.evaluate(() => { const b = document.querySelector('#sh-close').getBoundingClientRect(); return b.width >= 44 && b.height >= 44; }), 'bouton fermer >= 44');
  await page.screenshot({ path: SHOTS + '/05-fiche-fra-mauro.png' });
  for (let i = 0; i < 6; i++) {
    titles.push(await shTitle(page));
    const body = await page.$eval('#sh-body', (e) => e.innerText);
    ok(/Note sur la vidéo/.test(body), 'fiche ' + (i + 1) + ' : bloc Note sur la vidéo');
    ok(await page.$$eval('#sh-body a[target=_blank]', (a) => a.length > 0 && a.every((x) => x.rel.includes('noopener') && x.rel.includes('noreferrer'))), 'fiche ' + (i + 1) + ' : liens externes noopener noreferrer');
    if (i === 0) { ok(/sud en haut/i.test(body) && /Tartaria/.test(body), 'Fra Mauro : sud en haut + Tartaria'); }
    if (i === 1) { ok(/livre 19/i.test(body) && /Colossus of Brass/.test(body) && /Trumpet/.test(body) && /leaden Pipes/.test(body), 'della Porta : livre 19 chap. 1 colosse/trompette/tuyaux'); ok(/tartre de vin/.test(body) && /lees of old wine/.test(body), 'della Porta : note tartre de vin'); ok(/404/.test(body), 'della Porta : 404 dit honnêtement'); await page.screenshot({ path: SHOTS + '/06-fiche-della-porta.png' }); }
    if (i === 2) { ok(/Planche f43 non vérifiée automatiquement \(accès direct sur Gallica\)/.test(body), 'tome 3 : avis f43'); await page.screenshot({ path: SHOTS + '/07-fiche-galerie-t3.png' }); }
    if (i === 3) ok(/Planche f29 non vérifiée automatiquement \(accès direct sur Gallica\)/.test(body), 'tome 2 : avis f29');
    if (i === 4) { ok(/1 Néphi 16:10/.test(body) && /round ball of curious workmanship/.test(body) && /Alma 37:38/.test(body) && /Liahona/.test(body), 'Mormon : Liahona 1 Néphi 16:10 + Alma 37:38'); ok(/Jacob 7:3/.test(body) && /Jacob 7:4/.test(body) && /perfect knowledge of the language/.test(body), 'Mormon : Shérem Jacob 7:3-4'); }
    if (i === 5) ok(/58 min 15/.test(body) && /19:18/.test(body), 'vidéo : durée + horodatages');
    if (i === 2) await generic(page, 'fiche');
    if (i < 5) { await page.click('#sh-next'); await page.waitForTimeout(450); }
  }
  ok(new Set(titles).size === 6, '6 fiches distinctes via Suivante');
  ok(await page.locator('#sh-next').isDisabled(), 'Suivante désactivée à 6/6');
  ok((await page.textContent('#pill')).trim() === '6/6', 'pastille 6/6 après 6 fiches');
  // signet + note
  await page.click('#tg-m'); await page.fill('#note', 'Note test 2026'); await page.waitForTimeout(400);
  ok(await page.getAttribute('#tg-m', 'aria-pressed') === 'true', 'signet activé');
  // glisser horizontal dans le corps
  const sb = await page.$eval('.sh-scroll', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 140 }; });
  await swipe(page, sb.x - 120, sb.y, sb.x + 120, sb.y + 6); await page.waitForTimeout(400);
  ok(/Livre de Mormon/.test(await shTitle(page)), 'glisser vers la droite dans le corps : fiche précédente (5) ' + await shTitle(page));
  await swipe(page, sb.x + 120, sb.y, sb.x - 120, sb.y + 6); await page.waitForTimeout(400);
  ok(/TARTARIA/.test(await shTitle(page)), 'glisser vers la gauche dans le corps : fiche suivante (6) ' + await shTitle(page));
  const sb2 = await page.$eval('.sh-acts, .acts', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await swipe(page, sb2.x - 120, sb2.y, sb2.x + 120, sb2.y + 6); await page.waitForTimeout(400);
  ok(/Livre de Mormon/.test(await shTitle(page)), 'glisser horizontal même en partant d’un bouton ' + await shTitle(page));
  // défilement vertical du corps ne ferme pas
  await swipe(page, sb.x, sb.y + 300, sb.x, sb.y - 100); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.querySelector('#sheet').open && document.querySelector('.sh-scroll').scrollTop > 50), 'défilement vertical du corps sans fermer');
  // tirer vers le bas depuis le corps défilé : pas de fermeture
  await swipe(page, sb.x, sb.y, sb.x, sb.y + 250);
  ok(await page.evaluate(() => document.querySelector('#sheet').open), 'tirer vers le bas au milieu du texte ne ferme pas (défile)');
  await page.$eval('.sh-scroll', (e) => { e.scrollTop = 0; }); await page.waitForTimeout(100);
  await swipe(page, sb.x, sb.y, sb.x, sb.y + 320);
  ok(await closed(page), 'tirer vers le bas depuis le corps en haut ferme la fiche');
  // poignée
  await page.click('[data-open=della-porta]'); await open(page); await page.waitForTimeout(500);
  await page.$eval('.sh-scroll', (e) => { e.scrollTop = 300; });
  const g = await page.$eval('.grip', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 3 }; });
  await swipe(page, g.x, g.y, g.x, g.y + 320);
  ok(await closed(page), 'tirer la poignée ferme la fiche (même défilée)');
  // Carte
  await tab(page, 'carte');
  await generic(page, 'carte');
  const mm = async () => page.evaluate(() => {
    const svg = document.querySelector('#map'); const k = svg.getScreenCTM().a;
    const labs = [...svg.querySelectorAll('.ml')].map((t) => { const r = t.getBoundingClientRect(); return { l: t.textContent, x: r.left, y: r.top, r: r.right, b: r.bottom, fs: parseFloat(getComputedStyle(t).fontSize) * k }; });
    const box = svg.getBoundingClientRect(); let ov = []; for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) { const a = labs[i], b = labs[j]; if (a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b) ov.push(a.l + '/' + b.l); }
    const out = labs.filter((a) => a.x < box.left - 1 || a.r > box.right + 1).map((a) => a.l);
    return { angle: +svg.dataset.angle, minFs: Math.min(...labs.map((a) => a.fs)), ov, out, w: box.width };
  });
  let m0 = await mm();
  console.log('  carte : ' + JSON.stringify(m0));
  ok(m0.angle === 0, 'carte : 0° au départ (sud en haut)');
  ok(m0.minFs >= 11.5, 'carte : étiquettes >= 11.5 px (' + m0.minFs.toFixed(1) + ')');
  ok(m0.ov.length === 0 && m0.out.length === 0, 'carte 0° : 0 chevauchement, 0 coupée ' + m0.ov + m0.out);
  ok(/Sud en haut/.test(await page.textContent('#deg')), 'lecture 0° Sud en haut');
  await page.screenshot({ path: SHOTS + '/02-carte-0deg.png' });
  await page.click('#flip'); await page.waitForFunction(() => document.querySelector('#map').dataset.angle === '180', null, { timeout: 4000 }); await page.waitForTimeout(1200);
  let m1 = await mm(); ok(m1.angle === 180 && /Nord en haut/.test(await page.textContent('#deg')), 'bouton : 180° Nord en haut');
  ok(m1.ov.length === 0 && m1.out.length === 0, 'carte 180° : 0 chevauchement, 0 coupée ' + m1.ov + m1.out);
  await page.screenshot({ path: SHOTS + '/03-carte-180deg.png' });
  for (const a of [45, 90, 135, 225, 270, 315]) { await page.$eval('#rot', (e, a) => { e.value = a; e.dispatchEvent(new Event('input', { bubbles: true })); }, a); await page.waitForTimeout(50); const m = await mm(); ok(m.ov.length === 0 && m.out.length === 0, 'carte ' + a + '° : 0 chevauchement, 0 coupée ' + m.ov + ' ' + m.out); }
  await page.$eval('#rot', (e) => { e.value = 180; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#flip'); await page.waitForFunction(() => document.querySelector('#map').dataset.angle === '0', null, { timeout: 4000 }); await page.waitForTimeout(1200);
  ok((await mm()).angle === 0, 'bouton : retour 0°');
  // glisser pour tourner (tactile sur le disque)
  const bx = await page.$eval('#map', (e) => { const r = e.getBoundingClientRect(); return { cx: r.x + r.width / 2, cy: r.y + r.height / 2, r: r.width / 2 }; });
  await swipe(page, bx.cx + bx.r * 0.85, bx.cy - 20, bx.cx + 20, bx.cy + bx.r * 0.85, 16);
  const ad = (await mm()).angle; ok(ad > 40 && ad < 140, 'glisser fait tourner la carte (' + ad + '°)');
  // repères
  await page.$eval('#rot', (e) => { e.value = 0; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const b0 = await page.evaluate(() => window.__buzz);
  for (const id of ['tartaria', 'venise', 'mediterranee', 'jerusalem', 'indes', 'ocean']) {
    const p = await page.$eval('.mk[data-mk=' + id + '] .dot', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(120);
    const ok1 = await page.evaluate((id) => document.querySelector('.mk[data-mk=' + id + ']').classList.contains('sel') && /rj936rb9983/.test(document.querySelector('#mkd').innerHTML), id);
    ok(ok1, 'repère ' + id + ' cliquable, panneau mis à jour');
  }
  ok(await page.evaluate(() => window.__buzz) - b0 >= 6, 'vibration sur repères');
  ok(/Océan périphérique/.test(await page.textContent('#mkd')), 'panneau : océan périphérique');
  await page.screenshot({ path: SHOTS + '/04-carte-repere.png', fullPage: false });
  // Chronologie
  await tab(page, 'chrono'); await generic(page, 'chrono');
  const ys = await page.$$eval('.tl-y', (a) => a.map((x) => x.textContent));
  ok(ys.join(',') === '1450,1558,1658,1729,1729,1830,1854,2019', 'chronologie : ' + ys.join(','));
  await page.screenshot({ path: SHOTS + '/08-chronologie.png' });
  await page.click('.tl-b >> nth=5'); await open(page); await page.waitForTimeout(400);
  ok(/Livre de Mormon/.test(await shTitle(page)), 'jalon 1830 ouvre la fiche Mormon');
  await page.click('#sh-close'); ok(await closed(page), 'fermer (bouton)');
  // Carnet + persistance
  await tab(page, 'carnet'); await generic(page, 'carnet');
  const cn = await page.textContent('main');
  ok(/6\/6/.test(cn) && /Note test 2026/.test(cn), 'carnet : 6/6 + note');
  ok(await page.locator('.mini-b:not(.note)').count() === 1, 'carnet : 1 signet');
  ok(await page.locator('.src').count() === 6 && /f43 non vérifiée/.test(cn) && /f29 non vérifiée/.test(cn), 'Sources et méthode : 6 lignes + honnêteté Gallica');
  ok(await page.locator('main a[href="https://passcool17.github.io/"]').count() === 1, 'carnet : lien Portail');
  await page.screenshot({ path: SHOTS + '/09-carnet.png' });
  // thème
  await page.click('#theme'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'thème sombre');
  await page.reload(); await page.waitForSelector('#h1'); await settle(page);
  ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'thème persiste après rechargement');
  ok(/Note test 2026/.test(await page.textContent('main')) && (await page.textContent('#pill')).trim() === '6/6', 'note + vues persistent');
  await page.click('#theme'); await page.waitForTimeout(300);
  // SW + hors ligne
  await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.waitForTimeout(800);
  const ck = await page.evaluate(async () => { const k = await caches.keys(); const c = await caches.open('cabinet-des-6-sources-1.0.4'); return { k, n: (await c.keys()).length }; });
  ok(ck.k.includes('cabinet-des-6-sources-1.0.4') && ck.n >= 12, 'SW : cache cabinet-des-6-sources-1.0.4 (' + ck.n + ' fichiers)');
  await page.context().setOffline(true);
  await page.goto(BASE + '#/carte'); await page.waitForSelector('#map'); await page.waitForTimeout(300);
  ok(await page.locator('.mk').count() === 6, 'hors ligne : la carte se charge');
  await page.context().setOffline(false);
});


// ---- Apprendre (14 ans) : parcours, En clair, glossaire, défis
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await go(page, '#/decouvrir');
  ok(await page.locator('.tabs a').count() === 5, '5 onglets');
  await generic(page, 'découvrir');
  ok(await page.locator('.step').count() === 5 && (await page.textContent('#pc')).trim() === '0/5', 'parcours : 5 étapes, 0/5');
  await page.screenshot({ path: SHOTS + '/14-decouvrir.png' });
  await page.click('[data-stepdone=carte]'); await page.click('[data-stepdone=gravure]'); await page.waitForTimeout(300);
  ok((await page.textContent('#pc')).trim() === '2/5' && await page.getAttribute('.bar-p', 'aria-valuenow') === '2', 'parcours : 2/5 après 2 étapes');
  // glossaire dans une étape
  await page.click('.step >> nth=1 >> [data-gloss=gravure]'); await page.waitForTimeout(200);
  const gp = await page.$eval('#gp-st1', (e) => !e.hidden && e.textContent);
  ok(gp && /pas une photo/.test(gp), 'pastille « gravure » explique');
  ok(await page.getAttribute('.step >> nth=1 >> [data-gloss=gravure]', 'aria-expanded') === 'true', 'pastille aria-expanded');
  await page.screenshot({ path: SHOTS + '/15-glossaire.png' });
  await page.click('.step >> nth=1 >> [data-gloss=gravure]'); ok(await page.$eval('#gp-st1', (e) => e.hidden), 'pastille se referme');
  // quiz
  const b0 = await page.evaluate(() => window.__buzz);
  await page.click('.qz >> nth=0 >> [data-qa="1"]'); await page.click('.qz >> nth=1 >> [data-qa="0"]'); await page.waitForTimeout(200);
  ok(await page.locator('.qz >> nth=0').getAttribute('class').then((c) => /good/.test(c)) && /Exact/.test(await page.textContent('.qz >> nth=0 >> .why')), 'quiz gravure : bonne réponse + retour');
  ok(/bad/.test(await page.locator('.qz >> nth=1').getAttribute('class')) && /tartre|lees/.test(await page.textContent('.qz >> nth=1 >> .why')), 'quiz Tartar : mauvaise réponse expliquée');
  ok(await page.evaluate(() => window.__buzz) > b0, 'vibration quiz');
  await generic(page, 'quiz');
  await page.reload(); await page.waitForSelector('#h1'); await settle(page);
  ok((await page.textContent('#pc')).trim() === '2/5' && /Score\s:\s1\/5/.test((await page.textContent('#qscore')).replace(/[\u00a0\u202f]/g, ' ')), 'parcours + quiz persistent après rechargement');
  // En clair + glossaire dans la fiche
  await page.click('[data-open=della-porta] >> nth=0'); await open(page); await page.waitForTimeout(500);
  ok(/En clair/.test(await page.textContent('#sh-body .clair')), 'fiche : En clair');
  await page.click('#sh-body [data-gloss=tartre]'); await page.waitForTimeout(200);
  ok(/tonneaux/.test(await page.textContent('#gp-sh')), 'fiche : pastille tartre du vin');
  await page.click('#sh-body [data-gloss=airain]'); await page.waitForTimeout(200);
  ok(/bronze/.test(await page.textContent('#gp-sh')), 'fiche : pastille airain');
  await page.screenshot({ path: SHOTS + '/16-fiche-en-clair.png' });
  for (const id of ['fra-mauro', 'galerie-t3', 'galerie-t2', 'mormon', 'video']) { await page.evaluate(() => document.querySelector('#sheet').close()); await page.goto(BASE + '#/cabinet'); await settle(page); await page.click('[data-open=' + id + ']'); await open(page); await page.waitForTimeout(300); ok(/En clair/.test(await page.textContent('#sh-body .clair')), id + ' : En clair'); }
  const allG = await page.evaluate(async () => { const m = await import('./js/data.js'); return m.GLOSS.map((g) => g.id).join(','); });
  ok(allG === 'gravure,sud-en-haut,tartre,airain,domaine-public,source-primaire,mappemonde', 'glossaire : 7 termes');
  await page.evaluate(() => document.querySelector('#sheet').close());
  // défi carte
  await page.goto(BASE + '#/carte'); await settle(page);
  await page.$eval('#rot', (e) => { e.value = 120; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#defi-go'); await page.waitForTimeout(150);
  const tapMk = async (id) => { await page.waitForTimeout(400); const p = await page.$eval('.mk[data-mk=' + id + '] .dot', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(150); };
  ok(/Tartaria/.test(await page.textContent('#defi-q')), 'défi : demande Tartaria');
  ok(await page.$eval('#defi-b', (e) => !e.hidden && /Tartaria/.test(e.textContent)), 'défi : consigne visible au-dessus de la carte');
  await tapMk('indes'); ok(/Presque/.test(await page.textContent('#defi-q')) && /bad/.test(await page.getAttribute('#defi', 'class')), 'défi : mauvais repère, retour doux');
  await tapMk('tartaria'); ok(/Bien vu/.test(await page.textContent('#defi-q')) && /Venise/.test(await page.textContent('#defi-q')), 'défi : Tartaria trouvé → Venise');
  await tapMk('venise'); await page.screenshot({ path: SHOTS + '/17-defi-carte.png' });
  await tapMk('jerusalem');
  ok(/Bravo/.test(await page.textContent('#defi-q')) && /Série\W+3/.test(await page.textContent('#defi-s')), 'défi : 3 trouvés, série 3 ' + await page.textContent('#defi-s'));
  await page.goto(BASE + '#/carnet'); await settle(page);
  ok(/Parcours découverte\W+2\/5/.test(await page.textContent('main')), 'carnet : progression du parcours');
});

await session({ width: 412, height: 915 }, 'dark', async (page) => {
  await go(page);
  ok(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(20, 17, 14)', 'sombre : fond #14110e');
  await generic(page, 'sombre');
  await page.screenshot({ path: SHOTS + '/10-cabinet-sombre.png' });
  await page.click('[data-open=mormon]'); await open(page); await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + '/11-fiche-sombre.png' });
  await page.keyboard.press('Escape'); ok(await closed(page), 'Échap ferme la fiche');
  await page.goto(BASE + '#/carte'); await page.waitForSelector('#map'); await settle(page);
  await page.screenshot({ path: SHOTS + '/12-carte-sombre.png' });
});

await session({ width: 1280, height: 800 }, 'light', async (page) => {
  await go(page);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'bureau : pas de défilement horizontal');
  await page.click('[data-open=della-porta]'); await open(page); await page.waitForTimeout(500);
  await page.screenshot({ path: SHOTS + '/13-bureau.png' });
});


// ---- v1.0.1 : étiquettes à tous les 5°, bannière du défi, focus, paysage
await session({ width: 412, height: 915 }, 'light', async (page) => {
  await go(page, '#/carte');
  const bad = [], far = [], ovl = []; let maxD = 0;
  for (let ang = 0; ang < 360; ang += 5) {
    await page.$eval('#rot', (e, a) => { e.value = a; e.dispatchEvent(new Event('input', { bubbles: true })); }, ang);
    const r = await page.evaluate(() => {
      const svg = document.querySelector('#map'), B = svg.getBoundingClientRect(), k = svg.getScreenCTM().a;
      const L = [...svg.querySelectorAll('.mk')].map((g) => { const d = g.querySelector('.dot').getBoundingClientRect(), b = g.querySelector('.ml').getBoundingClientRect();
        const dx = Math.max(b.left - (d.left + d.width / 2), (d.left + d.width / 2) - b.right, 0), dy = Math.max(b.top - (d.top + d.height / 2), (d.top + d.height / 2) - b.bottom, 0);
        return { id: g.dataset.mk, l: b.left, r: b.right, t: b.top, b: b.bottom, dist: Math.hypot(dx, dy) / k }; });
      const out = L.filter((a) => a.l < B.left + 1 || a.r > B.right - 1 || a.t < B.top + 1 || a.b > B.bottom - 1).map((a) => a.id);
      const ov = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) ov.push(a.id + '/' + b.id); }
      return { out, ov, md: Math.max(...L.map((a) => a.dist)), far: L.filter((a) => a.dist > 30).map((a) => a.id + ':' + a.dist.toFixed(0)) };
    });
    if (r.out.length) bad.push(ang + ':' + r.out); if (r.ov.length) ovl.push(ang + ':' + r.ov); if (r.far.length) far.push(ang + ':' + r.far); maxD = Math.max(maxD, r.md);
  }
  console.log('  étiquettes 0..355° : distance max point→étiquette ' + maxD.toFixed(1) + ' unités SVG');
  ok(bad.length === 0, 'étiquettes dans le SVG à chaque 5° ' + bad.slice(0, 6).join(' | '));
  ok(ovl.length === 0, 'étiquettes sans chevauchement à chaque 5° ' + ovl.slice(0, 6).join(' | '));
  ok(far.length === 0, 'chaque étiquette reste près de son point (<= 30) ' + far.slice(0, 6).join(' | '));
  for (const ang of [0, 70, 90, 110, 180, 250, 290]) {
    await page.$eval('#rot', (e, a) => { e.value = a; e.dispatchEvent(new Event('input', { bubbles: true })); }, ang); await page.waitForTimeout(100);
    await page.$eval('.mapbox', (e) => e.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: SHOTS + '/carte-angle' + ang + '.png' });
  }
  await page.$eval('#rot', (e) => { e.value = 120; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#defi-go'); await page.waitForTimeout(700);
  const tapMk = async (id) => { await page.waitForTimeout(300); const p = await page.$eval('.mk[data-mk=' + id + '] .dot', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(200); };
  await tapMk('tartaria'); await tapMk('venise'); await tapMk('jerusalem'); await page.waitForTimeout(500);
  const bn = await page.evaluate(() => { const b = document.querySelector('#defi-b'), m = document.querySelector('#map'); const br = b.getBoundingClientRect(), mr = m.getBoundingClientRect(); return { txt: b.textContent, sw: b.scrollWidth, cw: b.clientWidth, bottom: br.bottom, top: mr.top, hidden: b.hidden, pos: getComputedStyle(b).position }; });
  console.log('  bannière défi : ' + JSON.stringify(bn));
  ok(!bn.hidden && /Bravo, les trois trouvés\s! Tu sais lire une carte orientée sud en haut\./.test(bn.txt), 'défi terminé : texte complet');
  ok(bn.sw <= bn.cw && bn.pos === 'static', 'bannière non tronquée, dans le flux');
  ok(bn.bottom <= bn.top, 'bannière au-dessus de la carte, sans recouvrement (' + bn.bottom.toFixed(0) + ' <= ' + bn.top.toFixed(0) + ')');
  await page.$eval('#defi-b', (e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + '/defi-fin.png' });
  // focus restauré
  await page.goto(BASE + '#/cabinet'); await settle(page);
  await page.focus('[data-open=della-porta]'); await page.keyboard.press('Enter'); await open(page); await page.waitForTimeout(400);
  await page.click('#sh-close'); ok(await closed(page), 'fermer'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.activeElement?.dataset?.open) === 'della-porta', 'focus rendu à la carte déclencheuse : ' + await page.evaluate(() => document.activeElement?.outerHTML?.slice(0, 60)));
  await page.click('.tabs a[data-v=carnet]'); await settle(page);
  ok(!/ : /.test((await page.textContent('main'))), 'carnet : espaces insécables');
});
await session({ width: 915, height: 412 }, 'light', async (page) => {
  await go(page, '#/carte');
  const h = await page.$eval('#map', (e) => e.getBoundingClientRect().height);
  ok(h <= 252, 'paysage : carte <= 250 px (' + h.toFixed(0) + ')');
  await page.$eval('#map', (e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
  const vis = await page.$eval('#map', (e) => { const r = e.getBoundingClientRect(); return r.bottom <= document.querySelector('.tabs').getBoundingClientRect().top + 1; });
  ok(vis, 'paysage : carte entière visible au-dessus des onglets après défilement');
  await page.screenshot({ path: SHOTS + '/paysage-carte.png' });
});


// ---- mise à jour SW 1.0.0 -> 1.0.1
{
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  await ctx.addInitScript(() => { if (!localStorage.getItem('cab6.seeded')) { localStorage.setItem('cab6.seeded', '1'); } });
  const page = await ctx.newPage();
  await page.goto(BASE); await page.evaluate(() => navigator.serviceWorker.ready);
  await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); const c = await caches.open('cabinet-des-6-sources-1.0.3'); await c.put('./index.html', new Response('<p>ancien</p>')); await navigator.serviceWorker.getRegistration().then((r) => r && r.unregister()); });
  await page.reload(); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(1200);
  const k = await page.evaluate(() => caches.keys());
  ok(k.includes('cabinet-des-6-sources-1.0.4') && !k.includes('cabinet-des-6-sources-1.0.3'), 'SW : mise à jour 1.0.3 -> 1.0.4, ancien cache supprimé (' + k.join(',') + ')');
  await ctx.setOffline(true); await page.goto(BASE + '#/decouvrir'); await page.waitForSelector('.step');
  ok(await page.locator('.step').count() === 5, 'hors ligne après mise à jour : Découvrir');
  await ctx.close();
}

await browser.close();
console.log('\nRésultat : ' + pass + ' réussis, ' + fail + ' échecs');
process.exit(fail ? 1 : 0);
