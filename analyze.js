/* Analyse d'un dépôt GitHub public, dans le navigateur. Aucun serveur : on lit l'API GitHub et raw.githubusercontent.com. */
(() => {
const API = 'https://api.github.com', RAW = 'https://raw.githubusercontent.com';
const CODE_EXT = ['c', 'h', 'cpp', 'hpp', 'py', 'js', 'ts', 'java', 'go', 'rs', 'sh', 'rb', 'php', 'cs'];
const STD = new Set('printf fprintf sprintf snprintf vprintf vfprintf vsprintf write read open close malloc calloc realloc free exit memcpy memset memmove strlen strcpy strncpy strcmp strncmp strcat strncat strchr strrchr strstr getline fopen fclose fgets fputs fputc puts putchar getchar atoi atol strdup isatty perror sizeof main stat fork wait waitpid execve execvp pipe dup2 signal sleep usleep rand srand time abs sqrt pow'.split(' '));
const KW = new Set('if else for while do return switch case break continue sizeof typedef struct union enum static const unsigned signed int char short long float double void extern'.split(' '));
const stdName = n => STD.has(n) || /^va_/.test(n) || /^(str|mem|is|to)[a-z]+$/.test(n) && STD.has(n);

const parseRepo = s => {
  s = (s || '').trim().replace(/\s+/g, '');
  const m = s.match(/github\.com[\/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[\/#?].*)?$/i) || s.match(/^([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
  return m ? { owner: m[1], repo: m[2] } : null;
};
const fail = (code, msg, extra) => Object.assign(new Error(msg), { code }, extra || {});
const gj = async (path) => {
  let r;
  try { r = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' } }); }
  catch (e) { throw fail('net', 'Impossible de joindre GitHub depuis cette page.'); }
  if (r.status === 404) throw fail('notfound', 'Dépôt introuvable. Il est peut-être privé, ou le lien est faux.');
  if (r.status === 403 || r.status === 429) {
    const reset = +r.headers.get('x-ratelimit-reset') || 0, min = reset ? Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000)) : 0;
    throw fail('rate', 'GitHub limite le nombre de demandes sans connexion.' + (min ? ` Réessaie dans environ ${min} minute${min > 1 ? 's' : ''}.` : ' Réessaie plus tard.'));
  }
  if (!r.ok) throw fail('http', 'GitHub a répondu avec une erreur (' + r.status + ').');
  return r.json();
};
const raw = async (o, r, br, p) => {
  try { const x = await fetch(`${RAW}/${o}/${r}/${br}/${p.split('/').map(encodeURIComponent).join('/')}`); if (!x.ok) return null; const t = await x.text(); return t.length > 90000 ? t.slice(0, 90000) : t; }
  catch (e) { return null; }
};
const fmtDate = iso => { const d = new Date(iso); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const fmtDay = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const plural = (n, a, b) => n + ' ' + (n > 1 ? b : a);

/* ---------- lecture du C ---------- */
const strip = t => t.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length)).replace(/"(?:\\.|[^"\\\n])*"/g, m => '"' + ' '.repeat(Math.max(0, m.length - 2)) + '"').replace(/'(?:\\.|[^'\\\n])+'/g, m => "'" + ' '.repeat(Math.max(0, m.length - 2)) + "'");
const depths = s => { const d = new Int16Array(s.length + 1); let k = 0; for (let i = 0; i < s.length; i++) { d[i] = k; if (s[i] === '{') k++; else if (s[i] === '}') k = Math.max(0, k - 1); } d[s.length] = k; return d; };
const lineOf = (t, i) => { let n = 1; for (let k = 0; k < i; k++) if (t.charCodeAt(k) === 10) n++; return n; };
const docOf = (text, at) => {
  const m = text.slice(Math.max(0, at - 2500), at).match(/\/\*\*([\s\S]*?)\*\/\s*$/); if (!m) return null;
  const ls = m[1].split('\n').map(l => l.replace(/^\s*\*?\s?/, '').trimEnd());
  let desc = '', ret = '', params = [], cur = null;
  const first = ls.find(l => /^\w+\s*-\s*\S/.test(l)); if (first) desc = first.replace(/^\w+\s*-\s*/, '');
  const fi = ls.indexOf(first);
  for (let i = fi + 1; i < ls.length && first; i++) { const l = ls[i]; if (!l || /^@/.test(l) || /^Return/i.test(l)) break; desc += ' ' + l; }
  ls.forEach(l => { let p; if ((p = l.match(/^@(\w+):\s*(.*)$/))) params.push([p[1], p[2]]); else if ((p = l.match(/^Return:?\s*(.*)$/i))) ret = p[1]; });
  return { desc: desc.trim(), ret, params };
};
const parseC = (text, isH) => {
  const s = strip(text), d = depths(s), fns = [], protos = [];
  const re = /(?:^|\n)[ \t]*([A-Za-z_][\w \t\*]*?[\s\*])(\w+)[ \t]*\(((?:[^()]|\([^()]*\))*)\)[ \t]*(\n[ \t]*)?(\{|;)/g;
  let m;
  while ((m = re.exec(s))) {
    const name = m[2], head = m[1], at = m.index + m[0].indexOf(name), term = m[5];
    if (d[at] !== 0 || KW.has(name) || /\b(typedef|return|else|define)\b/.test(head) || /[=]/.test(head)) continue;
    if (term === ';') { protos.push(name); continue; }
    const open = m.index + m[0].length - 1; let k = 0, end = open;
    for (let i = open; i < s.length; i++) { if (s[i] === '{') k++; else if (s[i] === '}') { k--; if (!k) { end = i; break; } } }
    const body = s.slice(open + 1, end), calls = new Set();
    let c; const cr = /\b([A-Za-z_]\w*)\s*\(/g; while ((c = cr.exec(body))) if (!KW.has(c[1])) calls.add(c[1]);
    fns.push({ name, ret: head.trim().replace(/\s+/g, ' '), params: m[3].replace(/\s+/g, ' ').trim(), len: lineOf(text, end) - lineOf(text, open) + 1, calls: [...calls], doc: docOf(text, m.index + (m[0][0] === '\n' ? 1 : 0)) });
  }
  return { fns, protos };
};
const tabLen = l => l.replace(/\t/g, '        ').length;

/* ---------- README ---------- */
const readmeIdeas = (md) => {
  const body = md.replace(/```[\s\S]*?```/g, ' '), toks = {}, re = /`([^`\n]{2,60})`/g; let m;
  while ((m = re.exec(body))) toks[m[1].trim()] = (toks[m[1].trim()] || 0) + 1;
  const para = body.split(/\n\s*\n/).map(p => p.replace(/[#>*_`\[\]]/g, '').replace(/\s+/g, ' ').trim()).find(p => p.length > 40 && !/^(\(|!|-|\|)/.test(p));
  return { toks, para: para ? para.slice(0, 280) : '' };
};

