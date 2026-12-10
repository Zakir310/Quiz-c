{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const Q = window.Q, CH = window.CH, PRED = window.PRED || [], BUGS = window.BUGS || [], CODE = window.CODE || [], COURSE = window.COURSE || [], L = 'ABCD';
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = s => E(s).replace(/\[\[(.+?)\]\](?!\])/g, '<code>$1</code>');
const fmtN = n => n.toLocaleString('fr-FR').replace(/[  ]/g, ' ');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- données : quatre formats ---------- */
Q.forEach(q => { q.pts = q.pts || 1000; });
const KD = {
  q: { n: 'QCM de théorie', tag: 'QCM', pts: 1000, arr: Q, cls: 'mc', col: '#ff2e7e', g: 'Q', d: 'Quatre réponses, une explication animée.' },
  p: { n: 'Prédire la sortie', tag: 'Prédire la sortie', pts: 1500, arr: PRED, cls: 'mp', col: '#1fa8ff', g: '>_', d: 'Lis le programme, devine ce qu’il affiche.' },
  b: { n: 'Trouver le bug', tag: 'Trouver le bug', pts: 2000, arr: BUGS, cls: 'mb', col: '#ff8a1f', g: '!', d: 'Touche la ligne fautive, puis choisis la correction.' },
  c: { n: 'Écrire du code', tag: 'Écrire du code', pts: 2500, arr: CODE, cls: 'mm', col: '#8a5cff', g: '{ }', d: 'Complète les trous d’une vraie fonction.' }
};
const KS = ['q', 'p', 'b', 'c'];
const RVCH = 99, CHN = c => c == RVCH ? 'Review printf' : CH[c];
const ALLI = []; KS.forEach(k => KD[k].arr.forEach((o, i) => { if (o.ch !== RVCH) ALLI.push({ k, i }); }));
const mkey = (k, i) => k == 'q' ? String(i) : k + i;
const ptsOf = (k, i) => k == 'q' ? Q[i].pts : KD[k].pts;
const chOf = (k, i) => KD[k].arr[i].ch;
const ttl = (k, i) => k == 'q' ? Q[i].q : KD[k].arr[i].t;
let mast = store.get('qc-m', {}), fcs = store.get('qc-fc', {});
const isOK = it => mast[mkey(it.k, it.i)] === 1, isKO = it => mast[mkey(it.k, it.i)] === 0;
const inCh = (ch, k) => ALLI.filter(it => it.k == (k || it.k) && chOf(it.k, it.i) == ch);

const PATHS = {
  git: '<circle cx="6" cy="6" r="2.500"/><circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="9" r="2.500"/><path d="M6 8.500v7M18 11.500c0 4-6 3-11 5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', chev: '<path d="M9 6l6 6-6 6"/>', back: '<path d="M15 6l-6 6 6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>', first: '<path d="M6 5v14M18 6l-8 6 8 6"/>', home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>', flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
  bolt: '<path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"/>', trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.500 20h7"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/>', bulb: '<path d="M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.300 1 2.100h5c0-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
  cards: '<rect x="4" y="7" width="13" height="12" rx="2"/><path d="M8 4h11a1 1 0 0 1 1 1v11"/>', memo: '<path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9.500 8h5M9.500 12h5M9.500 16h3"/>',
  cap: '<path d="M3 9l9-4 9 4-9 4zM7 11v5c2.500 2 7.500 2 10 0v-5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.500 0 2.500-1 3.500-2.500M14 9c1-1.500 2-2 3-2h3M17 4l3 3-3 3M17 14l3 3-3 3"/>'
};
const ic = (n, s = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[n]}</svg>`;

/* ---------- animations : registre ---------- */
const VZ = [], CODES = [];
const vzf = spec => { VZ.push(spec); return `<div class="vz" data-vz="${VZ.length - 1}"></div>`; };
const play = el => { try { el.innerHTML = window.viz(VZ[+el.dataset.vz]); } catch (e) { el.innerHTML = ''; } };
const playAll = root => $$(root + ' .vz').forEach(play);
const lazy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { play(en.target); lazy.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
const lazyAll = root => { lazy.disconnect(); $$(root + ' .vz').forEach(v => lazy.observe(v)); };

/* ---------- coloration du code ---------- */
const KW = 'int|char|void|if|else|for|while|do|return|struct|typedef|static|const|unsigned|long|short|size_t|NULL|sizeof|switch|case|break|continue|union|enum|extern|double|float|va_list|define|include';
const hlRe = new RegExp('(\\/\\*.*?\\*\\/|\\/\\/.*$)|("(?:\\\\.|[^"\\\\])*")|(\'(?:\\\\.|[^\'\\\\])+\')|(^\\s*#\\s*\\w+)|\\b(' + KW + ')\\b|\\b(0x[0-9a-fA-F]+|\\d+[uUlL]*)\\b', 'g');
const hl = s => { let o = '', last = 0, m; hlRe.lastIndex = 0; while ((m = hlRe.exec(s))) { o += E(s.slice(last, m.index)); o += `<i class="${m[1] ? 'c' : m[2] || m[3] ? 's' : m[4] ? 'p' : m[5] ? 'k' : 'nm'}">${E(m[0])}</i>`; last = hlRe.lastIndex; if (m[0] === '') hlRe.lastIndex++; } return o + E(s.slice(last)); };
/* panneau de code : o = {name, cmd, pick, add:[n], err:[n], bl:(n)=>{t,c,dis}, copy, ctx} */
const ide = (code, o = {}) => {
  const rows = code.split('\n').map((t, n) => {
    const body = o.bl ? t.split(/\{(\d+)\}/).map((p, j) => { if (!(j % 2)) return hl(p); const b = o.bl(+p - 1); return `<button class="blank ${b.c || ''}" data-b="${p - 1}" type="button"${b.dis ? ' disabled' : ''}>${E(b.t)}</button>`; }).join('') : hl(t);
    const cls = 'ln' + (o.pick ? ' pick' : '') + ((o.add || []).includes(n + 1) ? ' add' : '') + ((o.err || []).includes(n + 1) ? ' err' : '');
    return o.pick ? `<button class="${cls}" data-n="${n + 1}" type="button"><b>${n + 1}</b><span>${body || ' '}</span></button>` : `<div class="${cls}" data-n="${n + 1}"><b>${n + 1}</b><span>${body || ' '}</span></div>`;
  }).join('');
  if (o.copy) CODES.push(code);
  return `<div class="ide">${o.ctx ? `<div class="ctx"><div class="cbar"><i></i><i></i><i></i><span>fourni : structures</span></div><div class="src">${o.ctx.split('\n').map((t, n) => `<div class="ln"><b>${n + 1}</b><span>${hl(t) || ' '}</span></div>`).join('')}</div></div>` : ''}<div class="cbar"><i></i><i></i><i></i><span>${E(o.name || 'main.c')}</span>${o.copy ? `<button class="copy" data-cc="${CODES.length - 1}">Copier</button>` : ''}</div><div class="src">${rows}</div>${o.cmd ? `<div class="cmd"><s>$</s> ${E(o.cmd)}</div>` : ''}</div>`;
};
const termBlock = code => /^\$ /m.test(code);
const cardCode = (code, i) => { CODES.push(code); const term = termBlock(code); return `<div class="codecard"><div class="cbar"><i></i><i></i><i></i><span>${term ? 'terminal' : 'exemple.c'}</span><button class="copy" data-cc="${CODES.length - 1}">Copier</button></div><pre>${E(code).replace(/(\/\*[\s\S]*?\*\/)/g, '<i>$1</i>')}</pre></div>`; };

/* ---------- état et navigation ---------- */
const st = { view: 'home', prev: 'home', items: [], pos: 0, log: [], score: 0, streak: 0, top: 0, exam: false, done: false, s: {}, map: [0, 1, 2, 3], again: null, label: '', end: 0 };
let tick = null, clockT = null;
const sheet = $('#sheet'), dock = $('#dock');
const hideSheet = () => { sheet.classList.remove('on'); sheet.inert = true; };
const NAV = { home: 'home', end: 'home', quiz: 'home', review: 'review', rev: 'rev', one: 'rev', course: 'course', lesson: 'course', cards: 'cards', memo: 'memo' };
const show = v => {
  if (st.view != 'one' && v == 'one') st.prev = st.view;
  st.view = v; clearInterval(tick); hideSheet(); closePick();
  if (v != 'quiz') { clearInterval(clockT); document.body.removeAttribute('data-mode'); }
  $$('.view').forEach(e => { e.hidden = e.id !== v; e.classList.toggle('printme', e.id == 'memo' && v == 'memo'); if (e.id === v) { e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } });
  dock.hidden = v == 'quiz'; $$('#dock button').forEach(b => b.setAttribute('aria-current', b.dataset.go == NAV[v]));
  if (v == 'home') renderHome(); scrollTo(0, 0);
};

/* thème */
const applyTheme = t => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; $('#theme').innerHTML = ic((t || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) == 'dark' ? 'sun' : 'moon', 20); };
applyTheme(store.get('qc-theme', ''));
$('#theme').onclick = () => { const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'), nx = cur == 'dark' ? 'light' : 'dark'; store.set('qc-theme', nx); applyTheme(nx); };

/* ---------- accueil ---------- */
const hero = $('#hero');
const drawHero = () => {
  const W = hero.clientWidth, H = hero.clientHeight; if (!W) return;
  const files = ['main.c', 'main.i', 'main.s', 'main.o', 'prog'], steps = ['Préprocesseur', 'Compilation', 'Assemblage', 'Édition de liens'], v = W < 620;
  const pt = files.map((f, i) => v ? { x: 66, y: 34 + i * (H - 68) / 4 } : { x: 60 + i * (W - 120) / 4, y: H / 2 + 14 });
  const path = 'M' + pt.map(p => `${p.x} ${p.y}`).join('L');
  let s = `<path d="${path}" stroke="#1d5568" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none">${calm ? '' : '<animate attributeName="stroke-dashoffset" from="0" to="-22" dur="1.2s" repeatCount="indefinite"/>'}</path>`;
  s += steps.map((t, i) => { const a = pt[i], b = pt[i + 1]; return v ? `<text x="126" y="${(a.y + b.y) / 2 + 5}" fill="#b9dde8" style="font:500 14px Inter,sans-serif">${i + 1}. ${t}</text>` : `<text x="${(a.x + b.x) / 2}" y="${a.y - 40}" text-anchor="middle" fill="#b9dde8" style="font:500 ${W < 780 ? 12 : 14}px Inter,sans-serif">${i + 1}. ${t}</text>`; }).join('');
  s += calm ? '' : `<circle r="8" fill="#ff2e7e"><animateMotion dur="5s" repeatCount="indefinite" path="${path}"/></circle>`;
  s += pt.map((p, i) => `<g transform="translate(${p.x - 48},${p.y - 23})"><rect y="4" width="96" height="46" rx="11" fill="${i == 4 ? '#a3134a' : '#061e28'}"/><rect width="96" height="46" rx="11" fill="${i == 4 ? '#ff2e7e' : '#0b3242'}" stroke="${i == 4 ? '#ff2e7e' : '#2c6b80'}" stroke-width="1.5"/><text x="48" y="29" text-anchor="middle" fill="${i == 4 ? '#06222e' : '#dff1f7'}" style="font:${i == 4 ? 700 : 500} 15px 'JetBrains Mono',monospace">${files[i]}</text></g>`).join('');
  hero.innerHTML = s;
};
new ResizeObserver(drawHero).observe(hero);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
$('.floaters').innerHTML = Array.from({ length: 12 }, () => `<span style="left:${Math.round(rnd() * 96)}%;--t:${Math.round(18 + rnd() * 22)}s;--d:-${Math.round(rnd() * 30)}s">0x${Math.floor(rnd() * 0xffffff).toString(16).padStart(6, '0')}</span>`).join('');

const optT = $('#optT'), optS = $('#optS'), opts = store.get('qc-opts', {});
optT.checked = !!opts.t; optS.checked = !!opts.s;
const saveOpts = () => store.set('qc-opts', { t: optT.checked, s: optS.checked });
optT.onchange = saveOpts; optS.onchange = saveOpts;
$('#quit').innerHTML = ic('x');
$$('#dock button').forEach(b => { const m = { home: ['home', 'Accueil'], course: ['cap', 'Cours'], cards: ['cards', 'Cartes'], rev: ['book', 'Révision'], memo: ['memo', 'Fiche'], review: ['git', 'Review'] }[b.dataset.go]; b.innerHTML = ic(m[0]) + `<span>${m[1]}</span>`; });
$('#fcshuf').innerHTML = ic('shuffle', 18) + 'Mélanger';

