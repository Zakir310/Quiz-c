/* Nouveaux chapitres et nouvelles questions de théorie (indices 40 et suivants, pour garder la progression déjà enregistrée). */
{
const r = String.raw;
window.CH.push('Tableaux, types et const', 'Piles et files', 'Arbres binaires', 'Arbres de recherche et tas', 'Récursivité, tris et complexité', 'Macros, static et extern');
const M = (ch, v, q, right, wrong, ex, tip, code, why) => {
  const c = (window.Q.length * 3 + 1) % 4, a = wrong.slice(), w = why.slice();
  a.splice(c, 0, right); w.splice(c, 0, '');
  window.Q.push({ ch, v, c, q, a, ex, tip, code, why: w });
};
const T1 = { v: 1, l: { v: 2, l: { v: 4 }, r: { v: 5 } }, r: { v: 3, r: { v: 6 } } };

/* ---- listes chaînées (ch 10) ---- */
M(10, ['g', { k: 'chain', n: ['3', '7', '9'], title: 'Une liste chaînée' }],
  r`Qu'est-ce qu'une liste chaînée ?`,
  r`Une suite de nœuds : chacun contient une valeur et un pointeur vers le nœud suivant`,
  [r`Un tableau qui grandit tout seul quand il est plein`, r`Une suite de valeurs rangées côte à côte dans un seul bloc de mémoire`, r`Un tableau de pointeurs triés par ordre croissant`],
  r`Chaque nœud est un petit bloc alloué avec [[malloc]], qui contient une valeur et l'adresse du nœud suivant. Les nœuds peuvent être n'importe où en mémoire : c'est le pointeur [[next]] qui les relie. Le dernier nœud a un [[next]] égal à [[NULL]], et on garde l'adresse du premier nœud dans une variable souvent appelée [[head]].`,
  r`Une liste = des nœuds reliés par des pointeurs, terminée par NULL.`,
  r`typedef struct list_s
{
    char *str;
    struct list_s *next;   /* adresse du nœud suivant */
} list_t;`,
  [r`Un tableau classique ne grandit jamais tout seul : sa taille est fixée à la création.`, r`C'est la définition d'un tableau, pas d'une liste. Dans une liste, les nœuds sont dispersés en mémoire.`, r`Une liste n'est pas triée : l'ordre est celui des insertions. Et elle contient des valeurs, pas des pointeurs vers des valeurs.`]);

M(10, ['g', { k: 'chain', n: ['3', '7', '9'], hl: [0], note: 'ajout en tête : on ne déplace rien' }],
  r`Quel est l'avantage principal d'une liste chaînée par rapport à un tableau ?`,
  r`Insérer ou supprimer au début sans décaler tous les autres éléments`,
  [r`Accéder instantanément au 1000e élément`, r`Prendre moins de mémoire, car il n'y a pas de pointeurs`, r`Ne jamais avoir besoin d'appeler [[free]]`],
  r`Dans un tableau, insérer au début oblige à décaler tous les éléments d'une case. Dans une liste, on crée un nœud et on change deux pointeurs : peu importe la taille de la liste. En contrepartie, on ne peut pas aller directement au n-ième élément.`,
  r`Liste : insertion facile. Tableau : accès direct facile.`,
  r`/* ajout en tête : 2 pointeurs à changer, aucun décalage */
new->next = *head;
*head = new;`,
  [r`C'est l'inverse : atteindre le 1000e nœud demande de suivre 999 pointeurs depuis [[head]].`, r`Chaque nœud ajoute un pointeur (8 octets en 64 bits) : la liste consomme plus de mémoire, pas moins.`, r`Chaque nœud vient d'un [[malloc]] : il faut tous les libérer avec [[free]].`]);

M(10, ['g', { k: 'rows', title: 'Coût d\'accès', rows: [['Tableau  t[i]', 'O(1)'], ['Liste  parcourir i nœuds', 'O(n)']], hot: [1] }],
  r`Pour lire le n-ième élément d'une liste simplement chaînée, que faut-il faire ?`,
  r`Partir de [[head]] et suivre [[next]] n fois`,
  [r`Écrire [[head[n]]], comme pour un tableau`, r`Partir de la fin de la liste et remonter avec [[prev]]`, r`Calculer l'adresse avec [[head + n]]`],
  r`Les nœuds ne sont pas côte à côte en mémoire : [[head + n]] ne tombe pas sur le n-ième nœud. La seule méthode est de parcourir la liste. Le coût est proportionnel à n, on note [[O(n)]].`,
  r`Pas d'accès direct dans une liste : on parcourt.`,
  r`listint_t *get_nodeint_at_index(listint_t *head, unsigned int index)
{
    unsigned int i;

    for (i = 0; head != NULL && i < index; i++)
        head = head->next;
    return (head);
}`,
  [r`L'opérateur [[[]]] suppose des cases consécutives : ce n'est pas le cas dans une liste.`, r`Une liste simple n'a pas de pointeur [[prev]], et la fin n'est pas connue à l'avance.`, r`[[head + n]] avance de n structures en mémoire, mais les nœuds sont ailleurs, pas alignés.`]);

M(10, ['g', { k: 'chain', n: ['3', '7', '9'], dbl: true, tail: true, title: 'Liste doublement chaînée' }],
  r`Qu'est-ce qui différencie une liste doublement chaînée d'une liste simplement chaînée ?`,
  r`Chaque nœud a un pointeur [[prev]] vers le précédent en plus de [[next]]`,
  [r`Chaque nœud contient deux valeurs`, r`Les deux extrémités de la liste pointent l'une vers l'autre`, r`Elle est toujours triée dans les deux sens`],
  r`Avec [[prev]], on peut parcourir dans les deux sens et supprimer un nœud sans avoir gardé son prédécesseur. Le [[prev]] du premier nœud et le [[next]] du dernier valent [[NULL]]. Le prix : un pointeur de plus par nœud, et deux liens à mettre à jour à chaque insertion.`,
  r`Doublement chaînée : prev ET next, donc deux liens à maintenir.`,
  r`typedef struct dlistint_s
{
    int n;
    struct dlistint_s *prev;   /* nœud précédent */
    struct dlistint_s *next;   /* nœud suivant */
} dlistint_t;`,
  [r`Une valeur par nœud suffit : c'est le nombre de pointeurs qui change, pas le nombre de valeurs.`, r`C'est une liste circulaire. Ici, [[prev]] et [[next]] sont des liens entre voisins, et les extrémités restent à [[NULL]].`, r`Aucun lien avec le tri : une liste peut être doublement chaînée avec des valeurs dans le désordre.`]);

M(10, ['g', { k: 'chain', n: ['1', '2', '3'], circ: true, head: true }],
  r`Dans une liste circulaire, comment savoir qu'on a fait un tour complet ?`,
  r`On retombe sur le nœud de départ`,
  [r`On arrive sur un nœud dont [[next]] vaut [[NULL]]`, r`Le compteur de nœuds retombe à 0`, r`[[free]] retourne une erreur`],
  r`Dans une liste circulaire, le dernier nœud pointe vers le premier : aucun [[next]] ne vaut [[NULL]]. Un parcours qui testerait [[NULL]] tournerait donc sans fin. Il faut mémoriser le départ et s'arrêter quand on y revient.`,
  r`Circulaire : on s'arrête en revenant au départ, pas sur NULL.`,
  r`node = start;
do {
    printf("%d\n", node->n);
    node = node->next;
} while (node != start);   /* un tour complet */`,
  [r`Dans une liste circulaire, aucun [[next]] ne vaut [[NULL]] : ce test ne s'arrêterait jamais.`, r`Il n'y a pas de compteur automatique en C : c'est à toi de le gérer.`, r`[[free]] ne signale rien ici : le parcours n'a aucun rapport avec la libération.`]);

/* ---- piles et files (ch 13) ---- */
M(13, ['g', { k: 'stack', items: ['A', 'B', 'C'], op: 'pop', txt: ['LIFO :', 'le dernier arrivé', 'est le premier sorti'] }],
  r`Que veut dire LIFO, le principe d'une pile (stack) ?`,
  r`Last In, First Out : le dernier élément ajouté est le premier retiré`,
  [r`Last In, Fast Out : les éléments sortent le plus vite possible`, r`Linked In, First Out : les éléments sont reliés`, r`Least Important, First Out : on retire d'abord les moins importants`],
  r`Une pile se comporte comme une pile d'assiettes : on pose et on retire au sommet. Les deux opérations de base sont [[push]] (ajouter) et [[pop]] (retirer). La pile d'appels de fonctions fonctionne ainsi : la dernière fonction appelée est la première à se terminer.`,
  r`Pile = assiettes : on ne touche qu'au sommet.`,
  r`push(&stack, 1);
push(&stack, 2);
push(&stack, 3);
pop(&stack);   /* retourne 3 : le dernier ajouté */`,
  [r`« Fast Out » n'existe pas : le L de LIFO est « Last ».`, r`Une pile peut être implémentée avec une liste chaînée, mais ce n'est pas ce que signifie le sigle.`, r`La priorité n'entre pas en jeu : seul l'ordre d'arrivée compte.`]);

M(13, ['g', { k: 'queue', items: ['A', 'B', 'C', 'D'], title: 'File : FIFO' }],
  r`Dans une file (queue), quel élément sort en premier ?`,
  r`Le plus ancien : First In, First Out`,
  [r`Le plus récent : Last In, First Out`, r`Le plus grand`, r`Celui qui est au milieu`],
  r`Une file fonctionne comme une file d'attente : on entre par la fin ([[enqueue]]) et on sort par le début ([[dequeue]]). Le premier arrivé est le premier servi. C'est l'inverse d'une pile.`,
  r`File = guichet : premier arrivé, premier servi.`,
  r`enqueue(&q, 1);
enqueue(&q, 2);
enqueue(&q, 3);
dequeue(&q);   /* retourne 1 : le premier ajouté */`,
  [r`C'est le fonctionnement d'une pile, pas d'une file.`, r`La valeur des éléments n'est jamais comparée dans une file simple.`, r`Aucune position « milieu » : on n'accède qu'aux deux extrémités.`]);

M(13, ['g', { k: 'chain', n: ['9', '7', '3'], hl: [0], note: 'push et pop au début : O(1)' }],
  r`Pourquoi implémente-t-on souvent une pile avec une liste chaînée en travaillant en tête de liste ?`,
  r`Ajouter et retirer en tête ne demande aucun parcours : c'est instantané`,
  [r`Parce que la tête de liste est stockée dans la pile du programme`, r`Parce qu'une liste ne peut pas contenir plus de 100 éléments`, r`Parce que [[malloc]] ne fonctionne qu'en tête`],
  r`Le sommet de la pile est le premier nœud. [[push]] = ajout en tête, [[pop]] = retrait de la tête. Dans les deux cas, on ne change que [[head]] : coût constant, noté [[O(1)]]. En queue de liste, il faudrait parcourir toute la liste à chaque fois.`,
  r`Pile via liste : le sommet, c'est la tête.`,
  r`void push(stack_t **top, int n)
{
    stack_t *new = malloc(sizeof(stack_t));

    new->n = n;
    new->next = *top;
    *top = new;
}`,
  [r`Les nœuds sont dans le tas ([[malloc]]), pas dans la pile du programme. Ça n'a pas de rapport.`, r`Aucune limite de taille dans une liste, à part la mémoire disponible.`, r`[[malloc]] peut être appelé n'importe où : il n'a aucun lien avec la tête de liste.`]);

M(13, ['g', { k: 'chain', n: ['1', '2', '3'], tail: true, note: 'head pour sortir, tail pour entrer' }],
  r`Pour que [[enqueue]] et [[dequeue]] soient tous deux en [[O(1)]] avec une liste chaînée, que faut-il garder ?`,
  r`Deux pointeurs : [[head]] (début) et [[tail]] (fin)`,
  [r`Seulement [[head]]`, r`Un tableau en plus de la liste`, r`Le nombre d'éléments`],
  r`[[dequeue]] retire au début, via [[head]]. [[enqueue]] ajoute à la fin : sans [[tail]], il faudrait parcourir toute la liste pour trouver le dernier nœud. Avec [[tail]], on relie directement le nouveau nœud et on déplace [[tail]].`,
  r`File via liste : head pour sortir, tail pour entrer.`,
  r`typedef struct queue_s
{
    node_t *head;   /* d'où on sort */
    node_t *tail;   /* où on entre */
} queue_t;`,
  [r`Avec seulement [[head]], atteindre le dernier nœud coûte [[O(n)]] à chaque ajout.`, r`Un tableau en plus n'aide pas : la difficulté est de retrouver la fin de la liste.`, r`Le compteur est pratique, mais il ne donne pas l'adresse du dernier nœud.`]);

/* ---- arbres binaires (ch 14) ---- */
M(14, ['g', { k: 'tree', t: T1, lab: { 1: 'racine' } }],
  r`Qu'est-ce qu'un arbre binaire ?`,
  r`Une structure de nœuds où chaque nœud a au plus deux enfants : un gauche et un droit`,
  [r`Une liste où chaque nœud a deux valeurs`, r`Un arbre où chaque nœud a exactement deux enfants`, r`Un tableau trié en deux moitiés`],
  r`Chaque nœud contient une valeur et jusqu'à deux pointeurs : [[left]] et [[right]]. Un pointeur à [[NULL]] veut dire « pas d'enfant ». « Au plus deux » veut dire 0, 1 ou 2 : un nœud à un seul enfant est permis. Dans les exercices, on ajoute souvent un pointeur [[parent]].`,
  r`Binaire = au plus 2 enfants (0, 1 ou 2).`,
  r`typedef struct binary_tree_s
{
    int n;
    struct binary_tree_s *parent;
    struct binary_tree_s *left;
    struct binary_tree_s *right;
} binary_tree_t;`,
  [r`Ce n'est pas le nombre de valeurs qui est limité, mais le nombre d'enfants.`, r`« Exactement deux » décrit un arbre plein. Un arbre binaire normal accepte 0 ou 1 enfant.`, r`Un arbre n'est pas un tableau : il est fait de nœuds reliés par des pointeurs.`]);

M(14, ['g', { k: 'tree', t: T1, leaves: true, note: 'les feuilles sont en rose' }],
  r`Qu'appelle-t-on une feuille dans un arbre binaire ?`,
  r`Un nœud sans aucun enfant : [[left]] et [[right]] valent [[NULL]]`,
  [r`Le nœud tout en haut de l'arbre`, r`Un nœud qui n'a qu'un seul enfant`, r`Un nœud dont le parent vaut [[NULL]]`],
  r`Une feuille est tout en bas : elle n'a pas de descendants. Le test en C est [[node->left == NULL && node->right == NULL]]. Dans l'arbre dessiné, les feuilles sont 4, 5 et 6. Le nœud 3 n'est pas une feuille : il a un enfant droit.`,
  r`Feuille : left ET right à NULL.`,
  r`int binary_tree_is_leaf(const binary_tree_t *node)
{
    if (node == NULL)
        return (0);
    return (node->left == NULL && node->right == NULL);
}`,
  [r`Le nœud du haut est la racine, pas une feuille.`, r`Un nœud avec un seul enfant n'est pas une feuille : il a encore un descendant.`, r`C'est la racine : c'est elle qui n'a pas de parent.`]);

M(14, ['g', { k: 'tree', t: T1, hl: [1], lab: { 1: 'racine' } }],
  r`Qu'est-ce que la racine d'un arbre ?`,
  r`Le seul nœud qui n'a pas de parent ([[parent == NULL]])`,
  [r`Un nœud qui n'a pas d'enfant`, r`Le nœud avec la plus grande valeur`, r`Le nœud le plus à gauche`],
  r`La racine est le point d'entrée : on garde son adresse et on atteint tous les autres nœuds en descendant. Elle est unique et n'a pas de parent. Ne la confonds pas avec une feuille, qui est tout en bas.`,
  r`Racine : tout en haut, aucun parent.`,
  r`binary_tree_t *binary_tree_node(binary_tree_t *parent, int value);

root = binary_tree_node(NULL, 98);   /* parent NULL : c'est la racine */`,
  [r`C'est la définition d'une feuille.`, r`La valeur n'a rien à voir avec la position, sauf dans un arbre de recherche.`, r`Un nœud à gauche n'est pas forcément la racine : sa position ne la définit pas.`]);

M(14, ['g', { k: 'tree', t: T1, hl: [1, 2, 4], note: 'chemin racine → 4 : 2 arêtes' }],
  r`Quelle est la hauteur d'un arbre qui ne contient qu'un seul nœud (la racine seule), avec la définition des exercices binary_trees ?`,
  r`0`,
  [r`1`, r`-1`, r`2`],
  r`Dans les exercices binary_trees, la hauteur est le nombre d'ARÊTES (liens) sur le plus long chemin entre la racine et une feuille. Un seul nœud n'a aucun lien : hauteur 0. Un arbre avec la racine et un enfant a une hauteur de 1. Attention, certains cours comptent les nœuds : vérifie toujours la définition demandée.`,
  r`Hauteur = nombre d'arêtes. Un nœud seul : 0.`,
  r`size_t binary_tree_height(const binary_tree_t *tree)
{
    size_t left = 0, right = 0;

    if (tree == NULL)
        return (0);
    if (tree->left != NULL)
        left = 1 + binary_tree_height(tree->left);
    if (tree->right != NULL)
        right = 1 + binary_tree_height(tree->right);
    return (left > right ? left : right);
}`,
  [r`1 serait la hauteur si on comptait les nœuds. Ici on compte les liens entre nœuds.`, r`-1 est parfois utilisé pour l'arbre vide dans d'autres conventions, mais pas pour un nœud seul.`, r`Il faudrait trois nœuds en ligne pour atteindre 2.`]);

M(14, ['g', { k: 'tree', t: T1, hl: [4], lab: { 4: 'profondeur 2' } }],
  r`Quelle est la différence entre la profondeur d'un nœud et la hauteur d'un arbre ?`,
  r`La profondeur se mesure depuis la racine jusqu'au nœud, la hauteur se mesure vers le bas, jusqu'à la feuille la plus éloignée`,
  [r`C'est la même chose, deux mots pour une notion`, r`La profondeur compte les feuilles, la hauteur compte les nœuds`, r`La profondeur est toujours supérieure à la hauteur`],
  r`Profondeur de [[node]] : combien de parents il faut remonter pour atteindre la racine (la racine a une profondeur de 0). Hauteur d'un arbre : le plus long chemin vers le bas. Dans l'arbre dessiné, le nœud 4 est à une profondeur de 2, et l'arbre entier a une hauteur de 2.`,
  r`Profondeur : on remonte. Hauteur : on descend.`,
  r`size_t binary_tree_depth(const binary_tree_t *tree)
{
    size_t depth = 0;

    if (tree == NULL)
        return (0);
    while (tree->parent != NULL)
    {
        depth++;
        tree = tree->parent;
    }
    return (depth);
}`,
  [r`Ce sont deux mesures différentes, même si elles se ressemblent.`, r`Aucune des deux ne compte uniquement des feuilles.`, r`Aucune comparaison systématique : tout dépend du nœud considéré.`]);

M(14, ['g', { k: 'tree', t: T1, order: 'pre' }],
  r`Dans un parcours préfixe (pré-ordre), dans quel ordre visite-t-on un nœud et ses sous-arbres ?`,
  r`Le nœud, puis le sous-arbre gauche, puis le sous-arbre droit`,
  [r`Le sous-arbre gauche, puis le nœud, puis le sous-arbre droit`, r`Le sous-arbre gauche, puis le sous-arbre droit, puis le nœud`, r`Le sous-arbre droit, puis le nœud, puis le sous-arbre gauche`],
  r`Préfixe : on traite la racine D'ABORD (pré = avant). Sur l'arbre dessiné, on lit 1, 2, 4, 5, 3, 6. Ce parcours sert par exemple à copier un arbre : on crée le parent avant ses enfants.`,
  r`Préfixe : le nœud en premier (pré = avant).`,
  r`void binary_tree_preorder(const binary_tree_t *tree, void (*func)(int))
{
    if (tree == NULL || func == NULL)
        return;
    func(tree->n);
    binary_tree_preorder(tree->left, func);
    binary_tree_preorder(tree->right, func);
}`,
  [r`C'est le parcours infixe : le nœud est au milieu.`, r`C'est le parcours suffixe : le nœud est à la fin.`, r`Ce n'est aucun des trois parcours classiques : on visite toujours la gauche avant la droite.`]);

M(14, ['g', { k: 'tree', t: T1, order: 'in' }],
  r`Quel parcours donne les valeurs dans l'ordre 4, 2, 5, 1, 3, 6 sur l'arbre dessiné ?`,
  r`Infixe : gauche, nœud, droite`,
  [r`Préfixe : nœud, gauche, droite`, r`Suffixe : gauche, droite, nœud`, r`Un parcours en largeur, niveau par niveau`],
  r`Infixe : pour chaque nœud, on finit tout le sous-arbre gauche, puis on traite le nœud, puis le sous-arbre droit. L'animation montre 4, 2, 5, 1, 3, 6. Dans un arbre de recherche (BST), ce parcours donne les valeurs triées.`,
  r`Infixe : le nœud est au milieu.`,
  r`void binary_tree_inorder(const binary_tree_t *tree, void (*func)(int))
{
    if (tree == NULL || func == NULL)
        return;
    binary_tree_inorder(tree->left, func);
    func(tree->n);
    binary_tree_inorder(tree->right, func);
}`,
  [r`Le préfixe donnerait 1, 2, 4, 5, 3, 6.`, r`Le suffixe donnerait 4, 5, 2, 6, 3, 1.`, r`En largeur, on lirait 1, 2, 3, 4, 5, 6 : niveau par niveau.`]);

M(14, ['g', { k: 'tree', t: T1, order: 'post' }],
  r`Pourquoi libère-t-on un arbre avec un parcours suffixe (post-ordre) ?`,
  r`Il faut libérer les enfants AVANT leur parent, sinon on perd l'accès à eux`,
  [r`Parce que le suffixe est le parcours le plus rapide`, r`Parce que [[free]] ne marche que sur les feuilles`, r`Parce que la racine ne peut pas être libérée`],
  r`Si on libère le parent d'abord, on ne peut plus lire [[tree->left]] et [[tree->right]] : l'accès aux enfants est perdu (et lire de la mémoire libérée est un use-after-free). En suffixe, on libère gauche, droite, puis le nœud : chaque nœud est libéré après ses enfants.`,
  r`Libérer un arbre : les enfants d'abord, le parent en dernier.`,
  r`void binary_tree_delete(binary_tree_t *tree)
{
    if (tree == NULL)
        return;
    binary_tree_delete(tree->left);
    binary_tree_delete(tree->right);
    free(tree);
}`,
  [r`Tous les parcours en profondeur visitent chaque nœud une fois : aucun n'est plus rapide.`, r`[[free]] fonctionne sur n'importe quel nœud alloué avec [[malloc]]. C'est l'ordre qui compte.`, r`La racine se libère comme les autres, simplement en dernier.`]);

M(14, ['g', { k: 'rows', title: 'Trois types d\'arbres', rows: [['Plein (full)', '0 ou 2 enfants'], ['Parfait (perfect)', 'tous les niveaux remplis'], ['Équilibré (balanced)', 'écart de hauteur ≤ 1']], hot: [0] }],
  r`Qu'est-ce qu'un arbre binaire plein (full) ?`,
  r`Un arbre où chaque nœud a soit 0, soit 2 enfants`,
  [r`Un arbre où tous les niveaux sont complètement remplis`, r`Un arbre où chaque nœud a exactement un enfant`, r`Un arbre qui contient plus de 10 nœuds`],
  r`Plein : aucun nœud n'a un seul enfant. Un arbre parfait (perfect) est plus strict : toutes les feuilles sont au même niveau et tous les niveaux sont remplis. Un arbre parfait est toujours plein, mais l'inverse est faux.`,
  r`Plein : jamais un seul enfant. Parfait : niveaux tous remplis.`,
  r`int binary_tree_is_full(const binary_tree_t *tree)
{
    if (tree == NULL)
        return (0);
    if (tree->left == NULL && tree->right == NULL)
        return (1);
    if (tree->left == NULL || tree->right == NULL)
        return (0);
    return (binary_tree_is_full(tree->left) && binary_tree_is_full(tree->right));
}`,
  [r`C'est la définition d'un arbre parfait (perfect), plus exigeant que plein.`, r`Un nœud avec un seul enfant est justement interdit dans un arbre plein.`, r`Le nombre de nœuds ne définit pas un arbre plein.`]);

M(14, ['g', { k: 'tree', t: { v: 8, l: { v: 4, l: { v: 2 } }, r: { v: 9 } }, lab: { 8: 'équilibre = 1' } }],
  r`Dans binary_trees, comment calcule-t-on le facteur d'équilibre (balance factor) d'un nœud ?`,
  r`Hauteur du sous-arbre gauche moins hauteur du sous-arbre droit`,
  [r`Nombre de nœuds à gauche plus nombre de nœuds à droite`, r`Hauteur du nœud moins sa profondeur`, r`Nombre de feuilles divisé par nombre de nœuds`],
  r`Facteur d'équilibre = [[height(left) - height(right)]]. Un arbre est équilibré quand cette valeur vaut -1, 0 ou 1 pour tous les nœuds. Le résultat peut être négatif : un sous-arbre droit plus haut donne un nombre négatif. Sur l'arbre dessiné, le nœud 8 a un côté gauche de hauteur 1 et un côté droit de hauteur 0 : son équilibre vaut 1.`,
  r`Équilibre = hauteur gauche − hauteur droite.`,
  r`int binary_tree_balance(const binary_tree_t *tree)
{
    if (tree == NULL)
        return (0);
    return ((int)height(tree->left) - (int)height(tree->right));
}`,
  [r`On compare les HAUTEURS des sous-arbres, pas leur nombre de nœuds.`, r`Ce sont deux mesures du même nœud, qui ne donnent pas l'équilibre.`, r`Aucun rapport avec l'équilibre : ce ratio ne mesure pas la différence de hauteur.`]);

M(14, ['g', { k: 'tree', t: { v: 1, l: { v: 2 }, r: { v: 3 } }, hl: [2, 3], note: '2 et 3 sont frères' }],
  r`Qu'est-ce que le frère (sibling) d'un nœud ?`,
  r`L'autre enfant du même parent`,
  [r`L'enfant gauche du nœud`, r`Le parent du parent`, r`Le nœud suivant dans l'ordre infixe`],
  r`Deux nœuds sont frères s'ils ont le même parent. Pour le trouver, on regarde le parent : si [[node]] est son fils gauche, le frère est son fils droit, et inversement. La racine n'a pas de parent, donc pas de frère. L'oncle (uncle) est le frère du parent.`,
  r`Frère = même parent. Oncle = frère du parent.`,
  r`if (node->parent->left == node)
    return (node->parent->right);
return (node->parent->left);`,
  [r`L'enfant gauche est un descendant, pas un frère.`, r`C'est le grand-parent, trois niveaux plus haut dans la famille.`, r`L'ordre infixe n'a rien à voir avec la parenté.`]);

/* ---- BST et tas (ch 15) ---- */
M(15, ['g', { k: 'tree', t: { v: 8, l: { v: 3, l: { v: 1 }, r: { v: 6 } }, r: { v: 10, r: { v: 14 } } }, note: 'plus petit à gauche, plus grand à droite' }],
  r`Quelle règle définit un arbre binaire de recherche (BST) ?`,
  r`Pour chaque nœud, tout le sous-arbre gauche est plus petit et tout le sous-arbre droit est plus grand`,
  [r`Tous les nœuds ont deux enfants`, r`Chaque nœud est plus grand que son parent`, r`Les valeurs sont rangées par niveau, de la plus petite à la plus grande`],
  r`La règle s'applique à TOUT le sous-arbre, pas seulement aux enfants directs. Les valeurs sont donc rangées de façon à pouvoir chercher en éliminant une moitié à chaque étape. Dans un BST, les valeurs sont uniques (pas de doublon).`,
  r`BST : gauche plus petit, droite plus grand, partout.`,
  r`if (value < tree->n)
    return (bst_search(tree->left, value));
return (bst_search(tree->right, value));`,
  [r`Un BST n'impose pas la forme de l'arbre, seulement l'ordre des valeurs.`, r`Les enfants de gauche sont plus petits que leur parent, donc l'énoncé est faux.`, r`Le rangement n'est pas par niveau : c'est une règle gauche/droite à chaque nœud.`]);

M(15, ['g', { k: 'tree', t: { v: 8, l: { v: 3, l: { v: 1 }, r: { v: 6 } }, r: { v: 10, r: { v: 14 } } }, order: 'in' }],
  r`Que donne un parcours infixe d'un arbre binaire de recherche ?`,
  r`Les valeurs triées par ordre croissant`,
  [r`Les valeurs triées par ordre décroissant`, r`Les valeurs dans l'ordre d'insertion`, r`Seulement les feuilles`],
  r`Dans un BST, tout ce qui est à gauche est plus petit et tout ce qui est à droite est plus grand. Le parcours infixe (gauche, nœud, droite) visite donc les valeurs de la plus petite à la plus grande. C'est un moyen d'afficher un BST trié sans algorithme de tri.`,
  r`BST + infixe = ordre croissant.`,
  r`binary_tree_inorder(root, print_num);   /* affiche 1 3 6 8 10 14 */`,
  [r`Pour l'ordre décroissant, il faudrait visiter la droite avant la gauche.`, r`L'ordre d'insertion n'est pas conservé : c'est la structure de l'arbre qui trie.`, r`Le parcours visite tous les nœuds, pas seulement les feuilles.`]);

M(15, ['g', { k: 'rows', title: 'Chercher parmi n valeurs', rows: [['Arbre équilibré', 'O(log n)'], ['Arbre dégénéré (une liste)', 'O(n)']], hot: [0] }],
  r`Quelle est la complexité de la recherche dans un BST équilibré de n nœuds, et pourquoi ?`,
  r`[[O(log n)]] : à chaque comparaison, on élimine la moitié de l'arbre`,
  [r`[[O(1)]] : on accède directement à la valeur`, r`[[O(n)]] : on doit toujours parcourir tous les nœuds`, r`[[O(n²)]] : chaque nœud est comparé à tous les autres`],
  r`Chaque comparaison envoie la recherche à gauche ou à droite et écarte une moitié des nœuds. Pour 1 000 000 de nœuds, environ 20 comparaisons suffisent. Mais si les valeurs sont insérées déjà triées, le BST devient une simple liste et la recherche passe à [[O(n)]] : c'est pourquoi on a inventé les arbres AVL.`,
  r`BST équilibré : log n. BST dégénéré : n.`,
  r`/* 1 000 000 de nœuds : environ 20 niveaux, donc 20 comparaisons */`,
  [r`[[O(1)]] ne dépend pas de la taille : ce n'est pas le cas ici.`, r`C'est la complexité d'un parcours de liste, ou d'un BST dégénéré.`, r`Une recherche ne compare pas chaque nœud à chaque autre.`]);

M(15, ['g', { k: 'tree', t: { v: 5, l: { v: 3, l: { v: 1 }, r: { v: 4 } }, r: { v: 8, l: { v: 6 }, r: { v: 9 } } }, note: 'AVL : écart de hauteur ≤ 1 partout' }],
  r`Qu'est-ce qu'un arbre AVL ?`,
  r`Un BST qui se rééquilibre pour que l'écart de hauteur entre sous-arbres gauche et droit reste de 1 au maximum`,
  [r`Un arbre où toutes les feuilles sont au même niveau`, r`Un arbre qui stocke ses valeurs dans un tableau`, r`Un BST qui accepte les valeurs en double`],
  r`Un AVL est un BST qui garde son équilibre : après chaque insertion ou suppression, des rotations rétablissent un facteur d'équilibre de -1, 0 ou 1 pour chaque nœud. Ainsi la hauteur reste proche de [[log n]], et la recherche reste rapide, même si on insère des valeurs déjà triées.`,
  r`AVL = BST + rotations pour rester équilibré.`,
  r`/* facteur d'équilibre de chaque nœud : -1, 0 ou 1 */
balance = height(node->left) - height(node->right);`,
  [r`C'est un arbre parfait, plus strict que l'AVL.`, r`Un tas (heap) peut être stocké dans un tableau, pas un AVL en général.`, r`Un BST n'a normalement pas de doublons : l'AVL non plus.`]);

M(15, ['g', { k: 'tree', t: { v: 9, l: { v: 7, l: { v: 3 }, r: { v: 5 } }, r: { v: 8 } }, note: 'max-heap : chaque parent ≥ ses enfants' }],
  r`Un tas binaire (heap) est rangé dans un tableau [[t]]. Où sont les enfants du nœud d'index [[i]] ?`,
  r`En [[2*i + 1]] (gauche) et [[2*i + 2]] (droite)`,
  [r`En [[i + 1]] et [[i + 2]]`, r`En [[i / 2]] et [[i / 2 + 1]]`, r`En [[2*i]] et [[2*i + 1]]`],
  r`Un tas est un arbre binaire presque complet : on le range niveau par niveau dans un tableau, sans pointeurs. La racine est en [[t[0]]], ses enfants en [[t[1]]] et [[t[2]]], etc. Le parent de [[i]] est en [[(i - 1) / 2]]. Dans un max-heap, chaque parent est plus grand que ses enfants.`,
  r`Tas dans un tableau : enfants en 2i+1 et 2i+2.`,
  r`int left  = 2 * i + 1;
int right = 2 * i + 2;
int parent = (i - 1) / 2;`,
  [r`Ce sont les cases voisines : l'arbre n'est pas lu en suivant le tableau.`, r`C'est la formule pour retrouver le parent, pas les enfants.`, r`Cette formule s'applique si les index commencent à 1 ; en C, les index commencent à 0.`]);

/* ---- récursivité, tris et complexité (ch 16) ---- */
M(16, ['g', { k: 'rows', title: 'factorial(3)', rows: [['factorial(3)  = 3 * factorial(2)', ''], ['factorial(2)  = 2 * factorial(1)', ''], ['factorial(1)  → 1   (cas de base)', ''], ['on remonte :  1, 2, 6', '']], hot: [2] }],
  r`Quel élément est indispensable dans une fonction récursive pour qu'elle se termine ?`,
  r`Un cas de base qui retourne sans s'appeler elle-même`,
  [r`Une boucle [[for]] à l'intérieur`, r`Un second paramètre de type [[int]]`, r`Un appel à [[free]] avant le [[return]]`],
  r`Sans cas de base, la fonction s'appelle sans fin. À chaque appel, la pile du programme grandit, jusqu'à saturer : c'est un dépassement de pile (stack overflow), qui se termine par un segfault. Chaque appel doit aussi se rapprocher du cas de base : ici, [[n - 1]].`,
  r`Récursion = cas de base + appel qui s'en rapproche.`,
  r`int factorial(int n)
{
    if (n <= 1)           /* cas de base */
        return (1);
    return (n * factorial(n - 1));
}`,
  [r`La récursion n'utilise pas de boucle : c'est l'appel de la fonction à elle-même qui répète.`, r`Le nombre de paramètres ne change rien : ce qui compte est la condition d'arrêt.`, r`[[free]] concerne la mémoire dynamique, pas la terminaison d'une récursion.`]);

M(16, ['g', { k: 'rows', title: 'Pile d\'appels', rows: [['main()', ''], ['f(3)', ''], ['f(2)', ''], ['f(1)', ''], ['f(0)  ...  jamais de fin', 'segfault']], hot: [4] }],
  r`Qu'arrive-t-il avec une fonction récursive qui n'a jamais de cas de base ?`,
  r`La pile du programme se remplit jusqu'au dépassement (stack overflow) et le programme plante en segfault`,
  [r`Le compilateur refuse de compiler`, r`Elle s'arrête toute seule après 1000 appels`, r`Elle bloque, mais la mémoire reste intacte`],
  r`Chaque appel crée une nouvelle « boîte » dans la pile (paramètres, variables locales, adresse de retour). Sans condition d'arrêt, ces boîtes s'empilent sans fin. Quand la pile est pleine, le système tue le programme. Le compilateur ne peut pas deviner qu'une récursion est infinie : il compile sans erreur.`,
  r`Récursion infinie : stack overflow → segfault.`,
  r`int boom(int n)
{
    return (boom(n + 1));    /* pas de cas de base */
}   /* gcc compile, le programme plante à l'exécution */`,
  [r`Le compilateur compile ce code sans erreur : il ne détecte pas une récursion infinie.`, r`Il n'y a pas de limite fixe à 1000 appels : la limite dépend de la taille de la pile.`, r`La pile grossit à chaque appel : la mémoire n'est justement pas intacte.`]);

M(16, ['g', { k: 'bars', vals: [5, 2, 8, 1], hi: [0, 1], title: 'Tri à bulles : on compare deux voisins', note: 'si le premier est plus grand, on échange' }],
  r`Comment fonctionne le tri à bulles (bubble sort), et quelle est sa complexité ?`,
  r`On compare les voisins deux par deux et on les échange s'ils sont dans le mauvais ordre, en répétant ; [[O(n²)]] dans le pire cas`,
  [r`On cherche le plus petit élément et on le place en premier, une seule fois ; [[O(n)]]`, r`On coupe le tableau en deux et on trie chaque moitié ; [[O(1)]]`, r`On compare chaque élément au suivant une seule fois ; [[O(n log n)]]`],
  r`À chaque passage, le plus grand élément « remonte » jusqu'au bout, comme une bulle. Il faut jusqu'à n passages de n comparaisons : [[O(n²)]]. Pour 1000 éléments, environ un million de comparaisons. C'est simple à écrire, mais lent sur de grandes données.`,
  r`Bubble sort : échanger les voisins, répéter. O(n²).`,
  r`for (i = 0; i < size - 1; i++)
    for (j = 0; j < size - i - 1; j++)
        if (array[j] > array[j + 1])
        {
            tmp = array[j];
            array[j] = array[j + 1];
            array[j + 1] = tmp;
        }`,
  [r`Chercher le minimum puis le placer, c'est un tri par sélection, et un seul passage ne trie pas tout.`, r`Couper en deux est l'idée du tri fusion ou du tri rapide. Et [[O(1)]] est impossible pour trier.`, r`Un seul passage ne suffit pas à trier : il en faut plusieurs.`]);

M(16, ['g', { k: 'rows', title: 'Recherche dans 1 000 000 de valeurs triées', rows: [['Recherche linéaire', '≤ 1 000 000 tests'], ['Recherche binaire', '≤ 20 tests']], hot: [1] }],
  r`Comment fonctionne la recherche binaire (dichotomique), et que demande-t-elle ?`,
  r`On regarde la valeur du milieu et on garde la moitié concernée ; le tableau doit être trié`,
  [r`On parcourt le tableau du début à la fin ; il peut être dans le désordre`, r`On cherche à partir des deux extrémités en même temps ; le tableau doit être trié en ordre décroissant`, r`On calcule l'adresse de la valeur avec une formule ; le tableau doit être alloué avec [[calloc]]`],
  r`À chaque étape, on compare la valeur cherchée au milieu : si elle est plus petite, on garde la moitié gauche, sinon la droite. On divise la zone par 2 à chaque fois : [[O(log n)]]. Si le tableau n'est pas trié, le raisonnement « plus petit donc à gauche » ne marche plus.`,
  r`Recherche binaire : trié obligatoire, on coupe en deux.`,
  r`while (low <= high)
{
    mid = low + (high - low) / 2;
    if (array[mid] == value)
        return (mid);
    if (array[mid] < value)
        low = mid + 1;
    else
        high = mid - 1;
}
return (-1);`,
  [r`C'est la recherche linéaire. La recherche binaire exige un tableau trié.`, r`Le sens du tri n'est pas le problème : le principe est de couper en deux.`, r`Le mode d'allocation n'a aucun rapport : seul le tri compte.`]);

/* ---- macros, static, extern (ch 17) ---- */
M(17, ['g', { k: 'rows', title: '#define SQUARE(x) x * x', rows: [['SQUARE(3)', '3 * 3 = 9'], ['SQUARE(1 + 2)', '1 + 2 * 1 + 2 = 5'], ['avec parenthèses  ((x) * (x))', 'SQUARE(1 + 2) = 9']], hot: [1] }],
  r`Que vaut [[SQUARE(1 + 2)]] avec [[#define SQUARE(x) x * x]] ?`,
  r`5, car la macro est un simple remplacement de texte : [[1 + 2 * 1 + 2]]`,
  [r`9, car 3 * 3 = 9`, r`3`, r`Une erreur de compilation`],
  r`Le préprocesseur copie le texte tel quel, sans calculer. [[x]] est remplacé par [[1 + 2]], ce qui donne [[1 + 2 * 1 + 2]] et la multiplication passe avant les additions. Il faut toujours mettre des parenthèses : [[#define SQUARE(x) ((x) * (x))]].`,
  r`Macro = copier-coller de texte. Toujours des parenthèses.`,
  r`#define BAD(x)  x * x
#define GOOD(x) ((x) * (x))

BAD(1 + 2)    /* 1 + 2 * 1 + 2 = 5 */
GOOD(1 + 2)   /* ((1 + 2) * (1 + 2)) = 9 */`,
  [r`9 serait le résultat avec des parenthèses autour de [[x]], ce qui n'est pas le cas ici.`, r`Ce n'est ni 3 ni aucun résultat « logique » : c'est le texte substitué qui est évalué.`, r`Le code obtenu est valide, il compile sans erreur ni avertissement.`]);

M(17, ['g', { k: 'rows', title: 'Variable locale vs static', rows: [['int n = 0;', 'repart à 0 à chaque appel'], ['static int n = 0;', 'garde sa valeur entre les appels']], hot: [1] }],
  r`Que change le mot-clé [[static]] devant une variable locale dans une fonction ?`,
  r`La variable garde sa valeur entre deux appels de la fonction`,
  [r`La variable devient visible dans tous les fichiers du programme`, r`La variable est allouée dans le tas`, r`La variable ne peut plus être modifiée`],
  r`Une variable locale normale est recréée à chaque appel. Une variable [[static]] locale existe pendant toute la durée du programme et n'est initialisée qu'une fois, mais elle reste visible uniquement dans sa fonction. Devant une fonction ou une variable globale, [[static]] limite la visibilité au fichier courant.`,
  r`static local : vit tout le programme, visible seulement ici.`,
  r`int counter(void)
{
    static int n = 0;   /* initialisé une seule fois */

    n++;
    return (n);         /* 1, puis 2, puis 3... */
}`,
  [r`C'est le rôle de [[extern]]. Un [[static]] est justement limité à son fichier ou à sa fonction.`, r`Les variables [[static]] sont dans une zone de données, pas dans le tas. Le tas, c'est [[malloc]].`, r`Pour interdire la modification, c'est [[const]] qu'il faut.`]);

M(17, ['g', { k: 'rows', title: 'Deux fichiers', rows: [['a.c   int count = 5;', 'définition'], ['b.c   extern int count;', 'déclaration : « elle existe ailleurs »']], hot: [1] }],
  r`À quoi sert [[extern]] devant une variable globale ?`,
  r`À déclarer qu'elle est définie dans un autre fichier, sans créer une deuxième variable`,
  [r`À la rendre privée au fichier`, r`À réserver de la mémoire dans le tas`, r`À la rendre constante`],
  r`[[extern int count;]] dit au compilateur « cette variable existe, elle est définie ailleurs » : aucun espace n'est réservé ici. L'éditeur de liens retrouve la vraie variable. Pour la rendre privée à un fichier, c'est [[static]] qu'il faut. On place les déclarations [[extern]] dans un fichier [[.h]], et la définition dans un seul [[.c]].`,
  r`extern = « elle existe ailleurs ». static = « privée ici ».`,
  r`/* a.c */
int count = 5;          /* définition : de la place est réservée */

/* b.c */
extern int count;       /* déclaration : on réutilise celle de a.c */`,
  [r`C'est le contraire : [[static]] rend privé, [[extern]] rend partagé.`, r`[[extern]] ne réserve rien. Le tas, c'est [[malloc]].`, r`La constance, c'est [[const]]. [[extern]] ne protège pas la valeur.`]);

/* ---- tableaux, types, const (ch 12) ---- */
M(12, ['g', { k: 'rows', title: 'int t[10];  (int = 4 octets)', rows: [['sizeof(t)', '40'], ['sizeof(t[0])', '4'], ['sizeof(t) / sizeof(t[0])', '10  : nombre de cases']], hot: [2] }],
  r`Avec [[int t[10];]] déclaré dans la même fonction, comment obtient-on le nombre de cases ?`,
  r`[[sizeof(t) / sizeof(t[0])]]`,
  [r`[[sizeof(t)]]`, r`[[strlen(t)]]`, r`[[sizeof(*t)]]`],
  r`[[sizeof(t)]] donne la taille totale en octets (40), et [[sizeof(t[0])]] la taille d'une case (4). La division donne 10. [[strlen]] ne s'applique qu'aux chaînes. Attention : ça ne marche que dans la fonction où le tableau est déclaré, pas sur un paramètre (voir la question sur les tableaux en paramètre).`,
  r`Nombre de cases = taille totale / taille d'une case.`,
  r`int t[10];
size_t n = sizeof(t) / sizeof(t[0]);   /* 10 */`,
  [r`C'est la taille en octets (40), pas le nombre de cases.`, r`[[strlen]] cherche un [['\0']] : il n'a aucun sens sur un tableau d'entiers.`, r`[[sizeof(*t)]] donne la taille d'une case (4), pas le nombre de cases.`]);

M(12, ['g', { k: 'rows', title: 't[i] et *(t + i)', rows: [['t[2]', '*(t + 2)'], ['&t[2]', 't + 2'], ['t[i]', 'toujours  *(t + i)']], hot: [2] }],
  r`Quelle écriture est exactement équivalente à [[t[i]]] ?`,
  r`[[*(t + i)]]`,
  [r`[[*t + i]]`, r`[[&t + i]]`, r`[[t + i]]`],
  r`L'arithmétique des pointeurs avance de [[i]] éléments, pas de [[i]] octets : [[t + i]] est l'adresse de la case [[i]], et [[*(t + i)]] est sa valeur. [[*t + i]] est la première valeur augmentée de [[i]]. [[t + i]] est une adresse, pas une valeur. [[&t + i]] avance de [[i]] tableaux entiers.`,
  r`t[i] est juste une écriture plus pratique de *(t + i).`,
  r`int t[3] = {10, 20, 30};

printf("%d %d\n", t[1], *(t + 1));   /* 20 20 */`,
  [r`Les priorités : [[*t + i]] se lit [[(*t) + i]] : la valeur de [[t[0]]] plus [[i]].`, r`[[&t]] est l'adresse du tableau entier : [[&t + i]] saute des tableaux entiers.`, r`C'est une adresse, pas une valeur : il manque le [[*]] pour lire le contenu.`]);

M(12, ['g', { k: 'rows', title: 'void f(int t[10])', rows: [['dans main :  sizeof(t)', '40'], ['dans f :  sizeof(t)', '8  (un pointeur !)']], hot: [1] }],
  r`Que vaut [[sizeof(t)]] à l'intérieur d'une fonction [[void f(int t[10])]] sur un système 64 bits ?`,
  r`8, car [[t]] est en réalité un pointeur [[int *]]`,
  [r`40, car le tableau fait 10 entiers`, r`10, le nombre de cases annoncé`, r`4, la taille d'un entier`],
  r`En C, un tableau passé en paramètre « se transforme » en pointeur vers sa première case : [[int t[10]]] et [[int *t]] sont identiques dans la liste des paramètres. Le [[10]] est ignoré. La fonction ne connaît donc pas la taille du tableau : il faut la passer en paramètre ([[size_t size]]).`,
  r`Tableau en paramètre = pointeur. Passe aussi la taille.`,
  r`void f(int t[10])
{
    printf("%lu\n", sizeof(t));   /* 8 : taille d'un pointeur */
}`,
  [r`40 est la taille dans la fonction où le tableau est déclaré, pas dans celle qui le reçoit.`, r`Le 10 du paramètre n'est pas retenu : [[sizeof]] retourne des octets, pas des cases.`, r`4 serait la taille d'un entier, mais [[t]] est un pointeur, qui fait 8 octets.`]);

M(12, ['g', { k: 'rows', title: 'union : une seule zone partagée', rows: [['struct { int a; char b; }', 'a ET b'], ['union  { int a; char b; }', 'a OU b (même place)']], hot: [1] }],
  r`Quelle est la différence entre une [[struct]] et une [[union]] ?`,
  r`Dans une [[struct]], chaque champ a sa propre place ; dans une [[union]], tous les champs se partagent la même place`,
  [r`Une [[union]] peut contenir des pointeurs, pas une [[struct]]`, r`Une [[struct]] est dans le tas, une [[union]] dans la pile`, r`Il n'y a aucune différence, ce sont deux mots pour la même chose`],
  r`Une union a la taille de son plus grand champ : on ne stocke qu'une valeur à la fois, écrire dans un champ écrase les autres. C'est utile pour économiser de la mémoire ou pour lire les mêmes octets sous deux formes (par exemple un [[float]] et ses 4 octets).`,
  r`struct : tous les champs. union : un seul à la fois.`,
  r`union data { int i; char c; };
union data d;

d.i = 65;
printf("%c\n", d.c);   /* lit les mêmes octets : A (sur little-endian) */`,
  [r`Les deux peuvent contenir des pointeurs.`, r`Ça dépend de la façon de les déclarer et de les allouer, pas du mot-clé.`, r`Leur organisation en mémoire est très différente.`]);

M(12, ['g', { k: 'rows', title: 'const et pointeurs', rows: [['const int *p', 'on ne modifie pas *p'], ['int *const p', 'on ne change pas p'], ['const int *const p', 'ni l\'un ni l\'autre']], hot: [0] }],
  r`Que protège [[const int *p]] ?`,
  r`La valeur pointée : on ne peut pas écrire [[*p = 5]], mais on peut changer l'adresse de [[p]]`,
  [r`L'adresse de [[p]] : on ne peut plus la changer`, r`Les deux : valeur et adresse`, r`Rien, [[const]] est ignoré par le compilateur`],
  r`Lis de droite à gauche : « [[p]] est un pointeur vers un [[int]] constant ». La valeur est protégée, le pointeur peut se déplacer. Pour protéger le pointeur lui-même, c'est [[int *const p]]. C'est pour ça que les fonctions qui ne modifient pas une chaîne reçoivent un [[const char *]].`,
  r`const char * : je lis, je ne modifie pas.`,
  r`const int *p = &a;

p = &b;      /* OK : le pointeur peut changer */
*p = 5;      /* ERREUR : la valeur est protégée */`,
  [r`C'est [[int *const p]]. Ici, la protection porte sur la valeur pointée.`, r`Il faudrait [[const int *const p]] pour protéger les deux.`, r`Le compilateur refuse d'écrire dans une valeur [[const]] : ce n'est pas ignoré.`]);

/* ---- pointeurs, chaînes, mémoire, compilation ---- */
M(2, ['g', { k: 'rows', title: 'int t[4] ; int *p = t;', rows: [['p + 1', '+4 octets (un int)'], ['(char *)p + 1', '+1 octet (un char)']], hot: [0] }],
  r`Un pointeur [[int *p]] contient l'adresse [[0x1000]]. Que vaut l'adresse de [[p + 1]] si un [[int]] fait 4 octets ?`,
  r`[[0x1004]], car l'addition avance d'un élément entier, pas d'un octet`,
  [r`[[0x1001]], car on ajoute 1`, r`[[0x1008]], car un pointeur fait 8 octets`, r`Une erreur de compilation`],
  r`Pour un pointeur typé, [[p + n]] avance de [[n * sizeof(*p)]] octets. C'est ce qui permet à [[p[i]]] de tomber sur la bonne case, quel que soit le type du tableau. Avec un [[char *]], on avance d'un octet par un ; avec un [[int *]], de quatre.`,
  r`p + 1 avance d'un élément, pas d'un octet.`,
  r`int t[3] = {10, 20, 30};
int *p = t;

printf("%d\n", *(p + 2));   /* 30 : adresse + 2 * 4 octets */`,
  [r`On avancerait d'un octet seulement avec un [[char *]].`, r`La taille du pointeur n'intervient pas : c'est la taille du type pointé qui compte.`, r`L'addition d'un entier à un pointeur est parfaitement valide en C.`]);

M(2, ['g', { k: 'rows', title: 'void *p = malloc(4);', rows: [['*p', 'impossible : quel type lire ?'], ['*(int *)p', 'OK : on précise le type'], ['int *n = p;', 'OK en C : conversion implicite']], hot: [1] }],
  r`Que peut-on faire avec un pointeur [[void *]] ?`,
  r`Le stocker et le convertir vers un autre type de pointeur ; on ne peut pas le déréférencer directement`,
  [r`Lire la valeur pointée avec [[*p]]`, r`Faire de l'arithmétique dessus avec [[p + 1]] de façon standard`, r`Il est interdit en C`],
  r`[[void *]] est un pointeur « générique » : il garde une adresse sans connaître le type de ce qui s'y trouve. [[malloc]] en retourne un. Pour lire la valeur, il faut le convertir (caster) en pointeur typé. Le compilateur ne sait pas combien d'octets lire ni de combien avancer.`,
  r`void * : une adresse sans type. Il faut un cast pour lire.`,
  r`void *p = malloc(sizeof(int));
int *n = (int *)p;   /* on précise le type */

*n = 42;`,
  [r`Impossible : le compilateur ne sait pas quel type lire.`, r`La taille pointée est inconnue : l'arithmétique n'est pas standard (certains compilateurs la tolèrent comme extension).`, r`C'est au contraire très courant : [[malloc]] retourne un [[void *]].`]);

M(3, ['g', { k: 'rows', title: 'char dest[4];', rows: [['strcpy(dest, "Holberton")', '10 octets écrits'], ['place disponible', '4 octets'], ['6 octets de trop', 'écrasent la mémoire voisine']], hot: [2] }],
  r`Pourquoi [[strcpy(dest, src)]] est-il dangereux, et quelle fonction est plus sûre ?`,
  r`Il ne vérifie pas la taille de [[dest]] : si [[src]] est trop long, il déborde. [[strncpy]] ou [[snprintf]] limitent la copie`,
  [r`Il ne copie pas le [['\0']] final, donc la chaîne n'est pas terminée`, r`Il libère [[src]] après la copie`, r`Il n'est dangereux que pour les chaînes de moins de 10 caractères`],
  r`[[strcpy]] copie jusqu'au [['\0']] de [[src]], quelle que soit la place disponible dans [[dest]]. Si [[dest]] est trop petit, il écrit hors du tableau : c'est un buffer overflow (débordement de tampon), source de bugs et de failles de sécurité. [[strncpy]] borne le nombre de caractères, mais n'ajoute pas toujours de [['\0']] : il faut y penser.`,
  r`strcpy ne connaît pas la taille de dest. Toujours prévoir assez de place.`,
  r`char dest[4];

strcpy(dest, "Holberton");   /* 10 octets dans 4 : débordement ! */
snprintf(dest, sizeof(dest), "%s", "Holberton");   /* tronque : sûr */`,
  [r`[[strcpy]] copie bien le [['\0']] final. C'est [[strncpy]] qui peut l'oublier.`, r`Il ne touche pas à [[src]].`, r`Le danger dépend de la taille de [[dest]], pas d'un seuil fixe.`]);

M(4, ['g', { k: 'rows', title: 'Fuite de mémoire', rows: [['s = malloc(10);', 'bloc A alloué'], ['s = NULL;', 'adresse de A perdue'], ['bloc A', 'jamais libéré : fuite']], hot: [2] }],
  r`Qu'est-ce qu'une fuite de mémoire (memory leak) ?`,
  r`Un bloc alloué avec [[malloc]] qui n'est jamais libéré, alors qu'on a perdu son adresse`,
  [r`Une écriture en dehors d'un tableau`, r`Un [[free]] appelé deux fois sur le même bloc`, r`Une variable locale qui n'est plus visible`],
  r`Chaque [[malloc]] doit être suivi d'un [[free]]. Si on perd le pointeur (par exemple en le réaffectant) sans avoir libéré le bloc, la mémoire reste occupée jusqu'à la fin du programme. Valgrind le signale par « definitely lost ». Une fuite ne fait pas planter tout de suite, mais elle s'accumule dans les programmes longs.`,
  r`malloc sans free = fuite. Valgrind : « definitely lost ».`,
  r`char *s = malloc(10);

s = NULL;   /* le bloc existe toujours, mais plus personne n'a son adresse */`,
  [r`C'est un débordement de tampon (buffer overflow), un autre bug.`, r`C'est un double free, un autre bug.`, r`Les variables locales sont libérées automatiquement : ce n'est pas une fuite.`]);

M(4, ['g', { k: 'rows', title: 'Double free', rows: [['free(p);', 'le bloc est rendu'], ['free(p);', 'déjà rendu : corruption'], ['p = NULL;', 'free(NULL) ne fait rien']], hot: [1] }],
  r`Que se passe-t-il si on appelle [[free(p)]] deux fois sur le même pointeur, sans le remettre à [[NULL]] entre les deux ?`,
  r`Comportement indéfini : le programme peut planter avec « double free or corruption »`,
  [r`Rien : [[free]] ignore le deuxième appel`, r`Le deuxième [[free]] libère un second bloc`, r`Le compilateur refuse de compiler`],
  r`Après le premier [[free]], le bloc ne t'appartient plus : le libérer encore corrompt la gestion de mémoire. Le résultat est imprévisible, souvent un abort. Seul [[free(NULL)]] est garanti sans effet : c'est pourquoi on remet un pointeur à [[NULL]] après l'avoir libéré.`,
  r`free(p); p = NULL; : on se protège contre le double free.`,
  r`free(p);
p = NULL;     /* ensuite free(p) ne fait rien */
free(p);`,
  [r`Seul [[free(NULL)]] est sans effet. Un pointeur déjà libéré n'est pas [[NULL]].`, r`Il n'y a qu'un seul bloc : le libérer deux fois est une erreur.`, r`Le compilateur ne peut pas suivre l'état de la mémoire : il compile sans problème.`]);

M(0, ['g', { k: 'rows', title: 'Où cherche le préprocesseur ?', rows: [['#include <stdio.h>', 'dossiers du système'], ['#include "main.h"', "dossier du projet d'abord"]], hot: [1] }],
  r`Quelle est la différence entre [[#include <stdio.h>]] et [[#include "mylib.h"]] ?`,
  r`Les chevrons cherchent dans les dossiers système, les guillemets cherchent d'abord dans le dossier du projet`,
  [r`Les chevrons incluent le fichier une seule fois, les guillemets plusieurs fois`, r`Les guillemets sont réservés aux fichiers [[.c]]`, r`Aucune différence`],
  r`Pour les en-têtes standard ([[stdio.h]], [[stdlib.h]]), on utilise les chevrons : le préprocesseur les cherche dans les dossiers du système. Pour tes propres en-têtes, on utilise les guillemets : il cherche d'abord à côté de ton fichier. Les gardes d'inclusion ([[#ifndef]]) servent à éviter les inclusions multiples.`,
  r`<...> pour le système, "..." pour mes fichiers.`,
  r`#include <stdio.h>      /* en-tête du système */
#include "main.h"        /* mon en-tête, dans le projet */`,
  [r`C'est le rôle des gardes d'inclusion, pas des chevrons ou des guillemets.`, r`On utilise souvent des guillemets pour des fichiers [[.h]], pas pour des [[.c]].`, r`La recherche n'est pas la même : l'ordre des dossiers change.`]);

window.NEWQ = window.Q.length;
}
