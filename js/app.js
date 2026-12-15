import { SOURCES, CATS, TIMELINE, MARKERS, SOUTH_UP, CLAIR, GLOSS, SRC_GLOSS, PARCOURS, QUIZ, DEFI, PLANCHES } from './data.js';
import { initLiens, section as lkSection, constellation, parseHash, noteRetour, highlight, retourInline } from './liens.js';
import { ic } from './icons.js';

export const VERSION = '1.0.7';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2019']/g, ' ');
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = () => { try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate?.(10); } catch { /* rien */ } };
const byId = Object.fromEntries(SOURCES.map((s, i) => [s.id, { ...s, n: i + 1 }]));
const ext = (url, label, cls = 'ext') => '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + ic('ext', 18) + '<span>' + esc(label) + '</span></a>';

// ---- État local (carnet de visite)
const KEY = 'cab6.state';
let st = { visited: {}, marks: {}, notes: {}, steps: {}, quiz: {}, best: 0 };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* rien */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* rien */ } updatePill(); };
const visitedCount = () => SOURCES.filter((s) => st.visited[s.id]).length;
function updatePill() { const p = $('#pill'); if (p) { p.textContent = visitedCount() + '/6'; p.setAttribute('aria-label', visitedCount() + ' sources vues sur 6'); } }

// ---- Thème
function applyTheme(t) { document.documentElement.dataset.theme = t; $('#theme').innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); $('#theme').setAttribute('aria-label', t === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'); const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#14110e' : '#f6efe2'; }
function curTheme() { return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }

// ---- Glossaire (pastilles « touche pour expliquer »)
const glossHTML = (ids, scope) => '<div class="gloss" role="group" aria-label="Mots expliqués">' + ids.map((id) => { const g = GLOSS.find((x) => x.id === id); return '<button type="button" class="gpill" data-gloss="' + id + '" aria-expanded="false" aria-controls="gp-' + scope + '">' + ic('info', 16) + '<span>' + esc(g.label) + '</span></button>'; }).join('') + '</div><div class="gpop" id="gp-' + scope + '" role="region" aria-live="polite" hidden></div>';
function toggleGloss(b) {
  const box = document.getElementById(b.getAttribute('aria-controls')); if (!box) return; const open = b.getAttribute('aria-expanded') === 'true';
  for (const o of b.parentElement.querySelectorAll('.gpill')) o.setAttribute('aria-expanded', 'false');
  if (open) { box.hidden = true; return; }
  const g = GLOSS.find((x) => x.id === b.dataset.gloss); b.setAttribute('aria-expanded', 'true'); box.hidden = false; box.innerHTML = '<p>' + esc(g.text) + '</p>'; buzz();
}