const renderHome = () => {
  const total = ALLI.length, done = ALLI.filter(isOK).length, errs = ALLI.filter(isKO), ex = store.get('qc-exam', null);
  const chd = CH.map((c, i) => { const its = inCh(i); return { c, i, t: its.length, g: its.filter(isOK).length }; });
  $('#lead').textContent = `${total} exercices pour te préparer à un test technique de C : de la compilation aux arbres binaires, en passant par les listes chaînées, les piles, les files et la mémoire. Chaque réponse est expliquée, avec une animation quand elle aide.`;
  $('#best').hidden = !ex; if (ex) $('#best').innerHTML = ic('trophy', 16) + `Examen : ${ex.good} sur ${ex.n}`;
  $('#stats').innerHTML = `<div class="stat"><b>${done}/${total}</b><span>exercices maîtrisés</span></div><div class="stat"><b>${chd.filter(c => c.g == c.t).length}/${CH.length}</b><span>chapitres complets</span></div><div class="stat"><b>${ex ? Math.round(ex.good / ex.n * 100) + ' %' : 'à faire'}</b><span>meilleur examen blanc</span></div>`;
  $('#modes').innerHTML = KS.map(k => { const n = ALLI.filter(it => it.k == k).length, g = ALLI.filter(it => it.k == k && isOK(it)).length; return `<button class="mode ${KD[k].cls}" data-k="${k}"><i>${KD[k].g}</i><b>${KD[k].n}</b><small>${n} exercices · ${g} maîtrisés. ${KD[k].d}</small><span class="go">${ic('chev', 18)}</span></button>`; }).join('');
  $('#rvbanner').innerHTML = ic('git', 28) + (window.REVIEW ? '<span><b>Review du projet printf</b><small>Qui a fait quoi, le code ligne par ligne, ' + window.REVIEW.qa.length + ' questions d\u2019oral et ' + window.Q.filter(q => q.ch === RVCH).length + ' QCM pour ta review en duo.</small></span>' : '<span><b>Review de ton projet</b><small>Colle le lien GitHub de ton dépôt, ou ton code : qui a fait quoi, chaque ligne expliquée, questions d\u2019oral et pièges.</small></span>') + ic('chev', 20);
  const eb = $('#errs'); eb.hidden = !errs.length; eb.textContent = `Retravailler mes ${errs.length} erreur${errs.length > 1 ? 's' : ''}`;
  $('#tools').innerHTML = [['course', 'cap', 'Mode Cours', 'Une leçon par chapitre, avec schémas animés.'], ['exam', 'clock', 'Examen blanc', '20 exercices mélangés, 30 minutes, correction à la fin.'], ['cards', 'cards', 'Flashcards', 'Questions-réponses à retourner, à revoir ou acquises.'], ['memo', 'memo', 'Fiche mémo', 'L’essentiel de chaque chapitre, à imprimer.']].map(t => `<button class="tool" data-t="${t[0]}">${ic(t[1], 26)}<b>${t[2]}</b><span>${t[3]}</span></button>`).join('');
  $('#chs').innerHTML = chd.map(c => `<button class="ch" data-ch="${c.i}" style="--d:${Math.min(c.i, 11) * .035}s"><span class="ringc"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" style="stroke-dashoffset:${113.1 * (1 - c.g / Math.max(c.t, 1))}"/></svg><b>${String(c.i + 1).padStart(2, '0')}</b></span><span class="chn">${c.c}</span><small>${c.g} sur ${c.t} maîtrisés</small><span class="go">${ic('chev', 18)}</span><span class="dots">${KS.map(k => { const its = inCh(c.i, k); return its.length ? `<u class="${its.every(isOK) ? 'on' : ''}" style="${its.every(isOK) ? 'background:' + KD[k].col : ''}" title="${KD[k].tag}"></u>` : ''; }).join('')}</span></button>`).join('');
};

/* fenêtre de choix d'un chapitre */
const pick = $('#pick'), pbox = $('#pick .box');
const closePick = () => { pick.classList.remove('on'); pick.setAttribute('aria-hidden', 'true'); };
const openPick = ch => {
  const its = inCh(ch);
  pbox.innerHTML = `<h3 id="pickt">${String(ch + 1).padStart(2, '0')}. ${E(CH[ch])}</h3><p>${its.length} exercices dans ce chapitre.</p>`
    + (COURSE[ch] ? `<button class="btn ghost wide" data-a="lesson">${ic('cap', 18)}Lire la leçon</button>` : '')
    + KS.map(k => { const n = inCh(ch, k).length; return n ? `<button class="btn wide" style="--ac:${KD[k].col}" data-a="${k}">${KD[k].n} (${n})</button>` : ''; }).join('')
    + `<button class="btn ghost wide" data-a="mix">Tout le chapitre, mélangé</button><button class="btn ghost wide" data-a="cards">${ic('cards', 18)}Flashcards du chapitre</button><button class="lnk" data-a="close">Fermer</button>`;
  pbox.dataset.ch = ch; pick.classList.add('on'); pick.setAttribute('aria-hidden', 'false'); pbox.querySelector('button')?.focus();
};
pick.addEventListener('click', e => {
  if (e.target === pick) return closePick();
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, ch = +pbox.dataset.ch; closePick();
  if (a == 'lesson') openLesson(ch); else if (a == 'cards') openCards(ch); else if (a == 'mix') start(shuffle(inCh(ch)), { label: CH[ch] }); else if (a != 'close') start(inCh(ch, a), { label: CH[ch] });
});
document.addEventListener('keydown', e => { if (e.key == 'Escape') closePick(); });

