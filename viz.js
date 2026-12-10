/* Animations SVG : une scène par notion. Repère 480 x 270. Les délais (--d) déroulent la scène. */
{
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const S = (d, ex = '') => `style="--d:${d}s;${ex}"`;
const R = (x, y, w, h, c = 'bx', an = '', d = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="${c} ${an}" ${S(d)}/>`;
const T = (x, y, s, c = '', an = '', d = 0, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c} ${an}" ${S(d)}>${E(s)}</text>`;
const G = (s, an = '', d = 0, ex = '') => `<g class="${an}" ${S(d, ex)}>${s}</g>`;
const B = (x, y, w, h, s, c = 'bx', an = 'fi', d = 0, tc = '') => G(R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + 5, s, tc), an, d);
const A = (x1, y1, x2, y2, c = '', d = 0) => {
  const a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - 9 * Math.cos(a), hy = y2 - 9 * Math.sin(a), px = 5 * Math.sin(a), py = -5 * Math.cos(a);
  const f = n => Math.round(n * 10) / 10;
  return `<g class="ar ${c}"><path pathLength="1" d="M${x1} ${y1}L${f(hx)} ${f(hy)}" class="dr" ${S(d)}/><polygon points="${x2},${y2} ${f(hx + px)},${f(hy + py)} ${f(hx - px)},${f(hy - py)}" class="fo" ${S(d + .4)}/></g>`;
};
const P = (dd, c, d, ex = '') => `<path pathLength="1" d="${dd}" class="${c} dr" ${S(d, ex)}/>`;
const NB = (x, y, n, d, c = 'nb', tc = 'tw') => G(`<circle cx="${x}" cy="${y}" r="12" class="${c}"/>` + T(x, y + 4.5, n, 'sm ' + tc), 'pop', d);

const V = {
  pipe() {
    const rows = [['Préprocesseur', 'gcc -E : #include, #define', 'main.c', 'main.i'], ['Compilation', "gcc -S : du C vers l'assembleur", 'main.i', 'main.s'], ['Assemblage', 'gcc -c : du code machine', 'main.s', 'main.o'], ['Édition de liens', 'ajoute la libc : exécutable', 'main.o', 'prog']];
    return rows.map((r, i) => { const y = 10 + i * 64, d = i * .75;
      return G(`<circle cx="30" cy="${y + 26}" r="15" class="nb"/>` + T(30, y + 31, i + 1, 'tw') + T(56, y + 22, r[0], 'hd', '', 0, 'start') + T(56, y + 42, r[1], 'lb', '', 0, 'start') + B(268, y + 6, 82, 40, r[2], 'bx', '', 0, 'sm'), 'fi', d) + A(352, y + 26, 384, y + 26, 'pk', d + .3) + B(386, y + 6, 82, 40, r[3], i == 3 ? 'hot' : 'ok', 'pop', d + .55, 'sm');
    }).join('');
  },
  werror() {
    return T(20, 28, '$ gcc -Wall main.c', '', 'fi', 0, 'start') + B(20, 40, 290, 38, "warning: unused variable 'x'", 'bx', 'fi', .4, 'sm') + A(314, 59, 350, 59, '', .8) + B(354, 40, 106, 38, 'a.out', 'ok', 'pop', 1.2, 'sm')
      + T(20, 102, "l'exécutable est quand même créé", 'lb', 'fi', 1.4, 'start')
      + T(20, 150, '$ gcc -Wall -Werror main.c', '', 'fi', 2.0, 'start')
      + G(B(20, 162, 290, 38, "warning: unused variable 'x'", 'bx', 'fi', 2.3, 'sm'), 'hide', 3.1) + B(20, 162, 290, 38, "error: unused variable 'x'", 'hot', 'pop', 3.1, 'sm tp')
      + A(314, 181, 350, 181, 'pk', 3.5) + G(B(354, 162, 106, 38, 'a.out', 'bx', '', 0, 'sm tm') + '<path d="M362 168L452 194M452 168L362 194" class="xx"/>', 'fi', 3.9)
      + T(20, 226, 'le warning devient une erreur :', 'lb', 'fi', 4.2, 'start') + T(20, 246, 'aucun exécutable', 'lb', 'fi', 4.2, 'start');
  },
  guard() {
    return T(20, 28, '1re fois :  #include "main.h"', 'sm', 'fi', 0, 'start') + B(20, 40, 196, 42, 'MAIN_H défini ? non', 'bx', 'fi', .4, 'sm') + A(220, 61, 248, 61, 'ok', .8) + B(252, 40, 208, 42, 'copié + #define MAIN_H', 'ok', 'pop', 1.1, 'sm')
      + T(20, 142, '2e fois :  #include "main.h"', 'sm', 'fi', 1.9, 'start') + B(20, 154, 196, 42, 'MAIN_H défini ? oui', 'bx', 'fi', 2.3, 'sm') + A(220, 175, 248, 175, 'pk', 2.7) + B(252, 154, 208, 42, "sauté jusqu'à #endif", 'hot', 'pop', 3.0, 'sm tp')
      + T(240, 240, "le contenu du header n'est copié qu'une seule fois", 'lb', 'fi', 3.5);
  },
  argv(f) {
    const cells = [[20, 150, './mon_prog'], [180, 90, 'alpha'], [280, 90, 'beta'], [380, 80, 'NULL']];
    let s = B(20, 10, 440, 40, '$ ./mon_prog alpha beta', 'term', 'fi', 0, 'tt');
    s += cells.map(([x, w, t], i) => T(x + w / 2, 90, 'argv[' + i + ']', 'sm tm', 'fi', .4 + i * .3) + B(x, 98, w, 48, t, f == 'argc' ? (i < 3 ? 'ok' : 'bx') : (i == 0 ? 'hot' : 'bx'), 'pop', .5 + i * .3, i == 3 ? 'sm tm' : 'sm')).join('');
    if (f == 'argc') s += P('M22 156v10h346v-10', 'br', 1.8) + T(195, 204, 'argc = 3', 'bg tp', 'pop', 2.2) + T(195, 234, 'le nom du programme compte aussi', 'lb', 'fi', 2.6) + T(420, 172, 'pas compté', 'sm tm', 'fi', 2.6);
    else s += A(95, 196, 95, 152, 'pk', 1.8) + T(20, 222, 'argv[0] : le nom ou le chemin', 'hd', 'fi', 2.1, 'start') + T(20, 246, 'tapé pour lancer le programme', 'lb', 'fi', 2.3, 'start');
    return s;
  },
  exit() {
    return R(20, 10, 440, 130, 'term', 'fi', 0) + T(40, 42, '$ ./prog', 'tt', 'fi', .3, 'start') + T(40, 72, '$ echo $?', 'tt', 'fi', 1.0, 'start') + T(40, 116, '0', 'bg tol', 'pop', 1.6, 'start')
      + B(20, 158, 440, 40, 'return (0);   succès, EXIT_SUCCESS', 'ok', 'fi', 2.2, 'sm') + B(20, 210, 440, 40, 'return (1);   erreur, EXIT_FAILURE', 'hot', 'fi', 2.6, 'sm');
  },
  ptr(m) {
    if (m == 'size') {
      const by = ['10', 'fc', 'ff', '7f', '00', '00', '00', '00'];
      return T(240, 28, 'char *p : une adresse sur 64 bits', 'lb', 'fi', 0) + by.map((b, i) => B(40 + i * 50, 42, 46, 46, b, 'ok', 'pop', .2 + i * .15, 'sm')).join('') + P('M42 98v10h396v-10', 'br', 1.5) + T(240, 138, '8 octets', 'bg tp', 'pop', 1.9)
        + ['sizeof(char *)   == 8', 'sizeof(int *)    == 8', 'sizeof(double *) == 8'].map((t, i) => T(240, 178 + i * 30, t, '', 'fi', 2.3 + i * .3)).join('');
    }
    const ad = m == 'addr';
    let s = T(105, 28, 'int *p', 'lb', 'fi', 0) + R(20, 38, 170, 64, ad ? 'bx' : 'hot', 'fi', 0) + T(105, 77, '0x7ffc10', '', 'fi', ad ? 2.0 : .2) + T(105, 122, 'adresse 0x7ffc18', 'sm tm', 'fi', .2)
      + T(380, 28, 'int x', 'lb', 'fi', 0) + R(300, 38, 160, 64, ad ? 'hot' : 'ok', 'fi', 0) + T(380, 80, '42', 'bg', 'fi', .2) + T(380, 122, 'adresse 0x7ffc10', 'sm tm', 'fi', .2) + A(192, 70, 298, 70, 'pk', ad ? 2.4 : .6);
    if (ad) s += T(240, 180, '&x  =  0x7ffc10', 'bg tp', 'pop', 1.0) + T(240, 212, "& donne l'adresse de la variable", 'lb', 'fi', 1.4) + T(240, 240, 'int *p = &x;   on la range dans p', 'sm', 'fi', 2.0);
    else s += `<circle cx="298" cy="70" r="7" class="dotp shot" ${S(1.1, '--fx:-106px')}/>` + T(240, 180, '*p  =  42', 'bg tp', 'pop', 1.9) + T(240, 212, '* suit la flèche et lit la valeur', 'lb', 'fi', 2.3) + T(240, 240, '*p = 98;   changerait x', 'sm', 'fi', 2.7);
    return s;
  },
  str(m) {
    if (m == 'rw') {
      const ch = ['H', 'e', 'l', 'l', 'o', '\\0'], row = (y, c, d, skip) => ch.map((t, i) => (i == 0 && skip) ? R(130, y, 40, 40, c, 'pop', d) : B(130 + i * 44, y, 40, 40, t, c, 'pop', d + i * .08, i == 5 ? 'sm tm' : '')).join('');
      return T(20, 22, 'char *s = "Hello";', 'sm', 'fi', 0, 'start') + B(20, 32, 60, 40, 's', 'bx', 'fi', .2) + A(82, 52, 126, 52, '', .5) + row(32, 'ro', .6) + T(432, 48, 'lecture', 'sm tm', 'fi', 1.2) + T(432, 64, 'seule', 'sm tm', 'fi', 1.2)
        + T(20, 100, "s[0] = 'J';", 'sm', 'fi', 1.6, 'start') + T(150, 100, 'Segmentation fault', 'sm tp', 'pop', 2.1, 'start')
        + T(20, 150, 'char s[] = "Hello";', 'sm', 'fi', 2.7, 'start') + row(160, 'bx', 2.9, true) + G(G(T(150, 185, 'H'), 'fi', 2.9), 'hide', 4.2) + B(130, 160, 40, 40, 'J', 'ok', 'pop', 4.2) + T(432, 176, 'pile', 'sm tm', 'fi', 3.3) + T(432, 192, '(copie)', 'sm tm', 'fi', 3.3)
        + T(20, 232, "s[0] = 'J';", 'sm', 'fi', 3.7, 'start') + T(150, 232, 'OK : "Jello"', 'sm to', 'pop', 4.4, 'start');
    }
    const ch = [...'Holberton', '\\0'];
    let s = ch.map((t, i) => T(40 + i * 44, 56, i, 'sm tm', 'fi', i * .1) + B(20 + i * 44, 64, 40, 46, t, i == 9 ? 'hot' : 'bx', 'pop', i * .12, i == 9 ? 'sm tp' : '')).join('');
    if (m == 'nul') s += P('M20 122H460', 'scan', 1.4, '--t:1.7s') + T(440, 146, 'stop', 'sm tp', 'fi', 3.1) + T(240, 186, 'strlen et printf("%s") avancent case par case', 'lb', 'fi', 1.8) + T(240, 208, "jusqu'à rencontrer '\\0'", 'lb', 'fi', 1.8) + T(240, 246, "'\\0' : un octet de valeur 0", '', 'fi', 3.3);
    else s += P('M22 120v10h392v-10', 'br', 1.4) + T(218, 152, '9 lettres', 'sm', 'fi', 1.6) + T(440, 136, '+ 1', 'sm tp', 'fi', 2.0) + T(240, 204, '10 octets', 'bg tp', 'pop', 2.5) + T(240, 240, 'malloc(strlen(s) + 1)', '', 'fi', 3.0);
    return s;
  },
  mem(m) {
    const segs = [['Stack (pile)', 10, 52, 'stack'], ['', 62, 50, 'free'], ['Heap (tas)', 112, 52, 'heap'], ['BSS, Data', 164, 32, 'data'], ['Text (code)', 196, 32, 'text'], ['0x0  NULL', 234, 28, 'null']];
    const hl = { stack: 'stack', heap: 'heap', null: 'null', mallocnull: 'heap' }[m], bad = m == 'null' || m == 'mallocnull', x0 = 215;
    let s = segs.map(([t, y, h, k], i) => { const g = G(R(20, y, 170, h, k == 'free' ? 'dash' : (k == hl ? (bad ? 'hot' : 'ok') : 'bx')) + T(105, y + h / 2 + 5, t, 'sm'), 'fi', i * .08); return k == 'null' && m == 'null' ? G(g, 'sh', 2.1) : g; }).join('') + A(105, 66, 105, 84, '', .6) + A(105, 108, 105, 90, '', .6);
    if (m == 'stack') s += T(x0, 28, 'f() est appelée :', 'lb', 'fi', .6, 'start') + G(B(x0, 40, 245, 40, 'frame de f : a, c', 'ok', 'pop', 1.0, 'sm'), 'out', 3.2) + B(x0, 86, 245, 40, 'frame de main', 'bx', 'fi', .6, 'sm') + T(x0, 158, 'int a = 5;   char c;', 'sm', 'fi', 1.5, 'start') + T(x0, 182, 'les locales vivent dans la frame', 'lb', 'fi', 1.5, 'start') + T(x0, 224, 'return : la frame est dépilée,', 'lb', 'fi', 3.2, 'start') + T(x0, 244, "a et c n'existent plus", 'lb', 'fi', 3.2, 'start');
    if (m == 'heap') s += T(x0, 34, 'p = malloc(20);', 'sm', 'fi', .6, 'start') + A(x0 + 8, 138, 194, 138, 'ok', 1.0) + B(x0 + 10, 118, 235, 40, 'bloc de 20 octets', 'ok', 'pop', 1.3, 'sm') + T(x0, 192, "il reste jusqu'à free(p),", 'lb', 'fi', 1.9, 'start') + T(x0, 212, 'même après la fin de la fonction', 'lb', 'fi', 1.9, 'start');
    if (m == 'null') s += T(x0, 34, 'int *p = NULL;', 'sm', 'fi', .6, 'start') + T(x0, 60, '*p = 42;', 'sm', 'fi', 1.0, 'start') + P(`M${x0 + 40} 70V248`, 'pkl', 1.2) + A(x0 + 40, 248, 194, 248, 'pk', 1.7) + T(x0 + 150, 150, 'SIGSEGV', 'bg tp', 'pop', 2.2) + T(x0 + 150, 180, 'adresse interdite', 'lb', 'fi', 2.5);
    if (m == 'mallocnull') s += T(x0, 28, 'p = malloc(énorme);', 'sm', 'fi', .6, 'start') + B(x0, 42, 245, 38, 'plus de mémoire disponible', 'hot', 'pop', 1.2, 'sm tp') + T(x0, 120, 'p == NULL', 'bg tp', 'pop', 1.9, 'start') + R(x0, 144, 245, 70, 'term', 'fi', 2.5) + T(x0 + 12, 172, 'if (p == NULL)', 'sm tt', 'fi', 2.7, 'start') + T(x0 + 12, 196, '    return (NULL);', 'sm tt', 'fi', 2.7, 'start') + T(x0, 244, 'toujours tester le retour', 'lb', 'fi', 3.1, 'start');
    return s;
  },
  calloc() {
    const g = ['a3', '7f', '00', 'e1', '5c', 'ff', '12', '9b'];
    return T(40, 28, 'malloc(8)', '', 'fi', 0, 'start') + g.map((b, i) => B(40 + i * 50, 40, 46, 46, b, 'bx', 'pop', .2 + i * .1, 'sm tm')).join('') + T(40, 110, 'octets non initialisés : valeurs au hasard', 'lb', 'fi', 1.2, 'start')
      + T(40, 156, 'calloc(8, 1)', '', 'fi', 1.7, 'start') + g.map((b, i) => B(40 + i * 50, 168, 46, 46, '00', 'ok', 'pop', 1.9 + i * .12, 'sm')).join('') + T(40, 240, 'tous les octets sont mis à 0', 'lb', 'fi', 3.1, 'start');
  },
  realloc() {
    return T(20, 22, 'ptr = realloc(ptr, n);    échec', 'sm', 'fi', 0, 'start') + B(20, 34, 90, 40, 'ptr', 'bx', 'fi', .2, 'sm') + G(A(112, 54, 188, 54, '', .5), 'hide', 2.0) + G(R(190, 34, 150, 40, 'bx tohot', '', 2.0) + T(265, 59, 'ancien bloc', 'sm'), 'fi', .3)
      + T(65, 96, 'NULL', 'sm tp', 'pop', 2.0) + T(265, 96, 'fuite : adresse perdue', 'sm tp', 'fi', 2.4)
      + T(20, 146, 'tmp = realloc(ptr, n);    échec', 'sm', 'fi', 3.1, 'start') + B(20, 158, 90, 40, 'ptr', 'bx', 'fi', 3.3, 'sm') + A(112, 178, 188, 178, 'ok', 3.6) + B(190, 158, 150, 40, 'ancien bloc', 'ok', 'fi', 3.4, 'sm') + B(370, 158, 90, 40, 'tmp', 'bx', 'fi', 3.7, 'sm') + T(415, 220, 'NULL', 'sm tp', 'pop', 4.1)
      + T(20, 244, 'ptr est intact : free(ptr) reste possible', 'lb', 'fi', 4.4, 'start');
  },
  valgrind() {
    const l = ['==42== Invalid read of size 4', '==42==    at main (main.c:8)', '==42==  Address 0x4a4d040 is 0 bytes', "==42==  inside a block of size 4 free'd", '==42==    at free', '==42==    by main (main.c:7)'];
    return B(20, 10, 120, 38, 'malloc', 'ok', 'fi', 0, 'sm') + A(142, 29, 176, 29, '', .3) + B(180, 10, 120, 38, 'free', 'bx', 'fi', .6, 'sm') + A(302, 29, 336, 29, 'pk', .9) + G(B(340, 10, 120, 38, 'lecture *p', 'hot', 'pop', 1.2, 'sm tp'), 'sh', 1.7)
      + R(20, 64, 440, 192, 'term', 'fi', 1.8) + l.map((t, i) => T(36, 94 + i * 28, t, 'sm ' + (i == 0 || i == 3 ? 'tpl' : 'tt'), 'fi', 2.1 + i * .3, 'start')).join('');
  },
  gdb() {
    const l = ['5  int main(void)', '6  {', '7    r = add(2, 3);', '8    printf("%d", r);', '9  }', '', '1  int add(int a, int b)', '2  {', '3    return (a + b);', '4  }'], y = i => 34 + i * 24;
    return R(20, 8, 252, 254, 'term', 'fi', 0) + R(26, y(2) - 17, 240, 24, 'hl0', 'fi', .3) + R(26, y(8) - 17, 240, 24, 'hlp', 'fi', 1.4) + R(26, y(3) - 17, 240, 24, 'hlo', 'fi', 2.9)
      + l.map((t, i) => T(34, y(i), t, 'sm tt', 'fi', .1, 'start')).join('')
      + T(286, 50, 'ligne courante : 7', 'lb', 'fi', .3, 'start') + T(286, 112, 'step (s)', 'hd tp', 'pop', 1.4, 'start') + T(286, 134, 'entre dans add(),', 'lb', 'fi', 1.7, 'start') + T(286, 152, 'arrive ligne 3', 'lb', 'fi', 1.7, 'start')
      + T(286, 200, 'next (n)', 'hd to', 'pop', 2.9, 'start') + T(286, 222, 'exécute add() en entier,', 'lb', 'fi', 3.2, 'start') + T(286, 240, 'arrive ligne 8', 'lb', 'fi', 3.2, 'start');
  },
  struct() {
    return T(20, 34, 'dog_t *p = &d;', 'sm', 'fi', 0, 'start') + B(20, 66, 100, 44, 'p', 'bx', 'fi', .2) + A(122, 88, 256, 88, 'pk', .6) + R(260, 14, 200, 130, 'bx', 'fi', .1) + T(360, 38, 'struct dog d', 'sm tm', 'fi', .1)
      + G(R(272, 50, 176, 38, 'bx') + T(284, 74, 'name', 'sm', '', 0, 'start') + T(436, 74, '"Rex"', 'sm', '', 0, 'end'), 'fi', .2) + G(R(272, 94, 176, 38, 'bx tohot', '', 1.4) + T(284, 118, 'age', 'sm', '', 0, 'start') + T(436, 118, '3', 'sm', '', 0, 'end'), 'fi', .2)
      + T(20, 184, 'd.age', '', 'fi', 1.0, 'start') + T(96, 184, 'accès direct : d est la structure', 'lb', 'fi', 1.0, 'start') + T(20, 214, '(*p).age', '', 'fi', 1.7, 'start') + T(116, 214, 'on suit le pointeur, puis le champ', 'lb', 'fi', 1.7, 'start')
      + T(20, 250, 'p->age', 'bg tp', 'pop', 2.4, 'start') + T(130, 250, 'le raccourci, même résultat', 'lb', 'fi', 2.7, 'start');
  },
  fptr() {
    const l = ['int add(int a, int b)', '{', '    return (a + b);', '}'];
    return T(20, 30, 'int (*f)(int, int)', 'sm', 'fi', 0, 'start') + B(20, 42, 150, 48, '0x401136', 'hot', 'fi', .3) + A(172, 66, 246, 66, 'pk', .8) + T(355, 22, 'code de add, adresse 0x401136', 'lb', 'fi', .2) + R(250, 32, 210, 104, 'term', 'fi', .2) + l.map((t, i) => T(262, 58 + i * 22, t, 'sm tt', 'fi', .4, 'start')).join('')
      + T(240, 186, 'f(2, 3)  →  5', 'bg tp', 'pop', 1.6) + T(240, 220, 'appeler f : exécuter le code rangé à cette adresse', 'lb', 'fi', 2.0) + T(240, 246, "f = add;   le nom d'une fonction est son adresse", 'lb', 'fi', 2.4);
  },
  va(m) {
    const cur = (x, an, d, ex) => `<g transform="translate(${x},98)">` + G('<path d="M0 0l10 16h-20z" class="cur"/>' + T(0, 34, 'ap', 'sm tp'), an, d, ex) + '</g>';
    let s = T(240, 26, 'sum(3, 10, 20, 30)', '', 'fi', 0) + B(30, 44, 96, 46, 'n = 3', 'bx', 'fi', .2, 'sm') + T(78, 112, 'nommé', 'sm tm', 'fi', .2);
    const cell = (i, c, d) => G(R(160 + i * 96, 44, 84, 46, c, '', d) + T(202 + i * 96, 72, [10, 20, 30][i]), 'fi', .3 + i * .1);
    if (m == 'start') s += [0, 1, 2].map(i => cell(i, 'bx', 0)).join('') + cur(202, 'fly', 1.0, '--fx:-124px') + T(240, 178, 'va_start(ap, n);', 'bg tp', 'pop', 1.7) + T(240, 210, 'place ap juste après le dernier paramètre nommé', 'lb', 'fi', 2.1) + T(240, 242, 'va_start  →  va_arg  →  va_end', 'sm', 'fi', 2.5);
    if (m == 'arg') s += cell(0, 'bx took', 1.4) + G(cell(1, 'bx tohot', 2.8), 'sh', 2.8) + cell(2, 'bx', 0) + G(cur(202, 'fi', .6), 'hide', 2.0) + cur(298, 'fi', 2.0)
      + T(30, 172, 'va_arg(ap, int)', 'sm', 'fi', 1.0, 'start') + T(450, 172, '10', 'sm to', 'pop', 1.4, 'end') + T(30, 202, 'va_arg(ap, char *)', 'sm', 'fi', 2.2, 'start') + T(450, 202, '20 lu comme adresse', 'sm tp', 'pop', 2.8, 'end') + T(240, 244, 'aucune vérification : comportement indéfini', 'lb', 'fi', 3.3);
    if (m == 'end') s += [0, 1, 2].map(i => cell(i, 'bx took', 1.0 + i * .9)).join('') + G(cur(202, 'hop', .8), 'hide', 3.5) + T(240, 178, 'va_end(ap);', 'bg tp', 'pop', 3.5) + T(240, 210, 'obligatoire après le parcours, avant chaque return', 'lb', 'fi', 3.9) + T(240, 242, 'va_start  →  va_arg × 3  →  va_end', 'sm', 'fi', 4.2);
    return s;
  },
  buffer() {
    const ch = [...'Hello'];
    return T(20, 22, 'Sans buffer : un write par caractère', 'lb', 'fi', 0, 'start') + ch.map((c, i) => B(20 + i * 40, 32, 34, 34, c, 'bx', 'fi', .1 + i * .05, 'sm')).join('') + B(350, 28, 110, 42, 'noyau', 'term', 'fi', .1, 'sm tt')
      + ch.map((c, i) => `<circle cx="344" cy="49" r="6" class="dotp shot" ${S(.6 + i * .45, `--fx:${-(344 - (37 + i * 40))}px`)}/>`).join('') + T(20, 94, '5 appels système', 'sm tp', 'fi', 3.0, 'start')
      + T(20, 148, 'Avec buffer[1024] : on remplit, puis un seul write', 'lb', 'fi', 3.3, 'start') + R(20, 158, 300, 38, 'bx', 'fi', 3.4) + ch.map((c, i) => T(40 + i * 22, 183, c, '', 'pop', 3.6 + i * .12)).join('') + T(300, 182, '…', 'tm', 'fi', 3.4)
      + B(350, 156, 110, 42, 'noyau', 'term', 'fi', 3.4, 'sm tt') + `<circle cx="344" cy="177" r="6" class="doto shot" ${S(4.5, '--fx:-150px')}/>` + T(20, 224, '1 appel système', 'sm to', 'fi', 5.1, 'start') + T(20, 252, 'moins de passages par le noyau : plus rapide', 'lb', 'fi', 5.4, 'start');
  },
  bits(m) {
    if (m == 'shift') {
      const w = [128, 64, 32, 16, 8, 4, 2, 1], x = i => 64 + i * 44;
      return w.map((v, i) => T(x(i) + 20, 22, v, 'sm tm', 'fi', 0) + B(x(i), 30, 40, 42, i == 7 ? '1' : '0', i == 7 ? 'hot' : 'bx', 'fi', .1, i == 7 ? 'tp' : 'tm')).join('') + T(36, 57, '1', '', 'fi', .1) + T(240, 100, '<< 3 : trois crans vers la gauche', 'lb', 'fi', .8)
        + w.map((v, i) => i == 4 ? '' : B(x(i), 118, 40, 42, '0', 'bx', 'fi', 1.0, i > 4 ? 'to' : 'tm')).join('') + G(R(240, 118, 40, 42, 'hot') + T(260, 145, '1', 'tp'), 'fly', 1.4, '--fx:132px;--fy:-88px;--t:.9s') + T(36, 145, '8', '', 'fi', 2.3)
        + T(240, 206, '1 << 3  =  8', 'bg tp', 'pop', 2.4) + T(240, 240, 'décaler de n à gauche : multiplier par 2 puissance n', 'lb', 'fi', 2.8);
    }
    const rows = [['n', '01101010', 20, 0], ['1 << 3', '00001000', 76, .8], ['&', '00001000', 152, 1.9]];
    return rows.map(([lab, b, y, d], r) => T(80, y + 26, lab, 'sm', 'fi', d, 'end') + [...b].map((c, i) => B(92 + i * 42, y, 38, 40, c, i == 4 ? (r == 2 ? 'ok' : 'hot') : 'bx', 'fi', d + i * .04, i == 4 ? '' : 'tm')).join('')).join('')
      + P('M92 134H426', 'br', 1.6) + T(259, 222, 'résultat non nul : le bit 3 de n vaut 1', 'lb', 'fi', 2.7) + T(259, 250, '(n >> 3) & 1   donne 1', 'sm', 'fi', 3.1);
  },
  fd(m) {
    if (m == 'std') return [['0', 'stdin', 'entrée standard : le clavier', 'read(0, …)'], ['1', 'stdout', "sortie standard : l'écran", 'write(1, …)'], ['2', 'stderr', "sortie d'erreur, à part", 'write(2, …)']].map((r, i) => { const y = 12 + i * 84;
      return G(R(20, y, 440, 70, i == 2 ? 'hot' : 'bx') + `<circle cx="58" cy="${y + 35}" r="22" class="nb"/>` + T(58, y + 42, r[0], 'bg tw') + T(96, y + 30, r[1], '', '', 0, 'start') + T(96, y + 52, r[2], 'lb', '', 0, 'start') + T(446, y + 40, r[3], 'sm tm', '', 0, 'end'), 'fi', i * .6); }).join('');
    if (m == 'read0') {
      const ch = [...'Holberton', '\\n'], dl = i => i < 4 ? .6 : i < 8 ? 1.5 : 2.4;
      return ch.map((c, i) => R(40 + i * 40, 16, 36, 40, 'bx took', '', dl(i)) + T(58 + i * 40, 41, c, i == 9 ? 'sm tm' : '')).join('')
        + [[4, .6], [4, 1.5], [2, 2.4]].map(([n, d], i) => T(40, 96 + i * 28, 'read(fd, buf, 4)', 'sm', 'fi', d, 'start') + T(440, 96 + i * 28, n, 'sm to', 'pop', d + .3, 'end')).join('')
        + T(40, 190, 'read(fd, buf, 4)', 'sm', 'fi', 3.3, 'start') + T(440, 194, '0', 'bg tp', 'pop', 3.7, 'end') + T(240, 230, '0 : plus rien à lire, fin de fichier', 'lb', 'fi', 4.1) + T(240, 252, '-1 : erreur', 'lb', 'fi', 4.4);
    }
    return T(240, 28, 'write(1, "OK", 2)', '', 'fi', 0) + B(40, 58, 44, 44, 'O', 'hot', 'fi', .3) + B(90, 58, 44, 44, 'K', 'hot', 'fi', .3) + T(87, 124, '2 octets', 'sm tm', 'fi', .3) + A(140, 80, 286, 80, 'pk', .8) + R(290, 44, 170, 90, 'term', 'fi', .2) + T(375, 68, 'fd 1 : écran', 'sm tt', 'fi', .2) + T(375, 110, 'OK', 'bg tol', 'pop', 1.4)
      + T(240, 186, 'retour : 2', 'bg tp', 'pop', 2.0) + T(240, 220, "le nombre d'octets réellement écrits", 'lb', 'fi', 2.4) + T(240, 244, "-1 en cas d'erreur", 'lb', 'fi', 2.7);
  },
  list(m) {
    if (m == 'dbl') return T(65, 28, 'head (main)', 'sm tm', 'fi', 0) + B(20, 38, 90, 44, 'head', 'bx', 'fi', 0, 'sm') + G(P('M110 46Q225 -8 338 42', 'ln0', .4), 'hide', 2.2) + B(340, 38, 110, 44, 'nœud A', 'bx', 'fi', .2, 'sm')
      + B(180, 38, 110, 44, 'new', 'hot', 'pop', 1.2, 'sm tp') + A(292, 60, 338, 60, '', 1.6) + A(112, 60, 178, 60, 'pk', 2.4) + B(20, 158, 120, 44, 'h = &head', 'bx', 'fi', .6, 'sm') + A(65, 156, 65, 86, 'pk', .9)
      + T(180, 176, '*h = new;', 'bg tp', 'pop', 2.4, 'start') + T(180, 206, 'écrit dans le head du main', 'lb', 'fi', 2.8, 'start') + T(180, 230, 'avec un simple list_t *h, on ne', 'lb', 'fi', 3.1, 'start') + T(180, 248, "modifierait qu'une copie", 'lb', 'fi', 3.1, 'start');
    if (m == 'dblnull') { const l = ['new->next = *head;', 'if (*head != NULL)', '    (*head)->prev = new;', '*head = new;'];
      return T(85, 28, '*head (liste vide)', 'sm tm', 'fi', 0) + B(20, 38, 130, 44, 'NULL', 'bx', 'fi', .1, 'sm tp') + A(152, 60, 216, 60, 'pk', .7) + G(B(220, 38, 110, 44, '0x0', 'hot', 'fi', .9, 'sm'), 'sh', 1.8) + T(400, 56, '->prev ?', 'sm', 'fi', 1.2) + T(400, 94, 'Segfault', 'bg tp', 'pop', 1.9)
        + T(20, 138, 'La version sûre :', 'lb', 'fi', 2.4, 'start') + R(20, 148, 440, 108, 'term', 'fi', 2.5) + l.map((t, i) => T(36, 176 + i * 23, t, 'sm ' + (i == 1 ? 'tpl' : 'tt'), 'fi', 2.7 + i * .2, 'start')).join(''); }
    if (m == 'free') { const xs = [30, 180, 330], st = [['1. next = head->next;', 'on garde la suite'], ['2. free(head->str);', "la chaîne d'abord"], ['3. free(head);', 'puis le nœud'], ['4. head = next;', 'au suivant']];
      return xs.map((x, i) => { const nd = R(x, 28, 110, 40, i == 1 ? 'bx tohot' : 'bx', '', 3.4) + T(x + 55, 53, 'nœud ' + (i + 1), 'sm'), sr = B(x + 10, 102, 90, 32, '"str"', 'bx', '', 0, 'sm tm') + A(x + 55, 70, x + 55, 100, '', .2);
        return (i == 0 ? G(G(nd, 'fi', 0), 'out', 2.6) + G(G(sr, 'fi', 0), 'out', 1.8) : G(nd + sr, 'fi', 0)) + (i < 2 ? A(x + 112, 48, x + 148, 48, i == 0 ? 'pk' : '', .2) : ''); }).join('')
        + T(235, 20, 'next', 'sm tp', 'pop', 1.0) + st.map(([a, b], i) => T(30, 172 + i * 25, a, 'sm', 'fi', 1.0 + i * .8, 'start') + T(450, 172 + i * 25, b, 'lb', 'fi', 1.0 + i * .8, 'end')).join(''); }
    const xs = [30, 190, 350], nd = (i, t) => R(xs[i], 62, 100, 44, 'bx') + T(xs[i] + 50, 89, t, 'sm');
    return G(G(nd(0, 'A'), 'fi', 0), 'out', 1.2) + G(nd(1, 'B') + nd(2, 'C'), 'fi', 0) + G(A(132, 74, 188, 74, '', .2), 'hide', 1.2) + G(A(188, 94, 132, 94, 'pk', .2), 'hide', 2.6) + A(292, 74, 348, 74, '', .2) + A(348, 94, 292, 94, '', .2)
      + G(G(T(80, 28, 'head', 'sm tp') + A(80, 34, 80, 60, 'pk', .1), 'fi', 0), 'hide', 1.2) + G(T(240, 28, 'head', 'sm tp') + A(240, 34, 240, 60, 'pk', 1.3), 'fi', 1.3)
      + G(T(150, 130, 'prev pointe dans le vide', 'sm tp', 'fi', 1.7), 'hide', 2.6) + T(240, 130, 'prev = NULL', 'sm to', 'pop', 2.9)
      + T(240, 196, '(*head)->prev = NULL;', 'bg tp', 'pop', 2.9) + T(240, 228, "seulement si *head n'est pas NULL", 'lb', 'fi', 3.3) + T(240, 250, '(cas de la liste à un seul élément)', 'lb', 'fi', 3.3);
  },
  hash(m) {
    if (m == 'index') return B(20, 12, 104, 40, '"Betty"', 'bx', 'fi', 0, 'sm') + A(126, 32, 160, 32, '', .3) + B(164, 12, 120, 40, 'hash_djb2', 'term', 'fi', .5, 'sm tt') + A(286, 32, 312, 32, '', .9) + T(392, 37, '210669580429', 'sm', 'pop', 1.2)
      + T(240, 98, '210669580429 % 1024  =  141', '', 'pop', 1.9) + A(240, 110, 240, 160, 'pk', 2.4) + [139, 140, 141, 142, 143].map((n, i) => G(R(40 + i * 80, 164, 76, 44, n == 141 ? 'bx took' : 'bx', '', 2.8) + T(78 + i * 80, 191, '[' + n + ']', 'sm'), 'fi', 1.6)).join('')
      + T(240, 244, 'toujours un index entre 0 et size - 1', 'lb', 'fi', 3.2);
    if (m == 'chain') return T(240, 20, '"hetairas" et "mentioner" : même index, 278', 'lb', 'fi', 0) + [277, 278, 279].map((n, i) => B(20, 34 + i * 62, 84, 44, '[' + n + ']', 'bx', 'fi', .1, 'sm') + (n == 278 ? '' : T(124, 61 + i * 62, 'NULL', 'sm tm', 'fi', .2, 'start'))).join('')
      + A(106, 118, 138, 118, '', .3) + G(B(320, 96, 140, 44, 'hetairas', 'bx', '', 0, 'sm'), 'sl', 1.6, '--fx:-180px') + B(140, 96, 140, 44, 'mentioner', 'hot', 'pop', 2.3, 'sm tp') + A(282, 118, 318, 118, 'pk', 2.8)
      + T(290, 200, 'new->next = ht->array[278];', 'sm', 'fi', 2.8) + T(290, 224, 'ht->array[278] = new;', 'sm', 'fi', 3.2) + T(290, 252, 'insertion en tête de liste', 'lb', 'fi', 3.5);
    if (m == 'update') { const st = [['1. copy = strdup(value);', 'dupliquer la nouvelle'], ['2. free(node->value);', "libérer l'ancienne"], ['3. node->value = copy;', 'mettre à jour']];
      return B(20, 44, 84, 44, '[141]', 'bx', 'fi', 0, 'sm') + A(106, 66, 138, 66, '', .3) + R(140, 14, 200, 108, 'bx', 'fi', .3) + T(240, 40, 'key : "Betty"', 'sm', 'fi', .4) + G(G(T(240, 72, 'value : "cool"', 'sm'), 'fi', .4), 'out', 1.9) + P('M178 68H302', 'xx', 1.9) + T(240, 104, 'value : "fun"', 'sm to', 'pop', 2.5)
        + T(410, 54, 'pas de', 'lb', 'fi', 3.0) + T(410, 72, 'nouveau', 'lb', 'fi', 3.0) + T(410, 90, 'nœud', 'lb', 'fi', 3.0) + st.map(([a, b], i) => T(30, 170 + i * 30, a, 'sm', 'fi', 1.3 + i * .6, 'start') + T(450, 170 + i * 30, b, 'lb', 'fi', 1.3 + i * .6, 'end')).join(''); }
    if (m == 'init') { const g = ['0x7f3a…', '0x21', '0xdead…', '0x9c40…', '0x1'];
      return T(20, 20, 'après malloc : contenu au hasard', 'lb', 'fi', 0, 'start') + g.map((t, i) => B(20 + i * 89, 30, 84, 44, t, 'bx', 'fi', .2 + i * .08, 'sm tm')).join('') + A(62, 76, 62, 104, 'pk', 1.2) + T(20, 124, 'suivi comme un nœud : Segfault', 'sm tp', 'pop', 1.5, 'start')
        + T(20, 164, 'après initialisation', 'lb', 'fi', 2.2, 'start') + g.map((t, i) => B(20 + i * 89, 174, 84, 44, 'NULL', 'ok', 'pop', 2.4 + i * .15, 'sm')).join('') + T(20, 246, 'NULL = liste vide : parcours sans danger', 'lb', 'fi', 3.4, 'start'); }
    const el = (x, y, w, h, t, d) => G(G(R(x, y, w, h, 'bx') + T(x + w / 2, y + h / 2 + 4.5, t, 'sm'), 'fi', 0), 'out', d);
    return el(16, 56, 60, 40, 'ht', 4.0) + A(78, 76, 108, 76, '', .2) + el(110, 12, 64, 128, 'array', 3.4) + A(176, 32, 212, 32, '', .2) + A(176, 120, 212, 120, '', .2)
      + el(214, 12, 84, 40, 'node', 2.0) + A(300, 26, 336, 18, '', .2) + A(300, 38, 336, 50, '', .2) + el(338, 2, 66, 28, 'key', .8) + el(338, 36, 66, 28, 'value', 1.4)
      + el(214, 100, 84, 40, 'node', 2.6) + A(300, 114, 336, 106, '', .2) + A(300, 126, 336, 138, '', .2) + el(338, 90, 66, 28, 'key', 2.6) + el(338, 124, 66, 28, 'value', 2.6)
      + NB(424, 16, 1, .8, 'nbp', 'tk') + NB(424, 50, 2, 1.4, 'nbp', 'tk') + NB(256, 68, 3, 2.0, 'nbp', 'tk') + T(424, 124, 'idem', 'sm tp', 'pop', 2.6) + NB(142, 158, 4, 3.4, 'nbp', 'tk') + NB(46, 114, 5, 4.0, 'nbp', 'tk')
      + T(240, 204, 'key, value  →  node  →  array  →  ht', '', 'fi', 4.4) + T(240, 232, "de l'intérieur vers l'extérieur :", 'lb', 'fi', 4.7) + T(240, 252, 'on libère un bloc avant celui qui y mène', 'lb', 'fi', 4.7);
  }
};
window.viz = v => `<svg viewBox="0 0 480 270" role="img" aria-label="Animation qui illustre la réponse">${V[v[0]](v[1])}</svg>`;
}