// ---- Vue Cabinet
let cat = 'tous', query = '';
function hay(s) { return norm([s.title, s.sub, s.creator, s.place, s.year, s.type, s.teaser, ...s.fiche, ...s.excerpts.flatMap((e) => [e.ref, e.en, e.fr]), ...s.video.map((v) => v.t + ' ' + v.text), s.verify.text].join(' ')); }
const HAY = Object.fromEntries(SOURCES.map((s) => [s.id, hay(s)]));
function snippet(s, q) {
  const parts = [...s.fiche, ...s.excerpts.flatMap((e) => [e.fr, e.en]), ...s.video.map((v) => v.text)];
  const hit = parts.find((p) => norm(p).includes(q)); if (!hit) return '';
  const i = norm(hit).indexOf(q), a = Math.max(0, i - 40);
  return (a ? '…' : '') + hit.slice(a, i) + '<mark>' + esc(hit.slice(i, i + q.length)) + '</mark>' + hit.slice(i + q.length, i + q.length + 60) + '…';
}
function cardsHTML() {
  const q = norm(query.trim());
  const list = SOURCES.filter((s) => (cat === 'tous' || s.cat === cat) && (!q || q.split(/\s+/).every((w) => HAY[s.id].includes(w))));
  if (!list.length) return '<p class="empty" role="status">' + ic('search') + '<span>Aucune source ne correspond. Essayez « laiton », « 1729 » ou « Venise ».</span></p>';
  return '<ul class="shelf" role="list">' + list.map((s) => {
    const n = byId[s.id].n, sn = q ? snippet(s, q.split(/\s+/)[0]) : '';
    return '<li class="card" style="view-transition-name:c-' + s.id + '"><button type="button" class="card-b" data-open="' + s.id + '" aria-label="' + esc(s.title + ', ' + s.year) + '">' +
      '<span class="c-ic">' + ic(s.icon, 26) + '</span>' +
      '<span class="c-meta"><span class="c-n">N\u00B0\u00A0' + n + '</span><span class="badge">' + esc(s.type) + '</span><span class="c-y">' + esc(s.year) + '</span></span>' +
      '<span class="c-t">' + esc(s.title) + '</span>' +
      '<span class="c-d">' + (sn ? sn : esc(s.teaser)) + '</span>' +
      '<span class="c-st">' + (st.visited[s.id] ? '<span class="tag ok">' + ic('check', 16) + 'Vue</span>' : '') + (st.marks[s.id] ? '<span class="tag mk">' + ic('bookmark', 16) + 'Signet</span>' : '') + '</span>' +
      '</button></li>';
  }).join('') + '</ul>';
}
function viewCabinet() {
  return '<section class="view"><h1 id="h1">Le cabinet</h1><p class="lede">Six documents, une carte, une vidéo. Chaque fiche montre la source telle qu’elle est, avec son lien direct. À vous de juger.</p>' +
    '<label class="search"><span class="sr">Rechercher dans les 6 sources</span>' + ic('search') + '<input id="q" type="search" placeholder="Rechercher : laiton, 1729, Venise…" autocomplete="off" value="' + esc(query) + '"></label>' +
    '<div class="chips" role="group" aria-label="Filtrer par type">' + CATS.map((c) => '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + esc(c.label) + '</button>').join('') + '</div>' +
    '<div id="cards" aria-live="polite">' + cardsHTML() + '</div></section>';
}
function refreshCards() { const c = $('#cards'); if (!c) return; const run = () => { c.innerHTML = cardsHTML(); }; if (document.startViewTransition && !reduced()) document.startViewTransition(run); else run(); }

// ---- Vue Carte 1450
let angle = 0, target = 0, vel = 0, raf = 0, selMarker = '';
function mapSVG() {
  const land = '<circle cx="200" cy="200" r="158" class="land"/>' +
    '<path class="sea" d="M70 192c20-14 60-16 92-8s52 4 66 14c-10 12-40 16-66 12s-60 4-92-6z"/>' +
    '<ellipse class="sea" cx="214" cy="160" rx="22" ry="9"/>' +
    '<path class="sea" d="M232 236c6 16 4 40-6 54 0-18-4-36 6-54z"/>' +
    '<path class="sea" d="M236 262c30-6 70 0 96 22s16 56-14 66c-26 8-52-8-66-30s-40-46-16-58z"/>' +
    '<path class="sea" d="M268 238c8 6 10 16 6 24-6-6-10-14-6-24z"/>' +
    '<path class="river" d="M150 108c10 12 26 18 40 16M250 120c-6 20 0 40 16 52M180 300c10-14 14-30 10-46"/>';
  const rim = '<circle cx="200" cy="200" r="190" class="ring"/><circle cx="200" cy="200" r="158" class="coast"/><circle cx="200" cy="200" r="174" class="wave"/>';
  const card = [['N', 200, 26], ['S', 200, 382], ['E', 380, 205], ['O', 20, 205]].map(([t, x, y]) => '<text class="cardinal" x="' + x + '" y="' + y + '" text-anchor="middle">' + t + '</text>').join('');
  const mk = MARKERS.map((m) => '<g class="mk" data-mk="' + m.id + '" role="button" tabindex="0" aria-label="' + esc(m.label) + '" transform="translate(' + m.x + ' ' + m.y + ')"><circle class="hit" r="24"/><circle class="dot" r="6.5"/><g class="lb"><text class="ml" y="24" text-anchor="middle">' + esc(m.label) + '</text></g></g>').join('');
  return '<svg id="map" viewBox="0 0 400 400" role="group" aria-label="Schéma de la mappemonde de Fra Mauro, rotation 0 degré, sud en haut"><g id="mg">' + rim + land + card + '</g><g id="mks">' + mk + '</g></svg>';
}
function viewCarte() {
  return '<section class="view"><h1 id="h1">Carte 1450</h1><p class="lede">Schéma simplifié de la mappemonde de Fra Mauro. Elle est orientée le sud en haut. Faites-la tourner du doigt ou avec le bouton.</p>' +
    '<p class="defi-b" id="defi-b" role="status" hidden></p><div class="mapbox">' + mapSVG() + '</div>' +
    '<div class="mapctl"><div class="rose" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48"><circle cx="24" cy="24" r="22" class="rose-c"/><g id="needle"><path d="M24 6 29 24H19z" class="n-n"/><path d="M24 42 19 24h10z" class="n-s"/><text x="24" y="17.5" text-anchor="middle" class="rose-t">N</text></g></svg></div>' +
    '<p class="deg" id="deg" role="status">0° · Sud en haut</p><button type="button" class="btn primary" id="flip">' + ic('rotate', 20) + '<span>Nord en haut</span></button></div>' +
    '<label class="range"><span>Rotation</span><input id="rot" type="range" min="0" max="359" step="1" value="0" aria-valuetext="0 degré, sud en haut"></label>' +
    '<div class="chips mkchips" role="group" aria-label="Repères de la carte">' + MARKERS.map((m) => '<button type="button" class="chip" data-mkb="' + m.id + '" aria-pressed="false">' + esc(m.label) + '</button>').join('') + '</div>' +
    '<article class="panel defi" id="defi"><h2>' + ic('compass', 20) + '<span>Défi d’observation</span></h2><p id="defi-q">Trouve trois lieux sur la carte, même tournée. Prêt ?</p><p class="small" id="defi-s" role="status">Série : 0 · Record : ' + (st.best || 0) + '</p><button type="button" class="btn primary" id="defi-go">' + ic('play', 20) + '<span>Commencer le défi</span></button></article>' + '<article class="panel" id="mkd" aria-live="polite"><h2>' + ic('info', 20) + '<span>Touchez un repère</span></h2><p>' + esc(SOUTH_UP) + '</p>' + ext('https://searchworks.stanford.edu/view/rj936rb9983', 'Notice Stanford rj936rb9983') + '</article>' +
    '<button type="button" class="btn wide" data-open="fra-mauro">' + ic('globe', 20) + '<span>Ouvrir la fiche de la mappemonde</span></button></section>';
}
const mod = (a) => ((Math.round(a) % 360) + 360) % 360;
function drawMap() {
  const svg = $('#map'); if (!svg) return;
  const r = angle + 180;
  $('#mg').setAttribute('transform', 'rotate(' + r.toFixed(2) + ' 200 200)');
  const rad = r * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  const gs = MARKERS.map((m) => { const dx = m.x - 200, dy = m.y - 200; return { m, x: 200 + dx * c - dy * s, y: 200 + dx * s + dy * c }; });
  const taken = gs.map((p) => ({ l: p.x - 8, r: p.x + 8, t: p.y - 8, b: p.y + 8 }));
  const over = (q) => taken.some((o) => q.l < o.r + 1 && o.l < q.r + 1 && q.t < o.b + 1 && o.t < q.b + 1);
  const inside = (q) => q.l >= 3 && q.r <= 397 && q.t >= 3 && q.b <= 397;
  // Ordre : longévité — place chaque étiquette près de son point, dans le cadre, sans toucher les autres.
  const order = gs.map((p, i) => i).sort((i, j) => gs[j].m.label.length - gs[i].m.label.length);
  const res = {};
  for (const i of order) {
    const p = gs[i], g = svg.querySelector('.mk[data-mk="' + p.m.id + '"]'), t = g.querySelector('.ml');
    g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    const cands = [];
    for (const [rad, ux, uy] of [[22, 0, 1], [22, 0, -1], [16, 1, 0], [16, -1, 0], [19, .7, .7], [19, -.7, .7], [19, .7, -.7], [19, -.7, -.7], [34, 0, 1], [34, 0, -1], [30, 1, 0], [30, -1, 0], [32, .7, .7], [32, -.7, .7], [32, .7, -.7], [32, -.7, -.7]]) cands.push([ux * rad, uy * rad, ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle', uy]);
    let best = null;
    for (const cd of cands) {
      t.setAttribute('x', cd[0]); t.setAttribute('text-anchor', cd[2]);
      const bb0 = t.getBBox(), h = bb0.height, lines = t.querySelectorAll('tspan').length || 1;
      const base = cd[3] > 0.3 ? cd[1] + 12 : cd[3] < -0.3 ? cd[1] - 4 - (lines - 1) * 15 : cd[1] + 5 - (lines - 1) * 7.5;
      t.setAttribute('y', base); for (const ts of t.querySelectorAll('tspan')) ts.setAttribute('x', cd[0]);
      const bb = t.getBBox(); const q = { l: p.x + bb.x, r: p.x + bb.x + bb.width, t: p.y + bb.y, b: p.y + bb.y + bb.height };
      if (!inside(q)) continue;
      const ok = !over(q);
      const cx = (q.l + q.r) / 2, cy = (q.t + q.b) / 2, dist = Math.hypot(Math.max(0, Math.abs(cx - p.x) - bb.width / 2), Math.max(0, Math.abs(cy - p.y) - bb.height / 2));
      const score = (ok ? 0 : 1000) + dist;
      if (!best || score < best.score) best = { score, y: base, x: cd[0], an: cd[2], q, ok };
      if (ok && cands.indexOf(cd) < 8) break;
    }
    if (!best) best = { x: 0, y: 24, an: 'middle', q: null };
    t.setAttribute('x', best.x); t.setAttribute('y', best.y); t.setAttribute('text-anchor', best.an); for (const ts of t.querySelectorAll('tspan')) ts.setAttribute('x', best.x);
    if (best.q) taken.push(best.q);
  }
  $('#needle').setAttribute('transform', 'rotate(' + r.toFixed(2) + ' 24 24)');
  const d = mod(angle), lab = d === 0 ? 'Sud en haut' : d === 180 ? 'Nord en haut' : d < 180 ? 'entre sud et nord' : 'entre nord et sud';
  $('#deg').textContent = d + '° · ' + lab;
  const rot = $('#rot'); if (rot && document.activeElement !== rot) rot.value = d; rot?.setAttribute('aria-valuetext', d + ' degrés, ' + lab);
  svg.dataset.angle = d; svg.setAttribute('aria-label', 'Schéma de la mappemonde de Fra Mauro, rotation ' + d + ' degrés, ' + lab);
  $('#flip span').textContent = (d > 90 && d < 270) ? 'Sud en haut' : 'Nord en haut';
}
function springTo(t) {
  target = t; cancelAnimationFrame(raf);
  if (reduced()) { angle = target; drawMap(); return; }
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(0.032, (now - last) / 1000); last = now;
    const k = 120, c = 15; vel += (-(angle - target) * k - vel * c) * dt; angle += vel * dt; drawMap();
    if (Math.abs(angle - target) < 0.05 && Math.abs(vel) < 0.05) { angle = target; vel = 0; drawMap(); return; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
let defi = null;
function defiAsk() { const q = $('#defi-q'); if (!q || !defi) return; q.innerHTML = 'Touche <strong>' + esc(MARKERS.find((m) => m.id === DEFI[defi.i]).label) + '</strong> sur la carte.'; mirror(); }
function mirror() { const b = $('#defi-b'), q = $('#defi-q'); if (!b) return; b.hidden = !defi && !/Bravo/.test(q.textContent); b.innerHTML = q.innerHTML; b.className = 'defi-b ' + ($('#defi').classList.contains('good') ? 'good' : $('#defi').classList.contains('bad') ? 'bad' : ''); }
function defiCheck(id) {
  if (!defi) return false; const want = DEFI[defi.i], s = $('#defi-s'), q = $('#defi-q'), box = $('#defi');
  if (id === want) { defi.streak++; defi.i++; st.best = Math.max(st.best || 0, defi.streak); save(); box.classList.remove('bad'); box.classList.add('good'); buzz();
    if (defi.i >= DEFI.length) { q.textContent = 'Bravo, les trois trouvés ! Tu sais lire une carte orientée sud en haut.'; $('#defi-go span').textContent = 'Rejouer'; $('#defi-go').hidden = false; mirror(); s.textContent = 'Série : ' + defi.streak + ' · Record : ' + st.best; defi = null; return true; }
    defiAsk(); q.insertAdjacentHTML('afterbegin', 'Bien vu ! ');
  } else { defi.streak = 0; box.classList.remove('good'); box.classList.add('bad'); buzz(); q.innerHTML = 'Presque : ça, c’est ' + esc(MARKERS.find((m) => m.id === id).label) + '. Cherche encore <strong>' + esc(MARKERS.find((m) => m.id === want).label) + '</strong>.'; }
  mirror(); s.textContent = 'Série : ' + defi.streak + ' · Record : ' + (st.best || 0);
  return true;
}
function selectMarker(id) {
  const m = MARKERS.find((k) => k.id === id); if (!m) return; selMarker = id; if (!defi) buzz();
  defiCheck(id);
  for (const g of document.querySelectorAll('.mk')) g.classList.toggle('sel', g.dataset.mk === id);
  for (const b of document.querySelectorAll('[data-mkb]')) b.setAttribute('aria-pressed', b.dataset.mkb === id);
  $('#mkd').innerHTML = '<h2>' + ic('map', 20) + '<span>' + esc(m.label) + '</span></h2><p>' + esc(m.text) + '</p><p class="small">' + esc(SOUTH_UP) + '</p>' + ext('https://searchworks.stanford.edu/view/rj936rb9983', 'Notice Stanford rj936rb9983');
}
function initMap() {
  const svg = $('#map'); if (!svg) return; angle = target; vel = 0; drawMap();
  let drag = null;
  const ang = (e) => { const b = svg.getBoundingClientRect(); return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) * 180 / Math.PI; };
  svg.addEventListener('pointerdown', (e) => { drag = { a0: ang(e), s: angle, x: e.clientX, y: e.clientY, moved: false, mk: e.target.closest('.mk')?.dataset.mk }; cancelAnimationFrame(raf); vel = 0; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.moved = true; svg.classList.add('dragging');
    let d = ang(e) - drag.a0; angle = drag.s + d; target = angle; drawMap();
  });
  const up = () => { if (!drag) return; const d = drag; drag = null; svg.classList.remove('dragging'); if (!d.moved && d.mk) selectMarker(d.mk); else if (d.moved) { target = angle = mod(angle); drawMap(); } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', () => { drag = null; svg.classList.remove('dragging'); });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.mk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectMarker(g.dataset.mk); } });
  $('#flip').addEventListener('click', () => { buzz(); const d = mod(angle); angle = d; springTo(d > 90 && d < 270 ? 0 : 180); });
  $('#rot').addEventListener('input', (e) => { cancelAnimationFrame(raf); angle = target = +e.target.value; drawMap(); });
  $('#defi-go').addEventListener('click', () => { defi = { i: 0, streak: 0 }; $('#defi-go').hidden = true; $('#defi').classList.remove('good', 'bad'); defiAsk(); $('#map').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); $('#defi-s').textContent = 'Série : 0 · Record : ' + (st.best || 0); buzz(); });
}

// ---- Vue Découvrir (parcours + mini-défis)
function viewDecouvrir() {
  const done = PARCOURS.filter((p) => st.steps[p.id]).length;
  return '<section class="view"><h1 id="h1">Découvrir</h1><p class="lede">Cinq étapes courtes pour apprendre à lire des documents anciens, puis un petit quiz. Ta progression reste sur ce téléphone.</p>' +
    '<div class="prog"><div class="prog-t"><span>Parcours découverte</span><strong id="pc">' + done + '/5</strong></div><div class="bar-p" role="progressbar" aria-label="Parcours découverte" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + done + '"><span style="width:' + (done * 20) + '%"></span></div></div>' +
    '<ol class="steps">' + PARCOURS.map((p, i) => '<li class="step' + (st.steps[p.id] ? ' done' : '') + '" data-step="' + p.id + '"><h2><span class="sn">' + (st.steps[p.id] ? ic('check', 18) : (i + 1)) + '</span><span>' + esc(p.title) + '</span></h2><p>' + esc(p.text) + '</p>' + glossHTML(p.gloss, 'st' + i) + '<p class="small">' + esc(p.tip) + '</p><div class="step-a"><button type="button" class="btn" data-open="' + p.src + '">' + ic('book', 18) + '<span>Voir la fiche</span></button><button type="button" class="btn tog" data-stepdone="' + p.id + '" aria-pressed="' + !!st.steps[p.id] + '">' + ic('check', 18) + '<span>' + (st.steps[p.id] ? 'Compris' : 'J’ai compris') + '</span></button></div></li>').join('') + '</ol>' +
    '<h2>' + ic('compass', 20) + '<span>Mini-défis</span></h2><p class="small">Défi carte : dans l’onglet <a href="#/carte">Carte 1450</a>, trouve Tartaria, Venise et Jérusalem. Ici, des cartes de rappel :</p>' +
    '<ol class="quiz">' + QUIZ.map((q, i) => { const r = st.quiz[i]; return '<li class="qz' + (r != null ? (r === q.ok ? ' good' : ' bad') : '') + '" data-q="' + i + '"><p class="qq">' + esc(q.q) + '</p><div class="qa">' + q.a.map((t, j) => '<button type="button" class="qb' + (r != null && j === q.ok ? ' right' : '') + (r === j && j !== q.ok ? ' wrong' : '') + '" data-qa="' + j + '" aria-pressed="' + (r === j) + '">' + esc(t) + '</button>').join('') + '</div><p class="why" role="status">' + (r != null ? (r === q.ok ? 'Exact. ' : 'Pas tout à fait. ') + esc(q.why) : '') + '</p></li>'; }).join('') + '</ol>' +
    '<p class="small" id="qscore">Score : ' + QUIZ.filter((q, i) => st.quiz[i] === q.ok).length + '/' + QUIZ.length + '</p></section>';
}
function answer(li, j) {
  const i = +li.dataset.q, q = QUIZ[i]; st.quiz[i] = j; save(); buzz();
  li.classList.remove('good', 'bad'); li.classList.add(j === q.ok ? 'good' : 'bad');
  for (const b of li.querySelectorAll('.qb')) { const k = +b.dataset.qa; b.classList.toggle('right', k === q.ok); b.classList.toggle('wrong', k === j && j !== q.ok); b.setAttribute('aria-pressed', k === j); }
  li.querySelector('.why').textContent = (j === q.ok ? 'Exact. ' : 'Pas tout à fait. ') + q.why;
  $('#qscore').textContent = 'Score : ' + QUIZ.filter((x, k) => st.quiz[k] === x.ok).length + '/' + QUIZ.length;
}
function stepDone(b) {
  const id = b.dataset.stepdone; st.steps[id] = !st.steps[id]; save(); buzz();
  const done = PARCOURS.filter((p) => st.steps[p.id]).length;
  b.setAttribute('aria-pressed', !!st.steps[id]); b.querySelector('span').textContent = st.steps[id] ? 'Compris' : 'J’ai compris';
  const li = b.closest('.step'); li.classList.toggle('done', !!st.steps[id]); li.querySelector('.sn').innerHTML = st.steps[id] ? ic('check', 18) : String(PARCOURS.findIndex((p) => p.id === id) + 1);
  $('#pc').textContent = done + '/5'; const pb = $('.bar-p'); pb.setAttribute('aria-valuenow', done); pb.firstChild.style.width = (done * 20) + '%';
}

// ---- Vue Chronologie
function viewChrono() {
  return '<section class="view"><h1 id="h1">Chronologie</h1><p class="lede">De la carte de 1450 à la vidéo de 2019. Touchez une date pour ouvrir la fiche.</p><ol class="tl">' +
    TIMELINE.map((t) => '<li><button type="button" class="tl-b" data-open="' + t.id + '"><span class="tl-y">' + esc(t.year) + '</span><span class="tl-x"><span class="tl-t">' + esc(byId[t.id].title) + '</span><span class="tl-d">' + esc(t.text) + '</span></span>' + ic('right', 20) + '</button></li>').join('') + '</ol></section>';
}

// ---- Vue Carnet
function viewCarnet() {
  const vc = visitedCount(), marks = SOURCES.filter((s) => st.marks[s.id]), notes = SOURCES.filter((s) => (st.notes[s.id] || '').trim());
  const lvl = { ok: 'Vérifié', partial: 'Vérifié en partie' };
  return '<section class="view"><h1 id="h1">Carnet de visite</h1>' +
    '<div class="stat"><div class="ring-p" style="--p:' + (vc / 6) + '" aria-hidden="true"></div><p><strong>' + vc + '/6</strong> sources vues</p></div>' +
    '<p class="small">Parcours découverte : ' + PARCOURS.filter((p) => st.steps[p.id]).length + '/5 · Quiz : ' + QUIZ.filter((q, i) => st.quiz[i] === q.ok).length + '/' + QUIZ.length + ' · Record défi carte : ' + (st.best || 0) + '</p>' + '<h2>' + ic('bookmark', 20) + '<span>Signets</span></h2>' + (marks.length ? '<ul class="mini">' + marks.map((s) => '<li><button type="button" class="mini-b" data-open="' + s.id + '">' + ic(s.icon, 20) + '<span>' + esc(s.title) + '</span></button></li>').join('') + '</ul>' : '<p class="empty">Aucun signet pour l’instant : touchez le signet dans une fiche.</p>') +
    '<h2>' + ic('notebook', 20) + '<span>Mes notes</span></h2>' + (notes.length ? '<ul class="mini">' + notes.map((s) => '<li><button type="button" class="mini-b note" data-open="' + s.id + '"><span class="mini-t">' + esc(s.title) + '</span><span class="mini-n">' + esc(st.notes[s.id]) + '</span></button></li>').join('') + '</ul>' : '<p class="empty">Aucune note : écrivez-en une au bas d’une fiche. Elle reste sur ce téléphone.</p>') +
    '<h2>' + ic('info', 20) + '<span>Sources et méthode</span></h2><p class="small">Chaque extrait a été relu dans un fichier local avant d’être cité. Ce qui n’a pas pu être vérifié est dit clairement.</p>' +
    '<ul class="srcs">' + SOURCES.map((s) => '<li class="src"><p class="src-t">' + byId[s.id].n + '. ' + esc(s.title) + ' <span class="badge ' + s.verify.level + '">' + lvl[s.verify.level] + '</span></p><p class="src-m">' + esc(s.creator) + ' · ' + esc(s.place) + '</p><p class="src-v">' + esc(s.verify.text) + '</p>' + s.links.map((l) => ext(l.url, l.label)).join('') + '</li>').join('') + '</ul>' +
    constellation('carnet') +
    '<p class="portal"><a class="btn wide" href="https://passcool17.github.io/">' + ic('back', 20) + '<span>Portail PassCool</span></a></p><p class="ver">Version ' + VERSION + ' · fonctionne hors ligne</p></section>';
}

// ---- Fiche (tiroir du bas)
let cur = null, closeTimer = 0, opener = null, openerKey = '';
function sheetHTML(s) {
  const n = byId[s.id].n;
  return '<header class="sh-h"><span class="c-ic">' + ic(s.icon, 26) + '</span><div><p class="c-meta"><span class="c-n">N\u00B0\u00A0' + n + '/6</span><span class="badge">' + esc(s.type) + '</span><span class="c-y">' + esc(s.year) + '</span></p><h2 id="sh-t">' + esc(s.title) + '</h2><p class="sub">' + esc(s.sub) + '</p></div></header>' +
    '<div class="acts"><button type="button" class="btn tog" id="tg-v" aria-pressed="' + !!st.visited[s.id] + '">' + ic('eye', 20) + '<span>' + (st.visited[s.id] ? 'Vue' : 'Marquer vue') + '</span></button><button type="button" class="btn tog" id="tg-m" aria-pressed="' + !!st.marks[s.id] + '">' + ic('bookmark', 20) + '<span>' + (st.marks[s.id] ? 'Signet ajouté' : 'Signet') + '</span></button></div>' +
    '<p class="clair">' + ic('info', 20) + '<span>' + esc(CLAIR[s.id]) + '</span></p>' + glossHTML(SRC_GLOSS[s.id], 'sh') + '<h3>Fiche historique</h3><dl class="facts"><dt>Auteur</dt><dd>' + esc(s.creator) + '</dd><dt>Lieu</dt><dd>' + esc(s.place) + '</dd></dl>' + s.fiche.map((p) => '<p>' + esc(p) + '</p>').join('') +
    (s.excerpts.length ? '<h3>Extraits vérifiés</h3>' + s.excerpts.map((e) => '<figure class="ex"><figcaption>' + ic('quote', 16) + esc(e.ref) + '</figcaption><blockquote lang="' + (/^\(/.test(e.fr) ? 'fr' : 'en') + '">' + esc(e.en) + '</blockquote><p class="tr">' + esc(e.fr) + '</p></figure>').join('') : '') +
    platesHTML(s.id) +
    '<div class="verify ' + s.verify.level + '">' + ic(s.verify.level === 'ok' ? 'check' : 'alert', 20) + '<p>' + esc(s.verify.text) + '</p></div>' +
    '<section class="vnote" aria-label="Note sur la vidéo"><h3>' + ic('play', 20) + '<span>Note sur la vidéo (horodatages)</span></h3><p class="small">Ce que dit la vidéo de Mind Unveiled (2019), présenté sans jugement. Ce ne sont pas des faits établis.</p><ul>' +
    s.video.map((v) => { const p = v.t.split(':').map(Number), sec = p[0] * 60 + p[1]; return '<li><a class="ts" href="https://youtu.be/79_2SqfVH_U?t=' + sec + '" target="_blank" rel="noopener noreferrer">' + esc(v.t) + '</a><span>' + esc(v.text) + '</span></li>'; }).join('') + '</ul></section>' +
    lkSection('cabinet/' + s.id) +
    '<h3>Source directe</h3>' + s.links.map((l) => ext(l.url, l.label, 'btn wide ext')).join('') +
    '<label class="note-l" for="note">Ma note (gardée sur ce téléphone)</label><textarea id="note" rows="3" maxlength="600" placeholder="Une idée, une question…"></textarea>';
}
// Liste courte des planches (titres du catalogue Gallica seulement, images non regardées).
function platesHTML(id) {
  const P = PLANCHES[id]; if (!P) return '';
  return '<h3>Planches à voir (titres du catalogue Gallica)</h3><p class="small">Titres recopiés des légendes du catalogue Gallica. Les images n’ont pas été regardées ici : ouvre chaque vue toi-même.</p><ul class="lk-plates plates">' +
    P.items.map(([v, pl, t]) => '<li id="pl-' + v + '"><a class="plate" href="' + P.ark + 'f' + v + '.item" target="_blank" rel="noopener noreferrer"><span class="plate-v">Vue ' + v + '</span><span class="plate-t">Planche intitulée « ' + esc(t) + ' » <small>' + esc(pl) + '</small></span>' + ic('ext', 18) + '</a></li>').join('') + '</ul>';
}
function isBottomSheet() { return !matchMedia('(min-width: 1000px)').matches; }
function openSheet(id, dir = 0) {
  const s = byId[id]; if (!s) return; const d = $('#sheet');
  if (!d.open && document.activeElement && document.activeElement !== document.body) { opener = document.activeElement; openerKey = opener.dataset.open || ''; }
  const fill = () => {
    cur = s; $('#sh-body').innerHTML = sheetHTML(s); $('#sh-retour').innerHTML = retourInline(); $('.sh-scroll', d).scrollTop = 0;
    $('#note').value = st.notes[id] || '';
    $('#sh-prev').disabled = s.n === 1; $('#sh-next').disabled = s.n === 6;
    if (!st.visited[id]) { st.visited[id] = true; save(); }
    const sync = () => { $('#tg-v').setAttribute('aria-pressed', !!st.visited[id]); $('#tg-v span').textContent = st.visited[id] ? 'Vue' : 'Marquer vue'; $('#tg-m').setAttribute('aria-pressed', !!st.marks[id]); $('#tg-m span').textContent = st.marks[id] ? 'Signet ajouté' : 'Signet'; };
    sync();
    $('#tg-v').onclick = () => { buzz(); st.visited[id] = !st.visited[id]; save(); sync(); };
    $('#tg-m').onclick = () => { buzz(); st.marks[id] = !st.marks[id]; save(); sync(); };
    let tm = 0; $('#note').oninput = (e) => { clearTimeout(tm); const v = e.target.value; tm = setTimeout(() => { st.notes[id] = v; save(); }, 250); };
    $('#note').onblur = (e) => { st.notes[id] = e.target.value; save(); };
  };
  if (d.open && dir && !reduced()) { const b = $('#sh-body'); b.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(' + (-dir * 40) + 'px)', opacity: 0 }], { duration: 120, easing: 'ease-in' }).finished.then(() => { fill(); b.animate([{ transform: 'translateX(' + (dir * 40) + 'px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }); }
  else fill();
  if (!d.open) { clearTimeout(closeTimer); closeTimer = 0; d.classList.remove('leaving'); d.style.transform = ''; d.showModal(); $('#sh-close').focus(); }
  buzz();
}
function closeSheet() {
  const d = $('#sheet'); if (!d.open || closeTimer) return;
  if (reduced()) { d.close(); return; }
  d.classList.add('leaving'); d.style.transform = isBottomSheet() ? 'translateY(100%)' : 'translateX(100%)';
  closeTimer = setTimeout(() => { closeTimer = 0; d.close(); d.classList.remove('leaving'); d.style.transform = ''; }, 220);
}
function step(k) { if (!cur) return; const n = cur.n + k; if (n >= 1 && n <= 6) openSheet(SOURCES[n - 1].id, k); }
function initSwipe() {
  const d = $('#sheet'), sc = $('.sh-scroll', d);
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, dy = 0, mode = '', grip = false, on = false;
  const begin = (x, y, onGrip) => { x0 = x; y0 = y; t0 = performance.now(); dx = dy = 0; mode = ''; grip = onGrip; on = true; };
  const move = (x, y) => {
    if (!on) return false;
    dx = x - x0; dy = y - y0;
    if (!mode && Math.hypot(dx, dy) > 8) {
      if (Math.abs(dx) > Math.abs(dy) * 1.25) mode = 'x';
      else if (dy > 0 && (grip || sc.scrollTop <= 2) && isBottomSheet()) mode = 'y';
      else mode = 'scroll';
      if (mode === 'y') d.classList.add('dragging');
    }
    if (mode === 'y') { d.style.transform = 'translateY(' + Math.max(0, dy) + 'px)'; return true; }
    if (mode === 'x') { $('#sh-body').style.transform = 'translateX(' + dx * 0.35 + 'px)'; return true; }
    return false;
  };
  const end = () => {
    if (!on) return; on = false; d.classList.remove('dragging'); $('#sh-body').style.transform = '';
    const v = dy / Math.max(1, performance.now() - t0);
    if (mode === 'y') { if (dy > 90 || (dy > 30 && v > 0.6)) closeSheet(); else d.style.transform = ''; }
    else if (mode === 'x' && Math.abs(dx) > 56) step(dx < 0 ? 1 : -1);
    mode = '';
  };
  const skip = (t) => t.closest('textarea, input, #sh-close');
  for (const el of [$('.sh-top', d), sc]) {
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && !skip(e.target)) begin(e.touches[0].clientX, e.touches[0].clientY, el !== sc); else on = false; }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (e.touches.length === 1 && move(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  const top = $('.sh-top', d);
  top.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.target.closest('#sh-close, .lk-retour')) return; begin(e.clientX, e.clientY, true); top.setPointerCapture(e.pointerId); });
  top.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); });
  top.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') end(); });
  d.addEventListener('close', () => { $('#sh-retour').innerHTML = ''; d.style.transform = ''; d.classList.remove('dragging'); on = false; cur = null; if (view === 'carnet' || view === 'cabinet') render(false); const back = opener && opener.isConnected ? opener : openerKey ? document.querySelector('[data-open="' + openerKey + '"]') : null; if (back && back.checkVisibility()) back.focus({ preventScroll: true }); opener = null; openerKey = ''; });
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
  d.addEventListener('click', (e) => { if (e.target === d) closeSheet(); });
}