/* ---------- séance ---------- */
const start = (items, o = {}) => {
  if (!items.length) return;
  Object.assign(st, { items, pos: 0, log: [], score: 0, streak: 0, top: 0, exam: !!o.exam, label: o.label || '', again: o.again || (() => start(items, o)), end: o.exam ? Date.now() + 30 * 60000 : 0 });
  show('quiz'); clearInterval(clockT);
  $('#clock').hidden = !st.exam; $('#scorep').hidden = st.exam; $('#streakp').hidden = true;
  if (st.exam) { const f = () => { const s = Math.max(0, Math.round((st.end - Date.now()) / 1000)), c = $('#clock'); c.innerHTML = ic('clock', 16) + `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; c.classList.toggle('low', s < 300); if (s <= 0) { clearInterval(clockT); finish(); } }; f(); clockT = setInterval(f, 1000); }
  renderItem();
};
const startExam = () => {
  const pickN = (k, n) => shuffle(ALLI.filter(it => it.k == k)).slice(0, n);
  start(shuffle([...pickN('q', 10), ...pickN('p', 4), ...pickN('b', 3), ...pickN('c', 3)]), { exam: true, label: 'Examen blanc', again: startExam });
};
const cur = () => st.items[st.pos];
const header = (it, extra = '') => { const k = KD[it.k]; return `<div class="qmeta"><b>Exercice ${st.pos + 1}</b><span>sur ${st.items.length}</span><span class="chip">${E(CHN(chOf(it.k, it.i)))}</span>${extra}</div>`; };

const renderItem = () => {
  const it = cur(), k = it.k; st.done = false; st.s = {}; hideSheet(); clearInterval(tick);
  document.body.dataset.mode = st.exam ? 'x' : k;
  $('#tag').innerHTML = st.exam ? ic('clock', 15) + 'Examen blanc' : KD[k].tag;
  $('#segs').innerHTML = st.items.map((o, n) => `<i class="${n < st.pos ? (st.log[n].ok ? (st.exam ? 'cur' : 'ok') : (st.exam ? 'cur' : 'bad')) : n == st.pos ? 'cur' : ''}"></i>`).join('');
  $('#scorep').innerHTML = ic('bolt', 16) + `<span id="score">${fmtN(st.score)}</span>`;
  const sp = $('#streakp'); sp.hidden = st.exam || st.streak < 2; sp.innerHTML = ic('flame', 16) + st.streak;
  const body = { q: qHtml, p: pHtml, b: bHtml, c: cHtml }[k](it.i, {});
  const note = st.exam ? `<div class="examnote">${ic('clock', 20)}<span>Mode examen : aucune correction avant la fin. Réponds comme le jour du test.</span></div>` : '';
  $('#qz').innerHTML = `<div class="stage">${note}${body}<div id="exp"></div></div>`;
  $('#ring').hidden = !(k == 'q' && optT.checked && !st.exam);
  if (!$('#ring').hidden) { const t0 = Date.now(), rv = $('.ring .rv'), tn = $('#tnum'); rv.style.strokeDashoffset = 0; tn.textContent = 40;
    tick = setInterval(() => { const left = 40 - (Date.now() - t0) / 1000; rv.style.strokeDashoffset = 119.4 * (1 - Math.max(left, 0) / 40); tn.textContent = Math.max(0, Math.ceil(left)); if (left <= 0) pickQ(-1); }, 100); }
  if (k == 'c') cRenderPalette();
};

const burst = (x, y, txt) => {
  if (calm) return; const fx = $('#fx'), cols = ['#ff2e7e', '#3fe0a8', '#dff1f7', '#06222e', '#ffb3cf'];
  for (let k = 0; k < 28; k++) { const p = document.createElement('i'), a = Math.random() * 6.283, d = 70 + Math.random() * 160; p.style.cssText = `left:${x}px;top:${y}px;background:${cols[k % 5]}`; fx.append(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove(); }
  if (!txt) return; const b = document.createElement('b'); b.textContent = txt; b.style.cssText = `left:${x}px;top:${y - 30}px`; fx.append(b);
  b.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-30px) scale(1.1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-90px) scale(1)', opacity: 0 }], { duration: 1300, easing: 'ease-out' }).onfinish = () => b.remove();
};
const roll = (el, from, to) => { if (calm || from == to) { el.textContent = fmtN(to); return; } const t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 600); el.textContent = fmtN(Math.round(from + (to - from) * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

/* validation commune : o = {ok, frac, ans, good, reveal, at} */
const settle = o => {
  if (st.done) return; st.done = true; clearInterval(tick);
  const it = cur(), full = ptsOf(it.k, it.i), pts = Math.round(full * (o.ok ? 1 : (o.frac || 0))), before = st.score, last = st.pos == st.items.length - 1;
  st.score += pts; if (o.ok) { st.streak++; st.top = Math.max(st.top, st.streak); } else st.streak = 0;
  st.log.push({ k: it.k, i: it.i, ok: !!o.ok, pts, ans: o.ans });
  mast[mkey(it.k, it.i)] = o.ok ? 1 : 0; store.set('qc-m', mast);
  const btn = `<button class="btn" id="next">${last ? (st.exam ? 'Terminer l’examen' : 'Voir mon bilan') : 'Continuer'}${ic('arrow', 18)}</button>`;
  if (st.exam) {
    sheet.className = 'neutral'; sheet.querySelector('.in').innerHTML = `<span class="bic">${ic('check', 24)}</span><div class="tx"><strong>Réponse enregistrée</strong><span>${last ? 'C’était le dernier exercice.' : (st.items.length - st.pos - 1) + ' exercice' + (st.items.length - st.pos - 1 > 1 ? 's' : '') + ' à faire'}</span></div>${btn}`;
    sheet.inert = false; requestAnimationFrame(() => sheet.classList.add('on')); $('#next')?.focus({ preventScroll: true }); return;
  }
  roll($('#score'), before, st.score);
  const sp = $('#streakp'); sp.hidden = st.streak < 2; sp.innerHTML = ic('flame', 16) + st.streak; if (st.streak > 1) { sp.classList.remove('bump'); void sp.offsetWidth; sp.classList.add('bump'); }
  $$('#segs i')[st.pos].className = o.ok ? 'ok' : 'bad';
  if (o.ok) { const r = (o.at || $('#qz')).getBoundingClientRect(); burst(r.left + r.width / 2, Math.min(Math.max(r.top + r.height / 2, 80), innerHeight - 140), '+' + fmtN(pts)); }
  const exp = $('#exp'); exp.className = 'exp'; exp.innerHTML = `<div class="exph">${o.ok ? 'Voici pourquoi' : 'L’explication'}</div>` + o.reveal();
  playAll('#exp'); startPlayers('#exp', true); $$('.kb').forEach(e => { e.hidden = true; });
  sheet.className = o.ok ? 'ok' : 'bad';
  sheet.querySelector('.in').innerHTML = `<span class="bic">${ic(o.ok ? 'check' : 'x', 24)}</span><div class="tx"><strong>${o.ok ? (st.streak > 2 ? `Bonne réponse, ${st.streak} de suite` : 'Bonne réponse') : (o.late ? 'Temps écoulé' : (pts ? 'Presque' : 'Pas cette fois'))}</strong><span>${o.ok ? '+' + fmtN(pts) + ' points' : (pts ? '+' + fmtN(pts) + ' points pour ce qui était juste. ' : '') + (o.good || '')}</span></div>${btn}`;
  sheet.inert = false; requestAnimationFrame(() => { if (st.view == 'quiz' && st.done && !sheet.inert) sheet.classList.add('on'); });
  setTimeout(() => { exp.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); $('#next')?.focus({ preventScroll: true }); }, o.ok ? 700 : 550);
};
const next = () => { if (!st.done) return; st.pos++; if (st.pos >= st.items.length) return finish(); renderItem(); scrollTo({ top: 0, behavior: 'auto' }); };

/* ---------- format 1 : QCM ---------- */
const qHtml = (i, o) => {
  const q = Q[i], map = o.solved ? [0, 1, 2, 3] : (st.map = optS.checked ? shuffle([0, 1, 2, 3]) : [0, 1, 2, 3]);
  return `<div class="card qcard">${o.solved ? '' : header({ k: 'q', i })}${q.pts > 1000 ? `<div class="qmeta"><span class="chip dbl">${ic('bolt', 14)}Points doublés</span></div>` : ''}<h2 class="qq">${fmt(q.q)}</h2></div>
    <div class="answers">${map.map((a, k) => `<button class="ans${o.solved && a == q.c ? ' ok' : ''}" data-k="${k}" ${o.solved ? 'disabled' : ''} style="--d:${.12 + k * .07}s"><b>${L[k]}</b><span>${fmt(q.a[a])}</span><em>${o.solved && a == q.c ? ic('check', 16) : ''}</em></button>`).join('')}</div>
    ${o.solved ? '' : '<p class="kb">Au clavier : A, B, C, D pour répondre, Entrée pour continuer.</p>'}`;
};
const qReveal = (i, picked, map) => {
  const q = Q[i];
  const li = map.map((o, k) => o == q.c ? `<li class="good"><b>${L[k]}</b><s>${fmt(q.a[o])}</s><span>La bonne réponse.</span></li>` : `<li class="${o === picked ? 'mine' : ''}"><b>${L[k]}</b><s>${fmt(q.a[o])}</s><span>${fmt(q.why[o])}</span></li>`).join('');
  return `<div class="expg"><figure class="card vzw"><figcaption>En animation<button class="replay">${ic('replay', 15)}Rejouer</button></figcaption>${vzf(q.v)}</figure>
    <div class="card ext"><h3>Pourquoi</h3><p>${fmt(q.ex)}</p><p class="tip">${ic('bulb')}<span><b>À retenir.</b> ${fmt(q.tip)}</span></p></div></div>${cardCode(q.code)}
    <div class="why"><div class="exph">Réponse par réponse</div><ul>${li}</ul></div>`;
};
const pickQ = k => {
  if (st.done || st.view != 'quiz' || cur().k != 'q') return;
  const i = cur().i, q = Q[i], o = k < 0 ? -1 : st.map[k], ok = o === q.c;
  $$('.ans').forEach((b, j) => { b.disabled = true; b.style.animationDelay = '0s'; if (st.exam) { b.classList.add(j == k ? 'ok' : 'dim'); return; } const good = st.map[j] == q.c; b.classList.add(good ? 'ok' : j == k ? 'bad' : 'dim'); if (good || j == k) b.querySelector('em').innerHTML = ic(good ? 'check' : 'x', 16); });
  settle({ ok, ans: o, late: k < 0, at: k >= 0 ? $(`.ans[data-k="${k}"]`) : null, good: 'La bonne réponse était la ' + L[st.map.indexOf(q.c)] + '. Lis pourquoi juste au-dessus.', reveal: () => qReveal(i, o, st.map) });
};

/* ---------- format 2 : prédire la sortie ---------- */
const pHtml = (i, o) => {
  const p = PRED[i], cmd = './prog' + (p.args ? ' ' + p.args.join(' ') : '');
  return `<div class="pwrap" data-p="${i}"><div class="card qcard">${o.solved ? '' : header({ k: 'p', i })}<h2 class="qprompt">${o.solved ? E(p.t) + ' : ' : ''}Que va afficher ce programme ?</h2></div>
    <div class="pgrid" style="margin-top:14px"><div>${ide(p.code, { name: 'main.c', cmd })}</div>
    <div class="tout">${p.o.map((t, k) => `<button class="topt${o.solved && k == p.c ? ' ok' : ''}" data-k="${k}" ${o.solved ? 'disabled' : ''} style="--d:${.12 + k * .07}s"><b>${L[k]}</b><pre>${E(t)}</pre><em>${o.solved && k == p.c ? ic('check', 15) : ''}</em></button>`).join('')}</div></div>
    ${o.solved ? '' : '<p class="kb">Au clavier : A, B, C, D pour répondre, Entrée pour continuer.</p>'}${o.solved ? pReveal(i, null) : ''}</div>`;
};
const pReveal = (i, picked) => {
  const p = PRED[i];
  const li = p.o.map((t, k) => k == p.c ? `<li class="good"><b>${L[k]}</b><s><code style="white-space:pre-wrap">${E(t)}</code></s><span>La bonne sortie.</span></li>` : `<li class="${k === picked ? 'mine' : ''}"><b>${L[k]}</b><s><code style="white-space:pre-wrap">${E(t)}</code></s><span>${fmt(p.why[k])}</span></li>`).join('');
  return `<div class="player" data-steps="${i}"><div class="ph"><strong>Exécution pas à pas</strong><button class="pc" data-act="first" aria-label="Revenir au début">${ic('first', 18)}</button><button class="pc" data-act="prev" aria-label="Étape précédente">${ic('back', 18)}</button><button class="pc" data-act="next" aria-label="Étape suivante">${ic('chev', 18)}</button><button class="pc auto" data-act="auto" aria-pressed="false" aria-label="Lecture automatique">${ic('play', 18)}</button></div><div class="pdesc"></div><div class="pterm"></div><div class="pdots"></div></div>
    <div class="card ext" style="margin-top:14px"><h3>Pourquoi</h3><p>${fmt(p.ex)}</p><p class="tip">${ic('bulb')}<span><b>À retenir.</b> ${fmt(p.tip)}</span></p></div>
    <div class="why"><div class="exph">Sortie par sortie</div><ul>${li}</ul></div>`;
};
const pickP = k => {
  if (st.done || st.view != 'quiz' || cur().k != 'p') return;
  const i = cur().i, p = PRED[i], ok = k === p.c;
  $$('.topt').forEach((b, j) => { b.disabled = true; b.style.animationDelay = '0s'; if (st.exam) { b.classList.add(j == k ? 'ok' : 'dim'); return; } b.classList.add(j == p.c ? 'ok' : j == k ? 'bad' : 'dim'); if (j == p.c || j == k) b.querySelector('em').innerHTML = ic(j == p.c ? 'check' : 'x', 15); });
  settle({ ok, ans: k, at: $(`.topt[data-k="${k}"]`), good: 'La bonne sortie était la ' + L[p.c] + '. Regarde l’exécution pas à pas.', reveal: () => pReveal(i, k) });
};
/* lecteur pas à pas */
const PL = new WeakMap();
const plSet = (el, s) => {
  const S = PL.get(el); if (!S) return; const p = PRED[S.i], n = p.steps.length; S.s = Math.max(0, Math.min(n - 1, s));
  const wrap = el.closest('.pwrap') || el.closest('.stage') || el.closest('article') || document, step = p.steps[S.s];
  wrap.querySelectorAll('.ide .ln.on').forEach(l => l.classList.remove('on'));
  const ln = wrap.querySelector(`.ide .ln[data-n="${step[0]}"]`); if (ln) { ln.classList.add('on'); if (!calm && S.s > 0 && S.scroll) ln.scrollIntoView({ block: 'nearest' }); }
  el.querySelector('.pdesc').innerHTML = `<small>Étape ${S.s + 1} sur ${n}</small>${fmt(step[1])}`;
  el.querySelector('.pterm').innerHTML = E(p.steps.slice(0, S.s + 1).map(x => x[2] || '').join('')) + '<span class="cur"></span>';
  el.querySelector('.pdots').innerHTML = p.steps.map((x, k) => `<i class="${k <= S.s ? 'on' : ''}"></i>`).join('');
  el.querySelector('[data-act=first]').disabled = el.querySelector('[data-act=prev]').disabled = S.s == 0; el.querySelector('[data-act=next]').disabled = S.s == n - 1;
  if (S.s == n - 1) plAuto(el, false);
};
const plAuto = (el, on) => { const S = PL.get(el); if (!S) return; clearInterval(S.t); S.t = null; const b = el.querySelector('[data-act=auto]'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.innerHTML = ic(on ? 'pause' : 'play', 18); if (on) { if (S.s >= PRED[S.i].steps.length - 1) plSet(el, 0); S.t = setInterval(() => { if (!document.contains(el)) return clearInterval(S.t); plSet(el, S.s + 1); }, 1700); } };
const startPlayers = (root, auto) => $$(root + ' .player').forEach(el => { PL.set(el, { i: +el.dataset.steps, s: 0, t: null, scroll: false }); plSet(el, 0); if (auto && !calm) setTimeout(() => plAuto(el, true), 900); });

/* ---------- format 3 : trouver le bug ---------- */
const bHtml = (i, o) => {
  const b = BUGS[i];
  return `<div class="bwrap" data-b="${i}"><div class="card qcard">${o.solved ? '' : header({ k: 'b', i })}<h2 class="qprompt">${o.solved ? E(b.t) + ' : ' : ''}Ce programme a un bug.</h2></div>
    <div class="symp"><small>Ce que tu observes</small><p>${fmt(b.sym)}</p></div>
    <div class="stepbar"><b id="bstep">${o.solved ? '✓' : 1}</b><div id="btxt">${o.solved ? 'Ligne fautive et correction' : 'Touche la ligne qui contient le bug'}</div><span id="btry">${o.solved ? '' : 'Deux essais'}</span></div>
    ${ide(b.code, { name: 'main.c', pick: !o.solved, err: o.solved ? b.line : [] })}<div class="hintline" id="bhint"></div>
    <div id="bfix" ${o.solved ? '' : 'hidden'}><div class="fixes">${b.fix.map((f, k) => `<button class="fix${o.solved && k == b.c ? ' ok' : ''}" data-k="${k}" ${o.solved ? 'disabled' : ''} style="--d:${k * .07}s"><b>${L[k]}</b><span>${fmt(f)}</span><em>${o.solved && k == b.c ? ic('check', 15) : ''}</em></button>`).join('')}</div></div>
    ${o.solved ? bReveal(i, null) : ''}</div>`;
};
const bReveal = (i, picked) => {
  const b = BUGS[i];
  const li = b.fix.map((f, k) => `<li class="${k == b.c ? 'good' : k === picked ? 'mine' : ''}"><b>${L[k]}</b><s>${fmt(f)}</s><span>${fmt(b.why[k])}</span></li>`).join('');
  return `<div class="kicker" style="margin-top:20px">Version corrigée, lignes ajoutées en vert</div>${ide(b.fixed, { name: 'corrigé.c', add: b.add, copy: true })}
    <div class="card ext" style="margin-top:14px"><h3>Pourquoi</h3><p>${fmt(b.ex)}</p><p class="tip">${ic('bulb')}<span><b>À retenir.</b> ${fmt(b.tip)}</span></p></div>
    <div class="why"><div class="exph">Chaque correction</div><ul>${li}</ul></div>`;
};
const bStage2 = (reveal) => {
  const b = BUGS[cur().i], s = st.s; s.stage = 2;
  $$('.ide .ln.pick').forEach(l => { l.classList.remove('pick'); l.classList.add('dis'); l.disabled = true; });
  if (reveal) b.line.forEach(n => $(`.ide .ln[data-n="${n}"]`)?.classList.add('err'));
  $('#bstep').textContent = '2'; $('#btxt').textContent = 'Choisis la bonne correction'; $('#btry').textContent = '';
  $('#bfix').hidden = false; $('#bfix').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
};
const pickLine = n => {
  const it = cur(), s = st.s; if (!it || it.k != 'b' || st.done || s.stage == 2) return; const b = BUGS[it.i]; s.miss = s.miss || 0;
  if (st.exam) { s.lineOk = b.line.includes(n); s.picked = n; $(`.ide .ln[data-n="${n}"]`)?.classList.add('on'); return bStage2(false); }
  if (b.line.includes(n)) { s.lineOk = s.miss == 0; $('#bhint').className = 'hintline'; $('#bhint').textContent = s.lineOk ? 'Bien vu, c’est bien cette ligne.' : 'Voilà, c’est cette ligne.'; return bStage2(true); }
  s.miss++; const l = $(`.ide .ln[data-n="${n}"]`); l.classList.add('err'); setTimeout(() => l.classList.remove('err'), 900);
  if (s.miss >= 2) { s.lineOk = false; $('#bhint').className = 'hintline bad'; $('#bhint').textContent = 'Toujours pas. La ligne fautive est maintenant en rose.'; return bStage2(true); }
  $('#bhint').className = 'hintline bad'; $('#bhint').textContent = 'Ce n’est pas cette ligne. Il te reste un essai.'; $('#btry').textContent = 'Un essai';
};
const pickFix = k => {
  const it = cur(), s = st.s; if (!it || it.k != 'b' || st.done || s.stage != 2) return; const b = BUGS[it.i], ok = k === b.c, lineOk = !!s.lineOk;
  $$('.fix').forEach((f, j) => { f.disabled = true; f.style.animationDelay = '0s'; if (st.exam) { f.classList.add(j == k ? 'ok' : 'dim'); return; } f.classList.add(j == b.c ? 'ok' : j == k ? 'bad' : 'dim'); if (j == b.c || j == k) f.querySelector('em').innerHTML = ic(j == b.c ? 'check' : 'x', 15); });
  settle({ ok: ok && lineOk, frac: (lineOk ? .4 : 0) + (ok ? .6 : 0), ans: { line: s.picked, fix: k, lineOk }, at: $(`.fix[data-k="${k}"]`), good: (ok ? 'La correction était bonne, mais tu as eu besoin de plusieurs essais pour trouver la ligne.' : 'La bonne correction était la ' + L[b.c] + '.') + ' Regarde la version corrigée.', reveal: () => bReveal(it.i, k) });
};

/* ---------- format 4 : écrire du code ---------- */
const cBl = (c, s, solved) => n => solved ? { t: c.blanks[n].o[c.blanks[n].c], c: 'ok', dis: true } : (s && s.vals[n] != null ? { t: c.blanks[n].o[s.vals[n]], c: 'fill' + (s.act == n ? ' act' : '') } : { t: String(n + 1), c: s && s.act == n ? 'act' : '' });
const cHtml = (i, o) => {
  const c = CODE[i];
  if (!o.solved) st.s = { vals: c.blanks.map(() => null), act: 0 };
  return `<div class="cwrap" data-c="${i}"><div class="card qcard">${o.solved ? '' : header({ k: 'c', i })}<h2 class="qprompt">${o.solved ? E(c.t) : 'Complète le code'}</h2><p class="task">${fmt(c.task)}</p></div>
    ${ide(c.code, { name: 'fonction.c', ctx: c.ctx || '', bl: cBl(c, o.solved ? null : st.s, o.solved) })}
    ${o.solved ? cReveal(i, null) : `<div class="palette"><h4 id="phead"></h4><div class="popts" id="popts"></div><div class="prow"><span class="prog" id="pprog"></span><span class="sp"></span><button class="btn" id="verify" disabled>${st.exam ? 'Valider mes réponses' : 'Vérifier'}</button></div></div>`}</div>`;
};
const cRenderPalette = () => {
  const c = CODE[cur().i], s = st.s, a = s.act, b = c.blanks[a]; if (!$('#popts')) return;
  $('#phead').textContent = `Trou ${a + 1} sur ${c.blanks.length} : choisis la bonne réponse`;
  $('#popts').innerHTML = b.o.map((t, k) => `<button class="popt${s.vals[a] === k ? ' chosen' : ''}" data-k="${k}"><b>${L[k]}</b><span>${E(t)}</span></button>`).join('');
  const n = s.vals.filter(v => v != null).length; $('#pprog').textContent = `${n} sur ${c.blanks.length} remplis`; $('#verify').disabled = n < c.blanks.length;
  $$('.blank').forEach(bt => bt.classList.toggle('act', +bt.dataset.b == a));
};
const setBlank = n => { if (st.done || cur()?.k != 'c') return; st.s.act = n; cRenderPalette(); };
const setOpt = k => {
  if (st.done || cur()?.k != 'c') return; const c = CODE[cur().i], s = st.s, a = s.act; s.vals[a] = k;
  const bt = $(`.blank[data-b="${a}"]`); bt.textContent = c.blanks[a].o[k]; bt.classList.add('fill');
  const nx = s.vals.findIndex((v, j) => v == null && j > a); const any = nx >= 0 ? nx : s.vals.findIndex(v => v == null);
  if (any >= 0) s.act = any; cRenderPalette();
};
const cReveal = (i, vals) => {
  const c = CODE[i];
  const li = c.blanks.map((b, n) => { const mine = vals && vals[n] != null && vals[n] !== b.c; return `<li class="${mine ? 'mine' : 'good'}"><b>${n + 1}</b><s><code>${E(b.o[b.c])}</code></s><span>${mine ? 'Ton choix : <code>' + E(b.o[vals[n]]) + '</code>. ' : ''}${fmt(b.why)}</span></li>`; }).join('');
  return `<div class="card ext" style="margin-top:14px"><h3>Pourquoi</h3><p>${fmt(c.ex)}</p><p class="tip">${ic('bulb')}<span><b>À retenir.</b> ${fmt(c.tip)}</span></p></div><div class="why blwhy-w"><div class="exph">Trou par trou</div><ul class="blwhy">${li}</ul></div>`;
};
const verify = () => {
  const it = cur(); if (!it || it.k != 'c' || st.done) return; const c = CODE[it.i], s = st.s; if (s.vals.some(v => v == null)) return;
  const g = c.blanks.map((b, n) => s.vals[n] === b.c), nOk = g.filter(Boolean).length, ok = nOk == g.length;
  $$('.blank').forEach(bt => { bt.disabled = true; const n = +bt.dataset.b; bt.classList.remove('act'); if (st.exam) return; bt.classList.add(g[n] ? 'ok' : 'bad'); if (!g[n]) bt.insertAdjacentHTML('afterend', `<span class="fixedans">${E(c.blanks[n].o[c.blanks[n].c])}</span>`); });
  $$('.popt').forEach(b => { b.disabled = true; }); $('#verify').disabled = true; if (!st.exam) $('.palette')?.setAttribute('hidden', '');
  settle({ ok, frac: nOk / g.length, ans: s.vals.slice(), at: $('#verify'), good: `${nOk} trou${nOk > 1 ? 'x' : ''} juste${nOk > 1 ? 's' : ''} sur ${g.length}. Les bonnes réponses sont écrites à côté des erreurs.`, reveal: () => cReveal(it.i, s.vals) });
};

/* ---------- événements de séance ---------- */
$('#qz').addEventListener('click', e => {
  const t = e.target; let el;
  if ((el = t.closest('.ans')) && !el.disabled) pickQ(+el.dataset.k);
  else if ((el = t.closest('.topt')) && !el.disabled) pickP(+el.dataset.k);
  else if ((el = t.closest('.ln.pick'))) pickLine(+el.dataset.n);
  else if ((el = t.closest('.fix')) && !el.disabled) pickFix(+el.dataset.k);
  else if ((el = t.closest('.blank')) && !el.disabled) setBlank(+el.dataset.b);
  else if ((el = t.closest('.popt')) && !el.disabled) setOpt(+el.dataset.k);
  else if (t.closest('#verify')) verify();
});
sheet.addEventListener('click', e => { if (e.target.closest('#next')) next(); });
$('#quit').onclick = () => { if (st.log.length && st.log.length < st.items.length && !confirm('Quitter la séance ? Tes réponses déjà données sont gardées.')) return; show('home'); };
document.addEventListener('click', e => {
  const r = e.target.closest('.replay'); if (r) return play(r.closest('.vzw').querySelector('.vz'));
  const c = e.target.closest('.copy'); if (c) { try { navigator.clipboard.writeText(CODES[+c.dataset.cc]).then(() => { c.textContent = 'Copié'; setTimeout(() => { c.textContent = 'Copier'; }, 1400); }, () => {}); } catch (err) {} return; }
  const pc = e.target.closest('.pc'); if (pc) { const el = pc.closest('.player'), S = PL.get(el); if (!S) return; const a = pc.dataset.act;
    if (a == 'auto') plAuto(el, pc.getAttribute('aria-pressed') != 'true'); else { plAuto(el, false); S.scroll = true; plSet(el, a == 'first' ? 0 : a == 'prev' ? S.s - 1 : S.s + 1); } }
});
document.addEventListener('keydown', e => {
  if (st.view != 'quiz' || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
  if (k == 'enter' || k == 'arrowright') { if (st.done) { e.preventDefault(); next(); } else if (cur().k == 'c' && !$('#verify')?.disabled) { e.preventDefault(); verify(); } return; }
  if (!st.done && k.length == 1) { const j = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k); if (j < 0) return; const b = $(`#qz .ans[data-k="${j}"]:not(:disabled), #qz .topt[data-k="${j}"]:not(:disabled), #qz .fix[data-k="${j}"]:not(:disabled), #qz .popt[data-k="${j}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } }
});

/* ---------- bilan ---------- */
const finish = () => {
  clearInterval(clockT); clearInterval(tick);
  const n = st.items.length, got = st.log.length;
  if (got < n) st.items.slice(got).forEach(it => { st.log.push({ ...it, ok: false, pts: 0, ans: null, skip: true }); });
  const good = st.log.filter(l => l.ok).length, pct = good / n, miss = st.log.filter(l => !l.ok);
  if (st.exam) { const b = store.get('qc-exam', null); if (!b || good / n > b.good / b.n) store.set('qc-exam', { good, n }); }
  const msg = pct == 1 ? 'Sans faute. Tout est acquis.' : pct >= .8 ? 'Très solide. Encore quelques points à revoir.' : pct >= .5 ? 'La base est là. Reprends les chapitres en rose.' : 'On reprend calmement, chapitre par chapitre.';
  const bych = {}; st.log.forEach(l => { const c = chOf(l.k, l.i); (bych[c] = bych[c] || { t: 0, g: 0 }).t++; if (l.ok) bych[c].g++; });
  const chs = Object.keys(bych).map(c => ({ c: CHN(+c), ...bych[c] }));
  const bykind = KS.map(k => { const l = st.log.filter(x => x.k == k); return l.length ? { k, t: l.length, g: l.filter(x => x.ok).length } : null; }).filter(Boolean);
  const row = l => `<li><button data-one="${l.k}:${l.i}" class="${l.ok ? '' : 'x'}"><i>${l.ok ? ic('check', 15) : ic('x', 15)}</i><span>${l.k == 'q' ? fmt(ttl(l.k, l.i)) : E(ttl(l.k, l.i))}</span><small>${KD[l.k].tag} · ${E(CHN(chOf(l.k, l.i)))}</small>${ic('chev', 18)}</button></li>`;
  $('#end').innerHTML = `<div class="band top"><div class="wrap endg">
      <div class="big"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="rv" cx="60" cy="60" r="54"/></svg><div><b id="endn">0</b><span>sur ${n}</span></div></div>
      <div><h1>${st.exam && got < n ? 'Temps écoulé. ' : ''}${msg}</h1><div class="stats"><div class="stat"><b>${st.exam ? Math.round(pct * 100) + ' %' : fmtN(st.score)}</b><span>${st.exam ? 'de réussite' : 'points'}</span></div><div class="stat"><b>${st.exam ? good : st.top}</b><span>${st.exam ? 'bonnes réponses' : 'meilleure série'}</span></div><div class="stat"><b>${miss.length}</b><span>à retravailler</span></div></div>
      <div class="cta">${miss.length ? '<button class="btn" id="redo">Refaire mes erreurs' + ic('arrow', 18) + '</button>' : ''}<button class="btn ${miss.length ? 'ghost' : ''}" id="again">${st.exam ? 'Un autre examen' : 'Recommencer'}</button></div></div></div></div>
    <div class="band"><div class="wrap narrow"><h2>Par format</h2><div class="card bars">${bykind.map(c => `<div class="bar"><span>${KD[c.k].tag}</span><i><u data-w="${Math.round(c.g / c.t * 100)}" style="background:${c.g < c.t ? 'var(--pk)' : KD[c.k].col}"></u></i><em>${c.g} / ${c.t}</em></div>`).join('')}</div>
    <h2 style="margin-top:34px">Par chapitre</h2><div class="card bars">${chs.map(c => `<div class="bar"><span>${c.c}</span><i><u data-w="${Math.round(c.g / c.t * 100)}" style="${c.g < c.t ? 'background:var(--pk)' : ''}"></u></i><em>${c.g} / ${c.t}</em></div>`).join('')}</div>
    ${miss.length ? `<h2 style="margin-top:34px">À revoir</h2><p class="sub">Touche un exercice pour relire sa correction complète.</p><ul class="endlist">${miss.map(row).join('')}</ul>` : ''}
    ${st.exam && good ? `<h2 style="margin-top:34px">Ce que tu as réussi</h2><ul class="endlist">${st.log.filter(l => l.ok).map(row).join('')}</ul>` : ''}</div></div>`;
  show('end'); st.missed = miss.map(m => ({ k: m.k, i: m.i }));
  requestAnimationFrame(() => requestAnimationFrame(() => { $('#end .rv').style.strokeDashoffset = 339.3 * (1 - pct); $$('#end .bar u').forEach(u => { u.style.width = Math.max(+u.dataset.w, 3) + '%'; }); }));
  roll($('#endn'), 0, good);
  if (pct >= .8) [0, 300, 600].forEach((d, k) => setTimeout(() => burst(innerWidth * (.25 + k * .25), innerHeight * .35, ''), d + 500));
};
$('#end').addEventListener('click', e => {
  if (e.target.closest('#redo')) start(st.missed.slice(), { label: 'Mes erreurs' });
  if (e.target.closest('#again')) st.again();
  const m = e.target.closest('[data-one]'); if (m) { const [k, i] = m.dataset.one.split(':'); openOne(k, +i); }
});

/* ---------- une correction seule, et la révision complète ---------- */
const reviewHTML = (k, i) => {
  const meta = `<div class="qmeta"><span class="chip kindchip" style="--ac:${KD[k].col}">${KD[k].tag}</span><span class="chip">${E(CHN(chOf(k, i)))}</span></div>`;
  if (k == 'q') return `<article class="rc" id="r-q-${i}" style="--ac:${KD.q.col}">${meta}<div class="stage">${qHtml(i, { solved: true })}</div><div class="exp">${qReveal(i, null, [0, 1, 2, 3])}</div></article>`;
  const h = { p: pHtml, b: bHtml, c: cHtml }[k](i, { solved: true });
  return `<article class="rc" id="r-${k}-${i}" style="--ac:${KD[k].col};--act:${k == 'p' ? 'light-dark(#0a6aa8,#7cc9ff)' : k == 'b' ? 'light-dark(#a14a00,#ffb066)' : 'light-dark(#5b2fd1,#b9a0ff)'};--acb:${k == 'p' ? 'light-dark(#dcf0ff,#0c3550)' : k == 'b' ? 'light-dark(#ffeedb,#4a2a0a)' : 'light-dark(#ece5ff,#2a1b5c)'}">${meta}<div class="stage">${h}</div></article>`;
};
const openOne = (k, i) => {
  $('#oneback').innerHTML = ic('back', 18) + (st.view == 'end' ? 'Retour au bilan' : 'Retour');
  $('#onebody').innerHTML = reviewHTML(k, i); show('one'); playAll('#onebody'); startPlayers('#onebody', false);
};
$('#oneback').onclick = () => { show(st.prev == 'one' ? 'rev' : st.prev); };
const rv = { k: 'all', ch: -1, text: '', n: 20 };
const rvItems = () => { const t = rv.text.trim().toLowerCase(); return ALLI.filter(it => (rv.k == 'all' || (rv.k == 'err' ? isKO(it) : it.k == rv.k)) && (rv.ch < 0 || chOf(it.k, it.i) == rv.ch) && (!t || (ttl(it.k, it.i) + ' ' + (KD[it.k].arr[it.i].ex || '') + ' ' + CHN(chOf(it.k, it.i))).toLowerCase().includes(t))); };
const drawRev = () => {
  const items = rvItems();
  $('#kfilters').innerHTML = [['all', 'Tout (' + ALLI.length + ')'], ...KS.map(k => [k, KD[k].tag + ' (' + ALLI.filter(it => it.k == k).length + ')']), ['err', 'Mes erreurs (' + ALLI.filter(isKO).length + ')']].map(a => `<button data-k="${a[0]}" aria-pressed="${rv.k == a[0]}">${a[1]}</button>`).join('');
  $('#filters').innerHTML = `<button data-ch="-1" aria-pressed="${rv.ch < 0}">Tous les chapitres</button>` + CH.map((c, i) => `<button data-ch="${i}" aria-pressed="${rv.ch == i}">${c}</button>`).join('');
  $('#revsub').textContent = `${items.length} exercice${items.length > 1 ? 's' : ''} avec la correction, l’animation, le code et la raison pour laquelle chaque autre réponse est fausse.`;
  $('#revlist').innerHTML = items.slice(0, rv.n).map(it => reviewHTML(it.k, it.i)).join('') + (items.length > rv.n ? `<div class="more"><button class="btn ghost" id="more">Afficher la suite (${items.length - rv.n})</button></div>` : '') + (items.length ? '' : '<p class="sub" style="margin-top:30px">Aucun exercice ne correspond. Essaie un autre mot ou un autre filtre.</p>');
  lazyAll('#revlist'); startPlayers('#revlist', false);
};
const openRev = (o = {}) => { Object.assign(rv, { k: 'all', ch: -1, text: '', n: 20 }, o); $('#search').value = rv.text; drawRev(); if (st.view != 'rev') show('rev'); else scrollTo(0, 0); };
$('#kfilters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { rv.k = b.dataset.k; rv.n = 20; drawRev(); } });
$('#filters').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { rv.ch = +b.dataset.ch; rv.n = 20; drawRev(); } });
$('#revlist').addEventListener('click', e => { if (e.target.closest('#more')) { rv.n += 20; drawRev(); } });
let sT; $('#search').addEventListener('input', e => { clearTimeout(sT); sT = setTimeout(() => { rv.text = e.target.value; rv.n = 20; drawRev(); }, 250); });

