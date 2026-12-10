/* Questions du quiz, dans l'ordre d'origine. c = index de la bonne réponse. [[...]] = code en ligne. */
const r = String.raw;
window.CH = ['Compilation', 'Arguments du main', 'Pointeurs', 'Chaînes de caractères', 'Mémoire', 'Débogage', 'Structures et pointeurs de fonction', 'Variadiques et printf', 'Opérations sur les bits', 'Fichiers et appels système', 'Listes chaînées', 'Tables de hachage'];
window.Q = [
{ch:0, v:['pipe'], c:2,
 q:r`Quelles sont les 4 étapes de la compilation avec [[gcc]] dans l'ordre exact ?`,
 a:[r`Préprocesseur, Assemblage, Compilation, Édition de liens`, r`Assemblage, Préprocesseur, Compilation, Édition de liens`, r`Préprocesseur, Compilation, Assemblage, Édition de liens`, r`Compilation, Préprocesseur, Édition de liens, Assemblage`],
 ex:r`[[gcc]] enchaîne quatre outils. Le préprocesseur traite toutes les lignes qui commencent par [[#]] : il colle le contenu des [[#include]], remplace les [[#define]] et retire les commentaires. Le compilateur traduit ce C « pur » en assembleur. L'assembleur transforme l'assembleur en code machine dans un fichier objet [[.o]]. L'éditeur de liens réunit les [[.o]] et les bibliothèques (la libc pour [[printf]]) en un exécutable.`,
 tip:r`Chaque étape a besoin du résultat de la précédente : on ne peut pas assembler de l'assembleur qui n'existe pas encore.`,
 code:r`gcc -E main.c -o main.i    # 1. préprocesseur
gcc -S main.i -o main.s    # 2. compilation
gcc -c main.s -o main.o    # 3. assemblage
gcc main.o -o prog         # 4. édition de liens`,
 why:[r`L'assembleur n'existe qu'après la compilation : impossible de l'assembler avant.`, r`Le préprocesseur passe toujours en premier, le compilateur ne sait pas lire les [[#include]].`, ``, r`Le compilateur ne comprend pas les lignes [[#]], et l'édition de liens a besoin des [[.o]] : elle est forcément dernière.`]},

{ch:0, v:['werror'], c:2,
 q:r`Que fait l'option [[-Werror]] lors de la compilation avec [[gcc]] ?`,
 a:[r`Elle corrige automatiquement les erreurs de style signalées par Betty`, r`Elle masque les erreurs de syntaxe pour laisser la compilation finir`, r`Elle traite chaque avertissement (warning) comme une erreur bloquante`, r`Elle ajoute des contrôles mémoire à l'exécution, comme le fait Valgrind`],
 ex:r`Un warning signale un code suspect mais laisse la compilation aboutir. Avec [[-Werror]], [[gcc]] traite chaque warning comme une erreur : aucun exécutable tant qu'il en reste un. Dans la commande habituelle [[gcc -Wall -Werror -Wextra -pedantic -std=gnu89]], [[-Wall]] et [[-Wextra]] activent les avertissements, [[-Werror]] les rend bloquants.`,
 tip:r`W comme Warning, error comme erreur : « warning devient erreur ».`,
 code:r`int main(void)
{
    int x;        /* jamais utilisée */

    return (0);
}

$ gcc -Wall -Werror main.c
error: unused variable 'x' [-Werror=unused-variable]`,
 why:[r`Betty est un outil séparé qui vérifie le style. [[gcc]] ne corrige jamais rien tout seul.`, r`Les erreurs de syntaxe s'affichent toujours. [[-Werror]] ajoute des erreurs, il n'en cache aucune.`, ``, r`Valgrind est un programme à part, lancé à l'exécution. [[-Werror]] agit pendant la compilation.`]},

{ch:0, v:['guard'], c:0,
 q:r`À quoi servent les directives [[#ifndef]], [[#define]] et [[#endif]] dans un fichier [[.h]] ?`,
 a:[r`À empêcher qu'un même header soit inclus plusieurs fois`, r`À réserver le contenu du header à un seul fichier source`, r`À déclarer des variables globales visibles dans tout le projet`, r`À accélérer l'exécution du programme une fois compilé`],
 ex:r`Si [[main.h]] est inclus deux fois (une fois directement, une fois à travers un autre header), ses [[struct]] et [[typedef]] seraient copiés deux fois : erreur de redéfinition. La garde d'inclusion teste si une macro ([[MAIN_H]]) existe. La première fois elle n'existe pas : on la définit et on garde le contenu. Les fois suivantes elle existe : le préprocesseur saute tout jusqu'à [[#endif]].`,
 tip:r`« if not defined » : si pas encore défini, alors je définis et j'inclus.`,
 code:r`#ifndef MAIN_H
#define MAIN_H

int _putchar(char c);

typedef struct list_s
{
    char *str;
    struct list_s *next;
} list_t;

#endif /* MAIN_H */`,
 why:[``, r`Les gardes ne cachent rien : chaque fichier qui inclut le header reçoit bien son contenu, une seule fois.`, r`Une globale partagée se déclare avec [[extern]]. Les gardes ne créent aucune variable.`, r`Ces directives agissent avant la compilation, elles n'ont aucun effet sur la vitesse d'exécution.`]},

{ch:1, v:['argv','argc'], c:1,
 q:r`Que vaut [[argc]] si on exécute la commande [[./mon_prog alpha beta]] dans le terminal ?`,
 a:[`4`, `3`, `2`, `1`],
 ex:r`[[argc]] compte tous les mots de la ligne de commande, nom du programme compris. Ici : [[argv[0]]] = [["./mon_prog"]], [[argv[1]]] = [["alpha"]], [[argv[2]]] = [["beta"]]. Cela fait 3. La case suivante, [[argv[argc]]], vaut toujours [[NULL]] mais ne compte pas.`,
 tip:r`argc = nombre d'arguments tapés + 1 (le programme lui-même).`,
 code:r`int main(int argc, char *argv[])
{
    printf("%d\n", argc);      /* 3 */
    printf("%s\n", argv[1]);   /* alpha */
    return (0);
}`,
 why:[r`4 compterait le [[NULL]] final, qui n'est pas un argument.`, ``, r`2 oublie le nom du programme : c'est le piège classique.`, r`1, c'est quand on lance [[./mon_prog]] tout seul.`]},

{ch:1, v:['argv','argv0'], c:3,
 q:r`Que contient systématiquement [[argv[0]]] au démarrage d'un programme C ?`,
 a:[r`Un pointeur NULL qui marque le début du tableau argv`, r`Le nombre total d'arguments passés en ligne de commande`, r`Le premier argument passé après le nom du programme`, r`Le nom ou le chemin utilisé pour lancer le programme`],
 ex:r`[[argv[0]]] est la chaîne tapée pour lancer le programme, telle quelle : [["./mon_prog"]], ou [["/home/user/mon_prog"]] si on a donné le chemin complet. C'est pour cela que [[argc]] vaut au moins 1, et que les messages d'erreur d'un shell commencent par [[argv[0]]].`,
 tip:r`Les arguments « utiles » commencent à l'index 1.`,
 code:r`$ ./mon_prog alpha
argv[0] = "./mon_prog"
argv[1] = "alpha"
argv[2] = NULL`,
 why:[r`[[NULL]] est à la fin du tableau, dans [[argv[argc]]], pas au début.`, r`Le nombre d'arguments est dans [[argc]], un [[int]] séparé.`, r`Le premier argument après le nom, c'est [[argv[1]]].`, ``]},

{ch:1, v:['exit'], c:1,
 q:r`Quelle valeur la fonction [[main]] retourne-t-elle par convention lorsque le programme réussit ?`,
 a:[`1`, `0`, `NULL`, `-1`],
 ex:r`La valeur retournée par [[main]] devient le code de sortie du processus. Le shell le lit avec [[echo $?]]. 0 veut dire « tout s'est bien passé », toute autre valeur signale un problème. [[<stdlib.h>]] fournit [[EXIT_SUCCESS]] (0) et [[EXIT_FAILURE]] (1).`,
 tip:r`Zéro erreur = 0.`,
 code:r`$ ./prog
$ echo $?
0
$ ls fichier_absent
ls: cannot access 'fichier_absent'
$ echo $?
2`,
 why:[r`1 est la convention pour un échec ([[EXIT_FAILURE]]).`, ``, r`[[NULL]] est un pointeur. [[main]] retourne un [[int]].`, r`-1 est le code d'erreur de beaucoup d'appels système ([[read]], [[write]], [[open]]), pas un succès.`]},

{ch:2, v:['ptr','addr'], c:3,
 q:r`Que fait l'opérateur unaire [[&]] placé devant une variable ([[&x]]) ?`,
 a:[r`Il applique un ET bit à bit sur les bits de la variable x`, r`Il lit la valeur rangée à l'adresse contenue dans x`, r`Il libère la mémoire occupée par la variable x`, r`Il donne l'adresse mémoire où est rangée la variable x`],
 ex:r`Chaque variable occupe un emplacement en mémoire, repéré par une adresse. [[&x]] donne cette adresse. On peut la ranger dans un pointeur ([[int *p = &x;]]) ou la passer à une fonction pour qu'elle modifie [[x]] directement, comme [[scanf("%d", &n)]].`,
 tip:r`& se lit « adresse de ».`,
 code:r`int x = 42;
int *p = &x;

printf("%p\n", (void *)&x);   /* 0x7ffc...10 */
printf("%p\n", (void *)p);    /* la même */`,
 why:[r`Le ET bit à bit s'écrit entre deux valeurs ([[a & b]]). Devant une variable seule, [[&]] donne son adresse.`, r`Accéder à la valeur pointée, c'est [[*]], l'opération inverse.`, r`Seul [[free]] libère, et uniquement ce qui vient de [[malloc]].`, ``]},

{ch:2, v:['ptr','deref'], c:2,
 q:r`Que fait l'opérateur [[*]] placé devant un pointeur valide ([[*ptr]]) ?`,
 a:[r`Il avance le pointeur jusqu'à la case mémoire suivante`, r`Il donne l'adresse à laquelle le pointeur est lui-même rangé`, r`Il accède à la valeur située à l'adresse qu'il contient`, r`Il alloue sur le Heap une copie de la donnée pointée`],
 ex:r`[[*p]] suit la flèche : on va à l'adresse contenue dans [[p]] et on lit, ou on écrit, ce qui s'y trouve. Si [[p = &x]], alors [[*p]] est [[x]] lui-même : [[*p = 98;]] change [[x]]. Les deux opérateurs sont inverses : [[*&x]] vaut [[x]].`,
 tip:r`* se lit « ce qu'il y a à l'adresse ».`,
 code:r`int x = 42;
int *p = &x;

*p = 98;
printf("%d\n", x);   /* 98 */`,
 why:[r`Avancer d'une case, c'est [[p++]] ou [[p + 1]].`, r`L'adresse où le pointeur est lui-même rangé, c'est [[&ptr]]. L'étoile va dans l'autre sens : vers la donnée pointée.`, ``, r`Rien n'est créé : [[*]] fait seulement un accès mémoire.`]},

{ch:2, v:['ptr','size'], c:1,
 q:r`Quelle taille occupe un pointeur ([[int *]] ou [[char *]]) en mémoire sur une architecture 64 bits ?`,
 a:[r`4 octets`, r`8 octets`, r`Cela dépend de la taille de la donnée pointée`, r`1 octet`],
 ex:r`Un pointeur contient une adresse. Sur une machine 64 bits, une adresse fait 64 bits, donc 8 octets, quel que soit le type pointé. Le type ([[int *]], [[char *]]) sert seulement à savoir combien d'octets lire quand on déréférence, et de combien avancer avec [[p + 1]].`,
 tip:r`64 bits ÷ 8 = 8 octets.`,
 code:r`printf("%lu\n", sizeof(char *));    /* 8 */
printf("%lu\n", sizeof(int *));     /* 8 */
printf("%lu\n", sizeof(int));       /* 4 */
printf("%lu\n", sizeof(char));      /* 1 */`,
 why:[r`4 octets, c'est sur une machine 32 bits (ou la taille d'un [[int]]).`, ``, r`Le type pointé ne change pas la taille de l'adresse elle-même.`, r`1 octet ne permettrait de désigner que 256 adresses.`]},

{ch:3, v:['str','nul'], c:1,
 q:r`Quel caractère termine obligatoirement toute chaîne de caractères valide en C ?`,
 a:[r`L'espace ' '`, r`Le caractère nul '\0'`, r`Le pointeur NULL`, r`Le retour à la ligne '\n'`],
 ex:r`Une chaîne C ne stocke pas sa longueur : c'est une suite de [[char]] terminée par l'octet nul [['\0']] (valeur 0). [[strlen]], [[printf("%s")]] et toutes les fonctions de chaînes avancent case par case jusqu'à le rencontrer. Sans lui, elles continuent dans la mémoire voisine.`,
 tip:r`'\0' (un caractère de valeur 0) n'est pas '0' (le chiffre zéro, valeur 48).`,
 code:r`char s[] = "Hi";
/* s[0] = 'H'   s[1] = 'i'   s[2] = '\0' */

printf("%lu\n", sizeof(s));   /* 3 */
printf("%lu\n", strlen(s));   /* 2 */`,
 why:[r`L'espace est un caractère ordinaire (code 32), il peut se trouver au milieu d'une chaîne.`, ``, r`[[NULL]] est une adresse (un pointeur nul). [['\0']] est un caractère.`, r`[['\n']] est un caractère comme un autre : il passe à la ligne mais ne termine rien.`]},

{ch:3, v:['str','count'], c:0,
 q:r`Combien d'octets faut-il allouer au minimum pour stocker la chaîne [["Holberton"]] (9 lettres) ?`,
 a:[r`10 octets`, r`9 octets`, r`16 octets`, r`8 octets`],
 ex:r`9 lettres, plus 1 octet pour le [['\0']] final : 10. C'est le fameux [[malloc(strlen(s) + 1)]] de [[_strdup]]. [[strlen]] ne compte pas le [['\0']], il faut donc l'ajouter soi-même.`,
 tip:r`Toujours « longueur + 1 ».`,
 code:r`char *copy;

copy = malloc(strlen("Holberton") + 1);   /* 9 + 1 = 10 */
if (copy == NULL)
    return (NULL);`,
 why:[``, r`9 oublie le [['\0']] : l'écriture déborderait d'un octet.`, r`16 fonctionnerait, mais ce n'est pas le minimum.`, r`8 ne contient même pas toutes les lettres.`]},

{ch:4, v:['mem','null'], c:3,
 q:r`Qu'est-ce qui provoque un Segmentation fault (SIGSEGV) ?`,
 a:[r`Un calcul dont le résultat dépasse la capacité maximale d'un int`, r`Un avertissement de style Betty qui n'a pas été corrigé`, r`Une division entière par zéro au cours d'un calcul`, r`Un accès à une adresse mémoire interdite, comme l'adresse NULL`],
 ex:r`Le système donne au programme certaines zones de mémoire, avec des droits. Toucher une adresse qui ne lui appartient pas ([[NULL]], un pointeur non initialisé, un bloc déjà libéré, loin après la fin d'un tableau) ou écrire dans une zone en lecture seule déclenche le signal [[SIGSEGV]] : le système arrête le processus.`,
 tip:r`Segfault = « tu n'as pas le droit de toucher à cette adresse ».`,
 code:r`int *p = NULL;
*p = 42;             /* Segmentation fault */

char *s = "Hello";
s[0] = 'J';          /* Segfault aussi : lecture seule */`,
 why:[r`Un [[int]] qui dépasse sa capacité déborde (comportement indéfini), sans segfault.`, r`Betty relit le style du code, elle ne l'exécute pas.`, r`La division entière par zéro déclenche un autre signal, [[SIGFPE]] (Floating point exception).`, ``]},

{ch:3, v:['str','rw'], c:0,
 q:r`Quelle est la différence majeure entre [[char *s = "Hello";]] et [[char s[] = "Hello";]] ?`,
 a:[r`La première pointe vers une zone en lecture seule, la seconde est modifiable`, r`La première est stockée sur la Stack, la seconde est allouée sur le Heap`, r`Aucune : les deux écritures créent exactement la même chose en mémoire`, r`La première n'a pas de '\0' final, la seconde en reçoit un automatiquement`],
 ex:r`[[char *s = "Hello";]] crée un pointeur vers une chaîne littérale rangée dans une zone en lecture seule : [[s[0] = 'J']] provoque un segfault. [[char s[] = "Hello";]] crée un tableau de 6 [[char]] sur la pile et y copie la chaîne : on peut le modifier. Autre différence : [[sizeof(s)]] vaut 8 dans le premier cas (un pointeur), 6 dans le second (le tableau).`,
 tip:r`Étoile = je pointe vers l'original (intouchable). Crochets = j'ai ma propre copie.`,
 code:r`char *a = "Hello";    /* a pointe vers la zone en lecture seule */
char b[] = "Hello";   /* copie de 6 octets sur la pile */

b[0] = 'J';           /* OK : "Jello" */
a[0] = 'J';           /* Segmentation fault */`,
 why:[``, r`Aucune des deux n'utilise le heap : seuls [[malloc]], [[calloc]] et [[realloc]] y allouent.`, r`L'une est un pointeur de 8 octets, l'autre un tableau de 6 octets.`, r`Une chaîne entre guillemets contient toujours son [['\0']].`]},

{ch:4, v:['mem','stack'], c:3,
 q:r`Dans quelle zone mémoire sont stockées les variables locales d'une fonction ?`,
 a:[r`Dans le segment de données`, r`Sur le Heap (le tas)`, r`Dans le Code Segment`, r`Sur la Stack (la pile)`],
 ex:r`À chaque appel de fonction, un bloc (la « stack frame ») est empilé : il contient les paramètres, les variables locales et l'adresse de retour. Au [[return]], il est dépilé et les locales disparaissent. C'est pour cela qu'on ne retourne jamais l'adresse d'une variable locale.`,
 tip:r`Pile = automatique : ça apparaît à l'appel, ça disparaît au return.`,
 code:r`char *bad(void)
{
    char buf[10] = "oops";

    return (buf);    /* adresse d'une zone déjà détruite */
}`,
 why:[r`Le segment de données contient les variables globales et [[static]] initialisées, pas les locales.`, r`Le heap est réservé à ce qu'on demande avec [[malloc]].`, r`Le segment de code contient les instructions du programme, en lecture seule.`, ``]},

{ch:4, v:['mem','heap'], c:3,
 q:r`Dans quelle zone mémoire est réservé l'espace alloué par [[malloc]] ?`,
 a:[r`Sur la Stack`, r`Dans le segment BSS`, r`Dans les registres du processeur`, r`Sur le Heap`],
 ex:r`[[malloc]] réserve un bloc sur le tas (heap). Ce bloc vit jusqu'à ce qu'on appelle [[free]], même après la fin de la fonction qui l'a créé : c'est ce qui permet de retourner une chaîne depuis [[_strdup]] ou un nœud depuis [[add_node]]. En contrepartie, oublier [[free]] crée une fuite mémoire.`,
 tip:r`Heap = manuel : un malloc, un free.`,
 code:r`int *t;

t = malloc(sizeof(int) * 5);
if (t == NULL)
    return (NULL);
/* ... */
free(t);`,
 why:[r`La pile est gérée automatiquement par les appels de fonctions, pas par [[malloc]].`, r`BSS contient les variables globales et [[static]] non initialisées.`, r`Les registres sont quelques cases dans le processeur : on ne peut rien y « allouer ».`, ``]},

{ch:4, v:['mem','mallocnull'], c:3,
 q:r`Que retourne la fonction [[malloc]] si l'allocation mémoire échoue ?`,
 a:[r`Une adresse aléatoire`, `0`, `-1`, `NULL`],
 ex:r`Si le système ne peut pas fournir la mémoire demandée, [[malloc]] renvoie [[NULL]]. Il faut donc toujours tester le retour avant de s'en servir, sinon le premier accès provoque un segfault. C'est la consigne de presque tous les exercices : « si malloc échoue, retourner NULL ».`,
 tip:r`Après chaque malloc : un if.`,
 code:r`char *s;

s = malloc(size);
if (s == NULL)
    return (NULL);`,
 why:[r`Une adresse au hasard serait impossible à détecter. [[NULL]] est justement une valeur qu'on peut tester.`, r`[[malloc]] retourne un pointeur ([[void *]]), pas un entier. Le pointeur nul s'écrit [[NULL]], même s'il se compare égal à 0.`, r`-1 est le code d'erreur de [[read]], [[write]], [[open]], pas de [[malloc]].`, ``]},

{ch:4, v:['calloc'], c:3,
 q:r`Quelle est la différence principale entre [[malloc]] et [[calloc]] ?`,
 a:[r`calloc alloue sur la Stack alors que malloc alloue sur le Heap`, r`calloc libère la mémoire automatiquement à la fin de la fonction`, r`malloc sait allouer un tableau entier, calloc un seul élément à la fois`, r`calloc met tous les octets alloués à zéro, ce que malloc ne fait pas`],
 ex:r`[[malloc(n)]] réserve [[n]] octets sans y toucher : ils contiennent ce qui traînait là (valeurs indéterminées). [[calloc(nmemb, size)]] réserve [[nmemb × size]] octets et les met tous à 0. Les deux allouent sur le heap, retournent [[NULL]] en cas d'échec et se libèrent avec [[free]].`,
 tip:r`c de calloc comme « clear » : tout est nettoyé à zéro.`,
 code:r`int *a = malloc(4 * sizeof(int));   /* ?? ?? ?? ?? */
int *b = calloc(4, sizeof(int));    /*  0  0  0  0 */`,
 why:[r`Les deux allouent sur le heap.`, r`Rien n'est libéré automatiquement sur le heap : [[free]] reste obligatoire.`, r`Les deux savent allouer des tableaux. [[calloc]] a même deux paramètres faits pour ça.`, ``]},

{ch:4, v:['realloc'], c:0,
 q:r`Pourquoi est-il risqué d'écrire [[ptr = realloc(ptr, nouvelle_taille);]] sans pointeur temporaire ?`,
 a:[r`En cas d'échec realloc renvoie NULL : l'adresse de l'ancien bloc est perdue`, r`Avec -pedantic, gcc refuse qu'un pointeur soit à la fois argument et résultat`, r`Quand realloc déplace le bloc, les anciennes données ne sont pas recopiées`, r`En cas d'échec realloc libère quand même ptr : on garderait une adresse invalide`],
 ex:r`[[realloc]] peut échouer et renvoyer [[NULL]]. Dans ce cas, l'ancien bloc reste alloué et intact. Si on écrit directement [[ptr = realloc(ptr, n)]], on remplace la seule adresse de ce bloc par [[NULL]] : plus moyen de le libérer, c'est une fuite. On passe donc par un pointeur temporaire.`,
 tip:r`Ne jamais écraser la seule copie d'une adresse avant d'être sûr du résultat.`,
 code:r`char *tmp;

tmp = realloc(ptr, new_size);
if (tmp == NULL)
{
    free(ptr);       /* l'ancien bloc existe encore */
    return (NULL);
}
ptr = tmp;`,
 why:[``, r`Le code compile sans problème : le risque est à l'exécution.`, r`Quand [[realloc]] déplace le bloc, il recopie lui-même l'ancien contenu dans le nouveau.`, r`C'est l'inverse : en cas d'échec, [[realloc]] ne libère pas l'ancien bloc. C'est tout le problème.`]},

{ch:5, v:['valgrind'], c:1,
 q:r`Qu'indique Valgrind lorsqu'il signale une erreur "Invalid read" juste après un appel à [[free]] ?`,
 a:[r`Un fichier ouvert qui n'a pas été fermé avec close`, r`Un use-after-free : on lit un bloc mémoire déjà libéré`, r`Un double free : le même bloc est libéré deux fois`, r`Une fuite mémoire : un bloc n'a jamais été libéré`],
 ex:r`« Invalid read » veut dire que le programme lit une adresse qu'il n'a pas le droit de lire. Juste après un [[free]], Valgrind précise que l'adresse se trouve dans un bloc déjà libéré (« free'd ») : c'est un use-after-free. Il indique même la ligne de la lecture et la ligne du [[free]].`,
 tip:r`Après free(p), on ne touche plus à p. Le remettre à NULL évite l'accident.`,
 code:r`int *p = malloc(sizeof(int));

*p = 7;
free(p);
printf("%d\n", *p);    /* Invalid read of size 4 */`,
 why:[r`Valgrind surveille ici la mémoire. Les fichiers ouverts sont un autre rapport.`, ``, r`Libérer deux fois le même bloc est signalé comme « Invalid free », pas comme « Invalid read ».`, r`Une fuite apparaît dans le résumé final (« definitely lost »), pas sous « Invalid read ».`]},

{ch:5, v:['gdb'], c:0,
 q:r`Dans GDB, quelle commande permet d'exécuter la ligne courante en entrant à l'intérieur d'une fonction appelée ?`,
 a:[r`step (s)`, r`next (n)`, r`continue (c)`, r`break (b)`],
 ex:r`[[step]] exécute la ligne et, si elle appelle une fonction, entre dedans pour la suivre ligne par ligne. [[next]] exécute la ligne entière, appel compris, sans y entrer. [[continue]] reprend jusqu'au prochain point d'arrêt, [[break]] en pose un. Il faut compiler avec [[-g]] pour que GDB connaisse les lignes.`,
 tip:r`step = un pas dedans. next = la ligne d'après.`,
 code:r`$ gcc -g main.c -o prog
$ gdb ./prog
(gdb) break main
(gdb) run
(gdb) step      # entre dans add()
(gdb) next      # passe par-dessus l'appel
(gdb) print r`,
 why:[``, r`[[next]] exécute l'appel d'un bloc, sans montrer l'intérieur de la fonction.`, r`[[continue]] relance le programme jusqu'au prochain breakpoint.`, r`[[break]] pose un point d'arrêt, il n'exécute rien.`]},

{ch:6, v:['struct'], c:2,
 q:r`Quand utilise-t-on l'opérateur flèche ([[->]]) au lieu du point ([[.]]) pour accéder au champ d'une structure ?`,
 a:[r`Uniquement quand la structure contient des chaînes de caractères`, r`Uniquement à l'intérieur de la fonction main`, r`Lorsque l'on manipule un pointeur vers la structure`, r`Lorsque la structure est déclarée avec typedef`],
 ex:r`Avec la structure elle-même, on écrit [[d.age]]. Avec un pointeur vers la structure, il faut d'abord suivre le pointeur : [[(*p).age]]. La flèche est un raccourci : [[p->age]] veut dire exactement [[(*p).age]]. Les parenthèses sont nécessaires parce que le point est prioritaire sur l'étoile.`,
 tip:r`Une flèche pour un pointeur : la flèche « suit » l'adresse.`,
 code:r`struct dog d;
struct dog *p = &d;

d.age = 3;
(*p).age = 4;
p->age = 5;     /* identique à la ligne du dessus */`,
 why:[r`Le type des champs n'a aucune importance.`, r`La règle est la même dans toutes les fonctions.`, ``, r`[[typedef]] donne seulement un nom plus court ([[dog_t]]), il ne change pas la façon d'accéder aux champs.`]},

{ch:6, v:['fptr'], c:3,
 q:r`Que contient une variable de type pointeur de fonction [[int (*f)(int, int)]] ?`,
 a:[r`Une copie du code source de la fonction pointée`, r`La valeur int renvoyée par le dernier appel de la fonction`, r`L'adresse d'un tableau contenant deux entiers`, r`L'adresse du code d'une fonction de même signature`],
 ex:r`Le code machine d'une fonction est rangé en mémoire, il a donc une adresse. [[int (*f)(int, int)]] est une variable qui peut contenir l'adresse de n'importe quelle fonction prenant deux [[int]] et retournant un [[int]]. On l'appelle comme la fonction : [[f(2, 3)]]. C'est le principe de [[get_op_func]] et du tableau de fonctions de [[_printf]].`,
 tip:r`Lire de l'intérieur vers l'extérieur : f est un pointeur (*f) vers une fonction (int, int) qui retourne int.`,
 code:r`int add(int a, int b)
{
    return (a + b);
}

int (*f)(int, int);

f = add;                    /* le nom d'une fonction = son adresse */
printf("%d\n", f(2, 3));    /* 5 */`,
 why:[r`Le code source n'existe plus dans le programme compilé.`, r`Une valeur de retour n'est pas rangée dans [[f]] : on l'obtient à chaque appel, comme [[f(2, 3)]].`, r`[[(int, int)]] décrit les paramètres attendus, pas un tableau.`, ``]},

{ch:7, v:['va','start'], c:2,
 q:r`Dans une fonction variadique ([[...]]), quelle macro initialise le parcours des arguments supplémentaires ?`,
 a:[`va_copy`, `va_arg`, `va_start`, `va_end`],
 ex:r`Avec [[<stdarg.h>]], le parcours se fait en quatre temps. [[va_list ap;]] déclare le curseur. [[va_start(ap, n)]] le place juste après le dernier paramètre nommé. [[va_arg(ap, int)]] lit l'argument suivant et avance. [[va_end(ap)]] termine proprement.`,
 tip:r`start, arg, end : comme ouvrir, lire, fermer.`,
 code:r`int sum_them_all(const unsigned int n, ...)
{
    va_list ap;
    unsigned int i;
    int sum = 0;

    va_start(ap, n);
    for (i = 0; i < n; i++)
        sum += va_arg(ap, int);
    va_end(ap);
    return (sum);
}`,
 why:[r`[[va_copy]] duplique un curseur déjà initialisé.`, r`[[va_arg]] lit un argument : il faut que [[va_start]] ait été appelé avant.`, ``, r`[[va_end]] termine le parcours.`]},

{ch:7, v:['va','arg'], c:2,
 q:r`Que se passe-t-il si on lit un argument avec un mauvais type dans [[va_arg(ap, type)]] ?`,
 a:[r`va_arg détecte l'erreur et retourne automatiquement NULL`, r`Le compilateur convertit l'argument vers le type demandé`, r`Le comportement est indéfini : valeur fausse, voire crash`, r`Le programme s'arrête proprement avec un message d'erreur`],
 ex:r`[[va_arg]] n'a aucun moyen de vérifier le type : il lit simplement les octets correspondant au type demandé. Demander un [[char *]] alors qu'un [[int]] a été passé fait interpréter ce nombre comme une adresse : crash probable. C'est un comportement indéfini. D'où le rôle de la chaîne de format ([["%d"]], [["%s"]]) : elle dit quel type lire.`,
 tip:r`Un char passé dans « ... » arrive promu en int : on écrit va_arg(ap, int).`,
 code:r`print_all("s", 42);

/* dans la fonction : */
char *s = va_arg(ap, char *);    /* 42 lu comme une adresse */
printf("%s", s);                 /* Segfault probable */`,
 why:[r`[[va_arg]] ne connaît pas le vrai type, il ne peut donc rien signaler.`, r`Le compilateur ne voit pas les types cachés derrière [[...]].`, ``, r`Rien n'est garanti : le résultat peut être faux, ou le programme peut planter.`]},

{ch:7, v:['buffer'], c:3,
 q:r`Pourquoi un [[printf]] performant utilise-t-il un buffer local de 1024 octets ?`,
 a:[r`Parce que la fonction write ne peut écrire qu'un seul caractère à la fois`, r`Pour ne pas avoir à parcourir les arguments avec va_list`, r`Pour que le texte reste en mémoire après le retour de la fonction`, r`Pour limiter le nombre d'appels système write, coûteux en temps`],
 ex:r`[[write]] est un appel système : à chaque appel, le programme s'interrompt et passe la main au noyau. C'est beaucoup plus lent qu'écrire dans un tableau. Écrire caractère par caractère coûte un appel système par caractère. Avec un buffer de 1024 octets, on accumule et on n'appelle [[write]] que lorsque le buffer est plein, puis une dernière fois à la fin.`,
 tip:r`Mieux vaut un seul voyage avec un grand sac que mille voyages les mains presque vides.`,
 code:r`char buf[1024];
int i = 0;

/* pour chaque caractère c : */
buf[i++] = c;
if (i == 1024)
{
    write(1, buf, i);
    i = 0;
}

/* à la fin : on vide ce qui reste */
write(1, buf, i);`,
 why:[r`[[write]] écrit autant d'octets qu'on veut : c'est son troisième paramètre.`, r`Le buffer et [[va_list]] sont deux choses indépendantes, [[printf]] utilise les deux.`, r`Le buffer est une variable locale : il disparaît au retour de la fonction. Il sert seulement à regrouper les écritures.`, ``]},

{ch:7, v:['va','end'], c:3,
 q:r`Quelle macro doit-on obligatoirement appeler pour nettoyer une [[va_list]] avant de quitter la fonction ?`,
 a:[`va_stop`, `va_close`, `va_free`, `va_end`],
 ex:r`Chaque [[va_start]] (ou [[va_copy]]) doit être suivi d'un [[va_end]] dans la même fonction, avant de la quitter. Selon l'architecture, [[va_start]] prépare des ressources que [[va_end]] remet en ordre. L'oublier est un comportement indéfini. Attention aux [[return]] anticipés : il faut un [[va_end]] avant chacun.`,
 tip:r`<stdarg.h> ne contient que quatre macros : va_start, va_arg, va_copy, va_end.`,
 code:r`va_start(ap, format);
if (format == NULL)
{
    va_end(ap);       /* avant le return anticipé aussi */
    return (-1);
}
/* ... */
va_end(ap);
return (count);`,
 why:[r`[[va_stop]] n'existe pas.`, r`[[va_close]] n'existe pas : rien n'est « ouvert » comme un fichier.`, r`[[va_free]] n'existe pas : une [[va_list]] ne vient pas de [[malloc]].`, ``]},

{ch:8, v:['bits','shift'], c:2,
 q:r`Quelle valeur entière obtient-on avec l'opération binaire [[1 << 3]] ?`,
 a:[`4`, `6`, `8`, `3`],
 ex:r`[[<<]] décale tous les bits vers la gauche et ajoute des 0 à droite. 1 s'écrit [[00000001]]. Décalé de 3 crans : [[00001000]], c'est-à-dire 8. Décaler de [[n]] vers la gauche revient à multiplier par 2 puissance [[n]] : 1 × 2³ = 8.`,
 tip:r`1 << n donne la puissance de 2 numéro n : 1, 2, 4, 8, 16...`,
 code:r`printf("%d\n", 1 << 3);     /* 8  */
printf("%d\n", 5 << 1);     /* 10 */
printf("%d\n", 16 >> 2);    /* 4  */`,
 why:[r`4, c'est [[1 << 2]].`, r`6 n'est pas une puissance de 2 : on ne l'obtient pas en décalant 1.`, ``, r`3 est le nombre de crans du décalage, pas le résultat.`]},

{ch:8, v:['bits','mask'], c:2,
 q:r`Quel opérateur binaire utilise-t-on avec un masque pour tester si un bit précis vaut 1 ?`,
 a:[r`Le OU inclusif (|)`, r`L'addition (+)`, r`Le ET binaire (&)`, r`Le décalage à droite (>>)`],
 ex:r`Le ET binaire ne garde un 1 que là où les deux nombres ont un 1. Avec un masque qui n'a qu'un seul bit à 1 ([[1 << i]]), le résultat est différent de 0 seulement si [[n]] a aussi ce bit à 1. C'est [[get_bit]]. Les autres opérations : [[|]] force un bit à 1, [[& ~]] le force à 0, [[^]] l'inverse.`,
 tip:r`ET = « les deux en même temps ». Le masque choisit le bit, le ET le lit.`,
 code:r`int get_bit(unsigned long int n, unsigned int index)
{
    if (index > 63)
        return (-1);
    return ((n >> index) & 1);
}`,
 why:[r`[[|]] sert à mettre un bit à 1 : le résultat ne serait jamais nul, on ne testerait rien.`, r`L'addition propage des retenues et mélange les bits.`, ``, r`[[>>]] déplace les bits. Seul, il ne teste rien : il faut ensuite [[& 1]].`]},

{ch:9, v:['fd','std'], c:0,
 q:r`À quoi correspondent les descripteurs de fichiers 0, 1 et 2 sur un système Unix/Linux ?`,
 a:[r`0 = entrée standard, 1 = sortie standard, 2 = erreur standard`, r`0 = sortie standard, 1 = entrée standard, 2 = erreur standard`, r`0 = erreur standard, 1 = entrée standard, 2 = sortie standard`, r`0 = entrée standard, 1 = erreur standard, 2 = sortie standard`],
 ex:r`Tout processus démarre avec trois descripteurs déjà ouverts. 0 : [[stdin]], l'entrée (le clavier par défaut). 1 : [[stdout]], la sortie normale. 2 : [[stderr]], la sortie d'erreur, séparée pour pouvoir la rediriger à part ([[2> erreurs.txt]]). [[open]] renvoie ensuite le plus petit numéro libre, donc souvent 3.`,
 tip:r`Dans l'ordre : on entre (0), on sort (1), on se plaint (2).`,
 code:r`write(1, "OK\n", 3);                  /* stdout */
write(2, "Error\n", 6);               /* stderr */
fd = open("fichier.txt", O_RDONLY);   /* 3 */`,
 why:[``, r`L'entrée et la sortie sont inversées : on lit sur 0, on écrit sur 1.`, r`L'ordre est décalé : l'entrée est bien 0.`, r`La sortie normale et la sortie d'erreur sont inversées : [[stdout]] est 1, [[stderr]] est 2.`]},

{ch:9, v:['fd','read0'], c:2,
 q:r`Que retourne l'appel système [[read()]] lorsqu'il atteint la fin d'un fichier (EOF) ?`,
 a:[r`La taille totale du fichier`, r`EOF (-2)`, `0`, `-1`],
 ex:r`[[read(fd, buf, n)]] renvoie le nombre d'octets réellement lus. Quand il ne reste plus rien, il renvoie 0 : c'est la fin de fichier. -1 signale une erreur (descripteur invalide, pas de droits...). La boucle classique tourne tant que [[read]] renvoie un nombre positif.`,
 tip:r`Positif : j'ai lu ça. 0 : fini. -1 : erreur.`,
 code:r`while ((r = read(fd, buf, 1024)) > 0)
    write(1, buf, r);
if (r == -1)
    return (-1);
close(fd);`,
 why:[r`[[read]] renvoie ce qu'il vient de lire à cet appel, pas la taille totale du fichier.`, r`[[EOF]] est une macro de [[<stdio.h>]] (qui vaut -1) utilisée par [[getchar]], pas par [[read]].`, ``, r`-1 veut dire erreur, pas fin de fichier.`]},

{ch:10, v:['list','dbl'], c:2,
 q:r`Pourquoi [[add_node]] prend-il un double pointeur ([[list_t **head]]) en paramètre ?`,
 a:[r`C'est obligatoire dès que la structure contient un char *`, r`Parce que chaque maillon contient lui-même deux pointeurs`, r`Pour pouvoir modifier le pointeur head déclaré dans le main`, r`Pour éviter de copier toute la liste à chaque appel de fonction`],
 ex:r`En C, les arguments sont passés par copie. Si [[add_node]] recevait un [[list_t *head]], elle ne modifierait qu'une copie : le [[head]] du [[main]] pointerait toujours vers l'ancien premier nœud. En recevant [[&head]] (un [[list_t **]]), la fonction peut écrire [[*head = new;]] et changer réellement le pointeur du [[main]].`,
 tip:r`Pour modifier un int, on passe un int *. Pour modifier un pointeur, on passe un pointeur de pointeur.`,
 code:r`list_t *add_node(list_t **head, const char *str)
{
    list_t *new = malloc(sizeof(list_t));

    if (new == NULL)
        return (NULL);
    new->str = strdup(str);
    new->next = *head;
    *head = new;          /* modifie le head du main */
    return (new);
}

/* dans le main : add_node(&head, "Betty"); */`,
 why:[r`Le contenu de la structure ne joue aucun rôle ici.`, r`Le nombre de pointeurs dans un maillon n'a rien à voir avec le paramètre de la fonction.`, ``, r`Un simple [[list_t *]] évite déjà la copie : seule une adresse est passée. Le double pointeur sert à modifier [[head]].`]},

{ch:10, v:['list','dblnull'], c:3,
 q:r`Dans une liste doublement chaînée, pourquoi [[(*head)->prev = new;]] provoque-t-il un Segfault si la liste est vide ?`,
 a:[r`Parce que le champ prev est déclaré const dans la structure`, r`Parce que new->prev n'est pas encore initialisé à ce moment-là`, r`Parce que malloc a échoué et que new vaut donc NULL`, r`Parce que *head vaut NULL et qu'on tente de le déréférencer`],
 ex:r`Quand la liste est vide, [[*head]] vaut [[NULL]]. [[(*head)->prev]] demande d'aller lire le champ [[prev]] à l'adresse [[NULL]] : il n'y a aucun nœud à cet endroit, segfault. Il faut tester avant de toucher à l'ancien premier nœud.`,
 tip:r`Avant chaque flèche ->, se demander : « est-ce que ce pointeur peut être NULL ? »`,
 code:r`new->prev = NULL;
new->next = *head;
if (*head != NULL)
    (*head)->prev = new;
*head = new;`,
 why:[r`Si [[prev]] était [[const]], le compilateur refuserait la ligne : ce ne serait pas un segfault.`, r`[[new->prev]] n'apparaît même pas dans cette instruction.`, r`Si [[malloc]] avait échoué, la fonction serait déjà sortie. Et ici [[new]] est seulement copié, jamais déréférencé.`, ``]},

{ch:11, v:['hash','index'], c:0,
 q:r`Dans une table de hachage, quel est le rôle de l'opérateur [[% size]] dans [[key_index]] ?`,
 a:[r`Ramener le hash dans l'intervalle des index valides du tableau`, r`Agrandir le tableau quand le hash dépasse sa taille actuelle`, r`Chiffrer la clé pour qu'elle ne soit pas lisible en mémoire`, r`Compter combien de clés sont déjà rangées dans la même case`],
 ex:r`[[hash_djb2]] transforme une clé en un très grand nombre. Le tableau n'a que [[size]] cases, numérotées de 0 à [[size - 1]]. Le modulo (le reste de la division par [[size]]) ramène n'importe quel nombre dans cet intervalle. Exemple réel : [["Betty"]] donne 210669580429, et 210669580429 % 1024 = 141.`,
 tip:r`Le reste d'une division par size est toujours plus petit que size.`,
 code:r`unsigned long int key_index(const unsigned char *key,
                            unsigned long int size)
{
    return (hash_djb2(key) % size);
}`,
 why:[``, r`Le modulo ne change pas la taille du tableau.`, r`Un hachage n'est pas un chiffrement : on ne cherche pas à cacher la clé.`, r`Pour compter les collisions, il faudrait parcourir les listes.`]},

{ch:11, v:['hash','chain'], c:2,
 q:r`Comment la structure [[hash_table_t]] du projet gère-t-elle une collision entre deux clés ?`,
 a:[r`En remplaçant l'ancien maillon par le nouveau dans la case`, r`En refusant l'insertion et en retournant 0 à l'appelant`, r`En ajoutant le maillon en tête de la liste chaînée de la case`, r`En plaçant la nouvelle clé dans la case libre suivante du tableau`],
 ex:r`Deux clés différentes peuvent donner le même index : c'est une collision. Le projet utilise le chaînage : chaque case du tableau contient une liste chaînée de [[hash_node_t]]. Le nouveau nœud est ajouté en tête de la liste de sa case. Exemple connu avec djb2 et 1024 cases : [["hetairas"]] et [["mentioner"]] tombent tous les deux sur l'index 278.`,
 tip:r`Une case = une petite liste chaînée. L'ajout en tête ne demande aucun parcours.`,
 code:r`typedef struct hash_node_s
{
    char *key;
    char *value;
    struct hash_node_s *next;
} hash_node_t;

new->next = ht->array[index];
ht->array[index] = new;`,
 why:[r`Écraser ferait disparaître une donnée qui a une clé différente.`, r`Le sujet demande justement de gérer la collision.`, ``, r`Cette technique existe (adressage ouvert), mais ce n'est pas celle du projet.`]},

{ch:11, v:['hash','update'], c:2,
 q:r`Dans [[hash_table_set]], que faut-il faire si la clé existe déjà dans la case correspondante ?`,
 a:[r`Retourner 0 sans rien modifier, car la clé est déjà prise`, r`Ajouter un nouveau maillon en tête, devant l'ancien`, r`Remplacer l'ancienne valeur par une copie de la nouvelle`, r`Vider la liste chaînée de la case avant d'insérer la clé`],
 ex:r`Une clé ne doit apparaître qu'une seule fois. Avant d'insérer, on parcourt la liste de la case : si [[strcmp]] trouve la clé, on duplique la nouvelle valeur avec [[strdup]], on libère l'ancienne avec [[free]], puis on fait pointer [[node->value]] sur la copie. On retourne 1 sans créer de nœud.`,
 tip:r`Dupliquer d'abord, libérer ensuite : si strdup échoue, l'ancienne valeur est encore là.`,
 code:r`node = ht->array[index];
while (node != NULL)
{
    if (strcmp(node->key, key) == 0)
    {
        copy = strdup(value);
        if (copy == NULL)
            return (0);
        free(node->value);
        node->value = copy;
        return (1);
    }
    node = node->next;
}`,
 why:[r`La mise à jour est le comportement attendu, et 0 signifie « échec ».`, r`Un doublon : la table contiendrait deux valeurs pour la même clé.`, ``, r`On détruirait les autres clés rangées dans la même case.`]},

{ch:11, v:['hash','init'], c:3,
 q:r`Dans [[hash_table_create(size)]], pourquoi faut-il initialiser toutes les cases de [[ht->array]] à [[NULL]] ?`,
 a:[r`Pour que la mémoire soit libérée automatiquement à la fin du programme`, r`Parce que gcc refuse de compiler un tableau non initialisé`, r`Pour que key_index renvoie toujours un index valide dans le tableau`, r`Pour qu'une case vide ne contienne pas une adresse au hasard`],
 ex:r`[[malloc]] ne nettoie pas la mémoire : chaque case de [[ht->array]] contient les octets qui traînaient là, et ils ressemblent à des adresses. [[hash_table_get]] ou [[hash_table_set]] suivraient ces fausses adresses comme si c'étaient des nœuds : segfault. Mettre chaque case à [[NULL]] veut dire « liste vide ». [[calloc]] le fait directement.`,
 tip:r`NULL est la seule façon de dire « il n'y a rien ici ».`,
 code:r`ht->array = calloc(size, sizeof(hash_node_t *));

/* ou, après un malloc : */
for (i = 0; i < size; i++)
    ht->array[i] = NULL;`,
 why:[r`Rien n'est libéré automatiquement : c'est le rôle de [[hash_table_delete]].`, r`[[gcc]] accepte un tableau non initialisé. Le problème arrive à l'exécution.`, r`L'index dépend seulement de la clé et de [[size]], pas du contenu des cases.`, ``]},

{ch:10, v:['list','free'], c:3,
 q:r`Dans [[free_list]] sur une liste chaînée contenant [[char *str]] alloué via [[strdup]], quel ordre faut-il respecter ?`,
 a:[r`Libérer node d'abord, puis free(node->str) ensuite`, r`Libérer uniquement le maillon node : free(node->str) est automatique`, r`Appeler free(head) une seule fois à la fin de la boucle`, r`Sauvegarder next, libérer node->str, puis libérer node`],
 ex:r`Une fois [[free(node)]] appelé, lire [[node->str]] ou [[node->next]] est un use-after-free. Il faut donc, dans cet ordre : sauvegarder [[node->next]] dans une variable, libérer ce que le nœud possède ([[str]], alloué par [[strdup]]), libérer le nœud, puis passer au suivant grâce à la sauvegarde.`,
 tip:r`On libère le contenu avant le contenant, et on note où aller ensuite avant de tout casser.`,
 code:r`void free_list(list_t *head)
{
    list_t *next;

    while (head != NULL)
    {
        next = head->next;
        free(head->str);
        free(head);
        head = next;
    }
}`,
 why:[r`Après [[free(node)]], [[node->str]] se trouve dans un bloc déjà libéré.`, r`[[free]] ne libère que le bloc qu'on lui donne, jamais ce vers quoi il pointe : toutes les chaînes fuiraient.`, r`Un seul [[free]] ne libère qu'un seul nœud.`, ``]},

{ch:10, v:['list','del0'], c:0, pts:2000,
 q:r`Lorsqu'on supprime le premier maillon (index 0) d'une liste doublement chaînée non vide, que faut-il penser à faire ?`,
 a:[r`Remettre (*head)->prev à NULL si la nouvelle tête existe`, r`Libérer aussi le maillon suivant pour ne pas laisser de fuite`, r`Mettre (*head)->next à NULL pour détacher la nouvelle tête`, r`Inverser les pointeurs prev et next du reste de la liste`],
 ex:r`Pour supprimer la tête, [[*head]] avance au nœud suivant puis on libère l'ancien. Mais le nouveau premier nœud a encore un [[prev]] qui pointe vers le nœud libéré. Il faut le remettre à [[NULL]], et seulement si la nouvelle tête existe : avec une liste d'un seul élément, [[*head]] vaut maintenant [[NULL]].`,
 tip:r`Le premier nœud d'une liste doublement chaînée a toujours prev == NULL.`,
 code:r`tmp = *head;
*head = tmp->next;
if (*head != NULL)
    (*head)->prev = NULL;
free(tmp);`,
 why:[``, r`Le maillon suivant reste dans la liste : c'est lui la nouvelle tête. Le libérer détruirait la liste.`, r`Cela couperait tout le reste de la liste.`, r`Rien à inverser : seul le lien vers l'ancien premier nœud change.`]},

{ch:9, v:['fd','write'], c:0, pts:2000,
 q:r`Que retourne l'appel système [[write(1, "OK", 2)]] lorsqu'il réussit ?`,
 a:[r`2`, r`-1`, r`1`, r`0`],
 ex:r`[[write(fd, buf, n)]] retourne le nombre d'octets réellement écrits : ici 2, pour [['O']] et [['K']]. En cas d'erreur, il retourne -1. On peut donc vérifier qu'une écriture s'est bien passée en comparant le retour à la longueur demandée.`,
 tip:r`read et write répondent tous les deux « combien d'octets j'ai traités ».`,
 code:r`ssize_t n;

n = write(1, "OK", 2);     /* n == 2 */
if (n != 2)
    return (-1);`,
 why:[``, r`-1 signale une erreur.`, r`1 est le descripteur (stdout), pas la valeur de retour.`, r`0 voudrait dire que rien n'a été écrit.`]},

{ch:11, v:['hash','delete'], c:1, pts:2000,
 q:r`Dans quel ordre faut-il libérer la mémoire dans [[hash_table_delete]] ?`,
 a:[r`free(ht) suffit : il libère aussi le tableau et tous les maillons`, r`Chaque maillon avec sa clé et sa valeur, puis ht->array, puis ht`, r`D'abord ht, puis ht->array, puis chaque maillon avec sa clé et sa valeur`, r`D'abord ht->array, puis ht : les maillons partent avec le tableau`],
 ex:r`On libère de l'intérieur vers l'extérieur, car pour atteindre un bloc il faut passer par celui qui y mène. Pour chaque case, on parcourt la liste : [[key]], [[value]], puis le nœud (en ayant sauvegardé [[next]]). Ensuite le tableau [[ht->array]], et enfin la structure [[ht]]. Libérer [[ht]] en premier rendrait [[ht->array]] illisible.`,
 tip:r`Compter les malloc : chaque key, chaque value, chaque node, le tableau, la table. Autant de free.`,
 code:r`for (i = 0; i < ht->size; i++)
{
    node = ht->array[i];
    while (node != NULL)
    {
        next = node->next;
        free(node->key);
        free(node->value);
        free(node);
        node = next;
    }
}
free(ht->array);
free(ht);`,
 why:[r`Chaque [[malloc]] crée un bloc séparé : il faut un [[free]] par [[malloc]].`, ``, r`Après [[free(ht)]], lire [[ht->array]] est un use-after-free.`, r`Libérer le tableau ne libère pas ce vers quoi ses cases pointent : nœuds, clés et valeurs fuiraient.`]}
];