// ---- Routeur
const VIEWS = { cabinet: viewCabinet, decouvrir: viewDecouvrir, carte: viewCarte, chrono: viewChrono, carnet: viewCarnet };
const TABS = [['cabinet', 'Cabinet', 'cabinet'], ['decouvrir', 'Découvrir', 'compass'], ['carte', 'Carte 1450', 'map'], ['chrono', 'Chronologie', 'clock'], ['carnet', 'Carnet', 'notebook']];
let view = '';
function render(focus) {
  const m = $('#main'); const sc = scrollY;
  m.innerHTML = VIEWS[view]();
  for (const a of document.querySelectorAll('.tabs a')) { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (view === 'carte') initMap();
  if (focus) { scrollTo(0, 0); $('#h1').setAttribute('tabindex', '-1'); $('#h1').focus({ preventScroll: true }); } else scrollTo(0, sc);
  document.title = (view === 'cabinet' ? '' : TABS.find((t) => t[0] === view)[1] + ' · ') + 'Cabinet des 6 sources';
}
function route() {
  const v = (location.hash.match(/^#\/(\w+)/) || [])[1]; const next = VIEWS[v] ? v : 'cabinet';
  if (next === view) { deep(); return; } view = next;
  if (document.startViewTransition && !reduced() && $('#h1')) { document.documentElement.classList.add('vt'); const t = document.startViewTransition(() => render(true)); t.updateCallbackDone.then(deep, deep); t.finished.finally(() => document.documentElement.classList.remove('vt')); } else { render(true); deep(); }
}
// Lien profond : #/<vue>/<fiche | repère>[/vue-<n>][?de=<appli>&retour=<élément>]
// v1.0.4 : la planche visée garde une mise en avant nette (classe pl-cible) tant que la fiche est ouverte.
function markPlate(n) {
  for (const e of document.querySelectorAll('.pl-cible')) { e.classList.remove('pl-cible'); e.removeAttribute('aria-current'); }
  if (!n) return;
  setTimeout(() => { const el = document.getElementById('pl-' + n); if (!el) return; highlight(el); el.classList.add('pl-cible'); el.setAttribute('aria-current', 'true'); }, reduced() ? 0 : 260);
}
function deep() {
  noteRetour('header.bar');
  const [, id, sub] = parseHash().parts; if (!id) return;
  if (byId[id]) { openSheet(id); const m = /^vue-(\d+)$/.exec(sub || ''); markPlate(m ? m[1] : null); return; }
  if (view === 'carte' && MARKERS.some((k) => k.id === id)) selectMarker(id);
}

function init() {
  $('#tabs').innerHTML = TABS.map(([v, l, i]) => '<a href="#/' + v + '" data-v="' + v + '">' + ic(i, 24) + '<span>' + l + '</span></a>').join('');
  $('#tabs').addEventListener('click', () => buzz());
  applyTheme(curTheme());
  $('#theme').addEventListener('click', () => { buzz(); const t = curTheme() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('cab6.theme', JSON.stringify(t)); } catch { /* rien */ } const run = () => applyTheme(t); if (document.startViewTransition && !reduced()) document.startViewTransition(run); else run(); });
  $('#sh-close').innerHTML = ic('x', 24); $('#sh-prev').innerHTML = ic('left', 22) + '<span>Précédente</span>'; $('#sh-next').innerHTML = '<span>Suivante</span>' + ic('right', 22);
  $('#sh-close').addEventListener('click', closeSheet); $('#sh-prev').addEventListener('click', () => step(-1)); $('#sh-next').addEventListener('click', () => step(1));
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { openSheet(o.dataset.open); return; }
    const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; buzz(); for (const b of document.querySelectorAll('[data-cat]')) b.setAttribute('aria-pressed', b.dataset.cat === cat); refreshCards(); return; }
    const k = e.target.closest('[data-mkb]'); if (k) { selectMarker(k.dataset.mkb); return; }
    const gp = e.target.closest('[data-gloss]'); if (gp) { toggleGloss(gp); return; }
    const sd = e.target.closest('[data-stepdone]'); if (sd) { stepDone(sd); return; }
    const qa = e.target.closest('[data-qa]'); if (qa) answer(qa.closest('.qz'), +qa.dataset.qa);
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'q') { query = e.target.value; const c = $('#cards'); if (c) c.innerHTML = cardsHTML(); } });
  initSwipe(); updatePill();
  initLiens({ app: 'cabinet', header: 'header.bar' });
  addEventListener('hashchange', route); route();
  window.__appBooted = true;
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