/* ---------- mode cours ---------- */
const openCourse = () => {
  $('#crs').innerHTML = CH.map((c, i) => { const k = COURSE[i], its = inCh(i), g = its.filter(isOK).length; return `<button class="ch" data-ch="${i}" style="--d:${Math.min(i, 11) * .03}s"><span class="ringc"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18" style="stroke-dashoffset:${113.1 * (1 - g / Math.max(its.length, 1))}"/></svg><b>${String(i + 1).padStart(2, '0')}</b></span><span class="chn">${c}</span><small>${k ? k.secs.length + ' parties · ' : ''}${g} sur ${its.length} maîtrisés</small><span class="go">${ic('chev', 18)}</span></button>`; }).join('');
  show('course');
};
const openLesson = ch => {
  const k = COURSE[ch]; if (!k) return;
  const kinds = KS.map(x => { const n = inCh(ch, x).length; return n ? `<button class="btn" style="--ac:${KD[x].col}" data-t="${x}">${KD[x].n} (${n})</button>` : ''; }).join('');
  $('#lessonbody').innerHTML = `<button class="crumb" id="lback">${ic('back', 18)}Tous les chapitres</button>
    <div class="lh"><span class="chip">Chapitre ${ch + 1} sur ${CH.length}</span></div><h1 style="margin-top:8px">${E(CH[ch])}</h1><p class="intro">${fmt(k.intro)}</p>
    ${k.secs.map((s, n) => `<section class="lsec" style="animation-delay:${n * .08}s"><h3><b>${n + 1}</b>${E(s.h)}</h3><p>${fmt(s.p)}</p>${s.code ? cardCode(s.code) : ''}${s.v ? `<figure class="card vzw"><figcaption>En animation<button class="replay">${ic('replay', 15)}Rejouer</button></figcaption>${vzf(s.v)}</figure>` : ''}</section>`).join('')}
    <div class="card recap"><h3>À retenir</h3><ul>${k.recap.map(r => `<li>${fmt(r)}</li>`).join('')}</ul></div>
    <h2 style="margin-top:32px;font-size:22px">Maintenant, entraîne-toi</h2><div class="nextrow">${kinds}<button class="btn ghost" data-t="cards">${ic('cards', 18)}Flashcards</button></div>
    <div class="nextrow">${ch > 0 ? `<button class="btn ghost" data-t="prev">${ic('back', 18)}Chapitre précédent</button>` : ''}${ch < CH.length - 1 && COURSE[ch + 1] ? `<button class="btn ghost" data-t="nextch">Chapitre suivant${ic('arrow', 18)}</button>` : ''}</div>`;
  $('#lessonbody').dataset.ch = ch; show('lesson'); lazyAll('#lessonbody');
};
$('#lessonbody').addEventListener('click', e => {
  const ch = +$('#lessonbody').dataset.ch;
  if (e.target.closest('#lback')) return openCourse();
  const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
  if (t == 'cards') openCards(ch); else if (t == 'prev') openLesson(ch - 1); else if (t == 'nextch') openLesson(ch + 1); else start(inCh(ch, t), { label: CH[ch] });
});
$('#crs').addEventListener('click', e => { const b = e.target.closest('.ch'); if (b) openLesson(+b.dataset.ch); });

