/* Mode Cours : une leçon par chapitre (même indices que window.CH). recap = fiche mémo, cards = flashcards. */
{
const r = String.raw;
window.COURSE = [];
const L = (ch, intro, secs, recap, cards) => { window.COURSE[ch] = { intro, secs, recap, cards }; };

L(0, r`Avant de lancer un programme C, il faut le transformer en code machine. [[gcc]] le fait en quatre étapes enchaînées.`, [
  { h: 'Les quatre étapes', p: r`1. Préprocesseur ([[gcc -E]]) : traite les lignes en [[#]] ([[#include]], [[#define]]). 2. Compilation ([[gcc -S]]) : traduit le C en assembleur. 3. Assemblage ([[gcc -c]]) : produit un fichier objet [[.o]] en code machine. 4. Édition de liens : réunit les [[.o]] et la bibliothèque standard en un exécutable.`, code: r`gcc -E main.c -o main.i
gcc -S main.i -o main.s
gcc -c main.s -o main.o
gcc main.o -o prog`, v: ['pipe'] },
  { h: 'Les options à connaître', p: r`[[-Wall -Wextra -pedantic]] activent les avertissements. [[-Werror]] transforme chaque avertissement en erreur : rien ne compile tant qu'il en reste. [[-std=gnu89]] fixe la version du langage. [[-g]] ajoute les infos pour le débogage.`, code: r`gcc -Wall -Werror -Wextra -pedantic -std=gnu89 *.c -o holberton` },
  { h: 'Fichiers d\'en-tête', p: r`Un fichier [[.h]] contient des prototypes et des types. Chevrons [[<stdio.h>]] : en-têtes du système. Guillemets [["main.h"]] : tes propres fichiers. Les gardes d'inclusion évitent d'inclure deux fois le même en-tête.`, code: r`#ifndef MAIN_H
#define MAIN_H

int _putchar(char c);

#endif` }
], [r`Les 4 étapes : préprocesseur, compilation, assemblage, édition de liens`, r`-Werror : un avertissement devient une erreur`, r`<...> pour le système, "..." pour mes fichiers`, r`Garde d'inclusion : #ifndef / #define / #endif`],
[[r`Les 4 étapes de gcc dans l'ordre ?`, r`Préprocesseur, compilation, assemblage, édition de liens`], [r`Que fait [[-Werror]] ?`, r`Il transforme les avertissements en erreurs`], [r`Quelle option sert à débugger avec gdb ?`, r`[[-g]]`], [r`À quoi sert une garde d'inclusion ?`, r`Éviter d'inclure un en-tête deux fois`]]);

L(1, r`Le [[main]] peut recevoir les arguments de la ligne de commande et retourne un code de sortie.`, [
  { h: 'argc et argv', p: r`[[argc]] est le nombre d'arguments, nom du programme compris. [[argv]] est un tableau de chaînes ; [[argv[0]]] est le nom du programme et [[argv[argc]]] vaut [[NULL]]. Pour [[./prog a b]], [[argc]] vaut 3.`, code: r`int main(int argc, char **argv)
{
    int i;

    for (i = 1; i < argc; i++)
        printf("%s\n", argv[i]);
    return (0);
}`, v: ['argv', 'argc'] },
  { h: 'Le code de retour', p: r`[[return (0)]] dans [[main]] signifie « tout va bien ». Toute autre valeur indique une erreur. Dans le shell, [[$?]] donne le code du dernier programme. Convertir un argument texte en nombre : [[atoi(argv[1])]].`, v: ['exit'] }
], [r`argc = nombre d'arguments, argv[0] = nom du programme`, r`argv[argc] vaut NULL`, r`return (0) : succès, autre valeur : erreur`, r`$? : code de sortie dans le shell`],
[[r`Que vaut argc pour ./prog a b ?`, r`3`], [r`Que contient argv[0] ?`, r`Le nom du programme`], [r`Que vaut argv[argc] ?`, r`NULL`], [r`Comment voir le code de sortie dans le shell ?`, r`echo $?`]]);

L(2, r`Un pointeur est une variable qui contient une adresse mémoire. C'est la clé des listes, des arbres et de l'allocation dynamique.`, [
  { h: 'Adresse et valeur', p: r`[[&x]] donne l'adresse de [[x]]. [[*p]] lit ou écrit la valeur à l'adresse contenue dans [[p]]. Un pointeur est toujours typé : [[int *p]] pointe vers un [[int]].`, code: r`int x = 10;
int *p = &x;

*p = 20;                     /* x vaut maintenant 20 */
printf("%d %p\n", x, (void *)p);`, v: ['ptr', 'deref'] },
  { h: 'Arithmétique des pointeurs', p: r`[[p + 1]] avance d'un élément, pas d'un octet : de 4 octets pour un [[int *]], de 1 pour un [[char *]]. [[t[i]]] est exactement [[*(t + i)]]. Sur un système 64 bits, un pointeur occupe 8 octets quel que soit son type.`, v: ['ptr', 'size'] },
  { h: 'NULL', p: r`[[NULL]] est l'adresse « nulle », qui ne pointe sur rien. Déréférencer [[NULL]] provoque un segfault. On teste donc un pointeur avant de s'en servir.` }
], [r`&x : adresse de x. *p : valeur pointée par p`, r`p + 1 avance d'un élément, pas d'un octet`, r`t[i] est équivalent à *(t + i)`, r`Un pointeur fait 8 octets en 64 bits`, r`Déréférencer NULL : segfault`],
[[r`Que fait l'opérateur & ?`, r`Il donne l'adresse d'une variable`], [r`Que fait * devant un pointeur ?`, r`Il lit ou écrit la valeur pointée`], [r`Que vaut sizeof(int *) en 64 bits ?`, r`8`], [r`Que se passe-t-il en déréférençant NULL ?`, r`Un segfault`]]);

L(3, r`En C, une chaîne est un tableau de caractères terminé par un octet nul, [['\0']].`, [
  { h: 'Le \\0 final', p: r`[["Hello"]] occupe 6 octets : 5 lettres plus le [['\0']]. [[strlen]] compte les lettres sans le [['\0']]. Oublier le [['\0']] fait lire la mémoire au-delà de la chaîne.`, code: r`char s[] = "Hello";       /* sizeof(s) vaut 6 */
size_t n = strlen(s);     /* 5 */`, v: ['str', 'nul'] },
  { h: 'Copier et comparer', p: r`On ne compare pas deux chaînes avec [[==]] : cela compare les adresses. On utilise [[strcmp]] (retourne 0 si égales). [[strcpy]] ne vérifie pas la taille de la destination : il peut déborder. Pour une copie dans le tas, [[strdup]] fait le [[malloc]] et la copie.`, code: r`if (strcmp(a, b) == 0)
    printf("égales\n");` },
  { h: 'Littéral ou tableau', p: r`[[char *s = "abc"]] pointe vers une zone en lecture seule : l'écrire provoque un segfault. [[char s[] = "abc"]] est une copie modifiable.` }
], [r`Une chaîne se termine par '\0'`, r`"Hello" occupe 6 octets, strlen = 5`, r`Comparer des chaînes : strcmp, jamais ==`, r`char *s = "abc" : lecture seule`, r`strdup : malloc + copie`],
[[r`Combien d'octets occupe "Hello" ?`, r`6 (5 lettres et le \0)`], [r`Comment comparer deux chaînes ?`, r`strcmp, qui retourne 0 si elles sont égales`], [r`Peut-on modifier char *s = "abc" ?`, r`Non : zone en lecture seule, segfault`], [r`Que fait strdup ?`, r`Alloue avec malloc et copie la chaîne`]]);

L(4, r`La mémoire d'un programme est divisée en zones. Le tas se gère à la main : allouer, utiliser, libérer.`, [
  { h: 'Pile et tas', p: r`La pile (stack) contient les variables locales : elles disparaissent à la fin de la fonction. Le tas (heap) contient ce que tu alloues avec [[malloc]] : il reste jusqu'au [[free]].`, v: ['mem', 'stack'] },
  { h: 'malloc, calloc, realloc, free', p: r`[[malloc(n)]] réserve [[n]] octets (contenu non initialisé) et retourne [[NULL]] en cas d'échec : toujours tester. [[calloc(n, size)]] initialise à zéro. [[realloc(p, new)]] agrandit ou réduit un bloc. [[free(p)]] libère. Un [[malloc]] sans [[free]] est une fuite.`, code: r`char *s = malloc(10);

if (s == NULL)
    return (NULL);
/* ... utilisation ... */
free(s);`, v: ['mem', 'heap'] },
  { h: 'Les trois erreurs classiques', p: r`Fuite : bloc jamais libéré. Use-after-free : lire ou écrire après [[free]]. Double free : libérer deux fois. Dépassement : écrire hors des limites du bloc. Valgrind les détecte.` }
], [r`Pile : variables locales. Tas : malloc`, r`Toujours tester le retour de malloc`, r`calloc met tout à zéro`, r`Un malloc = un free`, r`Fuite, use-after-free, double free, débordement`],
[[r`Où vivent les variables locales ?`, r`Dans la pile (stack)`], [r`Que retourne malloc en cas d'échec ?`, r`NULL`], [r`Différence entre malloc et calloc ?`, r`calloc initialise la mémoire à zéro`], [r`Qu'est-ce qu'un use-after-free ?`, r`Utiliser un bloc après l'avoir libéré`]]);

L(5, r`Deux outils pour trouver les bugs : valgrind pour la mémoire, gdb pour suivre l'exécution.`, [
  { h: 'Valgrind', p: r`Compile avec [[-g]], puis lance le programme dans valgrind. Il signale les lectures et écritures invalides, les fuites et les mauvais [[free]]. Objectif : « All heap blocks were freed -- no leaks are possible » et « 0 errors ».`, code: r`gcc -g main.c -o prog
valgrind --leak-check=full ./prog`, v: ['valgrind'] },
  { h: 'gdb', p: r`[[gdb ./prog]] lance le débogueur. [[break main]] pose un point d'arrêt, [[run]] démarre, [[next]] avance d'une ligne, [[step]] entre dans une fonction, [[print x]] affiche une variable, [[bt]] montre la pile d'appels après un plantage.`, v: ['gdb'] }
], [r`Compiler avec -g avant de déboguer`, r`valgrind --leak-check=full ./prog`, r`gdb : break, run, next, step, print, bt`, r`Objectif : 0 errors et aucune fuite`],
[[r`Quelle option gcc garde les infos de débogage ?`, r`-g`], [r`Que fait la commande bt dans gdb ?`, r`Affiche la pile d'appels (backtrace)`], [r`Que cherche valgrind ?`, r`Fuites et accès mémoire invalides`], [r`Différence entre next et step ?`, r`step entre dans la fonction, next la saute`]]);

L(6, r`Une structure regroupe plusieurs variables sous un seul nom. Un pointeur de fonction permet de choisir quelle fonction appeler.`, [
  { h: 'struct et typedef', p: r`On accède aux champs avec [[.]] sur une structure et avec [[->]] sur un pointeur de structure : [[p->n]] est [[(*p).n]]. [[typedef]] donne un nom court au type.`, code: r`typedef struct point_s
{
    int x;
    int y;
} point_t;

point_t a = {1, 2};
point_t *p = &a;
printf("%d %d\n", a.x, p->y);`, v: ['struct'] },
  { h: 'Pointeurs de fonction', p: r`Un pointeur de fonction contient l'adresse d'une fonction. On s'en sert pour passer un comportement en paramètre (un tableau de fonctions, un callback comme [[func]] dans un parcours d'arbre).`, code: r`int add(int a, int b) { return (a + b); }

int (*op)(int, int) = add;
printf("%d\n", op(2, 3));   /* 5 */`, v: ['fptr'] }
], [r`. sur une structure, -> sur un pointeur`, r`p->n équivaut à (*p).n`, r`typedef donne un nom court à un type`, r`int (*f)(int, int) : pointeur de fonction`],
[[r`Quand utilise-t-on -> ?`, r`Pour accéder à un champ via un pointeur de structure`], [r`Que fait typedef ?`, r`Crée un nom plus court pour un type`], [r`Déclarer un pointeur vers int f(int, int) ?`, r`int (*p)(int, int);`], [r`À quoi sert un pointeur de fonction ?`, r`À choisir ou passer une fonction à appeler`]]);

L(7, r`Une fonction variadique accepte un nombre variable d'arguments, comme [[printf]]. C'est le principe de [[_printf]].`, [
  { h: 'stdarg.h', p: r`On déclare un [[va_list]]. [[va_start(ap, dernier)]] le place après le dernier paramètre nommé. [[va_arg(ap, type)]] lit l'argument suivant. [[va_end(ap)]] termine. La fonction doit savoir combien d'arguments lire : par un compteur ou par une chaîne de format.`, code: r`int sum_them_all(const unsigned int n, ...)
{
    va_list ap;
    unsigned int i;
    int sum = 0;

    va_start(ap, n);
    for (i = 0; i < n; i++)
        sum += va_arg(ap, int);
    va_end(ap);
    return (sum);
}`, v: ['va', 'start'] },
  { h: 'Écrire son printf', p: r`On parcourt le format caractère par caractère : un caractère normal est écrit tel quel, après un [[%]] on regarde le spécificateur ([[c]], [[s]], [[d]], [[%]]) et on lit l'argument correspondant avec [[va_arg]]. Pour éviter un [[write]] par caractère, on peut utiliser un tampon (buffer) qu'on vide d'un coup.`, v: ['buffer'] }
], [r`va_list, va_start, va_arg, va_end`, r`Il faut savoir combien d'arguments lire`, r`_printf : parcourir le format, lire avec va_arg`, r`Un buffer limite le nombre d'appels à write`],
[[r`Les 4 éléments de stdarg.h ?`, r`va_list, va_start, va_arg, va_end`], [r`Comment une fonction variadique sait-elle combien lire ?`, r`Un compteur ou la chaîne de format`], [r`Que fait va_arg ?`, r`Lit l'argument suivant, du type donné`], [r`Pourquoi un buffer dans _printf ?`, r`Moins d'appels à write`]]);

L(8, r`Les opérateurs binaires travaillent bit par bit. Utile pour les masques, les drapeaux et la conversion binaire.`, [
  { h: 'Opérateurs', p: r`[[&]] ET, [[|]] OU, [[^]] OU exclusif, [[~]] inversion. [[<<]] décale vers la gauche (multiplie par 2 à chaque cran), [[>>]] vers la droite (divise par 2).`, code: r`unsigned int n = 5;      /* 0101 */

n << 1;                  /* 1010 = 10 */
n >> 1;                  /* 0010 = 2 */
n & 1;                   /* 1 : dernier bit */`, v: ['bits', 'shift'] },
  { h: 'Lire, mettre, effacer un bit', p: r`Lire le bit [[i]] : [[(n >> i) & 1]]. Mettre à 1 : [[n | (1UL << i)]]. Mettre à 0 : [[n & ~(1UL << i)]]. Un [[unsigned long int]] a 64 bits en général, numérotés de 0 à 63.`, v: ['bits', 'mask'] }
], [r`& | ^ ~ << >>`, r`n << 1 : fois 2, n >> 1 : divisé par 2`, r`Lire le bit i : (n >> i) & 1`, r`Mettre à 1 : n | (1UL << i)`, r`Mettre à 0 : n & ~(1UL << i)`],
[[r`Comment lire le bit i d'un entier n ?`, r`(n >> i) & 1`], [r`Que fait n << 1 ?`, r`Multiplie n par 2`], [r`Comment mettre le bit i à 0 ?`, r`n & ~(1UL << i)`], [r`Que fait ^ ?`, r`OU exclusif bit à bit`]]);

L(9, r`Sous Unix, tout est un fichier. Les appels système [[open]], [[read]], [[write]], [[close]] manipulent des descripteurs de fichiers.`, [
  { h: 'Descripteurs', p: r`Un descripteur est un petit entier. 0 = entrée standard (stdin), 1 = sortie standard (stdout), 2 = erreur standard (stderr). [[open]] retourne le descripteur d'un fichier, ou -1 en cas d'erreur.`, v: ['fd', 'std'] },
  { h: 'read et write', p: r`[[read(fd, buf, n)]] lit au plus [[n]] octets et retourne le nombre d'octets lus : 0 en fin de fichier, -1 en erreur. [[write(fd, buf, n)]] écrit et retourne le nombre d'octets écrits. Pense à [[close(fd)]].`, code: r`int fd = open("file.txt", O_RDONLY);
char buf[1024];
ssize_t n = read(fd, buf, 1024);

write(1, buf, n);   /* affiche sur la sortie standard */
close(fd);`, v: ['fd', 'read0'] }
], [r`0 = stdin, 1 = stdout, 2 = stderr`, r`open retourne -1 en cas d'erreur`, r`read retourne 0 en fin de fichier`, r`Toujours close(fd)`],
[[r`Numéros de stdin, stdout, stderr ?`, r`0, 1, 2`], [r`Que retourne read en fin de fichier ?`, r`0`], [r`Que retourne open en cas d'erreur ?`, r`-1`], [r`Que fait write(1, s, n) ?`, r`Écrit n octets de s sur la sortie standard`]]);

L(10, r`Une liste chaînée est une suite de nœuds reliés par des pointeurs. Une liste doublement chaînée ajoute un pointeur vers le nœud précédent.`, [
  { h: 'Liste simplement chaînée', p: r`Chaque nœud contient une valeur et [[next]]. Le dernier nœud a [[next == NULL]]. On garde l'adresse du premier nœud ([[head]]). Parcours : [[while (node != NULL) node = node->next;]]. Ajout en tête en trois gestes : créer, relier au [[*head]], mettre à jour [[*head]]. Pour modifier [[head]] depuis une fonction, on passe son adresse : [[list_t **head]].`, code: r`list_t *add_node(list_t **head, const char *str)
{
    list_t *new = malloc(sizeof(list_t));

    if (new == NULL)
        return (NULL);
    new->str = strdup(str);
    new->next = *head;
    *head = new;
    return (new);
}`, v: ['list', 'free'] },
  { h: 'Liste doublement chaînée et circulaire', p: r`Doublement chaînée : [[prev]] et [[next]], donc deux liens à mettre à jour à chaque insertion. Circulaire : le dernier nœud pointe vers le premier, aucun [[NULL]] ; on s'arrête en revenant au départ.`, v: ['list', 'dbl'] },
  { h: 'Supprimer et libérer', p: r`Pour libérer la liste, on note [[next]] avant de faire [[free]] sur le nœud. Supprimer le nœud d'index i : on relie son précédent à son suivant, puis on libère le nœud. Cas à ne pas oublier : supprimer la tête, liste vide, index trop grand.`, v: ['list', 'del0'] }
], [r`Nœud = valeur + next (+ prev si doublement chaînée)`, r`Dernier nœud : next == NULL`, r`Ajout en tête : new->next = *head ; *head = new`, r`Modifier head depuis une fonction : list_t **head`, r`Libérer : noter next AVANT free`, r`Accès au n-ième nœud : O(n)`],
[[r`Que contient un nœud d'une liste simple ?`, r`Une valeur et un pointeur next`], [r`Pourquoi list_t ** pour add_node ?`, r`Pour pouvoir modifier head de l'appelant`], [r`Quel pointeur ajoute une liste doublement chaînée ?`, r`prev`], [r`Comment libérer une liste ?`, r`Sauvegarder next, free le nœud, avancer`]]);

L(11, r`Une table de hachage range des paires clé/valeur dans un tableau. Une fonction de hachage transforme la clé en index.`, [
  { h: 'Le principe', p: r`[[key_index(key, size)]] calcule un index entre 0 et [[size - 1]]. Si deux clés tombent dans la même case, c'est une collision. On la gère avec le chaînage : chaque case contient une liste chaînée de nœuds [[hash_node_t]].`, v: ['hash', 'index'] },
  { h: 'Insérer et chercher', p: r`Pour [[set]] : calculer l'index, parcourir la liste de la case. Si la clé existe, remplacer la valeur (en libérant l'ancienne). Sinon, ajouter un nœud en tête. Pour [[get]] : même parcours avec [[strcmp]]. Les clés et valeurs sont dupliquées avec [[strdup]].`, code: r`index = key_index((const unsigned char *)key, ht->size);
node = ht->array[index];
while (node != NULL)
{
    if (strcmp(node->key, key) == 0)
        return (node->value);
    node = node->next;
}
return (NULL);`, v: ['hash', 'chain'] },
  { h: 'Détruire', p: r`On libère de l'intérieur vers l'extérieur : [[value]] et [[key]] de chaque nœud, le nœud, puis le tableau [[array]], puis la table [[ht]].`, v: ['hash', 'delete'] }
], [r`Hachage : clé → index (key_index)`, r`Collision : deux clés, même index`, r`Chaînage : liste dans chaque case`, r`set : même clé = remplacer la valeur`, r`Détruire : value, key, nœud, array, ht`, r`Recherche : O(1) en moyenne`],
[[r`Qu'est-ce qu'une collision ?`, r`Deux clés différentes avec le même index`], [r`Comment gérer les collisions ?`, r`Chaînage : liste dans la case`], [r`Dans quel ordre détruire la table ?`, r`valeur, clé, nœud, tableau, table`], [r`Pourquoi strdup sur la clé ?`, r`Pour posséder une copie qui ne change pas`]]);

L(12, r`Les tableaux et les types de base ont quelques pièges qui tombent souvent à l'examen.`, [
  { h: 'Taille d\'un tableau', p: r`[[sizeof(t) / sizeof(t[0])]] donne le nombre de cases, mais seulement là où le tableau est déclaré. Passé à une fonction, un tableau devient un pointeur : [[sizeof]] retourne alors 8 en 64 bits. Passe toujours la taille en paramètre.`, code: r`int t[10];
size_t n = sizeof(t) / sizeof(t[0]);   /* 10 */` },
  { h: 'const', p: r`[[const int *p]] : la valeur pointée est protégée. [[int *const p]] : le pointeur est fixé. [[const char *]] est le type des chaînes qu'une fonction lit sans les modifier.` },
  { h: 'union et enum', p: r`Dans une [[union]], les champs partagent la même place. Une [[enum]] donne des noms à des entiers : la première valeur est 0, la suivante +1, sauf si on précise.`, code: r`enum color { RED, GREEN = 5, BLUE };   /* 0, 5, 6 */` }
], [r`Nombre de cases : sizeof(t) / sizeof(t[0])`, r`Tableau en paramètre : devient un pointeur`, r`const int *p : valeur protégée`, r`int *const p : pointeur protégé`, r`union : champs superposés`, r`enum : noms pour des entiers (0, 1, 2...)`],
[[r`sizeof d'un tableau en paramètre (64 bits) ?`, r`8 : c'est un pointeur`], [r`Que protège const int *p ?`, r`La valeur pointée`], [r`Valeurs de enum {A, B = 5, C} ?`, r`0, 5, 6`], [r`Taille d'une union ?`, r`Celle de son plus grand champ`]]);

L(13, r`Une pile et une file sont deux structures qui limitent l'accès aux éléments : seul un bout est accessible.`, [
  { h: 'Pile (stack) : LIFO', p: r`Last In, First Out : le dernier ajouté sort en premier. Opérations : [[push]] (ajouter au sommet), [[pop]] (retirer le sommet), [[peek]] (lire le sommet). Avec une liste chaînée, le sommet est la tête : tout se fait en [[O(1)]].`, v: ['g', { k: 'stack', items: ['A', 'B', 'C'], op: 'pop' }] },
  { h: 'File (queue) : FIFO', p: r`First In, First Out : le premier arrivé sort en premier. [[enqueue]] ajoute à la fin, [[dequeue]] retire au début. Avec une liste chaînée, on garde [[head]] et [[tail]] pour que les deux opérations restent en [[O(1)]].`, v: ['g', { k: 'queue', items: ['A', 'B', 'C', 'D'] }] },
  { h: 'À quoi ça sert', p: r`La pile : la pile d'appels des fonctions, le bouton « annuler », la vérification des parenthèses. La file : les tâches en attente, l'impression, le parcours d'un arbre niveau par niveau.` }
], [r`Pile : LIFO, push / pop au sommet`, r`File : FIFO, enqueue à la fin, dequeue au début`, r`Pile via liste : sommet = tête`, r`File via liste : head + tail`, r`Opérations en O(1)`],
[[r`LIFO ou FIFO pour une pile ?`, r`LIFO : dernier entré, premier sorti`], [r`LIFO ou FIFO pour une file ?`, r`FIFO : premier entré, premier sorti`], [r`Pourquoi garder tail dans une file ?`, r`Pour enqueue en O(1)`], [r`Un usage d'une pile en C ?`, r`La pile d'appels des fonctions`]]);

L(14, r`Un arbre binaire est une structure où chaque nœud a au plus deux enfants. C'est la base des exercices binary_trees.`, [
  { h: 'Vocabulaire', p: r`Racine : le nœud du haut, sans parent. Feuille : nœud sans enfant. Parent / enfant, frère (même parent), oncle (frère du parent). Profondeur d'un nœud : nombre d'arêtes jusqu'à la racine. Hauteur de l'arbre : plus long chemin de la racine vers une feuille, en arêtes.`, code: r`typedef struct binary_tree_s
{
    int n;
    struct binary_tree_s *parent;
    struct binary_tree_s *left;
    struct binary_tree_s *right;
} binary_tree_t;`, v: ['g', { k: 'tree', t: { v: 1, l: { v: 2, l: { v: 4 }, r: { v: 5 } }, r: { v: 3, r: { v: 6 } } }, leaves: true, lab: { 1: 'racine' } }] },
  { h: 'Presque toutes les fonctions sont récursives', p: r`Cas de base : [[tree == NULL]]. Ensuite on traite le nœud et on s'appelle sur [[left]] et [[right]]. Compter les nœuds : [[1 + size(left) + size(right)]]. Hauteur : [[1 + max(left, right)]] (si l'enfant existe). Feuilles : une feuille vaut 1, sinon [[leaves(left) + leaves(right)]].` },
  { h: 'Parcours en profondeur', p: r`Préfixe : nœud, gauche, droite. Infixe : gauche, nœud, droite. Suffixe : gauche, droite, nœud. Libérer l'arbre se fait en suffixe : les enfants avant le parent.`, v: ['g', { k: 'tree', t: { v: 1, l: { v: 2, l: { v: 4 }, r: { v: 5 } }, r: { v: 3, r: { v: 6 } } }, order: 'post' }] },
  { h: 'Types d\'arbres', p: r`Plein (full) : chaque nœud a 0 ou 2 enfants. Parfait (perfect) : tous les niveaux sont remplis. Équilibré (balanced) : l'écart de hauteur entre gauche et droite est au plus 1 partout. Facteur d'équilibre : [[height(left) - height(right)]].` }
], [r`Racine : sans parent. Feuille : sans enfant`, r`Hauteur : nombre d'arêtes du plus long chemin`, r`Préfixe N-G-D, infixe G-N-D, suffixe G-D-N`, r`Libérer : suffixe`, r`Plein : 0 ou 2 enfants`, r`Parfait : tous les niveaux remplis`, r`Équilibre : hauteur gauche − hauteur droite`],
[[r`Qu'est-ce qu'une feuille ?`, r`Un nœud sans enfant`], [r`Hauteur d'un nœud seul ?`, r`0`], [r`Ordre du parcours infixe ?`, r`Gauche, nœud, droite`], [r`Qu'est-ce qu'un arbre plein ?`, r`Chaque nœud a 0 ou 2 enfants`]]);

L(15, r`Un arbre binaire de recherche (BST) range les valeurs de façon à retrouver vite une valeur.`, [
  { h: 'La règle du BST', p: r`Pour chaque nœud : tout le sous-arbre gauche est plus petit, tout le sous-arbre droit est plus grand. Pas de doublons. La recherche compare avec le nœud et part d'un seul côté. Le parcours infixe donne les valeurs triées.`, code: r`bst_t *bst_search(const bst_t *tree, int value)
{
    if (tree == NULL)
        return (NULL);
    if (value == tree->n)
        return ((bst_t *)tree);
    if (value < tree->n)
        return (bst_search(tree->left, value));
    return (bst_search(tree->right, value));
}`, v: ['g', { k: 'tree', t: { v: 8, l: { v: 3, l: { v: 1 }, r: { v: 6 } }, r: { v: 10, r: { v: 14 } } }, order: 'in' }] },
  { h: 'AVL', p: r`Un BST peut devenir une liste si on insère des valeurs triées : la recherche passe de [[O(log n)]] à [[O(n)]]. Un AVL se rééquilibre par rotations pour garder un facteur d'équilibre de -1, 0 ou 1.` },
  { h: 'Tas binaire (heap)', p: r`Arbre presque complet rangé dans un tableau : enfants de [[i]] en [[2i + 1]] et [[2i + 2]], parent en [[(i - 1) / 2]]. Max-heap : chaque parent est plus grand que ses enfants, donc le maximum est à la racine.` }
], [r`BST : gauche plus petit, droite plus grand`, r`Infixe d'un BST : ordre croissant`, r`Recherche : O(log n) équilibré, O(n) dégénéré`, r`AVL : BST équilibré par rotations`, r`Tas : enfants 2i+1 et 2i+2, parent (i-1)/2`],
[[r`Règle du BST ?`, r`Gauche plus petit, droite plus grand`], [r`Que donne l'infixe d'un BST ?`, r`Les valeurs triées`], [r`Enfants du nœud i d'un tas ?`, r`2i + 1 et 2i + 2`], [r`Pourquoi un AVL ?`, r`Garder l'arbre équilibré, donc la recherche rapide`]]);

L(16, r`Quelques notions d'algorithmique : récursivité, tris et complexité.`, [
  { h: 'Récursivité', p: r`Une fonction qui s'appelle elle-même. Il faut un cas de base et un appel qui s'en rapproche. Sans cas de base : dépassement de pile et segfault. Chaque appel a ses propres variables locales ; la valeur de retour remonte à l'appelant.`, code: r`int factorial(int n)
{
    if (n <= 1)
        return (1);
    return (n * factorial(n - 1));
}`, v: ['g', { k: 'rows', title: 'factorial(3)', rows: [['factorial(3) = 3 * factorial(2)', ''], ['factorial(2) = 2 * factorial(1)', ''], ['factorial(1) = 1  (cas de base)', ''], ['on remonte : 1, 2, 6', '']], hot: [2] }] },
  { h: 'Tris et recherches', p: r`Tri à bulles : on échange les voisins mal rangés, en plusieurs passages : [[O(n²)]]. Recherche linéaire : [[O(n)]]. Recherche binaire : sur tableau trié, on garde la bonne moitié à chaque étape : [[O(log n)]].`, v: ['g', { k: 'bars', vals: [5, 2, 8, 1], hi: [0, 1] }] },
  { h: 'Notation O', p: r`[[O(1)]] constant, [[O(log n)]] très lent à croître, [[O(n)]] proportionnel, [[O(n log n)]] bons tris, [[O(n²)]] deux boucles imbriquées. On regarde comment le temps grandit avec la taille des données, pas le temps exact.`, v: ['g', { k: 'rows', title: 'n = 1 000 000', rows: [['O(1)', '1 opération'], ['O(log n)', '≈ 20 opérations'], ['O(n)', '1 000 000'], ['O(n²)', '10¹² : beaucoup trop']], hot: [3] }] }
], [r`Récursivité : cas de base + rapprochement`, r`Sans cas de base : stack overflow`, r`Bubble sort : O(n²)`, r`Recherche binaire : tableau trié, O(log n)`, r`O(1) < O(log n) < O(n) < O(n log n) < O(n²)`],
[[r`Que faut-il dans une récursion ?`, r`Un cas de base`], [r`Complexité du tri à bulles ?`, r`O(n²)`], [r`Condition de la recherche binaire ?`, r`Tableau trié`], [r`Complexité de la recherche binaire ?`, r`O(log n)`]]);

L(17, r`Trois mots-clés qui contrôlent la visibilité et la durée de vie, et les macros du préprocesseur.`, [
  { h: 'Macros', p: r`[[#define]] fait un remplacement de texte avant la compilation. Sans parenthèses, les surprises sont garanties. Une macro n'a pas de type et n'est pas vérifiée par le compilateur.`, code: r`#define SQUARE(x) ((x) * (x))   /* avec parenthèses */

SQUARE(1 + 2)   /* ((1 + 2) * (1 + 2)) = 9 */`, v: ['g', { k: 'rows', title: '#define SQUARE(x) x * x', rows: [['SQUARE(1 + 2)', '1 + 2 * 1 + 2 = 5']], hot: [0] }] },
  { h: 'static', p: r`Variable locale [[static]] : garde sa valeur entre deux appels, initialisée une seule fois. Fonction ou variable globale [[static]] : visible uniquement dans son fichier.`, code: r`int counter(void)
{
    static int n = 0;

    return (++n);   /* 1, 2, 3... */
}` },
  { h: 'extern', p: r`[[extern int x;]] déclare une variable définie dans un autre fichier, sans réserver de mémoire. On met les déclarations dans un [[.h]] et la définition dans un seul [[.c]].` }
], [r`Macro : copier-coller de texte, toujours des parenthèses`, r`static local : garde sa valeur`, r`static global : privé au fichier`, r`extern : définie ailleurs`],
[[r`Pourquoi des parenthèses dans une macro ?`, r`Pour éviter les erreurs de priorité`], [r`Effet de static sur une variable locale ?`, r`Elle garde sa valeur entre les appels`], [r`À quoi sert extern ?`, r`Déclarer une variable définie dans un autre fichier`], [r`static devant une fonction ?`, r`Elle n'est visible que dans son fichier`]]);
}
