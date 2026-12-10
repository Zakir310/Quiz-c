/* Explique un fichier C ligne par ligne, sans IA : règles écrites à la main.
   explainC(source, nomDuFichier, { fns: { nom: { file, desc } } }) -> un objet par ligne :
   { n, code, kind, train, gist, what, say, parts[], vars[{n,t,role,inside}], change[[modif, effet]], trap:[question, réponse] | null } */
(() => {
const KW = new Set('if else for while do return switch case default break continue goto sizeof typedef struct union enum static const extern inline volatile register unsigned signed int char short long float double void'.split(' '));
const TYPEW = '(?:int|char|short|long|float|double|void|size_t|ssize_t|va_list|FILE|u?int(?:8|16|32|64)_t|bool|[A-Za-z_]\\w*_t)';
const DECL_RE = new RegExp('^((?:(?:const|volatile|static|register|unsigned|signed|long|short|struct\\s+\\w+|enum\\s+\\w+)\\s+)*' + TYPEW + '(?:\\s+(?:int|long|char|double))?)(?:\\s+|(?=\\*))(.+);$');
const code = s => '[[' + s + ']]';
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const de = t => /^le /.test(t) ? 'du ' + t.slice(3) : /^la /.test(t) ? 'de la ' + t.slice(3) : /^l[’']/.test(t) ? 'de ' + t : 'de ' + t;
const noStr = s => s.replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])+'/g, "'x'");

/* découpe en dehors des parenthèses, crochets et guillemets */
const splitTop = (s, sep) => {
  const out = []; let d = 0, q = '', cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === '\\') { cur += s[++i] || ''; } else if (c === q) q = ''; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--;
    if (!d && s.startsWith(sep, i)) { out.push(cur); cur = ''; i += sep.length - 1; continue; }
    cur += c;
  }
  out.push(cur); return out.map(x => x.trim());
};
const inner = s => { const a = s.indexOf('('); if (a < 0) return ''; let d = 0; for (let i = a; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') { d--; if (!d) return s.slice(a + 1, i); } } return s.slice(a + 1); };

/* ---------- ce qu'il peut y avoir dans une variable ---------- */
const typeInside = t => {
  const T = t.replace(/\s+/g, ' ').trim(), stars = (T.match(/\*/g) || []).length, base = T.replace(/\*/g, '').replace(/\bconst\b|\bstatic\b|\bregister\b|\bvolatile\b/g, '').trim();
  if (/\[/.test(T)) return 'un tableau : plusieurs cases de la même sorte rangées côte à côte. Attention à ne jamais écrire après la dernière case.';
  if (base === 'va_list' && stars) return 'l’adresse d’une liste d’arguments variables, créée plus haut avec va_start. Elle ne doit pas être NULL.';
  if (base === 'va_list') return 'la liste des arguments variables (les [[...]]). On ne la lit qu’avec va_arg, jamais directement.';
  if (base === 'char' && stars === 1) return 'l’adresse du premier caractère d’une chaîne terminée par [[\'\\0\']]. Peut aussi valoir NULL (aucune chaîne) : il faut le tester avant de lire.';
  if (stars === 1 && base === 'void') return 'une adresse quelconque, sans type précis. À convertir avant de s’en servir.';
  if (stars >= 2) return 'l’adresse d’un pointeur (ou d’un tableau de pointeurs). Peut valoir NULL.';
  if (stars === 1) return 'l’adresse d’un élément de type ' + code(base) + ' (ou le début d’un tableau), ou NULL quand il ne pointe sur rien.';
  if (base === 'char') return 'un caractère : en réalité un petit nombre (code ASCII de 0 à 127 pour le texte courant). [[\'\\0\']] vaut 0 et marque la fin d’une chaîne.';
  if (/^unsigned (int)?$|^unsigned$|^uint32_t$/.test(base)) return 'un entier positif ou nul, de 0 à 4 294 967 295. Jamais négatif : -1 devient 4 294 967 295.';
  if (/^(size_t|ssize_t)$/.test(base)) return base === 'size_t' ? 'un entier positif ou nul (une taille). Jamais négatif.' : 'un entier avec signe (une taille, ou -1 en cas d’erreur).';
  if (/^(int|short|long)(\s+int)?$|^signed/.test(base)) return base.startsWith('short') ? 'un entier de -32 768 à 32 767.' : base.startsWith('long') ? 'un grand entier signé (64 bits sur la plupart des machines).' : 'un entier signé, de -2 147 483 648 à 2 147 483 647. Au-delà : dépassement, comportement indéfini.';
  if (/^(float|double)$/.test(base)) return 'un nombre à virgule (valeur approchée).';
  if (/^(bool|_Bool)$/.test(base)) return 'vrai (1) ou faux (0).';
  if (/^struct /.test(base) || /_t$/.test(base)) return 'une structure ou un type défini par le projet : plusieurs champs rangés ensemble.';
  return 'une valeur de type ' + code(base) + '.';
};
const ROLES = [
  [/^(i|j|k|idx|index|pos)$/, 'compteur de boucle : sa valeur est la position courante dans le texte ou le tableau'],
  [/^(n|nb|num|number|value|val|nbr)$/, 'un nombre que la fonction traite'],
  [/^(count|cnt|total|printed|written)$/, 'compteur : combien d’éléments ont déjà été traités ou affichés'],
  [/^(len|length|size|sz)$/, 'une longueur ou une taille'],
  [/^(c|ch|chr|letter)$/, 'un caractère'],
  [/^(s|str|string|text|word|line)$/, 'une chaîne de caractères'],
  [/^(format|fmt)$/, 'le texte de format : il contient du texte normal et des [[%]] à remplacer'],
  [/^(args|ap|arglist)$/, 'les arguments variables que l’appelant a passés après le format'],
  [/^(div|divisor)$/, 'diviseur : une puissance de 10 (1, 10, 100…) pour isoler un chiffre à la fois'],
  [/^(buf|buffer)$/, 'tampon : une zone mémoire de travail'],
  [/^(p|ptr|tmp|temp)$/, 'pointeur ou valeur temporaire'],
  [/^(fd)$/, 'descripteur de fichier (0 entrée, 1 sortie, 2 erreurs)'],
  [/^(ret|res|result|r|status|rc)$/, 'résultat à retourner ou à tester'],
  [/^(head|list|first)$/, 'le début d’une liste'],
  [/^(node|new|new_node|cur|curr|current|tmp_node)$/, 'un maillon (nœud) de la structure'],
  [/^(next|prev|left|right|parent|root|tree)$/, 'un lien vers un autre élément de la structure'],
  [/^(argc)$/, 'le nombre d’arguments de la ligne de commande'],
  [/^(argv)$/, 'le tableau des arguments de la ligne de commande'],
  [/^(a|b|x|y)$/, 'une valeur utilisée dans un calcul ou une comparaison']
];
const roleOf = (name, t) => { const r = ROLES.find(r => r[0].test(name)); if (r) return r[1]; if (/\*/.test(t)) return 'un pointeur (une adresse)'; if (/char/.test(t)) return 'un caractère'; if (/int|long|short|size_t/.test(t)) return 'un nombre'; return 'une variable du programme'; };

/* ---------- fonctions de la bibliothèque et du système ---------- */
const LIB = {
  write: { d: 'écrit des octets sur un descripteur de fichier (1 = l’écran, 2 = les erreurs).', a: ['le descripteur : 1 pour l’écran (stdout), 2 pour stderr', 'l’adresse des octets à écrire (pas leur valeur)', 'combien d’octets écrire'], ret: 'le nombre d’octets écrits, ou -1 en cas d’erreur',
    chg: [['Remplacer le [[1]] du début par [[2]]', 'le texte part sur la sortie d’erreur au lieu de l’écran normal'], ['Remplacer le dernier argument par [[0]]', 'rien n’est écrit'], ['Mettre un nombre plus grand que la zone', 'write lit au-delà de la zone : comportement indéfini']],
    trap: ['Pourquoi donne-t-on une adresse (&c, une chaîne) à write et pas directement le caractère ?', 'write attend l’adresse où se trouvent les octets (un const void *), pas leur valeur. Pour une variable, on passe son adresse avec &.'] },
  read: { d: 'lit des octets depuis un descripteur de fichier dans une zone mémoire.', ret: 'le nombre d’octets lus, 0 en fin de fichier, -1 en cas d’erreur', chg: [['Changer la taille demandée', 'on peut lire plus que la zone prévue : écriture hors zone']], trap: ['Que retourne read à la fin d’un fichier ?', '0. Et -1 si une erreur survient.'] },
  malloc: { d: 'réserve de la mémoire sur le tas et retourne son adresse.', a: ['le nombre d’octets à réserver'], ret: 'l’adresse de la zone, ou NULL si la mémoire manque', chg: [['Oublier de tester NULL', 'si malloc échoue, on écrit dans NULL : plantage (segfault)'], ['Oublier [[free]]', 'fuite de mémoire : Valgrind la signale']], trap: ['Que doit-on faire après un malloc ?', 'Tester que le résultat n’est pas NULL, s’en servir, puis libérer avec free quand on n’en a plus besoin.'] },
  calloc: { d: 'réserve de la mémoire et la remplit de zéros.', ret: 'l’adresse de la zone, ou NULL', trap: ['Quelle différence entre calloc et malloc ?', 'calloc met toute la zone à 0 et prend deux arguments (nombre, taille d’un élément).'] },
  realloc: { d: 'agrandit ou réduit une zone mémoire déjà réservée.', ret: 'la nouvelle adresse (peut changer), ou NULL', trap: ['Pourquoi ne pas écrire p = realloc(p, …) directement ?', 'Si realloc échoue il retourne NULL et l’ancienne adresse est perdue : fuite mémoire.'] },
  free: { d: 'libère une zone réservée avec malloc.', ret: 'rien', chg: [['Appeler free deux fois sur la même adresse', 'double free : plantage'], ['Oublier free', 'fuite de mémoire']], trap: ['Que contient le pointeur après free ?', 'Toujours la même adresse, devenue invalide. On met souvent le pointeur à NULL pour éviter de s’en servir par erreur.'] },
  printf: { d: 'affiche du texte formaté sur l’écran.', ret: 'le nombre de caractères affichés', chg: [['Changer le format', 'un format qui ne correspond pas aux arguments donne un affichage faux ou un plantage']], trap: ['Que retourne printf ?', 'Le nombre de caractères affichés (ou une valeur négative en cas d’erreur).'] },
  putchar: { d: 'affiche un caractère sur l’écran.', ret: 'le caractère écrit, ou EOF' },
  puts: { d: 'affiche une chaîne puis un retour à la ligne.', ret: 'un nombre positif, ou EOF' },
  strlen: { d: 'compte les caractères d’une chaîne, sans le [[\'\\0\']] final.', ret: 'la longueur', chg: [['Donner NULL', 'plantage (segfault)']], trap: ['strlen("abc") vaut combien, et combien d’octets occupe la chaîne ?', '3 caractères comptés, mais 4 octets en mémoire (le \'\\0\' final compte pour la place, pas pour strlen).'] },
  strcpy: { d: 'copie une chaîne dans une autre.', chg: [['Destination trop petite', 'écriture hors zone : comportement indéfini']], trap: ['Quel est le danger de strcpy ?', 'Elle ne vérifie pas la taille de la destination : si elle est trop petite, on écrit hors de la zone.'] },
  strcmp: { d: 'compare deux chaînes.', ret: '0 si elles sont égales, un nombre négatif ou positif sinon', trap: ['Pourquoi écrire strcmp(a, b) == 0 et pas a == b ?', 'Avec == on compare les adresses, pas le contenu. strcmp compare caractère par caractère.'] },
  strdup: { d: 'copie une chaîne dans une zone neuve réservée avec malloc.', ret: 'l’adresse de la copie, ou NULL', trap: ['Que doit-on faire de la valeur retournée par strdup ?', 'La libérer avec free : strdup utilise malloc.'] },
  memcpy: { d: 'copie un nombre d’octets d’une zone vers une autre.', trap: ['Quelle différence entre memcpy et memmove ?', 'memmove gère le cas où les deux zones se chevauchent, pas memcpy.'] },
  memset: { d: 'remplit une zone avec un octet donné.' },
  exit: { d: 'arrête tout le programme avec un code de retour.', chg: [['Changer le code', '0 veut dire « succès », autre chose veut dire « erreur » pour le shell']] },
  atoi: { d: 'convertit une chaîne en entier.', trap: ['Que retourne atoi pour "abc" ?', '0, et on ne peut pas distinguer cette erreur d’un vrai 0.'] },
  open: { d: 'ouvre un fichier et retourne un descripteur.', ret: 'un descripteur (≥ 0) ou -1', trap: ['Que faut-il tester après open ?', 'Que le résultat n’est pas -1.'] },
  close: { d: 'ferme un descripteur de fichier.', ret: '0 ou -1' },
  fopen: { d: 'ouvre un fichier et retourne un FILE *.', ret: 'un FILE *, ou NULL', trap: ['Que faut-il tester après fopen ?', 'Que le résultat n’est pas NULL.'] },
  fclose: { d: 'ferme un fichier ouvert avec fopen.' },
  getline: { d: 'lit une ligne entière en réservant la mémoire nécessaire.', trap: ['Qui libère la mémoire de getline ?', 'Toi, avec free.'] },
  perror: { d: 'affiche un message d’erreur système sur stderr.' },
  isatty: { d: 'dit si un descripteur est relié à un terminal.' },
  fork: { d: 'crée un nouveau processus, copie du processus courant.', ret: '0 dans l’enfant, le pid de l’enfant dans le parent, -1 si erreur' },
  wait: { d: 'attend la fin d’un processus enfant.' },
  execve: { d: 'remplace le programme courant par un autre.', trap: ['Que se passe-t-il après un execve réussi ?', 'Rien : le programme courant est remplacé, le code qui suit n’est jamais exécuté.'] }
};

/* ---------- lecture du fichier ---------- */
const headParams = s => {
  const t = s.trim(); if (!t || t === 'void') return [];
  return splitTop(t, ',').map(p => {
    if (p === '...') return { variadic: true, t: '...', n: '...' };
    const fp = p.match(/^(.*?)\(\s*\*\s*(\w+)\s*\)\s*\((.*)\)$/); if (fp) return { t: fp[1].trim() + ' (*)(' + fp[3] + ')', n: fp[2] };
    const m = p.match(/^(.*?)(\w+)((?:\[[^\]]*\])*)$/);
    if (!m || !m[1].trim() || KW.has(m[2])) return { t: p.replace(/\s+/g, ' '), n: '' };
    return { t: fixType(m[1] + (m[3] ? ' [ ]' : '')), n: m[2] };
  });
};
function fixType(t){ return t.replace(/\s*\*\s*/g, ' *').replace(/\*\s+\*/g, '**').replace(/\s+/g, ' ').trim(); }
const _unused = t => t.replace(/\s*\*\s*/g, ' *').replace(/\*\s+\*/g, '**').replace(/\s+/g, ' ').trim();
const declList = (base, rest) => splitTop(rest, ',').map(d => {
  const m = d.match(/^(\**)\s*(\w+)((?:\[[^\]]*\])*)\s*(?:=\s*([\s\S]+))?$/); if (!m || KW.has(m[2])) return null;
  return { n: m[2], t: fixType(base + (m[1] ? ' ' + m[1] : '') + (m[3] ? ' ' + m[3] : '')), init: m[4] ? m[4].trim() : null, arr: m[3] };
});
const humanAtom = a => {
  a = a.trim(); while (/^\(.*\)$/.test(a) && inner('(' + a.slice(1)) === a.slice(1, -1)) a = a.slice(1, -1).trim();
  const cmp = { '==': 'est égal à', '!=': 'est différent de', '<=': 'est inférieur ou égal à', '>=': 'est supérieur ou égal à', '<': 'est inférieur à', '>': 'est supérieur à' };
  let m;
  if ((m = a.match(/^(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)$/))) {
    const r = m[3].trim(); const note = r === 'NULL' ? ' (aucune adresse)' : r === "'\\0'" ? ' (le caractère de fin de chaîne, code 0)' : r === '0' && m[2] === '<' ? ' (donc négatif)' : '';
    return code(m[1].trim()) + ' ' + cmp[m[2]] + ' ' + code(r) + note;
  }
  if ((m = a.match(/^!\s*(.+)$/))) return code(m[1].trim()) + ' est faux (vaut 0 ou NULL)';
  return code(a) + ' est vrai (différent de 0)';
};
const humanCond = c => splitTop(c, '||').map(o => splitTop(o, '&&').map(humanAtom).join(' ET ')).join(' OU ');

const explainC = (src, fname, opts = {}) => {
  const FN = opts.fns || {}, raw = String(src).replace(/\r/g, '').split('\n'), N = raw.length;
  /* 1. commentaires */
  let inB = false;
  const info = raw.map(l => {
    const tr = l.trim(); let cm = null, cd = l;
    if (inB) { cm = tr; if (tr.includes('*/')) inB = false; cd = ''; }
    else if (/^\/\*/.test(tr)) { cm = tr; if (!tr.includes('*/')) inB = true; cd = ''; }
    else if (/^\/\//.test(tr)) { cm = tr; cd = ''; }
    else { const k = cd.indexOf('//'); if (k >= 0 && (cd.slice(0, k).match(/"/g) || []).length % 2 === 0) cd = cd.slice(0, k); cd = cd.replace(/\/\*.*?\*\//g, ''); }
    return { cm, cd: cd.trim() };
  });
  /* 2. fonctions, types et variables */
  const funcs = [], globals = {}, protos = {};
  const SIG = /^((?:(?:static|inline|extern|const|unsigned|signed|struct\s+\w+|enum\s+\w+)\s+)*[A-Za-z_]\w*[\w\s\*]*?)\b([A-Za-z_]\w*)\s*\((.*)\)\s*(\{?)$/;
  let depth = 0;
  const depthAt = [];
  info.forEach((o, i) => {
    depthAt[i] = depth; const t = noStr(o.cd);
    if (!depth && !o.cm && !/^#/.test(t) && t) {
      const s = t.replace(/;$/, ''), m = o.cd.replace(/;$/, '').match(SIG);
      if (m && !/;$/.test(t) && !/^(typedef|struct|enum|union)\b/.test(m[1]) && !KW.has(m[2]) && !/=/.test(m[1])) {
        let nx = i + 1; while (nx < N && !info[nx].cd && !info[nx].cm) nx++;
        const brace = m[4] === '{' || (info[nx] && info[nx].cd === '{');
        if (brace) { let ret = ''; for (let k = i - 1; k >= 0 && k > i - 14; k--) { const mm = raw[k].match(/Return:\s*(.*)$/); if (mm) { ret = mm[1].trim(); break; } if (/^\s*\/\*\*/.test(raw[k])) break; } funcs.push({ i, name: m[2], ret: fixType(m[1]), params: headParams(m[3]), raw: m[3], retdoc: ret, end: N, brace: m[4] === '{' }); }
      } else if (m && /;$/.test(t) && !/^(typedef|extern)\b/.test(t) && !KW.has(m[2]) && !/=/.test(m[1])) protos[m[2]] = { ret: fixType(m[1]), params: headParams(m[3]) };
    }
    for (const c of t) { if (c === '{') depth++; else if (c === '}') depth = Math.max(0, depth - 1); }
  });
  funcs.forEach((f, k) => { f.end = k + 1 < funcs.length ? funcs[k + 1].i : N; });
  const fnAt = i => funcs.find(f => i >= f.i && i < f.end) || null;
  const scopes = new Map();
  funcs.forEach(f => {
    const sc = {}; f.params.forEach(p => { if (p.n && !p.variadic) sc[p.n] = { t: p.t, k: 'paramètre' }; });
    for (let i = f.i + 1; i < f.end; i++) { const t = info[i].cd; if (!t || info[i].cm) continue; const m = t.match(DECL_RE); if (m && !/^\s*[\w]+\s*\(/.test(m[2]) && !/^(return|goto)\b/.test(t)) declList(m[1], m[2]).forEach(d => { if (d) sc[d.n] = { t: d.t, k: 'variable locale' }; }); }
    scopes.set(f, sc);
  });
  /* 3. ligne par ligne */
  const out = [], stack = []; let pending = null, needBody = null, inStruct = 0, structName = '', lastCode = null;
  const known = n => Object.prototype.hasOwnProperty.call(FN, n) ? FN[n] : null;
  const mk = (i, o) => Object.assign({ n: i + 1, code: raw[i], kind: 'other', train: false, gist: '', what: '', say: '', parts: [], vars: [], change: [], trap: null }, o);
  info.forEach((o, i) => {
    const line = raw[i], t0 = o.cd, f = fnAt(i), sc = f ? scopes.get(f) : {};
    if (!line.trim()) return out.push(mk(i, { kind: 'blank' }));
    if (o.cm) {
      const c = o.cm.replace(/^\/\*+\s?|\*\/\s*$/g, '').replace(/^\*\s?/, '').trim(); let w, tr = null;
      if (/^\/\*+\s*$/.test(o.cm) || /^\/\*\*?$/.test(o.cm.trim())) w = 'Début du commentaire de documentation. Le compilateur l’ignore, mais le style Holberton (Betty) l’exige au-dessus de chaque fonction.';
      else if (/^\*\/$/.test(o.cm.trim()) || /^\*+\/$/.test(o.cm.trim())) w = 'Fin du commentaire.';
      else if (/^\*?\s*\w+\s+-\s+/.test(o.cm.trim())) { w = 'Résumé : le nom de la fonction, puis ce qu’elle fait en une phrase.'; tr = ['Pourquoi tous ces commentaires ?', 'Betty (la norme de style) exige au-dessus de chaque fonction : son nom, ce qu’elle fait, ses paramètres avec @, et ce qu’elle retourne avec Return.']; }
      else if (/@\w+/.test(c)) w = 'Documente un paramètre : son nom après @, puis ce qu’il contient.';
      else if (/^Return/i.test(c)) w = 'Documente ce que la fonction retourne.';
      else if (/^\/\//.test(o.cm.trim())) w = 'Commentaire sur une ligne : le compilateur l’ignore.';
      else w = 'Ligne de commentaire : le compilateur l’ignore, elle sert à expliquer le code.';
      return out.push(mk(i, { kind: 'comment', gist: 'Commentaire', what: w, trap: tr }));
    }
    let t = t0, closes = null;
    const tn = noStr(t);
    /* préprocesseur */
    let m;
    if (/^#/.test(t)) {
      if ((m = t.match(/^#\s*include\s*([<"])([^>"]+)[>"]/))) {
        const H = { 'stdarg.h': ['va_list, va_start, va_arg et va_end : lire un nombre variable d’arguments (les [[...]])', 'va_start'], 'unistd.h': ['write, read, close, fork… : les appels système', 'write'], 'stdlib.h': ['malloc, free, exit, atoi, NULL…', 'malloc'], 'stdio.h': ['printf, puts, fopen, getline, NULL…', 'printf'], 'string.h': ['strlen, strcpy, strcmp, memcpy…', 'strlen'], 'stddef.h': ['NULL et size_t', 'NULL'], 'limits.h': ['INT_MAX, INT_MIN, CHAR_BIT…', 'INT_MAX'], 'stdint.h': ['les entiers à taille fixe (uint8_t, int32_t…)', 'uint32_t'], 'ctype.h': ['isalpha, isdigit, toupper…', 'isalpha'], 'fcntl.h': ['open et ses options (O_RDONLY…)', 'open'], 'sys/types.h': ['types système (pid_t, ssize_t…)', 'pid_t'], 'sys/stat.h': ['stat, mode des fichiers', 'stat'], 'errno.h': ['errno : le code de la dernière erreur', 'errno'], 'stdbool.h': ['bool, true, false', 'bool'], 'math.h': ['sqrt, pow…', 'sqrt'], 'signal.h': ['signal, kill…', 'signal'], 'time.h': ['time, clock…', 'time'] };
        const h = m[2], own = m[1] === '"', hi = H[h];
        const w = own ? `Copie ici le contenu de ${code(h)}, ton propre fichier d’en-tête : les prototypes et types du projet. Les guillemets disent au compilateur de chercher d’abord dans le dossier du projet.` : `Copie ici le contenu de l’en-tête ${code(h)}${hi ? ' : ' + hi[0] : ''}. Les chevrons [[< >]] disent de le chercher dans les en-têtes du système.`;
        return out.push(mk(i, { kind: 'include', train: true, gist: own ? `Inclut ${h}, l’en-tête du projet` : `Inclut ${h}${hi ? ' (' + hi[0].split(':')[0].split(',')[0] + '…)' : ''}`, what: w, say: `On inclut ${h} ${own ? 'pour avoir les prototypes de nos fonctions' : hi ? 'pour pouvoir utiliser ' + hi[0].split(' : ')[0].replace(/\[\[|\]\]/g, '') : 'parce qu’on utilise ce qu’il contient'}.`,
          change: [['Enlever cette ligne', hi || own ? `le compilateur ne connaît plus ${hi ? code(hi[1]) : 'tes prototypes'} : avertissement ou erreur « implicit declaration »` : 'ce qui vient de cet en-tête n’est plus connu : erreurs de compilation'], ['Mettre des guillemets à la place des chevrons (ou l’inverse)', own ? 'avec des chevrons, le compilateur cherche dans le système et ne trouve pas ton fichier' : 'ça marche souvent quand même, mais ce n’est pas l’usage pour un en-tête du système']],
          trap: ['Quelle différence entre #include <x.h> et #include "x.h" ?', 'Avec chevrons : on cherche dans les en-têtes du système. Avec guillemets : on cherche d’abord dans le dossier du projet (ton propre .h).'] }));
      }
      if ((m = t.match(/^#\s*ifndef\s+(\w+)/))) return out.push(mk(i, { kind: 'guard', train: true, gist: `Début de l’include guard ${m[1]}`, what: `Début d’une « include guard » : si le nom ${code(m[1])} n’est pas encore défini, on lit tout ce qui suit jusqu’au [[#endif]]. Sinon on saute tout.`, say: 'C’est une protection pour que le fichier .h ne soit pas inclus deux fois.', change: [['Enlever le #ifndef / #define / #endif', 'si le .h est inclus deux fois, le compilateur dit « redefinition » (types ou structures définis deux fois)'], ['Changer le nom ici sans le changer dans le #define', 'la protection ne marche plus']], trap: ['À quoi sert ce #ifndef ?', 'Éviter qu’un .h soit copié deux fois dans le même fichier, ce qui provoquerait des erreurs de redéfinition. Le nom est souvent le nom du fichier en majuscules.'] }));
      if ((m = t.match(/^#\s*define\s+(\w+)\s*$/))) return out.push(mk(i, { kind: 'guard', train: true, gist: `Définit ${m[1]}, fin de l’include guard`, what: `Définit le nom ${code(m[1])} (sans valeur). Ainsi, la prochaine fois qu’on lira le #ifndef, ${code(m[1])} existera déjà et tout sera sauté.`, change: [['Oublier cette ligne', 'la protection ne protège rien : le .h sera relu à chaque inclusion']], trap: ['Pourquoi ce #define n’a pas de valeur ?', 'On n’a besoin que de son existence : #ifndef teste seulement si le nom est défini.'] }));
      if ((m = t.match(/^#\s*define\s+(\w+)\(([^)]*)\)\s*(.*)$/))) return out.push(mk(i, { kind: 'define', train: true, gist: `Macro ${m[1]}(${m[2]})`, what: `Définit une macro avec paramètres : avant la compilation, chaque ${code(m[1] + '(…)')} est remplacé par ${code(m[3] || '…')}. Ce n’est pas une fonction : il n’y a ni appel ni type.`, change: [['Enlever les parenthèses autour des paramètres dans le corps', 'un appel comme ' + m[1] + '(a + b) peut donner un mauvais calcul à cause des priorités']], trap: ['Quel est le danger d’une macro ?', 'Elle est copiée telle quelle : un argument avec effet (x++) peut être évalué plusieurs fois, et sans parenthèses les priorités des opérateurs peuvent casser le calcul.'] }));
      if ((m = t.match(/^#\s*define\s+(\w+)\s+(.+)$/))) return out.push(mk(i, { kind: 'define', train: true, gist: `Constante ${m[1]} = ${m[2]}`, what: `Définit la constante ${code(m[1])} : avant la compilation, chaque ${code(m[1])} du fichier est remplacé par ${code(m[2])}. Le compilateur ne voit jamais le nom.`, say: `${m[1]} est une constante pour ne pas écrire ${m[2]} partout.`, change: [['Changer la valeur', 'tout le code qui utilise ' + m[1] + ' change en même temps : c’est tout l’intérêt'], ['Ajouter un [[;]] à la fin', 'le point-virgule fait partie de la valeur et casse souvent les expressions']], trap: ['Différence entre #define et une variable const ?', '#define remplace du texte avant la compilation (pas de type, pas de mémoire). Une variable const a un type et une adresse.'] }));
      if (/^#\s*endif/.test(t)) return out.push(mk(i, { kind: 'guard', gist: 'Fin de l’include guard', what: 'Fin du bloc commencé par #ifndef (ou #ifdef) : on revient à la lecture normale.' }));
      if (/^#\s*(ifdef|if|else|elif|undef|pragma)/.test(t)) return out.push(mk(i, { kind: 'define', gist: 'Directive du préprocesseur', what: 'Directive du préprocesseur : une instruction traitée avant la compilation, qui choisit quelles lignes garder.' }));
      return out.push(mk(i, { kind: 'define', gist: 'Directive du préprocesseur', what: 'Directive du préprocesseur (ligne qui commence par #) : traitée avant la compilation.' }));
    }
    /* fermetures d’accolades */
    if ((m = t.match(/^\}\s*(.*)$/)) && !inStruct) {
      const top = stack.pop(), rest = m[1].trim();
      closes = top ? `Ferme ${top.text} (ligne ${top.n}).` : 'Ferme le bloc ouvert plus haut.';
      if (!rest) { const nf = top && top.fn; return out.push(mk(i, { kind: 'brace', gist: 'Ferme un bloc', what: closes + (nf ? ' Après cette accolade, la fonction est terminée.' : ' La suite du code ne fait plus partie de ce bloc.') })); }
      if (rest === ';') return out.push(mk(i, { kind: 'brace', gist: 'Ferme un bloc', what: closes }));
      t = rest;
    }
    const tn2 = noStr(t);
    /* structures et enums */
    if (inStruct) {
      if ((m = t.match(/^\}\s*(\w*)\s*;?$/))) { inStruct--; const nm = m[1]; return out.push(mk(i, { kind: 'struct', train: !!nm, gist: nm ? `Fin de la structure, nom court ${nm}` : 'Fin de la structure', what: nm ? `Fin de la structure. Grâce à [[typedef]], on peut maintenant écrire ${code(nm)} au lieu de ${code('struct ' + structName)} pour déclarer une variable de ce type.` : 'Fin de la structure.', trap: nm ? ['Pourquoi typedef, et quelle différence entre struct ' + (structName || 'x') + ' et ' + nm + ' ?', 'typedef donne un nom court au type. struct ' + (structName || 'x') + ' et ' + nm + ' désignent le même type, mais on n’a plus à écrire le mot struct.'] : null })); }
      if ((m = t.match(/^(.*?)\(\s*\*\s*(\w+)\s*\)\s*\((.*)\)\s*;$/))) return out.push(mk(i, { kind: 'member', train: true, gist: `Membre ${m[2]} : un pointeur de fonction`, what: `Un membre de la structure qui est un pointeur de fonction : il peut contenir l’adresse d’une fonction qui retourne ${code(m[1].trim())} et reçoit ${code(m[3] || 'rien')}. On l’appelle ensuite comme une fonction.`, say: 'Ça permet de choisir quelle fonction appeler selon une valeur, sans enchaîner des if.', change: [['Retirer les parenthèses autour de [[*' + m[2] + ']]', 'la ligne devient « une fonction qui retourne un pointeur » : ça ne veut plus dire la même chose']], trap: ['Pourquoi les parenthèses dans (*' + m[2] + ') ?', 'Sans elles, ' + m[1].trim() + ' *' + m[2] + '(…) déclare une fonction qui retourne un pointeur. Les parenthèses disent « un pointeur vers une fonction ».'] }));
      if ((m = t.match(DECL_RE))) { const ds = declList(m[1], m[2]).filter(Boolean); return out.push(mk(i, { kind: 'member', gist: `Membre ${ds.map(d => d.n).join(', ')} de la structure`, what: `Un membre (champ) de la structure : ${ds.map(d => code(d.n) + ' de type ' + code(d.t)).join(', ')}. Chaque variable du type aura son propre exemplaire de ce champ.` })); }
      if (/^\{$/.test(t)) return out.push(mk(i, { kind: 'brace', gist: 'Ouvre la structure', what: 'Ouvre la liste des membres de la structure.' }));
      return out.push(mk(i, { kind: 'member', gist: 'Valeur de l’énumération', what: 'Une valeur de l’énumération ou un membre de la structure.' }));
    }
    if ((m = tn2.match(/^(typedef\s+)?(struct|union|enum)\s*(\w*)\s*(\{?)\s*$/))) {
      structName = m[3] || ''; const wr = m[2] === 'struct' ? 'structure' : m[2] === 'enum' ? 'énumération' : 'union';
      if (m[4]) inStruct++; else needBody = { n: i + 1, text: 'la ' + wr + ' ' + code(structName), struct: true };
      if (m[4]) stack.length;
      return out.push(mk(i, { kind: 'struct', train: true, gist: `Début de ${m[1] ? 'typedef ' : ''}${m[2]} ${m[3]}`, what: `Début de la définition ${m[2] === 'struct' ? 'd’une structure' : m[2] === 'enum' ? 'd’une énumération' : 'd’une union'}${m[3] ? ' nommée ' + code(m[3]) : ''}${m[1] ? ', avec [[typedef]] pour lui donner un nom court' : ''}. ${m[2] === 'struct' ? 'Une structure regroupe plusieurs variables (les membres) sous un seul type.' : m[2] === 'enum' ? 'Une énumération donne des noms à des valeurs entières (0, 1, 2…).' : 'Une union range plusieurs membres au même endroit de la mémoire.'}`, trap: m[2] === 'struct' ? ['Que fait sizeof sur une structure ?', 'Elle donne la taille totale, qui peut être plus grande que la somme des membres à cause de l’alignement (du « padding »).'] : null }));
    }
    if (inStruct === 0 && needBody && needBody.struct && /^\{$/.test(t)) { needBody = null; inStruct++; return out.push(mk(i, { kind: 'brace', gist: 'Ouvre la structure', what: 'Ouvre la liste des membres de la structure.' })); }
    /* accolade ouvrante seule */
    if (t === '{') { const b = needBody || pending; const fnb = b && b.fn; stack.push(b ? { n: b.n, text: b.text, fn: b.fn } : { n: i + 1, text: 'ce bloc' }); needBody = null; pending = null; return out.push(mk(i, { kind: 'brace', gist: 'Ouvre un bloc', what: b ? `Ouvre ${fnb ? 'le corps' : 'le bloc'} ${de(b.text)} (ligne ${b.n}). Tout ce qui est entre cette accolade et son accolade fermante en fait partie.` : 'Ouvre un bloc : un groupe d’instructions.' })); }

    /* contexte commun */
    const idents = [...new Set((tn2.match(/[A-Za-z_]\w*/g) || []).filter(x => !KW.has(x) && sc && sc[x]))];
    const vars = idents.slice(0, 6).map(x => ({ n: x, t: sc[x].t, kind: sc[x].k, role: roleOf(x, sc[x].t), inside: typeInside(sc[x].t) }));
    const parts = []; const seenCall = new Set();
    const callParts = s => {
      let c; const re = /\b([A-Za-z_]\w*)\s*\(/g;
      while ((c = re.exec(s))) {
        const nm = c[1]; if (KW.has(nm) || seenCall.has(nm)) continue; seenCall.add(nm);
        const args = splitTop(inner(s.slice(c.index)), ',');
        if (nm === 'va_start') parts.push(`${code('va_start(' + args.join(', ') + ')')} : prépare la lecture des arguments variables. Le 2e argument doit être le dernier paramètre nommé de la fonction.`);
        else if (nm === 'va_end') parts.push(`${code('va_end(' + args[0] + ')')} : termine la lecture des arguments variables. Obligatoire quand on a fini.`);
        else if (nm === 'va_copy') parts.push(`${code('va_copy')} : fait une copie de la liste d’arguments pour la relire.`);
        else if (nm === 'va_arg') { const ptr = /^\*/.test(args[0] || ''); parts.push(`${code('va_arg(' + args.join(', ') + ')')} : lit l’argument suivant, en le prenant comme un ${code(args[1] || '?')}, et avance d’un cran dans la liste${ptr ? '. Le [[*]] est là parce que ' + code(args[0].replace('*', '').trim()) + ' est un pointeur vers la va_list : on suit le pointeur pour atteindre la vraie liste' : ''}.`); }
        else if (known(nm)) parts.push(`${code(nm + '(' + args.join(', ') + ')')} : fonction de ce projet${known(nm).file ? ', définie dans ' + code(known(nm).file) : ''}${known(nm).desc ? ' : ' + known(nm).desc.replace(/\.$/, '') : ''}.`);
        else if (LIB[nm]) { const L = LIB[nm]; parts.push(`${code(nm + '(' + args.join(', ') + ')')} : ${L.d}` + (L.a ? ' Arguments : ' + args.map((a, k) => L.a[k] ? code(a) + ' = ' + L.a[k] : code(a)).join(' ; ') + '.' : '') + (L.ret ? ' Retourne ' + L.ret + '.' : '')); }
        else if (nm !== (f && f.name) && !/^[A-Z_0-9]+$/.test(nm)) parts.push(`${code(nm + '(…)')} : appel d’une fonction${protos[nm] ? ' déclarée plus haut' : ''}.`);
      }
    };
    callParts(t);
    if (/'\\0'/.test(t)) parts.push(`${code("'\\0'")} est le caractère nul, de code 0 : il marque la fin d’une chaîne en C.`);
    if (/'\\n'/.test(t)) parts.push(`${code("'\\n'")} est le retour à la ligne (code 10).`);
    if (/\+\s*'0'/.test(t)) parts.push(`${code("+ '0'")} transforme un chiffre (0 à 9) en son caractère : '0' vaut 48 en ASCII, donc 5 + '0' donne '5'.`);
    if (/-\s*'0'/.test(t)) parts.push(`${code("- '0'")} transforme un caractère chiffre en nombre : '5' - '0' vaut 5.`);
    if (/%\s*10\b/.test(t)) parts.push(`${code('% 10')} donne le reste de la division par 10 : le dernier chiffre.`);
    if (/\/\s*10\b/.test(t) && !/\/\*/.test(t)) parts.push(`${code('/ 10')} retire le dernier chiffre (division entière).`);
    if (/\bNULL\b/.test(tn2)) parts.push(`${code('NULL')} est l’adresse « rien » : un pointeur NULL ne pointe sur aucune donnée valide.`);
    if (/\(void\)\s*\w+/.test(t)) parts.push(`${code('(void)x')} indique au compilateur qu’on n’utilise volontairement pas ${code('x')} (évite l’avertissement « unused parameter »).`);
    if ((m = t.match(/\b(\w+)\s*\[\s*([^\]]+)\]/)) && !/^\s*(char|int|long|short|float|double|unsigned)\b/.test(t)) parts.push(`${code(m[0])} : l’élément à la position ${code(m[2])} de ${code(m[1])} (on compte à partir de 0). C’est la même chose que ${code('*(' + m[1] + ' + ' + m[2] + ')')}.`);
    if ((m = tn2.match(/(?:^|[=(,]\s*|return\s*\(?\s*)&\s*(\w+)/)) && !/&&/.test(tn2.slice(m.index))) parts.push(`${code('&' + m[1])} est l’adresse de la variable ${code(m[1])} (où elle est rangée en mémoire), pas sa valeur.`);
    if ((m = tn2.match(/(?:^|[=(,;]\s*|\breturn\s+)\*\s*(\w+)/))) parts.push(`${code('*' + m[1])} suit le pointeur ${code(m[1])} pour lire (ou écrire) la valeur qui est à cette adresse.`);
    if ((m = tn2.match(/(\w+)\s*->\s*(\w+)/))) parts.push(`${code(m[1] + '->' + m[2])} : le champ ${code(m[2])} de la structure vers laquelle ${code(m[1])} pointe.`);
    if ((m = t.match(/sizeof\s*\(?([^;)]+?)\)?\s*(?:[;,)*]|$)/))) parts.push(`${code('sizeof(' + m[1].trim() + ')')} : la taille en octets (calculée à la compilation).`);
    if ((m = t.match(/\(\s*(unsigned\s+)?(int|char|long|short|float|double|size_t)\s*\*?\s*\)\s*[\w(]/)) && !/^\(void\)/.test(t)) parts.push(`${code(m[0].match(/\([^)]*\)/)[0])} est une conversion de type (un « cast ») : on force la valeur à être lue comme ce type.`);
    if (/\?[^?]*:/.test(tn2) && !/\bcase\b/.test(tn2)) parts.push('Opérateur [[? :]] : « condition ? valeur si vrai : valeur si faux ».');
    const stringLits = (t.match(/"(?:\\.|[^"\\])*"/g) || []).slice(0, 2); stringLits.forEach(s => parts.push(`${code(s)} est une chaîne littérale : stockée en lecture seule, avec un [[\\0]] caché à la fin (donc ${s.replace(/\\./g, 'x').length - 2 + 1} octets). On ne doit pas la modifier.`));
    const base = { vars, parts };
    const finish = (r) => {
      if (needBody && !needBody.struct && !r.header) { r.what = `Corps sans accolades ${de(needBody.text)} (ligne ${needBody.n}) : seule cette instruction dépend de la condition. ` + r.what; needBody = null; }
      if (closes) r.what = closes + ' Puis : ' + r.what;
      lastCode = t;
      return out.push(mk(i, Object.assign(base, r)));
    };
    const header = (text, hasBrace, extra) => { const e = { n: i + 1, text, fn: false }; if (hasBrace) { stack.push(e); pending = null; } else { needBody = e; pending = e; } return Object.assign({ header: true }, extra); };

    /* signature de fonction */
    if (f && f.i === i) {
      const ps = f.params.filter(p => !p.variadic), va = f.params.some(p => p.variadic);
      const name = f.name, ret = f.ret.replace(/\bstatic\b/, '').trim();
      const e = { n: i + 1, text: 'la fonction ' + code(name), fn: true }; if (f.brace) stack.push(e); else pending = e;
      const pd = ps.map(p => `${code(p.n || p.t)} (${code(p.t)}), ${roleOf(p.n, p.t)}`).join(' ; ');
      const doc = f.retdoc ? ` Selon sa documentation, elle retourne : ${f.retdoc}.` : '';
      const vp = ps.map(p => ({ n: p.n, t: p.t, kind: 'paramètre', role: roleOf(p.n, p.t), inside: typeInside(p.t) })).filter(p => p.n);
      const chg = [[`Changer le type de retour ${code(ret)} en [[void]]`, 'la fonction ne retourne plus rien : chaque [[return (valeur)]] devient une erreur, et ceux qui utilisent son résultat ne compilent plus'], ['Ajouter ou enlever un paramètre', 'il faut aussi changer le prototype dans le .h et tous les appels, sinon « too many/few arguments » ou « conflicting types »']];
      if (ps.some(p => /\bconst\b/.test(p.t))) chg.push(['Enlever [[const]] devant le paramètre', 'ça compile encore, mais on perd la promesse « cette fonction ne modifiera pas la chaîne »']);
      let trap = ['Pourquoi cette fonction est-elle déclarée dans le .h ?', 'Pour que les autres fichiers .c puissent l’appeler : le prototype dit au compilateur son nom, ses paramètres et son type de retour.'];
      if (va) trap = ['Que veut dire [[...]] dans la liste des paramètres ?', 'La fonction est variadique : elle accepte un nombre variable d’arguments après le dernier paramètre nommé. On les lit avec va_start, va_arg et va_end (stdarg.h).'];
      else if (ps.some(p => /va_list\s*\*/.test(p.t))) trap = ['Pourquoi passer un pointeur vers la va_list (va_list *) et pas la va_list elle-même ?', 'Pour que la fonction appelée avance dans la MÊME liste : avec un pointeur, l’appelant voit que les arguments ont été consommés. En passant la va_list par valeur, l’appelant ne saurait plus où il en est.'];
      else if (/\bstatic\b/.test(f.ret)) trap = ['Que veut dire [[static]] devant une fonction ?', 'La fonction n’est visible que dans ce fichier .c : les autres fichiers ne peuvent pas l’appeler.'];
      else if (name === 'main') trap = ['Que retourne main, et à quoi ça sert ?', '0 veut dire « tout s’est bien passé ». Le shell lit ce code avec $?.'];
      return finish(Object.assign({ header: true, kind: 'sig', train: true, gist: `Définit ${name}(${ps.map(p => p.t).join(', ')}) qui retourne ${ret}`, what: `Début de la fonction ${code(name)}. Elle retourne un ${code(ret)}${ps.length ? ' et reçoit ' + pd : ' et ne reçoit rien'}${va ? ' ; puis [[...]] : un nombre variable d’arguments en plus' : ''}.${doc}`, say: `${name} prend ${ps.length ? ps.map(p => p.n || p.t).join(' et ') : 'aucun argument'} et retourne ${ret.replace('int', 'un entier')}.`, vars: vp, change: chg, trap }));
    }
    /* prototype */
    if (!depthAt[i] && /;$/.test(t0) && (m = t0.replace(/;$/, '').match(SIG)) && !KW.has(m[2]) && !/^(typedef|extern|return)\b/.test(t0)) {
      const nm = m[2], ps = headParams(m[3]).filter(p => !p.variadic);
      return finish({ kind: 'proto', train: true, gist: `Prototype de ${nm}`, what: `Prototype : annonce au compilateur que la fonction ${code(nm)} existe (elle retourne un ${code(fixType(m[1]))}${ps.length ? ' et reçoit ' + ps.map(p => code(p.t + (p.n ? ' ' + p.n : ''))).join(', ') : ''}) sans donner son code. Ainsi les autres fichiers peuvent l’appeler.${known(nm) && known(nm).file ? ' Le code est dans ' + code(known(nm).file) + '.' : ''}`, vars: [], change: [['Changer le type ou les paramètres ici sans changer la définition', 'erreur « conflicting types » à la compilation'], ['Oublier ce prototype', 'avertissement « implicit declaration » : le compilateur devine un type et peut se tromper']], trap: ['Pourquoi les prototypes sont-ils dans un fichier .h ?', 'Pour les inclure dans chaque .c qui appelle ces fonctions, sans recopier. Un seul endroit à modifier si la fonction change.'] });
    }
    /* contrôles */
    if ((m = tn2.match(/^if\s*\(/)) && /^if\s*\(/.test(t)) {
      const c = inner(t), hb = /\{\s*$/.test(t);
      const ch = [], an = /(<=|>=|[^=!<>]<[^=]|[^=!<>-]>[^=]|==|!=)/.exec(c);
      if (/==/.test(c)) ch.push(['Remplacer [[==]] par [[!=]]', 'la condition s’inverse : le bloc s’exécute dans tous les cas où il ne s’exécutait pas']);
      if (/!=/.test(c)) ch.push(['Remplacer [[!=]] par [[==]]', 'la condition s’inverse']);
      if (/(^|[^<>=!])<([^=]|$)/.test(c)) ch.push(['Remplacer [[<]] par [[<=]]', 'une valeur de plus passe le test : classique « décalage de un » (off-by-one)']);
      if (/&&/.test(c)) ch.push(['Remplacer [[&&]] par [[||]]', 'il suffit que UNE condition soit vraie au lieu de toutes']);
      if (/\|\|/.test(c)) ch.push(['Remplacer [[||]] par [[&&]]', 'il faut maintenant que TOUTES les conditions soient vraies']);
      if (!ch.length) ch.push(['Inverser la condition avec [[!]]', 'le bloc s’exécute quand il ne s’exécutait pas']);
      let tr = ['Que se passe-t-il si la condition est fausse ?', 'Le programme saute le bloc (ou l’instruction) et continue après.'];
      if (/[^=!<>]=[^=]/.test(noStr(c))) tr = ['Que se passe-t-il avec un seul [[=]] dans un if ?', 'C’est une affectation, pas une comparaison : la variable reçoit la valeur, et la condition est vraie si cette valeur n’est pas 0. Erreur classique.'];
      else if (/== *NULL|!= *NULL|!\s*\w+\s*\)?$/.test(c) || /NULL/.test(c)) tr = ['Pourquoi tester NULL avant de se servir du pointeur ?', 'Lire ou écrire à travers un pointeur NULL fait planter le programme (segmentation fault). On vérifie d’abord.'];
      else if (/\[\s*\w+\s*\+\s*1\s*\]/.test(c)) tr = ['Peut-on lire l’élément suivant sans risque ?', 'Seulement si l’élément courant n’est pas le dernier. Ici on sait que le caractère courant n’est pas [[\'\\0\']], donc la case suivante existe forcément (au pire c’est le [[\'\\0\']] final).'];
      else if (/'\\0'/.test(c)) tr = ['Que vaut [[\'\\0\']] et pourquoi le teste-t-on ?', 'Il vaut 0 : c’est la fin de la chaîne. On le teste pour ne pas lire après la fin.'];
      return finish(header('le [[if]]', hb, { kind: 'if', train: true, gist: `Teste si ${humanCond(c).replace(/\[\[|\]\]/g, '')}`, what: `Condition : le bloc ou l’instruction qui suit n’est exécuté que si ${humanCond(c)}. Sinon on passe au [[else]] s’il y en a un, ou à la suite.`, say: `Si ${humanCond(c).replace(/\[\[|\]\]/g, '')}, alors on fait ce qui suit.`, change: ch.slice(0, 3), trap: tr }));
    }
    if (/^else\s+if\s*\(/.test(t)) { const c = inner(t.replace(/^else\s+/, '')), hb = /\{\s*$/.test(t); return finish(header('le [[else if]]', hb, { kind: 'if', train: true, gist: `Sinon, teste si ${humanCond(c).replace(/\[\[|\]\]/g, '')}`, what: `Autre condition : ce bloc n’est testé que si les [[if]] précédents étaient faux. Il s’exécute si ${humanCond(c)}.`, say: `Sinon, si ${humanCond(c).replace(/\[\[|\]\]/g, '')}…`, change: [['Remplacer [[else if]] par [[if]]', 'les conditions deviennent indépendantes : plusieurs blocs peuvent s’exécuter au lieu d’un seul'], ['Changer l’ordre des [[else if]]', 'si deux conditions peuvent être vraies en même temps, c’est la première écrite qui gagne']], trap: ['Que se passe-t-il si deux conditions d’une chaîne else if sont vraies ?', 'Seule la première vraie s’exécute : dès qu’un bloc est choisi, les suivants sont sautés.'] })); }
    if (/^else\b\s*\{?\s*$/.test(t)) { const hb = /\{\s*$/.test(t); return finish(header('le [[else]]', hb, { kind: 'else', gist: 'Sinon (aucune condition précédente vraie)', what: 'Sinon : ce bloc s’exécute quand toutes les conditions précédentes de la chaîne étaient fausses.', change: [['Supprimer le [[else]]', 'le code qui suit s’exécuterait dans tous les cas']] })); }
    if ((m = t.match(/^for\s*\((.*)\)\s*\{?\s*$/)) || (m = t.match(/^for\s*\((.*)\)$/))) {
      const c = inner(t), p = splitTop(c, ';'), hb = /\{\s*$/.test(t);
      const ch = []; if (p[1] && /<[^=]/.test(p[1])) ch.push(['Remplacer [[<]] par [[<=]] dans la condition', 'une tour de boucle en trop : on lit ou écrit une case après la fin (off-by-one)']);
      if (p[2]) ch.push([`Supprimer ${code(p[2].trim())}`, 'la variable ne change plus : la boucle ne s’arrête jamais (boucle infinie)']);
      if (p[0] && /=\s*0/.test(p[0])) ch.push(['Démarrer à [[1]] au lieu de [[0]]', 'on saute le premier élément']);
      let ftrap = ['Dans quel ordre s’exécutent les trois parties d’un for ?', 'Le premier morceau une fois ; puis on teste la condition ; si vraie : le corps, puis le 3e morceau, puis on reteste. Si la condition est fausse dès le début, le corps ne s’exécute jamais.'];
      if (p[1] && /<=/.test(p[1])) { ch.unshift(['Remplacer [[<=]] par [[<]]', 'on s’arrête une case plus tôt : pour un tableau de N cases, [[< N]] est la bonne borne']); ftrap = ['Faut-il [[<]] ou [[<=]] pour parcourir un tableau de N cases ?', 'Les indices vont de 0 à N-1 : avec [[<= N]] on lit ou écrit une case de trop (dépassement de tableau, comportement indéfini).']; }
      return finish(header('la boucle [[for]]', hb, { kind: 'loop', train: true, gist: `Boucle for : ${p[0] ? p[0].trim() : ''}, tant que ${p[1] ? p[1].trim() : 'toujours'}`, what: `Boucle ${code('for')} en trois parties : ${p[0] && p[0].trim() ? '1) ' + code(p[0].trim()) + ' est fait une seule fois au début ; ' : ''}${p[1] && p[1].trim() ? '2) tant que ' + humanCond(p[1].trim()) + ', on exécute le corps ; ' : '2) pas de condition : la boucle ne s’arrête que par un [[break]] ou [[return]] ; '}${p[2] && p[2].trim() ? '3) après chaque tour, on fait ' + code(p[2].trim()) + '.' : '3) rien n’est fait entre deux tours.'}`, say: `On répète le bloc ${p[1] ? 'tant que ' + humanCond(p[1].trim()).replace(/\[\[|\]\]/g, '') : 'sans condition'}.`, change: ch.slice(0, 3), trap: ftrap }));
    }
    if ((m = t.match(/^while\s*\(/)) && !/;\s*$/.test(t0.replace(/\{.*$/, '')) || (/^while\s*\(/.test(t) && !/^\}/.test(t0))) {
      const c = inner(t), hb = /\{\s*$/.test(t);
      let tr = ['Que se passe-t-il si la condition ne devient jamais fausse ?', 'La boucle ne s’arrête jamais (boucle infinie) : il faut que le corps modifie quelque chose qui finit par rendre la condition fausse.'];
      if (/^\*\w+/.test(c.trim()) || /\[\s*\w+\s*\]\s*(!=|==)/.test(c)) tr = ['Comment la boucle sait-elle s’arrêter à la fin d’une chaîne ?', 'Le caractère [[\'\\0\']] vaut 0, donc faux : la condition devient fausse sur la fin de la chaîne.'];
      else if (/div/.test(c) && /\/|>=|>/.test(c)) tr = ['Pourquoi cette condition et pas une autre ?', 'On cherche la plus grande puissance de 10 qui entre dans le nombre : tant que num / div est encore ≥ 10, on multiplie div par 10.'];
      return finish(header('la boucle [[while]]', hb, { kind: 'loop', train: true, gist: `Boucle while : tant que ${humanCond(c).replace(/\[\[|\]\]/g, '')}`, what: `Boucle ${code('while')} : tant que ${humanCond(c)}, on recommence le corps. On teste AVANT chaque tour : si c’est faux dès le début, le corps ne s’exécute jamais.`, say: `Tant que ${humanCond(c).replace(/\[\[|\]\]/g, '')}, on répète.`, change: [['Inverser la condition', 'la boucle ne tourne plus quand elle devait, et tourne quand elle ne devait pas'], ['Oublier de modifier la variable testée dans le corps', 'boucle infinie']], trap: tr }));
    }
    if (/^do\s*\{?\s*$/.test(t)) return finish(header('la boucle [[do … while]]', /\{/.test(t), { kind: 'loop', train: true, gist: 'Début d’une boucle do…while', what: 'Début d’une boucle ' + code('do … while') + ' : le corps s’exécute AU MOINS une fois, puis on teste la condition qui est à la fin.', trap: ['Différence entre while et do…while ?', 'while teste avant le premier tour (peut ne rien faire) ; do…while teste après : au moins un tour.'] }));
    if (/^while\s*\(.*\)\s*;$/.test(t) && closes) return finish({ kind: 'loop', train: true, gist: 'Fin du do…while', what: 'Fin de la boucle do…while : on recommence tant que ' + humanCond(inner(t)) + '.' });
    if ((m = t.match(/^switch\s*\((.*)\)\s*\{?$/))) return finish(header('le [[switch]]', /\{/.test(t), { kind: 'switch', train: true, gist: `switch sur ${m[1]}`, what: `Aiguillage : on regarde la valeur de ${code(m[1])} et on saute au ${code('case')} qui correspond (ou à ${code('default')} s’il n’y en a pas).`, change: [['Enlever un [[break]] à la fin d’un case', 'le programme continue dans le case suivant (« fall-through »)']], trap: ['Que se passe-t-il quand on oublie le break ?', 'Le programme « tombe » dans le case suivant et continue d’exécuter ses instructions, jusqu’à un break ou la fin du switch.'] }));
    if ((m = t.match(/^case\s+(.+?)\s*:\s*(.*)$/))) return finish({ kind: 'case', train: true, gist: `Si la valeur vaut ${m[1]}`, what: `Une valeur possible du ${code('switch')} : on arrive ici quand la valeur est ${code(m[1])}. Ce qui suit s’exécute jusqu’au prochain ${code('break')}.`, change: [['Enlever le [[break]] qui suit', 'on continue dans le case suivant']], trap: ['Pourquoi un break à la fin de chaque case ?', 'Sans lui, l’exécution continue dans le case suivant (fall-through).'] });
    if (/^default\s*:/.test(t)) return finish({ kind: 'case', train: true, gist: 'Cas par défaut du switch', what: 'Cas par défaut : exécuté quand aucune valeur des [[case]] ne correspond.', trap: ['Le default est-il obligatoire ?', 'Non, mais c’est une bonne habitude pour gérer les valeurs inattendues.'] });
    if (/^break\s*;/.test(t)) return finish({ kind: 'jump', gist: 'Sort de la boucle ou du switch', what: 'Sort immédiatement de la boucle ou du ' + code('switch') + ' le plus proche. Le programme reprend juste après.', change: [['Enlever [[break]]', 'dans un switch : fall-through ; dans une boucle : elle continue jusqu’à sa condition de fin']] });
    if (/^continue\s*;/.test(t)) return finish({ kind: 'jump', gist: 'Passe au tour de boucle suivant', what: 'Saute le reste du tour de boucle et passe directement au suivant (avec le 3e morceau d’un [[for]]).' });
    if ((m = t.match(/^goto\s+(\w+)\s*;/))) return finish({ kind: 'jump', gist: `Saute à l’étiquette ${m[1]}`, what: `Saute directement à l’étiquette ${code(m[1] + ':')}. À éviter : le code devient difficile à suivre.` });
    if ((m = t.match(/^return\b\s*(.*);$/))) {
      const v = m[1].trim().replace(/^\((.*)\)$/, '$1'), val = v === '' ? 'rien (fonction void)' : code(v);
      const doc = f && f.retdoc ? ` La documentation de la fonction dit : « ${f.retdoc} ».` : '';
      const ch = []; if (v === '-1') ch.push(['Retourner [[0]] au lieu de [[-1]]', 'l’appelant ne peut plus distinguer une erreur d’un « zéro caractère affiché »']);
      else if (/^0$/.test(v)) ch.push(['Retourner [[1]] au lieu de [[0]]', 'en général 0 signifie « tout va bien » : le sens est inversé']);
      else if (v) ch.push([`Retourner une autre valeur que ${code(v)}`, 'l’appelant reçoit une information fausse : il faut respecter ce que la documentation promet']);
      if (!ch.length) ch.push(['Ajouter une valeur', 'erreur si la fonction est void']);
      ch.push(['Enlever le [[return]] (sur une fonction non void)', 'la fonction retourne une valeur au hasard : comportement indéfini']);
      let tr = ['Que se passe-t-il à la ligne [[return]] ?', 'La fonction s’arrête tout de suite, même s’il reste du code dessous, et l’appelant reçoit la valeur.'];
      if (v === '-1') tr = ['Pourquoi retourner -1 ici ?', 'Une valeur négative ne peut pas être un nombre de caractères : c’est la convention pour signaler une erreur.'];
      else if (/^\(?\w+\)?$/.test(v) && sc && sc[v] && /count|cnt|total|len|i$/.test(v)) tr = ['Que retourne cette fonction ?', `La valeur de ${v} : ici le nombre d’éléments traités. Le programme appelant s’en sert pour savoir combien ont été affichés ou traités.`];
      return finish({ kind: 'return', train: true, gist: v === '' ? 'Quitte la fonction sans valeur' : `Quitte la fonction en retournant ${v}`, what: `Fin de la fonction : elle s’arrête ici et renvoie ${val} à celui qui l’a appelée.${doc} Les parenthèses autour de la valeur sont facultatives (c’est le style Holberton).`, say: `On retourne ${v.replace(/\[\[|\]\]/g, '')} à l’appelant.`, change: ch.slice(0, 3), trap: tr });
    }
    /* déclarations */
    if ((m = t.match(DECL_RE)) && !/^(return|goto|else)\b/.test(t) && !/^\w+\s*\(/.test(m[2])) {
      const ds = declList(m[1], m[2]).filter(Boolean);
      if (ds.length) {
        const w = ds.map(d => `${code(d.n)} : ${d.arr ? 'tableau de ' + code(d.t) : code(d.t)}${d.init !== null ? ', commence à ' + code(d.init) : ', sans valeur de départ (son contenu est au hasard tant qu’on ne lui a rien donné)'}`).join(' ; ');
        const d0 = ds[0], ch = [];
        const withInit = ds.find(d => d.init !== null), noInit = ds.find(d => d.init === null && !/va_list/.test(d.t));
        if (withInit) ch.push([`Enlever le ${code('= ' + withInit.init)} de ${code(withInit.n)}`, `${code(withInit.n)} contient une valeur au hasard (celle qui traînait en mémoire) : résultat imprévisible`]);
        if (withInit && /^-?\d+$/.test(withInit.init)) ch.push([`Démarrer ${code(withInit.n)} à une autre valeur`, 'tous les calculs qui en dépendent sont décalés']);
        if (/^char$/.test(d0.t)) ch.push(['Remplacer [[char]] par [[int]]', 'la variable peut alors contenir de grands nombres ; un char est limité à -128…127 (ou 0…255)']);
        if (/^int$/.test(d0.t)) ch.push(['Remplacer [[int]] par [[unsigned int]]', 'plus de valeur négative possible : -1 devient 4 294 967 295']);
        if (/unsigned/.test(d0.t)) ch.push(['Remplacer [[unsigned int]] par [[int]]', 'les nombres au-delà de 2 147 483 647 deviennent négatifs']);
        if (/\*/.test(d0.t) && !/va_list/.test(d0.t)) ch.push([`Utiliser ${code(d0.n)} sans lui donner d’adresse`, 'il pointe n’importe où : plantage (segfault) ou corruption de mémoire']);
        if (d0.arr) ch.push(['Écrire au-delà de la dernière case', 'dépassement de tableau : comportement indéfini, souvent un plantage plus tard']);
        let tr = ['Que contient une variable locale juste après sa déclaration, sans valeur de départ ?', 'N’importe quoi : ce qui était déjà en mémoire à cet endroit. La lire avant de lui donner une valeur est un comportement indéfini.'];
        if (ds.some(d => /va_list/.test(d.t))) tr = ['Que contient une va_list juste après sa déclaration ?', 'Rien d’utilisable : il faut appeler va_start avant de lire un argument, et va_end à la fin.'];
        else if (ds.some(d => /unsigned/.test(d.t)) && ds.some(d => d.init && /^\w+$/.test(d.init) && sc[d.init])) tr = ['Que se passe-t-il quand on copie un entier négatif dans un unsigned ?', 'La valeur est transformée « modulo 2³² » : -1 devient 4 294 967 295. Ici c’est volontaire, pour pouvoir afficher aussi INT_MIN.'];
        else if (ds.some(d => d.arr)) tr = ['Un tableau de 10 cases : quels indices sont valides ?', 'De 0 à 9. Écrire à l’indice 10 déborde. Pour une chaîne, il faut réserver une case de plus pour le [[\'\\0\']].'];
        else if (ds.length > 1) tr = ['Que se passe-t-il quand on déclare plusieurs variables sur une ligne avec des valeurs de départ différentes ?', 'Chacune a sa propre valeur de départ : seules celles avec un [[=]] sont initialisées, les autres contiennent n’importe quoi.'];
        else if (d0.init === null && /\*/.test(d0.t)) tr = ['Que contient ce pointeur juste après la déclaration ?', 'Une adresse au hasard : il ne faut pas s’en servir avant de lui donner une adresse valide (malloc, ou l’adresse d’une variable).'];
        return finish({ kind: 'decl', train: true, gist: `Déclare ${ds.map(d => d.n).join(', ')} (${d0.t})${withInit ? ', ' + withInit.n + ' commence à ' + withInit.init : ''}`, what: `Déclaration : on crée ${ds.length > 1 ? 'des variables' : 'une variable'} locale${ds.length > 1 ? 's' : ''} qui n’existe${ds.length > 1 ? 'nt' : ''} que dans cette fonction. ${w}.`, say: `On déclare ${ds.map(d => d.n).join(' et ')}${withInit ? ' et on met ' + withInit.n + ' à ' + withInit.init : ''}.`, change: ch.slice(0, 3), trap: tr, vars: ds.map(d => ({ n: d.n, t: d.t, kind: 'variable locale', role: roleOf(d.n, d.t), inside: typeInside(d.t) })).concat(vars.filter(v => !ds.find(d => d.n === v.n))).slice(0, 6) });
      }
    }
    /* chiffres */
    if ((m = t.match(/^(\w+)\s*=\s*-\s*\1\s*;$/))) return finish({ kind: 'assign', train: true, gist: `Change le signe de ${m[1]}`, what: `Met dans ${code(m[1])} l’opposé de sa valeur actuelle. Si ${code(m[1])} est ${sc && sc[m[1]] && /unsigned/.test(sc[m[1]].t) ? 'un ' + code('unsigned int') + ', la valeur « s’enroule » : -5 devient 4 294 967 291, ce qui est le bon résultat pour afficher 5 après un signe -' : 'un entier, le résultat est l’opposé'}.`, change: [['Enlever le signe [[-]]', 'on ne change plus le signe : un nombre négatif resterait négatif'], ['Remplacer par [[= 0 - x]] sur un int', 'ça ne marche pas pour INT_MIN : -INT_MIN déborde d’un int']], trap: ['Pourquoi -num pour un nombre négatif, et pourquoi num est unsigned ?', 'Le plus petit int (-2147483648) n’a pas d’opposé positif dans un int : 2147483648 déborde. Dans un unsigned, il tient : on peut donc l’afficher correctement.'] });
    /* affectations */
    if ((m = tn2.match(/^([\w\[\]\s\*\.\->]+?)\s*(\+=|-=|\*=|\/=|%=|=)\s*([\s\S]+);$/)) && !/^\w+\s*\(/.test(t) && !/==/.test(m[1])) {
      const lhs = m[1].trim(), op = m[2], rhs = t.slice(t.indexOf(op, t.indexOf(lhs) + lhs.length) + op.length).replace(/;$/, '').trim();
      const verb = { '=': `Calcule ${code(rhs)} puis range le résultat dans ${code(lhs)}. L’ancienne valeur est écrasée.`, '+=': `Ajoute ${code(rhs)} à ${code(lhs)} (comme ${code(lhs + ' = ' + lhs + ' + ' + rhs)}).`, '-=': `Retire ${code(rhs)} de ${code(lhs)}.`, '*=': `Multiplie ${code(lhs)} par ${code(rhs)}${/div/.test(lhs) && /10/.test(rhs) ? ' : sa valeur passe à la puissance de 10 suivante (1, 10, 100…)' : ''}.`, '/=': `Divise ${code(lhs)} par ${code(rhs)} (division entière : on garde seulement la partie entière)${/div/.test(lhs) && /10/.test(rhs) ? '. Ici on descend à la puissance de 10 précédente pour lire le chiffre suivant' : ''}.`, '%=': `Met dans ${code(lhs)} le reste de la division par ${code(rhs)}.` }[op];
      const ch = []; if (op === '+=') ch.push([`Remplacer [[+=]] par [[=]]`, `on écrase ${code(lhs)} au lieu de l’augmenter : on perd le total précédent`]);
      if (op === '=' ) ch.push(['Remplacer [[=]] par [[+=]]', `${code(lhs)} s’accumule au lieu d’être remplacé`]);
      if (op === '/=' || op === '*=') ch.push([`Changer le ${code(rhs)}`, 'le pas change : on lit les mauvais chiffres ou la boucle ne s’arrête plus']);
      ch.push(['Ne pas initialiser ' + code(lhs.replace(/\[.*$/, '')) + ' avant', 'on part d’une valeur au hasard : résultat faux']);
      let tr = null; const cd = callParts;
      if (/va_arg\s*\(.*\bint\b/.test(t) && sc && sc[lhs] && /^(char|short)$/.test(sc[lhs].t)) tr = ['Pourquoi va_arg(…, int) pour récupérer un char ?', 'Dans une fonction variadique, un char (ou short) passé en argument est automatiquement converti en int. Demander char à va_arg serait un comportement indéfini : on lit un int puis on le range dans le char.'];
      else if (/%\s*10/.test(t) && /'0'/.test(t)) tr = ['Que fait cette ligne avec un chiffre ?', 'Elle isole un chiffre avec / et %, puis lui ajoute \'0\' pour obtenir son caractère ASCII (5 devient \'5\').'];
      else if (op === '+=' && /\(/.test(rhs)) tr = ['Pourquoi ajoute-t-on la valeur retournée par la fonction ?', 'La fonction retourne le nombre de caractères qu’elle vient d’afficher : on cumule pour que le total soit le nombre de caractères affichés par tout _printf.'];
      else if (/^\*\w+$/.test(lhs) && sc && sc[lhs.slice(1)] && /\*\*/.test(sc[lhs.slice(1)].t)) tr = ['Pourquoi écrire [[*' + lhs.slice(1) + ']] et pas [[' + lhs.slice(1) + ']] ?', code(lhs.slice(1)) + ' est un pointeur vers un pointeur : [[' + lhs + ']] est le pointeur de l’appelant. Écrire [[' + lhs.slice(1) + ' = …]] ne changerait que la copie locale, l’appelant ne verrait rien.'];
      else if (/\[\s*\w+\s*\]$/.test(lhs)) tr = ['Que se passe-t-il si l’indice dépasse la taille du tableau ?', 'On écrit en dehors du tableau : comportement indéfini (écrasement d’autres variables, plantage, ou rien de visible tout de suite). C’est l’erreur la plus classique en C.'];
      else if (/->/.test(lhs)) tr = ['Quelle différence entre [[.]] et [[->]] ?', '[[.]] s’utilise sur une structure, [[->]] sur un pointeur vers une structure : [[p->x]] est la même chose que [[(*p).x]].'];
      else if (rhs === '-1') tr = ['Pourquoi mettre -1 ici ?', 'Une valeur négative est impossible comme nombre de caractères : c’est le signal d’erreur que l’appelant peut tester.'];
      else if (/'\\0'|NULL|"/.test(rhs)) tr = ['Que contient la variable après cette ligne ?', rhs.startsWith('"') ? 'L’adresse d’une chaîne littérale, en lecture seule : on peut la lire, pas la modifier.' : 'Une valeur « vide » : fin de chaîne ou aucune adresse.'];
      const al = (m2 = rhs.match(/\b(malloc|calloc|realloc|strdup)\s*\(/));
      if (al && op === '=') { tr = al[1] === 'strdup' ? LIB.strdup.trap : LIB[al[1]].trap; ch.unshift([`Ne pas tester ${code(lhs)} contre NULL juste après`, `si ${al[1]} échoue, ${code(lhs)} vaut NULL et la première utilisation fait planter le programme`]); ch.push(['Oublier [[free]] plus tard', 'fuite de mémoire : la zone n’est jamais rendue']); }
      const sayv = { '=': `On met ${rhs} dans ${lhs}.`, '+=': `On ajoute ${rhs} à ${lhs}.`, '-=': `On retire ${rhs} de ${lhs}.`, '*=': `On multiplie ${lhs} par ${rhs}.`, '/=': `On divise ${lhs} par ${rhs}.`, '%=': `On garde dans ${lhs} le reste de la division par ${rhs}.` }[op];
      return finish({ kind: 'assign', train: true, gist: `${lhs} ${op} ${rhs.length > 28 ? rhs.slice(0, 26) + '…' : rhs}`, what: verb, say: sayv, change: ch.slice(0, 3), trap: tr });
    }
    if ((m = t.match(/^(\+\+|--)?(\*?\w+(?:\[[^\]]*\])?)(\+\+|--)?\s*;$/)) && (m[1] || m[3])) { const up = (m[1] || m[3]) === '++'; return finish({ kind: 'assign', train: true, gist: `${up ? 'Augmente' : 'Diminue'} ${m[2]} de 1`, what: `${up ? 'Augmente' : 'Diminue'} ${code(m[2])} de 1.${m[2].startsWith('*') ? '' : ''}`, change: [[`Remplacer ${up ? '[[++]] par [[--]]' : '[[--]] par [[++]]'}`, 'on avance dans l’autre sens : on lit les mauvaises cases'], ['Supprimer cette ligne', 'la variable ne change plus : boucle infinie si elle est testée par un while']], trap: ['Différence entre i++ et ++i ?', 'Seule la valeur de l’expression change : i++ donne l’ancienne valeur puis augmente ; ++i augmente puis donne la nouvelle. Seul, c’est pareil.'] }); }
    if ((m = t.match(/^\(void\)\s*(\w+)\s*;$/))) return finish({ kind: 'other', train: true, gist: `Dit au compilateur que ${m[1]} est inutilisé exprès`, what: `Dit au compilateur : « je n’utilise pas ${code(m[1])}, c’est voulu ». Sans cette ligne, l’option [[-Wextra]] avertit « unused parameter » et [[-Werror]] transforme l’avertissement en erreur.`, change: [['Supprimer cette ligne', 'avertissement « unused parameter » : avec -Werror la compilation s’arrête']], trap: ['Pourquoi garder un paramètre qu’on n’utilise pas ?', 'Parce que toutes les fonctions du même genre doivent avoir la même signature (ici pour un pointeur de fonction ou pour l’uniformité). On le « consomme » avec (void) pour éviter l’avertissement.'] });
    /* appel de fonction */
    if ((m = t.match(/^(\w+)\s*\((.*)\)\s*;$/)) && !KW.has(m[1])) {
      const nm = m[1], args = splitTop(m[2], ','), L = LIB[nm], K = known(nm), ch = (L && L.chg) ? L.chg.slice(0, 3) : [];
      if (!ch.length) ch.push(['Changer un des arguments', K ? 'la fonction ' + nm + ' ne reçoit plus ce qu’elle attend : résultat faux ou plantage' : 'le comportement de l’appel change']);
      ch.push(['Utiliser la valeur retournée', 'ici le résultat est ignoré : on ne sait pas si l’appel a réussi']);
      let tr = L && L.trap ? L.trap : ['Que fait cet appel, et que devient son résultat ?', 'On exécute la fonction ' + nm + ' ; son résultat n’est pas gardé, seul son effet compte.'];
      if (K && K.desc && !(L && L.trap)) tr = ['Que fait ' + nm + ' et qui l’a écrite ?', nm + ' : ' + K.desc.replace(/\.$/, '') + '.' + (K.file ? ' Elle est dans ' + K.file + '.' : '')];
      if (nm === 'va_start') tr = ['Pourquoi le 2e argument de va_start est-il ce paramètre précis ?', 'C’est le dernier paramètre nommé avant les [[...]] : va_start s’en sert pour savoir où commencent les arguments variables.'];
      if (nm === 'va_end') tr = ['Pourquoi appeler va_end ?', 'Pour nettoyer la liste d’arguments. Chaque va_start doit avoir son va_end dans la même fonction : sans lui, le comportement est indéfini.'];
      if (nm === 'free') ch.length = 0, ch.push(...LIB.free.chg);
      return finish({ kind: 'call', train: true, gist: `Appelle ${nm}(${args.length > 2 ? '…' : m[2]})${K && K.desc ? ' : ' + K.desc.replace(/\.$/, '') : L ? ' : ' + L.d.replace(/\.$/, '') : ''}`, what: `Appelle ${K ? 'la fonction du projet ' : L ? 'la fonction ' : 'la fonction '}${code(nm)} avec ${args.length ? 'les arguments ' + args.map(a => code(a)).join(', ') : 'aucun argument'}. ${K && K.desc ? cap(K.desc.replace(/\.$/, '')) + '. ' : L ? cap(L.d) + ' ' : ''}Son résultat n’est pas utilisé.`, say: `On appelle ${nm}.`, change: ch.slice(0, 3), trap: tr });
    }
    /* repli */
    const cutBig = t.length > 70 ? t.slice(0, 68) + '…' : t;
    return finish({ kind: 'other', train: parts.length > 0, gist: `Instruction : ${cutBig}`, what: `Instruction ${code(cutBig)}. ${parts.length ? 'Elle contient : voir les détails ci-dessous.' : 'Lis-la de droite à gauche : calcule la partie droite puis range le résultat à gauche.'}`, change: [['Changer une valeur ou un opérateur', 'recompile et teste : la plupart des erreurs de calcul se voient tout de suite avec un petit test']], trap: null });
  });
  /* dernier passage : une ligne d’appel dans une expression reçoit la description de l’appelé */
  out.forEach(o => { if (!o.what) o.what = 'Ligne de code : voir le contexte autour.'; if (!o.gist) o.gist = o.what.slice(0, 80); });
  return out;
};
window.explainC = explainC;
window.explainTypeInside = typeInside;
if (typeof module !== 'undefined') module.exports = { explainC };
})();