/* ---------- flashcards ---------- */
const DECK = []; CH.forEach((c, ch) => { (COURSE[ch]?.cards || []).forEach((cd, n) => DECK.push({ id: 'c' + ch + '-' + n, ch, f: fmt(cd[0]), b: fmt(cd[1]), src: 'Cours' })); });
Q.forEach((q, i) => q.ch !== RVCH && DECK.push({ id: 'q' + i, ch: q.ch, f: fmt(q.q), b: `<strong>${fmt(q.a[q.c])}</strong><span style="font-size:15px;color:var(--mu)">${fmt(q.tip)}</span>`, src: 'QCM' }));
const fc = { ch: -1, mode: 'all', deck: [], pos: 0, flip: false };
const fcBuild = () => {
  let d = DECK.filter(c => (fc.ch < 0 || c.ch == fc.ch) && (fc.mode == 'all' || fcs[c.id] !== 1));
  const rank = c => fcs[c.id] === 0 ? 0 : fcs[c.id] === 1 ? 2 : 1; d = shuffle(d.slice()).sort((a, b) => rank(a) - rank(b)); fc.deck = d; fc.pos = 0; fc.flip = false;
};
const fcDraw = () => {
  const d = fc.deck, c = d[fc.pos], known = d.filter(x => fcs[x.id] === 1).length;
  if (!d.length) { $('#fcbody').innerHTML = '<p class="sub" style="margin-top:28px">Aucune carte à afficher avec ces filtres. Change de chapitre ou choisis « Toutes les cartes ».</p>'; return; }
  if (!c) { $('#fcbody').innerHTML = `<div class="card" style="margin-top:20px;padding:28px;text-align:center"><h2>Paquet terminé</h2><p class="sub">${known} carte${known > 1 ? 's' : ''} sur ${d.length} sues. Les autres reviendront en premier au prochain tour.</p><div class="nextrow" style="justify-content:center"><button class="btn" id="fcagain">Un nouveau tour</button></div></div>`; return; }
  $('#fcbody').innerHTML = `<div class="fcprog"><i style="width:${known / d.length * 100}%"></i></div><div class="fcinfo"><span>Carte ${fc.pos + 1} sur ${d.length}</span><span>${known} sues</span></div>
    <div class="fcw"><button class="fc${fc.flip ? ' flip' : ''}" id="fcard" aria-label="Retourner la carte"><div><small>${E(CH[c.ch])} · ${c.src}</small><span class="t">${c.f}</span><span class="hint">Touche pour voir la réponse</span></div><div class="back"><small>Réponse</small><span class="t">${c.b}</span></div></button></div>
    <div class="fcact"><button class="btn again" data-r="0">À revoir</button><button class="btn know" data-r="1">Je sais</button></div>`;
};
const openCards = (ch = -1) => {
  $('#fcch').innerHTML = `<option value="-1">Tous les chapitres</option>` + CH.map((c, i) => `<option value="${i}">${i + 1}. ${E(c)}</option>`).join('');
  fc.ch = ch; $('#fcch').value = ch; fc.mode = 'all'; $('#fcmode').value = 'all'; fcBuild(); fcDraw(); show('cards');
};
$('#fcch').onchange = e => { fc.ch = +e.target.value; fcBuild(); fcDraw(); };
$('#fcmode').onchange = e => { fc.mode = e.target.value; fcBuild(); fcDraw(); };
$('#fcshuf').onclick = () => { fc.deck = shuffle(fc.deck); fc.pos = 0; fc.flip = false; fcDraw(); };
$('#fcbody').addEventListener('click', e => {
  if (e.target.closest('#fcagain')) { fcBuild(); return fcDraw(); }
  const r = e.target.closest('[data-r]'); if (r) { fcs[fc.deck[fc.pos].id] = +r.dataset.r; store.set('qc-fc', fcs); fc.pos++; fc.flip = false; return fcDraw(); }
  if (e.target.closest('#fcard')) { fc.flip = !fc.flip; $('#fcard').classList.toggle('flip', fc.flip); }
});
document.addEventListener('keydown', e => { if (st.view != 'cards' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key == ' ' && fc.deck[fc.pos]) { e.preventDefault(); fc.flip = !fc.flip; $('#fcard')?.classList.toggle('flip', fc.flip); } });