const COLORS = ['#ff2e7e', '#1fa8ff', '#ff8a1f', '#8a5cff', '#17b890', '#e0b100'];

async function analyze(input, progress) {
  const say = t => progress && progress(t), pr = parseRepo(input);
  if (!pr) throw fail('input', 'Ce lien ne ressemble pas à un dépôt GitHub. Exemple : https://github.com/pseudo/mon-projet.git');
  const { owner, repo } = pr, base = `/repos/${owner}/${repo}`;
  say('Je lis le dépôt…');
  const info = await gj(base), br = info.default_branch || 'main';
  say('Je lis les commits…');
  let commits = [];
  for (let p = 1; p <= 2; p++) { const part = await gj(`${base}/commits?sha=${encodeURIComponent(br)}&per_page=100&page=${p}`); commits = commits.concat(part); if (part.length < 100) break; }
  if (!commits.length) throw fail('empty', 'Ce dépôt n’a aucun commit : il n’y a rien à analyser.');
  const plist0 = [...new Set(commits.map(c => (c.author && c.author.login) || (c.commit.author && c.commit.author.email) || '?'))];
  say('Je lis les fichiers…');
  const [tree, branches] = await Promise.all([gj(`${base}/git/trees/${encodeURIComponent(br)}?recursive=1`), plist0.length > 1 ? gj(`${base}/branches?per_page=100`).catch(() => []) : Promise.resolve([])]);
  const blobs = (tree.tree || []).filter(x => x.type === 'blob');
  const base_of = p => p.split('/').pop();
  const ext = p => (p.split('.').length > 1 ? p.split('.').pop().toLowerCase() : '');
  const skip = /(^|\/)(node_modules|vendor|dist|build|\.git|venv|__pycache__)\/|\.min\./;
  const codeAll = blobs.filter(b => CODE_EXT.includes(ext(b.path)) && !skip.test(b.path) && b.size < 200000);
  codeAll.sort((a, b) => (ext(a.path) === 'c' || ext(a.path) === 'h' ? 0 : 1) - (ext(b.path) === 'c' || ext(b.path) === 'h' ? 0 : 1) || a.path.split('/').length - b.path.split('/').length || b.size - a.size);
  const code = codeAll.slice(0, 24);
  const readmeB = blobs.find(b => /^readme(\.md)?$/i.test(b.path));
  say('Je lis le code…');
  const texts = {}; await Promise.all([...code.map(f => raw(owner, repo, br, f.path).then(t => { if (t != null) texts[f.path] = t.replace(/\r/g, ''); })), readmeB ? raw(owner, repo, br, readmeB.path).then(t => { texts.__readme = t || ''; }) : null]);
  const readFiles = code.filter(f => texts[f.path] != null);

  /* auteurs */
  const idOf = c => (c.author && c.author.login) || (c.commit.author && c.commit.author.email) || (c.commit.author && c.commit.author.name) || '?';
  const people = {};
  const isMerge = c => (c.parents || []).length > 1;
  commits.slice().reverse().forEach(c => {
    const id = idOf(c), p = people[id] || (people[id] = { id, gh: (c.author && c.author.login) || '', names: {}, commits: 0, own: 0, merges: 0, msgs: [] });
    const nm = (c.commit.author && c.commit.author.name) || id; p.names[nm] = (p.names[nm] || 0) + 1; p.commits++;
    if (isMerge(c)) p.merges++; else { p.own++; p.msgs.push(c.commit.message.split('\n')[0]); }
  });
  const plist = Object.values(people).sort((a, b) => b.commits - a.commits);
  plist.forEach(p => { p.name = p.gh || Object.entries(p.names).sort((a, b) => b[1] - a[1])[0][0]; });
  const nameOf = c => people[idOf(c)].name;

  /* qui touche quel fichier : un appel par fichier de code, 12 au plus */
  say('Je regarde qui a écrit quoi…');
  const perFile = {};
  const hist = plist.length > 1 ? readFiles.slice(0, 6) : [];
  await Promise.all(hist.map(async f => {
    try {
      const cs = await gj(`${base}/commits?sha=${encodeURIComponent(br)}&path=${encodeURIComponent(f.path)}&per_page=100`);
      const m = {}; cs.filter(c => !isMerge(c)).forEach(c => { const n = nameOf(c) || c.commit.author.name; m[n] = (m[n] || 0) + 1; });
      perFile[f.path] = m;
    } catch (e) { if (e.code === 'rate') throw e; }
  }));

  /* analyse du code */
  const parsed = {}, defined = new Map(), declared = new Set();
  readFiles.forEach(f => { const e = ext(f.path); if (e === 'c' || e === 'h') { const r = parseC(texts[f.path], e === 'h'); parsed[f.path] = r; r.fns.forEach(fn => { if (!defined.has(fn.name)) defined.set(fn.name, f.path); }); r.protos.forEach(x => declared.add(x)); } });
  const fnList = []; Object.entries(parsed).forEach(([p, r]) => r.fns.forEach(fn => fnList.push({ ...fn, file: p })));
  const lineCount = p => texts[p].split('\n').length - (texts[p].endsWith('\n') ? 1 : 0);
  const mainAuthor = p => { if (plist.length === 1) return plist[0].name; const m = perFile[p]; if (!m) return null; const e = Object.entries(m).sort((a, b) => b[1] - a[1]); return e.length ? e[0][0] : null; };
  const totalLines = readFiles.reduce((s, f) => s + lineCount(f.path), 0);

  /* équipe */
  const first = commits[commits.length - 1], last = commits[0];
  const authorsTxt = plist.map(p => p.name).join(', ');
  const team = plist.slice(0, 6).map(p => {
    const mine = readFiles.filter(f => mainAuthor(f.path) === p.name), lines = mine.reduce((s, f) => s + lineCount(f.path), 0), cl = mine.filter(f => ['c', 'h'].includes(ext(f.path))).reduce((s, f) => s + lineCount(f.path), 0);
    const did = []; if (mine.length) did.push('Auteur principal de : ' + mine.slice(0, 8).map(f => '[[' + f.path + ']]').join(', ') + (mine.length > 8 ? ' et ' + (mine.length - 8) + ' autres' : ''));
    p.msgs.slice(0, 5).forEach(m => did.push('« ' + m.slice(0, 90) + ' »'));
    if (p.merges) did.push(plural(p.merges, 'merge', 'merges') + ' (fusion de branches ou de pull requests)');
    return { name: p.name, gh: p.gh || p.name, commits: p.commits, own: p.own, merges: p.merges, lines, clines: cl, did };
  });
  const colorIdx = Object.fromEntries(team.map((t, i) => [t.name, i]));
  const split = readFiles.map(f => [f.path, lineCount(f.path), mainAuthor(f.path) || '?']).filter(x => x[1] > 0);
  const nonMerge = commits.filter(c => !isMerge(c)), mergeN = commits.length - nonMerge.length;
  const prNums = commits.map(c => (c.commit.message.match(/^Merge pull request #(\d+)/) || [])[1]).filter(Boolean).map(Number);
  const timeline = nonMerge.slice().reverse().slice(-60).map(c => [fmtDate(c.commit.author.date), nameOf(c), c.commit.message.split('\n')[0].slice(0, 120), c.sha.slice(0, 7)]);

  /* points à vérifier */
  const todo = [], good = [];
  const names = new Set(blobs.map(b => base_of(b.path))), defNames = new Set(defined.keys());
  const addT = (lv, a, b) => todo.push([lv, a, b]);
  const undef = [...declared].filter(n => !defNames.has(n) && !stdName(n));
  const hdrs = readFiles.filter(f => ext(f.path) === 'h').map(f => f.path);
  if (undef.length) addT('À corriger', `Déclarée${undef.length > 1 ? 's' : ''} dans un fichier .h mais jamais définie${undef.length > 1 ? 's' : ''} : ${undef.slice(0, 6).map(n => '[[' + n + ']]').join(', ')}.`, 'Écrire la fonction, ou supprimer sa déclaration. Être prêt à expliquer pourquoi elle est là.');
  if (texts.__readme) {
    const { toks } = readmeIdeas(texts.__readme), ghost = [], files = [];
    Object.entries(toks).forEach(([t, n]) => {
      const file = t.match(/^([\w.\-]+\/)*([\w.\-]+\.(c|h|md|py|js|sh|txt|json|ts|java))$/);
      if (file) { if (!names.has(file[2])) files.push([t, n]); return; }
      const id = t.replace(/\(\)$/, '');
      if (/^[A-Za-z_]\w*$/.test(id) && (/_/.test(id) || /\(\)$/.test(t)) && !/^[A-Z0-9_]+$/.test(id) && !defNames.has(id) && !stdName(id) && !names.has(id) && Object.keys(parsed).length) ghost.push([id, n]);
    });
    if (ghost.length) addT('Important', `Le README parle de ${ghost.slice(0, 5).map(g => '[[' + g[0] + ']]' + (g[1] > 1 ? ' (' + g[1] + ' fois)' : '')).join(', ')}, mais aucune fonction de ce nom n'est définie dans le code.`, 'Mettre le README à jour (ancienne version du code ?) ou retrouver la fonction. C\'est le genre de détail qu\'un relecteur remarque.');
    if (files.length) addT('Important', `Le README cite des fichiers qui n'existent pas : ${files.slice(0, 5).map(f => '[[' + f[0] + ']]').join(', ')}.`, 'Corriger le nom du fichier dans le README, ou ajouter le fichier.');
    if (!ghost.length && !files.length) good.push('Les noms de fichiers et de fonctions cités dans le README existent bien dans le code.');
  } else addT('Important', 'Il n\'y a pas de fichier README à la racine du dépôt.', 'Ajouter un README : le projet, comment compiler, comment utiliser, les auteurs.');
  const big = fnList.filter(f => f.len > 40), nodoc = fnList.filter(f => !f.doc && !hdrs.includes(f.file));
  if (big.length) addT('À corriger', `Fonction${big.length > 1 ? 's' : ''} de plus de 40 lignes (limite Betty) : ${big.slice(0, 5).map(f => '[[' + f.name + ']] (' + f.len + ')').join(', ')}.`, 'Découper en fonctions plus petites.'); else if (fnList.length) good.push('Aucune fonction ne dépasse 40 lignes.');
  const perF = {}; fnList.forEach(f => { perF[f.file] = (perF[f.file] || 0) + 1; });
  const many = Object.entries(perF).filter(e => e[1] > 5);
  if (many.length) addT('À corriger', `Plus de 5 fonctions dans un même fichier : ${many.slice(0, 4).map(e => '[[' + e[0] + ']] (' + e[1] + ')').join(', ')}.`, 'Répartir les fonctions dans plusieurs fichiers (norme Betty : 5 fonctions maximum).');
  if (nodoc.length) addT('À corriger', `Fonctions sans commentaire de documentation : ${nodoc.slice(0, 6).map(f => '[[' + f.name + ']]').join(', ')}${nodoc.length > 6 ? ' et ' + (nodoc.length - 6) + ' autres' : ''}.`, 'Ajouter un commentaire au-dessus de chaque fonction : ce qu\'elle fait, ses paramètres, ce qu\'elle retourne.'); else if (fnList.length) good.push('Toutes les fonctions ont leur commentaire de documentation.');
  const longLines = readFiles.filter(f => ['c', 'h'].includes(ext(f.path))).map(f => [f.path, texts[f.path].split('\n').filter(l => tabLen(l) > 80).length]).filter(x => x[1]);
  if (longLines.length) addT('À corriger', `Lignes de plus de 80 caractères : ${longLines.slice(0, 4).map(x => '[[' + x[0] + ']] (' + x[1] + ')').join(', ')}.`, 'Couper les lignes trop longues (Betty).');
  hdrs.filter(h => !/#\s*ifndef/.test(texts[h])).forEach(h => addT('À corriger', `[[${h}]] n'a pas d'include guard ([[#ifndef]]).`, 'Entourer le fichier avec [[#ifndef NOM_H]], [[#define NOM_H]] et [[#endif]].'));
  if (!blobs.some(b => /^(tests?|test)\//i.test(b.path) || /(^|\/)(test|main)[\w-]*\.(c|py|js)$/i.test(b.path))) addT('Amélioration', 'Je ne trouve ni dossier de tests ni fichier de test.', 'Ajouter un fichier de test qui compare avec le comportement attendu.'); else good.push('Il y a un fichier de test dans le dépôt.');
  if (!blobs.some(b => /^authors?$/i.test(b.path))) addT('À faire', 'Il n\'y a pas de fichier AUTHORS (demandé dans les projets Holberton).', 'Ajouter un fichier AUTHORS avec la liste des contributeurs.'); else good.push('Le fichier AUTHORS est présent.');
  const vague = nonMerge.filter(c => { const m = c.commit.message.split('\n')[0].trim().toLowerCase(); return m.length < 8 || /^(update|fix|test|wip|commit|changes?|edit|stuff|\.+)$/.test(m); });
  if (nonMerge.length >= 4 && vague.length >= Math.max(2, nonMerge.length * 0.25)) addT('Amélioration', `${vague.length} messages de commit sont très courts ou peu clairs (par exemple « ${vague[0].commit.message.split('\n')[0].slice(0, 30)} »).`, 'Un message de commit dit ce qui a changé et pourquoi, en une phrase.'); else if (nonMerge.length) good.push('Les messages de commit sont clairs.');
  if (plist.length > 1) { const top = plist[0].commits / commits.length; if (top > 0.8) addT('À corriger', `${plist[0].name} a fait ${Math.round(top * 100)} % des commits : la répartition paraît déséquilibrée.`, 'Si c\'est normal (merges, travail à plusieurs sur un même écran), prépare l\'explication : on te posera la question.'); }
  if (plist.length > 1 && branches.length <= 1) addT('Amélioration', 'Une seule branche pour plusieurs personnes.', 'Expliquer comment vous évitez les conflits, ou travailler avec une branche par personne.');
  if (plist.length >= 1) good.push('Les commits sont répartis sur ' + plural(plist.length, 'identité Git', 'identités Git') + '.');
  if (readFiles.length && fnList.length) good.push(`${plural(fnList.length, 'fonction', 'fonctions')} analysée${fnList.length > 1 ? 's' : ''} dans ${plural(Object.keys(parsed).length, 'fichier', 'fichiers')}.`);
  addT('À faire', 'Je ne peux pas compiler ni lancer ton code depuis cette page.', 'Compile avec ton compilateur habituel, lance Valgrind pour la mémoire et Betty pour le style avant la review.');

  /* fichiers */
  const files = readFiles.filter(f => ['c', 'h'].includes(ext(f.path)) || readFiles.length < 8).slice(0, 14).map(f => {
    const pa = parsed[f.path], m = perFile[f.path], who = mainAuthor(f.path) || '?';
    const others = m ? Object.entries(m).filter(e => e[0] !== who).map(e => e[0] + ' (' + plural(e[1], 'commit', 'commits') + ')') : [];
    const role = pa && pa.fns.length ? (pa.fns.length === 1 ? 'Définit la fonction ' : 'Définit les fonctions ') + pa.fns.map(x => '[[' + x.name + ']]').join(', ') + '.' : (ext(f.path) === 'h' ? 'Fichier d\'en-tête : includes, types et prototypes.' : 'Fichier ' + ext(f.path) + '.');
    const pts = []; if (pa) pa.fns.forEach(x => pts.push(`[[${x.name}(${x.params.length > 40 ? '…' : x.params})]] : ${x.doc && x.doc.desc ? x.doc.desc : 'pas de commentaire de documentation, il faudra l\'expliquer avec tes mots'} (${plural(x.len, 'ligne', 'lignes')}).` + (x.calls.some(c => defNames.has(c) && c !== x.name) ? ' Elle appelle ' + x.calls.filter(c => defNames.has(c) && c !== x.name).map(c => '[[' + c + ']]').join(', ') + '.' : '') + (x.doc && x.doc.ret ? ' Retourne : ' + x.doc.ret : '')));
    if (pa && !pa.fns.length && ext(f.path) === 'h') pts.push('Liste les prototypes des fonctions du projet.');
    if (!pts.length) pts.push('Lis le fichier ligne par ligne et prépare une phrase par bloc.');
    if (others.length) pts.push('Autres contributeurs de ce fichier : ' + others.join(', ') + '.');
    return { f: f.path, who, n: lineCount(f.path), role, pts };
  });
  const src = {}; readFiles.forEach(f => { src[f.path] = texts[f.path].replace(/\t/g, '    ').replace(/\n+$/, ''); });
  const calls = fnList.map(fn => ({ fn: fn.name, file: fn.file, who: mainAuthor(fn.file) || '?', desc: fn.doc && fn.doc.desc || '', len: fn.len, calls: fn.calls.filter(c => defNames.has(c) && c !== fn.name), ext: fn.calls.filter(c => !defNames.has(c) && !KW.has(c)) }));

  /* questions */
  const qa = [];
  const person = t => t.name + ' : ' + (t.did[0] ? t.did[0].replace(/\[\[|\]\]/g, '') : plural(t.commits, 'commit', 'commits'));
  qa.push(['Équipe', 'Qui a fait quoi dans le projet ?', team.map(t => `[[${t.name}]] : ${plural(t.own, 'commit', 'commits')} de contenu` + (t.merges ? ' et ' + plural(t.merges, 'merge', 'merges') : '') + (t.did[0] && /^Auteur/.test(t.did[0]) ? '. ' + t.did[0] : '') + '.').join(' ') + ' À dire avec tes mots : comment vous avez décidé de la répartition.']);
  qa.push(['Équipe', 'Combien de commits chacun, et pourquoi cet écart ?', `${plural(commits.length, 'commit', 'commits')} au total (${plural(mergeN, 'merge', 'merges')}). ` + team.map(t => `${t.name} : ${t.commits} (dont ${t.merges} merges)`).join(' ; ') + '. À dire avec tes mots : pourquoi un écart s\'il y en a un (qui fusionne les pull requests, qui travaille sur quoi).']);
  qa.push(['Équipe', 'Comment avez-vous travaillé avec Git ?', `${plural(branches.length || 1, 'branche', 'branches')}${branches.length ? ' : ' + branches.slice(0, 8).map(b => '[[' + b.name + ']]').join(', ') : ''}. ${prNums.length ? plural(prNums.length, 'pull request fusionnée', 'pull requests fusionnées') + ' (#' + Math.min(...prNums) + ' à #' + Math.max(...prNums) + '). ' : ''}À dire avec tes mots : qui fusionne, et quand vous testez avant de fusionner dans [[${br}]].`]);
  if (first) qa.push(['Équipe', 'Quel a été le premier commit, et par qui ?', `Le ${fmtDay(first.commit.author.date)}, par ${nameOf(first)} : « ${first.commit.message.split('\n')[0].slice(0, 100)} ». Le dernier commit date du ${fmtDay(last.commit.author.date)}, par ${nameOf(last)}.`]);
  qa.push(['Équipe', 'Qu\'est-ce que tu as écrit toi-même, exactement ?', 'Regarde l\'onglet « Le code » et « Équipe et commits » : tes fichiers sont ceux où tu es auteur principal. Tu dois savoir réexpliquer chaque ligne de ces fichiers sans regarder.']);
  files.slice(0, 6).forEach(f => qa.push(['Équipe', `Qui a écrit ${f.f} ?`, `Surtout ${f.who}. ${f.pts[f.pts.length - 1].startsWith('Autres') ? f.pts[f.pts.length - 1] : ''} Ce fichier fait ${f.n} lignes.`]));
  fnList.filter(f => !hdrs.includes(f.file)).slice(0, 12).forEach(fn => {
    const inCalls = calls.filter(c => c.calls.includes(fn.name)).map(c => c.fn), me = calls.find(c => c.fn === fn.name);
    qa.push(['Code', `À quoi sert ${fn.name} ?`, (fn.doc && fn.doc.desc ? fn.doc.desc + '. ' : 'Pas de commentaire de documentation : explique-la avec tes mots. ') + `Elle est dans [[${fn.file}]] (${plural(fn.len, 'ligne', 'lignes')}), prend [[${fn.params.length > 60 ? '…' : fn.params || 'void'}]]` + (fn.doc && fn.doc.ret ? ' et retourne : ' + fn.doc.ret : '') + '.' + (me && me.calls.length ? ' Elle appelle ' + me.calls.map(c => '[[' + c + ']]').join(', ') + '.' : '') + (inCalls.length ? ' Elle est appelée par ' + inCalls.map(c => '[[' + c + ']]').join(', ') + '.' : '')]);
  });
  calls.filter(c => c.ext.length).slice(0, 4).forEach(c => qa.push(['Code', `Pourquoi ${c.fn} utilise ${c.ext.slice(0, 3).join(', ')} ?`, `Dans [[${c.fn}]], on appelle ${c.ext.map(x => '[[' + x + ']]').join(', ')}. À dire avec tes mots : à quoi sert chacun et pourquoi c'est autorisé dans ton projet.`]));
  if (hdrs.length) qa.push(['Pourquoi', 'À quoi sert ton fichier .h ?', `[[${hdrs[0]}]] contient les prototypes (déclarations) et les types, pour que chaque fichier .c puisse appeler les fonctions des autres. L'include guard évite de l'inclure deux fois.`]);
  qa.push(['Pourquoi', 'Pourquoi avoir réparti le code dans ces fichiers ?', `Il y a ${plural(files.filter(f => /\.c$/.test(f.f)).length, 'fichier .c', 'fichiers .c')}. Une raison classique : la norme Betty limite à 5 fonctions par fichier. À dire avec tes mots : votre raison.`]);
  qa.push(['Pourquoi', 'Pourquoi ce choix de structure plutôt qu\'un autre ?', 'À dire avec tes mots : explique ce que tu as essayé avant, ce qui ne marchait pas, et pourquoi la version actuelle est meilleure.']);
  todo.filter(t => t[0] !== 'À faire').slice(0, 6).forEach(t => qa.push(['Limites', 'Qu\'est-ce que tu corrigerais dans ce projet ?', t[1].replace(/\[\[|\]\]/g, '') + ' ' + t[2].replace(/\[\[|\]\]/g, '')]));
  qa.push(['Limites', 'Qu\'est-ce qui ne marche pas encore ?', 'À dire avec tes mots : liste honnêtement ce qui manque. Regarde aussi l\'onglet « À améliorer ».']);
  qa.push(['Process', 'Comment vérifiez-vous que ça marche ?', 'À dire avec tes mots : compilation avec les flags du projet, fichier de test, Valgrind pour la mémoire, Betty pour le style.']);
  qa.push(['Process', 'Si on te demande d\'ajouter une fonctionnalité, comment tu fais ?', 'Je repère le fichier concerné, j\'écris la fonction avec son commentaire, j\'ajoute son prototype dans le .h, un test, et je mets le README à jour.']);
  if (texts.__readme) qa.push(['Process', 'Que dit votre README ?', 'Il explique le projet, la compilation et l\'utilisation. À vérifier avec l\'onglet « À améliorer » : il doit correspondre au code actuel.']);
  const seen = new Set(), qaF = qa.filter(q => { const k = q[1]; if (seen.has(k)) return false; seen.add(k); return true; });

  const desc = info.description ? ' ' + info.description.replace(/\s+/g, ' ').slice(0, 200) : '';
  const rd = texts.__readme ? readmeIdeas(texts.__readme).para : '';
  const pitch = [];
  pitch.push(`Le dépôt [[${repo}]] de [[${owner}]]${info.language ? ' est écrit surtout en ' + info.language : ''}${desc ? '. Description GitHub :' + desc : '.'}`);
  if (rd) pitch.push('Ce que dit le README : « ' + rd + (rd.length >= 280 ? '…' : '') + ' »');
  pitch.push(`${plural(commits.length, 'commit', 'commits')} par ${plural(plist.length, 'identité Git', 'identités Git')} (${authorsTxt}), entre le ${fmtDay(first.commit.author.date)} et le ${fmtDay(last.commit.author.date)}.`);
  pitch.push(`${plural(readFiles.length, 'fichier de code lu', 'fichiers de code lus')}, ${plural(totalLines, 'ligne', 'lignes')}${fnList.length ? ', ' + plural(fnList.length, 'fonction', 'fonctions') : ''}.`);
  return {
    generated: true, repo: owner + '/' + repo, url: `https://github.com/${owner}/${repo}`, snap: `branche ${br}, commit ${commits[0].sha.slice(0, 7)} (${fmtDay(last.commit.author.date)})`,
    pitch, facts: [[String(commits.length), 'commits au total'], [String(nonMerge.length), 'commits de contenu (sans les merges)'], [String(plist.length), 'identités Git'], [String(branches.length || 1), 'branches'], [String(totalLines), 'lignes de code lues'], [String(fnList.length), 'fonctions repérées']],
    team, teamnote: 'Les chiffres viennent de l\'historique Git. Si une même personne apparaît sous deux noms (deux adresses e-mail, deux comptes), Git les compte comme deux identités : regroupe-les de tête. Ce que vous vous êtes dit pour décider qui fait quoi n\'y est pas : complète avec tes mots. L\'auteur principal d\'un fichier est la personne qui a fait le plus de commits dessus, pas forcément celle qui a écrit le plus de lignes.',
    split, branches: branches.length ? `Branches du dépôt : ${branches.slice(0, 10).map(b => '[[' + b.name + ']]').join(', ')}. Branche principale : [[${br}]].${prNums.length ? ' ' + plural(prNums.length, 'pull request fusionnée', 'pull requests fusionnées') + '.' : ''}` : `Branche principale : [[${br}]].`,
    timeline, files, src, calls, good, todo, qa: qaF, colors: colorIdx
  };
}

/* ---------- code collé à la main (marche partout, sans réseau) ---------- */
function fromSources(list) {
  const texts = {}; list.forEach(x => { if (x.name && x.text && x.text.trim()) texts[x.name.trim()] = x.text.replace(/\r/g, '').replace(/\t/g, '    '); });
  const names = Object.keys(texts); if (!names.length) throw fail('input', 'Colle un peu de code avant de lancer.');
  const ext = p => (p.split('.').length > 1 ? p.split('.').pop().toLowerCase() : '');
  const parsed = {}, defined = new Map(), fnList = [];
  names.forEach(f => { if (['c', 'h'].includes(ext(f))) { const r = parseC(texts[f], ext(f) === 'h'); parsed[f] = r; r.fns.forEach(fn => { if (!defined.has(fn.name)) defined.set(fn.name, f); fnList.push({ ...fn, file: f }); }); } });
  const lc = f => texts[f].split('\n').length - (texts[f].endsWith('\n') ? 1 : 0), total = names.reduce((s, f) => s + lc(f), 0);
  const calls = fnList.map(fn => ({ fn: fn.name, file: fn.file, who: '', desc: fn.doc && fn.doc.desc || '', len: fn.len, calls: fn.calls.filter(c => defined.has(c) && c !== fn.name), ext: fn.calls.filter(c => !defined.has(c) && !KW.has(c)) }));
  const hdrs = names.filter(f => ext(f) === 'h'), todo = [], good = [];
  const big = fnList.filter(f => f.len > 40), nodoc = fnList.filter(f => !f.doc && !hdrs.includes(f.file));
  if (big.length) todo.push(['À corriger', `Fonction${big.length > 1 ? 's' : ''} de plus de 40 lignes : ${big.slice(0, 5).map(f => '[[' + f.name + ']] (' + f.len + ')').join(', ')}.`, 'Découper en fonctions plus petites.']); else if (fnList.length) good.push('Aucune fonction ne dépasse 40 lignes.');
  const perF = {}; fnList.forEach(f => { perF[f.file] = (perF[f.file] || 0) + 1; });
  const many = Object.entries(perF).filter(e => e[1] > 5 && ext(e[0]) === 'c'); if (many.length) todo.push(['À corriger', `Plus de 5 fonctions dans un même fichier : ${many.slice(0, 4).map(e => '[[' + e[0] + ']] (' + e[1] + ')').join(', ')}.`, 'Répartir les fonctions dans plusieurs fichiers (norme Betty).']);
  if (nodoc.length) todo.push(['À corriger', `Fonctions sans commentaire de documentation : ${nodoc.slice(0, 6).map(f => '[[' + f.name + ']]').join(', ')}.`, 'Ajouter au-dessus de chaque fonction : ce qu\'elle fait, ses paramètres, ce qu\'elle retourne.']); else if (fnList.length) good.push('Toutes les fonctions ont leur commentaire de documentation.');
  const longLines = names.filter(f => ['c', 'h'].includes(ext(f))).map(f => [f, texts[f].split('\n').filter(l => tabLen(l) > 80).length]).filter(x => x[1]);
  if (longLines.length) todo.push(['À corriger', `Lignes de plus de 80 caractères : ${longLines.slice(0, 4).map(x => '[[' + x[0] + ']] (' + x[1] + ')').join(', ')}.`, 'Couper les lignes trop longues (Betty).']);
  hdrs.filter(h => !/#\s*ifndef/.test(texts[h])).forEach(h => todo.push(['À corriger', `[[${h}]] n'a pas d'include guard.`, 'Ajouter #ifndef, #define et #endif.']));
  const defNames = new Set(defined.keys()), undef = new Set();
  hdrs.forEach(h => parsed[h].protos.forEach(n => { if (!defNames.has(n) && !stdName(n) && Object.keys(parsed).length > hdrs.length) undef.add(n); }));
  if (undef.size) todo.push(['À corriger', `Déclarée${undef.size > 1 ? 's' : ''} dans un .h mais définie${undef.size > 1 ? 's' : ''} dans aucun fichier collé : ${[...undef].slice(0, 6).map(n => '[[' + n + ']]').join(', ')}.`, 'Vérifie que tu as collé tous les fichiers, sinon écris la fonction ou retire sa déclaration.']);
  todo.push(['À faire', 'Je ne compile pas ton code ici.', 'Compile avec tes options habituelles, lance Valgrind et Betty avant la review.']);
  const files = names.map(f => { const pa = parsed[f]; return { f, who: '', n: lc(f), role: pa && pa.fns.length ? (pa.fns.length === 1 ? 'Définit la fonction ' : 'Définit les fonctions ') + pa.fns.map(x => '[[' + x.name + ']]').join(', ') + '.' : (ext(f) === 'h' ? 'Fichier d\'en-tête : includes, types et prototypes.' : 'Fichier ' + (ext(f) || 'texte') + '.'), pts: pa ? pa.fns.map(x => `[[${x.name}(${x.params.length > 40 ? '…' : x.params})]] : ${x.doc && x.doc.desc ? x.doc.desc : 'pas de commentaire de documentation, à expliquer avec tes mots'} (${plural(x.len, 'ligne', 'lignes')}).` + (calls.find(c => c.fn === x.name).calls.length ? ' Elle appelle ' + calls.find(c => c.fn === x.name).calls.map(c => '[[' + c + ']]').join(', ') + '.' : '')) : [] }; });
  const qa = [];
  fnList.filter(f => !hdrs.includes(f.file)).slice(0, 14).forEach(fn => { const me = calls.find(c => c.fn === fn.name), by = calls.filter(c => c.calls.includes(fn.name)).map(c => c.fn); qa.push(['Code', `À quoi sert ${fn.name} ?`, (fn.doc && fn.doc.desc ? fn.doc.desc + '. ' : 'Pas de commentaire de documentation : explique-la avec tes mots. ') + `Elle est dans [[${fn.file}]] (${plural(fn.len, 'ligne', 'lignes')}), prend [[${fn.params.length > 60 ? '…' : fn.params || 'void'}]]` + (fn.doc && fn.doc.ret ? ' et retourne : ' + fn.doc.ret : '') + '.' + (me.calls.length ? ' Elle appelle ' + me.calls.map(c => '[[' + c + ']]').join(', ') + '.' : '') + (by.length ? ' Elle est appelée par ' + by.map(c => '[[' + c + ']]').join(', ') + '.' : '')]); });
  qa.push(['Pourquoi', 'Pourquoi ce choix de structure plutôt qu\'un autre ?', 'À dire avec tes mots : ce que tu as essayé avant, ce qui ne marchait pas, et pourquoi la version actuelle est meilleure.']);
  qa.push(['Limites', 'Qu\'est-ce qui ne marche pas encore ?', 'À dire avec tes mots : liste honnêtement ce qui manque. Regarde l\'onglet « À améliorer ».']);
  qa.push(['Process', 'Comment vérifiez-vous que ça marche ?', 'À dire avec tes mots : compilation avec les flags du projet, fichier de test, Valgrind pour la mémoire, Betty pour le style.']);
  const src = {}; names.forEach(f => { src[f] = texts[f].replace(/\n+$/, ''); });
  return { generated: true, nogit: true, repo: 'Code collé', url: '', snap: 'code collé dans cette page', pitch: [`Tu as collé ${plural(names.length, 'fichier', 'fichiers')} : ${names.map(n => '[[' + n + ']]').join(', ')}.`, `${plural(total, 'ligne', 'lignes')}${fnList.length ? ', ' + plural(fnList.length, 'fonction', 'fonctions') : ''}. Utilise l'onglet « Ligne par ligne » pour comprendre chaque ligne, puis « Questions d'oral » pour t'entraîner.`], facts: [[String(names.length), 'fichiers collés'], [String(total), 'lignes'], [String(fnList.length), 'fonctions repérées']], team: [], teamnote: '', split: [], branches: '', timeline: [], files, src, calls, good, todo, qa };
}
window.fromSources = fromSources; window.parseCFile = parseC;

/* cache d'une heure : plusieurs élèves derrière le même réseau partagent la limite de GitHub */
const analyzeCached = async (input, progress) => {
  const pr = parseRepo(input), key = pr ? 'qc-gh:' + (pr.owner + '/' + pr.repo).toLowerCase() : '';
  let old = null;
  try { if (key) old = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
  if (old && old.at && Date.now() - old.at < 3600000 && old.data) return old.data;
  try {
    const data = await analyze(input, progress);
    try { if (key) localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) {}
    return data;
  } catch (e) {
    if (e && e.code === 'rate' && old && old.data) return old.data;
    throw e;
  }
};
window.analyzeRepo = analyzeCached; window.parseRepoInput = parseRepo; window.RV_COLORS = COLORS;
if (typeof module !== 'undefined') module.exports = { analyze, parseRepo, parseC };
})();