/* ---------- fiche mémo ---------- */
const drawMemo = () => {
  const ch = +$('#memoch').value;
  $('#memobody').innerHTML = CH.map((c, i) => (ch >= 0 && ch != i) || !COURSE[i] ? '' : `<section class="card mcard"><h3><b>${i + 1}</b>${E(c)}</h3><ul>${COURSE[i].recap.map(r => `<li>${fmt(r)}</li>`).join('')}</ul></section>`).join('');
};
const openMemo = () => { $('#memoch').innerHTML = `<option value="-1">Tous les chapitres</option>` + CH.map((c, i) => `<option value="${i}">${i + 1}. ${E(c)}</option>`).join(''); drawMemo(); show('memo'); };
$('#memoch').onchange = drawMemo;
$('#memocopy').onclick = e => {
  const ch = +$('#memoch').value, txt = CH.map((c, i) => (ch >= 0 && ch != i) || !COURSE[i] ? '' : `${c.toUpperCase()}\n` + COURSE[i].recap.map(r => '- ' + r.replace(/\[\[(.+?)\]\](?!\])/g, '$1')).join('\n')).filter(Boolean).join('\n\n');
  const b = e.currentTarget; try { navigator.clipboard.writeText(txt).then(() => { b.textContent = 'Copié'; setTimeout(() => { b.textContent = 'Copier le texte'; }, 1500); }, () => {}); } catch (err) {}
};

/* ---------- accueil : actions ---------- */
$('#modes').addEventListener('click', e => { const b = e.target.closest('.mode'); if (b) start(ALLI.filter(it => it.k == b.dataset.k), { label: KD[b.dataset.k].n }); });
$('#errs').onclick = () => start(shuffle(ALLI.filter(isKO)), { label: 'Mes erreurs' });
$('#tools').addEventListener('click', e => { const b = e.target.closest('.tool'); if (!b) return; const t = b.dataset.t; if (t == 'course') openCourse(); else if (t == 'cards') openCards(-1); else if (t == 'memo') openMemo(); else startExam(); });
$('#chs').addEventListener('click', e => { const b = e.target.closest('.ch'); if (b) openPick(+b.dataset.ch); });
dock.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const g = b.dataset.go; if (g == 'home') show('home'); else if (g == 'rev') openRev(); else if (g == 'course') openCourse(); else if (g == 'cards') openCards(-1); else if (g == 'review') openReview(); else openMemo(); });
/* ---------- review ---------- */
/* ---------- review d'un dépôt : analyse, code ligne par ligne, questions d'oral ---------- */
const RVT = [['apercu', 'Aperçu'], ['equipe', 'Équipe et commits'], ['code', 'Le code'], ['deco', 'Ligne par ligne'], ['flux', 'Fonctionnement'], ['oral', 'Questions d’oral'], ['todo', 'À améliorer']];
let RV = null;
const rvs = { tab: 'apercu', cat: 'Toutes', mode: 'list', cur: 0, deck: [], open: {}, shown: false, seen: {}, url: '', busy: false, err: '', stat: '', paste: [], pname: 'main.c', ptext: '', skey: 'qc-rv' };
const dx = { file: null, mode: 'read', open: {}, scope: 'file', deck: [], cur: 0, phase: 0, pick: null, opts: [], dkey: '', seen: {} };
const rvQ = () => Q.map((q, i) => q.ch === RVCH ? { k: 'q', i } : null).filter(Boolean);
const whoCls = w => { const i = RV && RV.names ? RV.names.indexOf(w) : -1; return ['z', 'h', 'pc2', 'pc3', 'pc4', 'pc5'][i < 0 || i > 5 ? 5 : i]; };

/* ---------- préparation des données (revue fixe ou générée) ---------- */
const rvCalls = d => {
  const fl = []; const defined = new Map();
  Object.keys(d.src || {}).filter(f => /\.(c|h)$/.test(f)).forEach(f => { const r = window.parseCFile(d.src[f], /\.h$/.test(f)); r.fns.forEach(fn => { fl.push({ ...fn, file: f }); if (!defined.has(fn.name)) defined.set(fn.name, f); }); });
  const who = f => { const x = (d.files || []).find(y => y.f === f); return x ? x.who : ''; };
  return fl.map(fn => ({ fn: fn.name, file: fn.file, who: who(fn.file), desc: fn.doc && fn.doc.desc || '', len: fn.len, calls: fn.calls.filter(c => defined.has(c) && c !== fn.name), ext: fn.calls.filter(c => !defined.has(c)) }));
};
const rvLines = (d, f) => {
  if (!d.lx[f]) {
    const L = window.explainC(d.src[f], f, { fns: d.fns });
    const ov = (d.ann && d.ann[f]) || {};
    L.forEach(o => { const x = ov[o.n]; if (x) { Object.assign(o, x); if (x.what || x.gist) o.train = true; } });
    d.lx[f] = L;
  }
  return d.lx[f];
};
const rvPrep = d => {
  if (d.prepped) return d; d.prepped = true;
  d.team = d.team || []; d.files = d.files || []; d.src = d.src || {}; d.qa = (d.qa || []).slice(); d.good = d.good || []; d.todo = d.todo || []; d.timeline = d.timeline || [];
  d.names = d.team.map(t => t.name);
  d.split = (d.split || []).map(s => typeof s[2] === 'number' ? [s[0], s[1] + s[2], s[1] > 0 ? d.names[0] : d.names[1]] : s);
  if (!d.calls) d.calls = rvCalls(d);
  d.fns = {}; d.calls.forEach(c => { if (!d.fns[c.fn]) d.fns[c.fn] = { file: c.file, desc: c.desc }; });
  d.cfiles = Object.keys(d.src).filter(f => /\.(c|h)$/.test(f));
  d.lx = {};
  const seenQ = new Set(d.qa.map(q => q[1])); let added = 0;
  d.cfiles.forEach(f => rvLines(d, f).forEach(o => { if (o.trap && o.train && o.kind !== 'comment' && added < 26 && !seenQ.has(o.trap[0])) { seenQ.add(o.trap[0]); d.qa.push(['Pièges', o.trap[0] + ' (ligne ' + o.n + ' de ' + f + ')', o.trap[1]]); added++; } }));
  d.skey = d.static ? 'qc-rv' : 'qc-rv:' + d.repo;
  return d;
};
const rvMainFile = () => { const c = RV.cfiles.filter(f => /\.c$/.test(f) && !/(^|\/)(tests?|main)[^/]*$/i.test(f)); const pool = c.length ? c : RV.cfiles.filter(f => /\.c$/.test(f)); const rn = (RV.repo || '').toLowerCase(); const named = pool.find(f => { const b = f.replace(/\.c$/, '').replace(/^_+/, '').toLowerCase(); return b.length > 2 && rn.includes(b); }); if (named) return named; const best = pool.sort((x, y) => (RV.calls.filter(k => k.file == y).length) - (RV.calls.filter(k => k.file == x).length) || RV.src[y].length - RV.src[x].length)[0]; return best || RV.cfiles[0] || null; };
const rvSet = d => {
  RV = rvPrep(d); rvs.tab = 'apercu'; rvs.cat = 'Toutes'; rvs.deck = []; rvs.open = {}; rvs.shown = false; rvs.mode = 'list'; rvs.cur = 0;
  rvs.seen = store.get(RV.skey, {}); dx.seen = store.get(RV.skey + '-l', {}); dx.file = rvMainFile(); dx.open = {}; dx.dkey = ''; dx.mode = 'read'; dx.scope = 'file';
};

/* ---------- écrans ---------- */
const rvHead = () => RV.nogit ? '<span class="rvlead">Code collé dans cette page. Rien n’est envoyé nulle part.</span>' : RV.generated ? `<span class="rvlead">Analyse automatique faite dans ton navigateur à partir de <a href="${E(RV.url)}" target="_blank" rel="noopener">${E(RV.repo)}</a>, ${E(RV.snap)}. Rien n’est modifié dans le dépôt et rien n’est envoyé ailleurs.</span>` : `<span class="rvlead">Contenu tiré du dépôt <a href="${E(RV.url)}" target="_blank" rel="noopener">${E(RV.repo)}</a>, ${E(RV.snap)}. Rien n’a été modifié dans le dépôt.</span>`;
const rvHome = () => {
  const hosted = /claude/i.test(location.hostname);
  const mine = window.REVIEW ? `<button class="card rvmine" data-a="mine">${ic('git', 26)}<span><b>Ma review : ${E(window.REVIEW.repo.split('/')[1])}</b><small>Ton dépôt en duo, déjà analysé : équipe, code ligne par ligne, questions d’oral.</small></span>${ic('chev', 20)}</button>` : '';
  const files = rvs.paste.map((p, i) => `<span class="chip">${E(p.name)}<button data-prm="${i}" aria-label="Retirer ${E(p.name)}" type="button">×</button></span>`).join('');
  return `${mine}<div class="card rvcard rvform"><h2>Analyser un dépôt GitHub</h2>
    <p>Colle le lien de ton projet (le lien du dépôt, ou celui que tu utilises avec <code>git clone</code>). L’appli lit les commits et le code, puis prépare la même review : qui a fait quoi, le code ligne par ligne, les questions d’oral et les points à améliorer. Elle ne modifie rien.</p>
    <label class="flab" for="rvurl">Lien du dépôt</label>
    <div class="frow"><input id="rvurl" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://github.com/pseudo/mon-projet.git" value="${E(rvs.url)}"><button class="btn" data-a="analyze"${rvs.busy ? ' disabled' : ''}>${rvs.busy ? 'Analyse…' : 'Analyser'}</button></div>
    <p class="fstat" id="rvstat" aria-live="polite">${rvs.busy ? E(rvs.stat) : ''}</p>
    ${rvs.err ? `<div class="ferr" role="alert">${fmt(rvs.err)}${hosted && rvs.url ? `<p><a class="btn linkb" target="_blank" rel="noopener" href="${E(PAGES + '?repo=' + encodeURIComponent(rvs.url))}">Ouvrir la version qui marche avec ce lien</a></p>` : ''}</div>` : ''}
    <p class="rvnote">Le dépôt doit être public. Chaque personne met son propre lien : personne ne voit la review des autres.${hosted ? ' <b>Cette page est hébergée par claude.ai, qui interdit d’aller lire GitHub.</b> Pour analyser un lien, ouvre <a target="_blank" rel="noopener" href="'+PAGES+'">la version GitHub Pages du quiz</a> (aucune limite d’élèves), ou utilise « Coller du code » ci-dessous.' : ''}</p></div>
  <div class="card rvcard rvform"><h2>Ou coller du code</h2>
    <p>Ça marche partout, sans connexion à GitHub. Colle un fichier C à la fois, puis « Décortiquer » : tu obtiens la lecture ligne par ligne et les questions d’oral.</p>
    <label class="flab" for="pname">Nom du fichier</label><input id="pname" class="fin" type="text" autocomplete="off" spellcheck="false" value="${E(rvs.pname)}" placeholder="main.c">
    <label class="flab" for="ptext">Code</label><textarea id="ptext" class="ftext" rows="9" spellcheck="false" placeholder="#include &quot;main.h&quot;&#10;&#10;int main(void)&#10;{&#10;    return (0);&#10;}">${E(rvs.ptext)}</textarea>
    ${files ? `<div class="pfiles">${files}</div>` : ''}
    <div class="nextrow"><button class="btn ghost" data-a="padd">Ajouter ce fichier, en coller un autre</button><button class="btn" data-a="pgo">Décortiquer</button></div></div>`;
};
const rvApercu = () => `<p class="sub" style="margin:0 0 12px">${rvHead()}</p>
  <div class="card rvcard"><h2>${RV.nogit ? 'Ce que tu as collé' : 'En quelques phrases'}</h2>${RV.pitch.map(p => `<p>${fmt(p)}</p>`).join('')}</div>
  <div class="rvfacts">${RV.facts.map(f => `<div><b>${E(f[0])}</b><span>${E(f[1])}</span></div>`).join('')}</div>
  <div class="nextrow" style="margin-top:18px">${RV.cfiles.length ? `<button class="btn" data-a="deco">${ic('bolt', 18)}Code ligne par ligne</button>` : ''}${rvQ().length && RV.static ? `<button class="btn ghost" data-a="quiz">S’entraîner : ${rvQ().length} QCM</button>` : ''}<button class="btn ghost" data-a="oral">Questions d’oral</button>${RV.team.length ? '<button class="btn ghost" data-a="team">Qui a fait quoi</button>' : ''}</div>
  ${RV.good.length ? `<h2 class="rvh">Ce qui marche</h2><ul class="rvlist good">${RV.good.map(g => `<li>${fmt(g)}</li>`).join('')}</ul>` : ''}`;
const rvEquipe = () => {
  const person = p => `<div class="card rvperson ${whoCls(p.name)}"><div class="ph2"><span class="avatar">${E(p.name[0].toUpperCase())}</span><div><h3>${E(p.name)}</h3><small>GitHub : ${E(p.gh)}</small></div></div>
    <div class="mini"><div><b>${p.commits}</b><span>commits</span></div><div><b>${p.own}</b><span>de contenu</span></div><div><b>${p.merges}</b><span>merges</span></div><div><b>${p.clines}</b><span>lignes de C</span></div></div>
    <ul class="rvlist">${p.did.map(d => `<li>${fmt(d)}</li>`).join('')}</ul></div>`;
  const tot = RV.team.reduce((s, t) => s + t.clines, 0) || 1, mx = Math.max(1, ...RV.split.map(s => s[1]));
  return `<p class="sub" style="margin:0 0 12px">${rvHead()}</p><div class="rvpair">${RV.team.map(person).join('')}</div>
  <p class="rvnote">${fmt(RV.teamnote)}</p>
  <h2 class="rvh">Qui a écrit quels fichiers</h2><div class="card bars">
    <div class="rvleg">${RV.team.map(t => `<span><u class="${whoCls(t.name)}"></u>${E(t.name)}</span>`).join('')}</div>
    ${RV.split.map(s => `<div class="bar"><span>${E(s[0])} <small style="color:var(--mu)">${E(s[2])}</small></span><i><u class="${whoCls(s[2])}" style="width:${Math.max(s[1] / mx * 100, 3)}%"></u></i><em>${s[1]} lignes</em></div>`).join('')}</div>
  <p class="rvnote">Lignes de code par personne (auteur principal de chaque fichier) : ${RV.team.map(t => `${E(t.name)} ${t.clines} (${Math.round(t.clines / tot * 100)} %)`).join(', ')}.</p>
  <h2 class="rvh">Comment on travaille avec Git</h2><div class="card rvcard"><p>${fmt(RV.branches)}</p></div>
  <h2 class="rvh">Les commits dans l’ordre</h2><ol class="tl">${RV.timeline.map(t => `<li class="${whoCls(t[1])}"><i></i><div><small>${E(t[0])} · <b>${E(t[1])}</b> · <code>${E(t[3])}</code></small><span>${fmt(t[2])}</span></div></li>`).join('')}</ol>`;
};
const rvCode = () => `<p class="sub" style="margin:0 0 12px">Le code du dépôt, avec de quoi expliquer chaque fichier.</p>` + RV.files.map(f => `<section class="card rvfile"><div class="rvfh"><h3>${E(f.f)}</h3>${f.who ? `<span class="who ${whoCls(f.who)}">${E(f.who)}</span>` : ''}<span class="chip">${f.n} lignes</span></div><p>${fmt(f.role)}</p>${RV.src[f.f] ? ide(RV.src[f.f], { name: f.f, copy: true }) : ''}${RV.cfiles.includes(f.f) ? `<div class="nextrow" style="margin-top:12px"><button class="btn ghost" data-dfile="${E(f.f)}">Expliquer ligne par ligne</button></div>` : ''}<div class="kicker" style="margin-top:14px">À savoir expliquer</div><ul class="rvlist">${f.pts.map(p => `<li>${fmt(p)}</li>`).join('')}</ul></section>`).join('');

/* ----- ligne par ligne ----- */
const dpanel = o => `<div class="dpanel">
  <div class="dsec"><div class="kicker">Ce que fait cette ligne</div><p>${fmt(o.what)}</p>${o.note ? `<p class="dnote"><b>Dans ton projet :</b> ${fmt(o.note)}</p>` : ''}</div>
  ${o.say ? `<div class="dsec"><div class="kicker">À dire à l’oral</div><p class="dsay">« ${fmt(o.say)} »</p></div>` : ''}
  ${o.parts.length ? `<div class="dsec"><div class="kicker">Dans cette ligne</div><ul class="rvlist">${o.parts.map(p => `<li>${fmt(p)}</li>`).join('')}</ul></div>` : ''}
  ${o.vars.length ? `<div class="dsec"><div class="kicker">Les variables : ce que c’est, ce qu’il peut y avoir dedans</div><div class="dvars">${o.vars.map(v => `<div class="dv"><div class="dvh"><code>${E(v.n)}</code><span class="chip">${E(v.t)}</span><small>${E(v.kind)}</small></div><p><b>Rôle :</b> ${fmt(v.role)}</p><p><b>Peut contenir :</b> ${fmt(v.inside)}</p></div>`).join('')}</div></div>` : ''}
  ${o.change.length ? `<div class="dsec"><div class="kicker">Et si on change quelque chose ?</div><ul class="dchg">${o.change.map(c => `<li><b>${fmt(c[0])}</b><span>${fmt(c[1])}</span></li>`).join('')}</ul></div>` : ''}
  ${o.trap ? `<div class="dsec dtrap"><div class="kicker">Question piège</div><p><b>${fmt(o.trap[0])}</b></p><p>${fmt(o.trap[1])}</p></div>` : ''}</div>`;
const dxTrain = f => RV.cfiles.filter(x => dx.scope === 'all' || x === f).flatMap(x => { const L = rvLines(RV, x).filter(o => o.train && o.kind !== 'comment'); const keep = L.length > 24 ? L.filter((o, i) => i % Math.ceil(L.length / 14) === 0) : L; return keep.map(o => x + '#' + o.n); });
const dxLine = key => { const k = key.lastIndexOf('#'), f = key.slice(0, k), n = +key.slice(k + 1); return { f, o: rvLines(RV, f)[n - 1] }; };
const dxBuild = () => {
  const dk = dx.scope + '|' + dx.file; if (dx.dkey == dk && dx.deck.length) return;
  dx.dkey = dk; dx.deck = shuffle(dxTrain(dx.file)); dx.cur = 0; dx.phase = 0; dx.pick = null; dx.opts = [];
};
const dxOpts = key => {
  const { f, o } = dxLine(key), pool = []; RV.cfiles.forEach(x => rvLines(RV, x).forEach(l => { if (l.train && l.kind !== 'comment' && l.gist && l.gist !== o.gist && l.kind !== o.kind) pool.push(l.gist); }));
  if (pool.length < 3) RV.cfiles.forEach(x => rvLines(RV, x).forEach(l => { if (l.train && l.gist && l.gist !== o.gist) pool.push(l.gist); }));
  const uniq = [...new Set(pool)], d = shuffle(uniq).slice(0, 3);
  return shuffle([{ t: o.gist, ok: true }, ...d.map(t => ({ t, ok: false }))]);
};
const rvDeco = () => {
  if (!RV.cfiles.length) return `<p class="sub">L’explication ligne par ligne marche pour les fichiers C (.c et .h). Aucun n’a été trouvé : colle du code ou analyse un dépôt en C.</p>`;
  const f = dx.file, chips = RV.cfiles.map(x => `<button data-df="${E(x)}" aria-pressed="${x == f}">${E(x)}</button>`).join('');
  const head = `<p class="sub" style="margin:0 0 10px">Chaque ligne du code, expliquée : ce qu’elle fait, ce que contiennent les variables, ce qu’on peut changer, et la question piège qu’on peut te poser. Pour que la personne qui te questionne voie que c’est bien toi qui as écrit ce code.</p>
    <div class="deckbar" style="margin-top:0"><div class="filters" id="dxfiles">${chips}</div></div>
    <div class="rvtool"><div class="filters"><button data-dm="read" aria-pressed="${dx.mode == 'read'}">Lire</button><button data-dm="train" aria-pressed="${dx.mode == 'train'}">S’entraîner</button></div>${dx.mode == 'read' ? '<span class="filters"><button data-dall="1">Tout ouvrir</button><button data-dall="0">Tout fermer</button></span>' : `<div class="filters"><button data-ds="file" aria-pressed="${dx.scope == 'file'}">Ce fichier</button><button data-ds="all" aria-pressed="${dx.scope == 'all'}">Tous les fichiers</button></div>`}</div>`;
  if (dx.mode == 'read') {
    const L = rvLines(RV, f);
    return head + `<p class="rvnote" style="margin-top:8px">Touche une ligne pour voir l’explication complète. Les lignes en rose sont celles où l’on te posera le plus de questions.</p><div class="dcode" role="list">${L.map(o => o.kind == 'blank' ? '<div class="dgap"></div>' : `<div class="dl k-${o.kind}${o.trap ? ' hastrap' : ''}" role="listitem"><button class="dln" data-dl="${o.n}" aria-expanded="${!!dx.open[f + '#' + o.n]}"><b>${o.n}</b><span>${hl(o.code) || ' '}</span></button>${dx.open[f + '#' + o.n] ? dpanel(o) : ''}</div>`).join('')}</div>`;
  }
  dxBuild();
  const got = dx.deck.filter(k => dx.seen[k] === 1).length;
  if (!dx.deck.length) return head + '<p class="sub">Pas assez de lignes à travailler ici : choisis un autre fichier.</p>';
  const key = dx.deck[dx.cur], { f: ff, o } = dxLine(key), all = rvLines(RV, ff);
  if (!dx.opts.length) dx.opts = dxOpts(key);
  const ctx = all.slice(Math.max(0, o.n - 4), Math.min(all.length, o.n + 3)).map(l => `<div class="ln${l.n == o.n ? ' tgt' : ''}"><b>${l.n}</b><span>${hl(l.code) || ' '}</span></div>`).join('');
  const q = `<div class="card rvone dtrain"><div class="fcinfo" style="margin:0 0 10px"><span>Ligne ${dx.cur + 1} sur ${dx.deck.length}</span><span class="chip">${E(ff)}</span><span class="rvcount">${got} maîtrisées</span></div>
    <div class="ide"><div class="cbar"><i></i><i></i><i></i><span>${E(ff)}</span></div><div class="src">${ctx}</div></div><h2 style="margin-top:14px">Que fait la ligne ${o.n} ?</h2>`;
  if (dx.phase == 0) return head + q + `<div class="dopts">${dx.opts.map((p, i) => `<button class="dopt" data-do="${i}"><b>${'ABCD'[i]}</b><span>${fmt(p.t)}</span></button>`).join('')}</div><div class="nextrow" style="margin-top:12px"><button class="btn ghost" data-dshow="1">Je réponds à voix haute, voir l’explication</button></div></div>`;
  const right = dx.pick != null && dx.opts[dx.pick].ok;
  return head + q.replace('<h2', '<h2 hidden') + `<div class="dopts">${dx.opts.map((p, i) => `<div class="dopt ${p.ok ? 'ok' : i == dx.pick ? 'bad' : ''}"><b>${'ABCD'[i]}</b><span>${fmt(p.t)}</span></div>`).join('')}</div>
    ${dx.pick != null ? `<p class="dres ${right ? 'ok' : 'bad'}">${right ? 'Bien vu.' : 'Pas tout à fait.'} Voici l’explication complète :</p>` : '<p class="dres">Compare avec ce que tu as dit à voix haute :</p>'}${dpanel(o)}
    <div class="rvrate"><button class="btn ghost" data-dr="0">À revoir</button><button class="btn" data-dr="1">Je maîtrise</button></div></div>`;
};
const rvCallMap = () => {
  const by = {}; RV.calls.forEach(c => c.calls.forEach(t => { (by[t] = by[t] || []).push(c.fn); }));
  const chips = (a, cls) => a.map(x => `<span class="ct ${cls || ''}">${E(x)}</span>`).join('');
  return `<div class="callmap">${RV.calls.map(c => `<div class="cm"><div class="cmh"><b>${E(c.fn)}</b><span class="chip">${E(c.file)}</span>${c.who ? `<span class="who ${whoCls(c.who)}">${E(c.who)}</span>` : ''}</div>${c.desc ? `<p class="cmd">${E(c.desc)}</p>` : ''}
    <div class="cml"><em>appelle</em>${c.calls.length ? chips(c.calls) : '<span class="cn">aucune autre fonction du projet</span>'}${c.ext.length ? chips(c.ext.slice(0, 6), 'lib') : ''}</div>
    <div class="cml"><em>est appelée par</em>${(by[c.fn] || []).length ? chips(by[c.fn]) : '<span class="cn">personne dans ces fichiers</span>'}</div></div>`).join('')}</div>`;
};
const rvTree = () => {
  const by = new Set(); RV.calls.forEach(c => c.calls.forEach(t => by.add(t)));
  const roots = RV.calls.filter(c => !by.has(c.fn) && c.calls.length).slice(0, 3); if (!roots.length) return '';
  const node = (name, d, seen) => { const c = RV.calls.find(x => x.fn == name); if (!c || d > 3 || seen.includes(name)) return `<li><code>${E(name)}</code></li>`; const kids = c.calls.map(k => node(k, d + 1, seen.concat(name))).join(''); return `<li><code>${E(name)}</code>${c.desc ? ' <small>' + E(c.desc) + '</small>' : ''}${kids ? '<ul>' + kids + '</ul>' : ''}</li>`; };
  return `<h2 class="rvh">Le chemin d’un appel</h2><div class="card rvcard"><p>En partant des fonctions que personne d’autre n’appelle, voici qui appelle qui, étage par étage.</p><ul class="tree">${roots.map(r => node(r.fn, 0, [])).join('')}</ul></div>`;
};
const rvFlux = () => {
  const intro = RV.trace ? `<p class="sub" style="margin:0 0 12px">${RV.flowintro || 'Ce qui se passe pendant un appel, étape par étape.'}</p>
  <div class="card rvcard" style="padding:0;overflow:auto"><table class="rvtable"><thead><tr><th>Lu</th><th>Ce que fait la fonction</th><th>Appel</th><th>Compteur</th></tr></thead><tbody>${RV.trace.rows.map(r => `<tr><td><code>${E(r[0])}</code></td><td>${E(r[1])}</td><td><code>${E(r[2])}</code></td><td><b>${E(r[3])}</b></td></tr>`).join('')}</tbody></table></div>
  ${RV.steps ? `<h2 class="rvh">Le chemin d’un spécificateur</h2><div class="card rvcard"><ol class="rvsteps">${RV.steps.map(s => `<li>${fmt(s)}</li>`).join('')}</ol></div>` : ''}` : `<p class="sub" style="margin:0 0 12px">Comment les fonctions et les fichiers s’appellent entre eux.</p>`;
  return intro + (RV.calls.length ? rvTree() + `<h2 class="rvh">Qui appelle qui</h2>${rvCallMap()}` : '<p class="sub">Aucune fonction C n’a été repérée.</p>');
};
const rvCats = () => ['Toutes', ...[...new Set(RV.qa.map(q => q[0]))]];
const rvList = () => RV.qa.map((q, i) => ({ q, i })).filter(o => rvs.cat == 'Toutes' || o.q[0] == rvs.cat);
const rvOral = () => {
  const L2 = rvList(), got = L2.filter(o => rvs.seen[o.i] === 1).length;
  const bar = `<div class="deckbar" style="margin-top:0"><div class="filters" id="rvcats">${rvCats().map(c => `<button data-c="${c}" aria-pressed="${rvs.cat == c}">${c}</button>`).join('')}</div></div>
    <div class="rvtool"><div class="filters"><button data-m="list" aria-pressed="${rvs.mode == 'list'}">Toutes les questions</button><button data-m="one" aria-pressed="${rvs.mode == 'one'}">Une par une</button></div><span class="rvcount">${got} sur ${L2.length} maîtrisées</span></div>
    <p class="rvnote" style="margin-top:6px">Ce sont des réponses types : reformule-les avec tes mots. Quand une réponse dit « à dire avec tes mots », seule votre équipe connaît la vraie raison. La catégorie « Pièges » reprend les questions les plus vicieuses du code.</p>`;
  if (rvs.mode == 'list') return bar + L2.map(o => `<article class="card rvqa${rvs.open[o.i] ? ' open' : ''}"><button class="rvq" data-i="${o.i}" aria-expanded="${!!rvs.open[o.i]}"><span class="chip">${o.q[0]}</span><b>${fmt(o.q[1])}</b>${rvs.seen[o.i] === 1 ? '<i class="ok">' + ic('check', 14) + '</i>' : ''}</button>${rvs.open[o.i] ? `<div class="rva"><p>${fmt(o.q[2])}</p><div class="rvrate"><button class="btn ghost" data-r="0" data-i="${o.i}">À revoir</button><button class="btn" data-r="1" data-i="${o.i}">Je maîtrise</button></div></div>` : ''}</article>`).join('');
  if (!rvs.deck.length || rvs.deck.some(i => !L2.find(o => o.i == i)) || rvs.deckCat != rvs.cat) { rvs.deck = shuffle(L2.map(o => o.i)); rvs.cur = 0; rvs.shown = false; rvs.deckCat = rvs.cat; }
  const i = rvs.deck[rvs.cur], q = RV.qa[i];
  if (i == null) return bar;
  return bar + `<div class="card rvone"><div class="fcinfo" style="margin:0 0 10px"><span>Question ${rvs.cur + 1} sur ${rvs.deck.length}</span><span class="chip">${q[0]}</span></div><h2>${fmt(q[1])}</h2>${rvs.shown ? `<div class="rva"><p>${fmt(q[2])}</p></div><div class="rvrate"><button class="btn ghost" data-r="0" data-i="${i}">À revoir</button><button class="btn" data-r="1" data-i="${i}">Je maîtrise</button></div>` : `<p class="sub">Réponds à voix haute, puis regarde la réponse type.</p><button class="btn" id="rvshow">Voir la réponse</button>`}</div>`;
};
const lvl = { 'Important': 'bad', 'À corriger': 'mid', 'Amélioration': 'mid', 'Fonctionnalités': 'low', 'À faire': 'low' };
const rvTodo = () => `<p class="sub" style="margin:0 0 12px">Ce que la personne qui fait la review pourrait te reprocher, et comment le corriger. Ce que tu ne changes pas, sois prêt à l’expliquer.</p>` + RV.todo.map(t => `<article class="card rvtodo ${lvl[t[0]] || ''}"><span class="chip lv">${t[0]}</span><p>${fmt(t[1])}</p><div class="fixl"><b>Comment :</b> ${fmt(t[2])}</div></article>`).join('');
const rvDraw = () => {
  const hd = $('#review .revhead'); hd.hidden = !RV;
  if (!RV) { $('#rvsub').innerHTML = 'Colle le lien GitHub de ton projet, ou ton code : tu obtiens qui a fait quoi, chaque ligne expliquée et de quoi répondre à la review.'; $('#rvtabs').innerHTML = ''; $('#rvbody').innerHTML = rvHome(); return; }
  $('#rvsub').innerHTML = `${E(RV.repo)} · <button class="linkb" data-a="change">Changer de dépôt</button>`;
  const tabs = RVT.filter(t => !(t[0] == 'equipe' && !RV.team.length) && !(t[0] == 'deco' && !RV.cfiles.length));
  if (!tabs.find(t => t[0] == rvs.tab)) rvs.tab = 'apercu';
  $('#rvtabs').innerHTML = tabs.map(t => `<button role="tab" data-t="${t[0]}" aria-pressed="${rvs.tab == t[0]}" aria-selected="${rvs.tab == t[0]}">${t[1]}</button>`).join('');
  $('#rvbody').innerHTML = { apercu: rvApercu, equipe: rvEquipe, code: rvCode, deco: rvDeco, flux: rvFlux, oral: rvOral, todo: rvTodo }[rvs.tab]();
  lazyAll('#rvbody');
};
const openReview = (tab) => { if (!RV && window.REVIEW && tab) rvSet(window.REVIEW); if (RV && tab) rvs.tab = tab; rvDraw(); if (st.view != 'review') show('review'); else scrollTo(0, 0); };
const PAGES = 'https://zakir310.github.io/quiz-c/';
const rvRun = async () => {
  const url = ($('#rvurl') && $('#rvurl').value || rvs.url).trim(); rvs.url = url; rvs.err = ''; rvs.busy = true; rvs.stat = 'Je commence…'; rvDraw();
  try { const d = await window.analyzeRepo(url, t => { rvs.stat = t; const s = $('#rvstat'); if (s) s.textContent = t; }); rvs.busy = false; rvSet(d); }
  catch (e) { rvs.busy = false; rvs.err = e.code == 'net' ? 'Cette page n’a pas le droit de contacter GitHub (c’est le cas du lien claude.ai). Ouvre le quiz depuis sa version GitHub Pages, ou utilise « Coller du code » plus bas.' : (e.message || 'Quelque chose a échoué.'); }
  rvDraw(); scrollTo(0, 0);
};
const rvPasteGo = () => {
  const list = rvs.paste.slice(); if (rvs.ptext.trim()) list.push({ name: rvs.pname.trim() || 'main.c', text: rvs.ptext });
  try { const d = window.fromSources(list); rvs.err = ''; rvSet(d); } catch (e) { rvs.err = e.message; }
  rvDraw(); scrollTo(0, 0);
};
const rvSave = () => { store.set(RV.skey, rvs.seen); };
$('#rvtabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { rvs.tab = b.dataset.t; rvDraw(); scrollTo(0, 0); } });
$('#rvbody').addEventListener('input', e => { const t = e.target; if (t.id == 'rvurl') rvs.url = t.value; else if (t.id == 'pname') rvs.pname = t.value; else if (t.id == 'ptext') rvs.ptext = t.value; });
$('#rvbody').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.id == 'rvurl' && !rvs.busy) { e.preventDefault(); rvRun(); } });
$('#rvsub').addEventListener('click', e => { if (e.target.closest('[data-a=change]')) { RV = null; rvs.err = ''; rvDraw(); scrollTo(0, 0); } });
$('#rvbody').addEventListener('click', e => {
  const t = e.target; let el;
  if ((el = t.closest('[data-prm]'))) { rvs.paste.splice(+el.dataset.prm, 1); return rvDraw(); }
  if ((el = t.closest('[data-a]'))) { const a = el.dataset.a;
    if (a == 'quiz') start(rvQ(), { label: 'Review printf' }); else if (a == 'oral') openReview('oral'); else if (a == 'team') openReview('equipe'); else if (a == 'deco') openReview('deco');
    else if (a == 'mine') { rvSet(window.REVIEW); rvDraw(); scrollTo(0, 0); } else if (a == 'analyze') rvRun(); else if (a == 'pgo') rvPasteGo();
    else if (a == 'padd') { if (rvs.ptext.trim()) { rvs.paste.push({ name: rvs.pname.trim() || 'fichier.c', text: rvs.ptext }); rvs.ptext = ''; rvs.pname = ''; rvDraw(); } }
    return; }
  if ((el = t.closest('[data-dfile]'))) { dx.file = el.dataset.dfile; dx.mode = 'read'; return openReview('deco'); }
  if ((el = t.closest('#dxfiles button'))) { dx.file = el.dataset.df; dx.dkey = ''; return rvDraw(); }
  if ((el = t.closest('[data-dm]'))) { dx.mode = el.dataset.dm; return rvDraw(); }
  if ((el = t.closest('[data-ds]'))) { dx.scope = el.dataset.ds; dx.dkey = ''; return rvDraw(); }
  if ((el = t.closest('[data-dall]'))) { const L = rvLines(RV, dx.file); L.forEach(o => { if (o.kind != 'blank') { if (el.dataset.dall == '1') dx.open[dx.file + '#' + o.n] = true; else delete dx.open[dx.file + '#' + o.n]; } }); return rvDraw(); }
  if ((el = t.closest('.dln'))) { const n = +el.dataset.dl, key = dx.file + '#' + n, row = el.parentElement, o = rvLines(RV, dx.file)[n - 1]; const p = row.querySelector('.dpanel');
    if (p) { p.remove(); delete dx.open[key]; el.setAttribute('aria-expanded', 'false'); } else { row.insertAdjacentHTML('beforeend', dpanel(o)); dx.open[key] = true; el.setAttribute('aria-expanded', 'true'); } return; }
  if ((el = t.closest('[data-do]'))) { if (dx.phase == 0) { dx.pick = +el.dataset.do; dx.phase = 1; rvDraw(); } return; }
  if (t.closest('[data-dshow]')) { dx.pick = null; dx.phase = 1; return rvDraw(); }
  if ((el = t.closest('[data-dr]'))) { dx.seen[dx.deck[dx.cur]] = +el.dataset.dr; store.set(RV.skey + '-l', dx.seen); dx.cur = (dx.cur + 1) % dx.deck.length; dx.phase = 0; dx.pick = null; dx.opts = []; rvDraw(); return scrollTo(0, 0); }
  if ((el = t.closest('#rvcats button'))) { rvs.cat = el.dataset.c; rvs.deck = []; return rvDraw(); }
  if ((el = t.closest('[data-m]'))) { rvs.mode = el.dataset.m; return rvDraw(); }
  if ((el = t.closest('.rvq'))) { rvs.open[el.dataset.i] = !rvs.open[el.dataset.i]; return rvDraw(); }
  if (t.closest('#rvshow')) { rvs.shown = true; return rvDraw(); }
  if ((el = t.closest('[data-r]'))) { rvs.seen[el.dataset.i] = +el.dataset.r; rvSave(); if (rvs.mode == 'one') { rvs.cur = (rvs.cur + 1) % rvs.deck.length; rvs.shown = false; } return rvDraw(); }
});
$('#rvbanner').onclick = () => { if (!RV && window.REVIEW) rvSet(window.REVIEW); openReview(); };
/* lien direct : ?repo=https://github.com/pseudo/projet ouvre la review et lance l'analyse */
try {
  const q = new URLSearchParams(location.search).get('repo');
  if (q && window.analyzeRepo && !/claude/i.test(location.hostname)) { rvs.url = q.trim(); rvDraw(); show('review'); rvRun(); }
} catch (e) {}


renderHome();
}
