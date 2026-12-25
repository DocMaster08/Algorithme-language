import {
  type Course,
  walk,
  add,
  run,
  trace,
  program,
  lines,
  series,
  table,
  same,
  note,
  loop,
  record,
  array,
  procedure,
  routine,
  branch,
  multiplication,
  grade,
  linked,
  stack,
  type Text,
} from "./kit.js";
export function extend(p: Course) {
  add(
    p,
    "facLifo",
    ["Edit on both sides of a cursor", "Éditer des deux côtés du curseur"],
    [
      "Use two stacks G and D, each shown from bottom to top. The tops touch the cursor. Moving left pops G onto D. Display G in storage order, then the cursor, then D in reverse.",
      "Utilise deux piles G et D affichées du fond au sommet. Les sommets touchent le curseur. Aller à gauche dépile G vers D. Affiche G dans l’ordre de stockage, le curseur puis D en sens inverse.",
    ],
    [
      walk(
        ["Follow the two tops", "Suivre les deux sommets"],
        [same("G"), same("D"), ["Text", "Texte"]],
        [
          same("ABC"),
          ["A B C", "∅", "ABC_"],
          ["Push each letter onto G.", "Empile chaque lettre dans G."],
        ],
        [same("<"), ["A B", "C", "AB_C"], ["C moves to D.", "C passe dans D."]],
        [
          same("<"),
          ["A", "C B", "A_BC"],
          [
            "B is now on top of D, just after the cursor.",
            "B est au sommet de D, juste après le curseur.",
          ],
        ],
        [
          same("X"),
          ["A X", "C B", "AX_BC"],
          [
            "An insertion changes G only.",
            "Une insertion modifie uniquement G.",
          ],
        ],
        [
          same("!"),
          ["A X", "C", "AX_C"],
          [
            "Delete the next character from D.",
            "Retire de D le caractère suivant.",
          ],
        ],
        [
          same(">"),
          ["A X C", "∅", "AXC_"],
          [
            "Move the next character back onto G.",
            "Transfère le caractère suivant vers G.",
          ],
        ],
      ),
      table(
        [
          ["Command", "Commande"],
          ["Effect", "Effet"],
        ],
        ["^", ["Move left until G is empty", "Aller à gauche jusqu’à vider G"]],
        [
          "?c",
          [
            "Move right through the first c or to the end",
            "Avancer après le premier c ou jusqu’à la fin",
          ],
        ],
        ["#", ["Pop G if possible", "Dépiler G si possible"]],
        ["%", ["Clear the text already typed", "Effacer le texte saisi"]],
        [
          "$",
          [
            "Stop without storing the marker",
            "Arrêter sans stocker le marqueur",
          ],
        ],
      ),
      note(
        "The cursor challenge adds ^ and ?c. In the separate backspace challenge, AB#C%DE$ leaves DE. Clearing an array stack resets its top. Clearing a linked stack must also release its nodes.",
        "Le défi du curseur ajoute ^ et ?c. Dans le défi d’effacement distinct, AB#C%DE$ laisse DE. Vider une pile sur tableau réinitialise son sommet. Vider une pile chaînée exige aussi de libérer ses maillons.",
      ),
    ],
    [
      "A movement transfers exactly one letter if the source stack is nonempty.",
      "Un déplacement transfère exactement une lettre si la pile source est non vide.",
    ],
    [
      "g and d are counts. Push at count+1 and read the old top before decrementing.",
      "g et d sont des effectifs. Empile à la position suivante et lis le sommet avant de décrémenter.",
    ],
    (r) =>
      run(
        [
          `Complete the two-stack editor. Input contains letters, < and > for left and right, ${r ? "# to erase immediately before" : "! to erase immediately after"} the cursor and a final $ (≤ 40 characters). Ignore impossible actions. The caller prints _ at the cursor.`,
          `Complète l’éditeur à deux piles. La ligne contient des lettres, < et > pour gauche et droite, ${r ? "# pour effacer juste avant" : "! pour effacer juste après"} le curseur et un $ final (40 caractères maximum). Ignore les actions impossibles. Le cadre place _ au curseur.`,
        ],
        program(
          "gauche,droite : Tableau[1..40] de Caractère\ng,d,i : Entier\nch,s : Chaine\nc : Caractère",
          `Lire(ch)
g ← 0
d ← 0
□
s ← ""
Pour i de 1 à g Faire
 s ← s+gauche[i]
FinPour
s ← s+"_"
TantQue d>0 Faire
 s ← s+droite[d]
 d ← d-1
FinTQ
Écrire(s)`,
        ),
        `Pour i de 1 à Long(ch)-1 Faire
 c ← ch[i]
 Si c='<' Alors
  Si g>0 Alors
   d ← d+1
   droite[d] ← gauche[g]
   g ← g-1
  FinSi
 Sinon
  Si c='>' Alors
   Si d>0 Alors
    g ← g+1
    gauche[g] ← droite[d]
    d ← d-1
   FinSi
  Sinon
   Si c='${r ? "#" : "!"}' Alors
    Si ${r ? "g" : "d"}>0 Alors
     ${r ? "g ← g-1" : "d ← d-1"}
    FinSi
   Sinon
    g ← g+1
    gauche[g] ← c
   FinSi
  FinSi
 FinSi
FinPour`,
        [
          "ABC<<X!$",
          "$",
          "<>!$",
          "A<B>C$",
          "ABC<!!$",
          "AB<<>!Z$",
          "BANANE<<<$",
        ].map((raw) => {
          const s = r ? raw.replaceAll("!", "#") : raw;
          const left: string[] = [],
            right: string[] = [];
          for (const c of s.slice(0, -1)) {
            if (c === "<") {
              if (left.length) right.push(left.pop()!);
            } else if (c === ">") {
              if (right.length) left.push(right.pop()!);
            } else if (c === "!") right.pop();
            else if (c === "#") left.pop();
            else left.push(c);
          }
          return [s, left.join("") + "_" + right.reverse().join("")];
        }),
        [array, loop, branch],
        [
          "The newest letter on D is the first letter after the cursor. A transfer preserves the text, whereas deletion reduces its length by one.",
          "La dernière lettre empilée dans D est la première après le curseur. Un transfert conserve le texte tandis qu’une suppression réduit sa longueur de un.",
        ],
      ),
  );
  add(
    p,
    "facStackWords",
    ["Reject malformed mirrors", "Refuser les miroirs mal formés"],
    [
      "A valid separator occurs exactly once. The second half must consume the whole stack without an extra pop. For an ordinary palindrome there is no separator, so skip just the middle character of an odd word.",
      "Un séparateur valide apparaît exactement une fois. La seconde moitié doit vider la pile sans retrait supplémentaire. Pour un palindrome ordinaire sans séparateur, saute uniquement le caractère central d’un mot impair.",
    ],
    [
      table(
        [
          ["Word", "Mot"],
          ["Decision", "Décision"],
          ["Reason", "Raison"],
        ],
        ["*", "Vrai", ["Two empty halves", "Deux moitiés vides"]],
        ["ab2c*c2ba", "Vrai", ["Reverse order", "Ordre inverse"]],
        ["AA*AA*", "Faux", ["Two stars", "Deux étoiles"]],
        ["AB*A", "Faux", ["Wrong top", "Mauvais sommet"]],
        ["AA*A", "Faux", ["One letter remains", "Une lettre reste"]],
      ),
    ],
    [
      "Remember whether the separator has appeared.",
      "Mémorise si le séparateur est apparu.",
    ],
    [
      "Check the count before reading the top. At the end require one star and an empty stack.",
      "Teste la taille avant de lire le sommet. À la fin exige une étoile et une pile vide.",
    ],
    (r) =>
      run(
        [
          `Use P as a character stack. Read 1–50 letters and stars. Print Vrai only for S*reverse(S)${r ? " with nonempty S" : " allowing empty S"}. Respect case.`,
          `Utilise P comme pile de caractères. Lis de 1 à 50 lettres et étoiles. Affiche Vrai uniquement pour S*inverse(S)${r ? " avec S non vide" : " en autorisant S vide"}. Respecte la casse.`,
        ],
        program(
          "P : Tableau[1..50] de Caractère\nch : Chaine\ni,k : Entier\nvu,ok : Booléen",
          "Lire(ch)\n□",
        ),
        `k ← 0
vu ← Faux
ok ← Vrai
Pour i de 1 à Long(ch) Faire
 Si ch[i]='*' Alors
  ok ← ok ET Non vu${r ? " ET (k>0)" : ""}
  vu ← Vrai
 Sinon
  Si Non vu Alors
   k ← k+1
   P[k] ← ch[i]
  Sinon
   Si k=0 Alors
    ok ← Faux
   Sinon
    ok ← ok ET (P[k]=ch[i])
    k ← k-1
   FinSi
  FinSi
 FinSi
FinPour
Écrire(ok ET vu ET (k=0))`,
        [
          "ABC*CBA",
          "*",
          "a*A",
          "ABA",
          "aa**aa",
          "aa*a",
          "*B",
          "ab*ba",
          "a*b",
          "ZZ*ZZZ",
          "A*A",
        ].map((s) => {
          const [a, b, ...rest] = s.split("*");
          return [
            s,
            !rest.length &&
            (!r || a!.length > 0) &&
            [...a!].reverse().join("") === b
              ? "Vrai"
              : "Faux",
          ];
        }),
        [array, stack, branch],
        [
          "The star switches from pushing to matching. A missing star, repeated star or unmatched letter invalidates the whole line.",
          "L’étoile fait passer de l’empilement à la comparaison. Une étoile absente ou répétée ou une lettre sans partenaire invalide toute la ligne.",
        ],
      ),
  );
  add(
    p,
    "facPostfix",
    ["When should an operator leave?", "Quand dépiler un opérateur ?"],
    [
      "Read whole numbers as tokens. Before pushing a left-associative operator, emit the operators of higher or equal precedence at the top. Stop at an opening parenthesis. A closing parenthesis empties only that group.",
      "Lis chaque nombre comme une unité. Avant d’empiler un opérateur associatif à gauche, émets les opérateurs de priorité supérieure ou égale au sommet. Arrête-toi à une parenthèse ouvrante. Une fermante vide uniquement son groupe.",
    ],
    [
      walk(
        ["Convert 3*7+2*(22-18)", "Convertir 3*7+2*(22-18)"],
        [
          ["Operators", "Opérateurs"],
          ["Output", "Sortie"],
        ],
        [
          same("3 * 7"),
          ["*", "3 7"],
          [
            "Operands go straight to the output.",
            "Les opérandes vont directement en sortie.",
          ],
        ],
        [
          same("+"),
          ["+", "3 7 *"],
          [
            "Multiplication has priority over addition.",
            "La multiplication est prioritaire sur l’addition.",
          ],
        ],
        [
          same("2 * ("),
          ["+ * (", "3 7 * 2"],
          [
            "The left parenthesis protects the earlier operators.",
            "La parenthèse ouvrante protège les opérateurs précédents.",
          ],
        ],
        [
          same("22 - 18"),
          ["+ * ( -", "3 7 * 2 22 18"],
          [
            "22 stays a single operand. The minus belongs to the group.",
            "22 reste un seul opérande. Le signe moins appartient au groupe.",
          ],
        ],
        [
          same(")"),
          ["+ *", "3 7 * 2 22 18 -"],
          [
            "Output the minus. Discard the opening parenthesis.",
            "Émets le signe moins. Retire la parenthèse ouvrante.",
          ],
        ],
        [
          ["End", "Fin"],
          ["∅", "3 7 * 2 22 18 - * +"],
          [
            "Pop * then +. Evaluation gives 21 + 2 × 4 = 29.",
            "Dépile * puis +. L’évaluation donne 21 + 2 × 4 = 29.",
          ],
        ],
      ),
      note(
        "In postfix, read from the left and pop the right operand first. In prefix, read from the right and pop the left operand first. Subtraction shows why this matters.",
        "En postfixé, pars de gauche et dépile l’opérande droit en premier. En préfixé, pars de droite et dépile l’opérande gauche en premier. La soustraction révèle l’importance de cet ordre.",
      ),
    ],
    [
      "Numbers keep their relative order.",
      "Les nombres gardent leur ordre relatif.",
    ],
    [
      "Finish the group, then pop equal priorities before pushing the next operator.",
      "Termine le groupe puis dépile les priorités égales avant le prochain empilement.",
    ],
    (r) =>
      trace(
        [
          "Write the postfix and prefix forms with one space between tokens using ASCII operators. Evaluate the expression.",
          "Écris les formes postfixée et préfixée avec une espace entre unités et des opérateurs ASCII. Évalue l’expression.",
        ],
        r ? "24/(5-1)*2" : "14-2*(5-1)-3",
        [
          [
            ["Postfix", "Postfixée"],
            r ? "24 5 1 - / 2 *" : "14 2 5 1 - * - 3 -",
            [
              "Write each operator after both its operands. Keep multi-digit numbers together.",
              "Place chaque opérateur après ses deux opérandes. Ne sépare pas les chiffres d’un même nombre.",
            ],
          ],
          [
            ["Prefix", "Préfixée"],
            r ? "* / 24 - 5 1 2" : "- - 14 * 2 - 5 1 3",
            [
              "Start with the last operation, then give its left and right expressions.",
              "Commence par la dernière opération puis donne les expressions gauche et droite.",
            ],
          ],
          [
            ["Result", "Résultat"],
            r ? 12 : 3,
            [
              "Resolve the parentheses first. Equal priorities here run from left to right.",
              "Traite les parenthèses en premier. Ici les priorités égales se traitent de gauche à droite.",
            ],
          ],
        ],
        [
          "The group gives 4. Multiplication and division share a priority. Process equal priorities from left to right.",
          "Le groupe donne 4. Multiplication et division ont la même priorité. Traite les priorités égales de gauche à droite.",
        ],
      ),
  );

  add(
    p,
    "facFifo",
    ["Inspect and remove independently", "Distinguer consultation et retrait"],
    [
      "A queue needs access to its oldest element and its newest one. Looking at either endpoint leaves the queue intact. Removing the only cell must reset both endpoints before another arrival.",
      "Une file donne accès au plus ancien élément et au plus récent. Consulter une extrémité laisse la file intacte. Retirer l’unique cellule doit réinitialiser les deux extrémités avant la prochaine arrivée.",
    ],
    [
      walk(
        ["Empty, refill, inspect", "Vider, remplir et consulter"],
        [same("Tete"), same("Queue"), ["Pending", "En attente"]],
        [
          same("Enfiler(4)"),
          ["A", "A", "4"],
          ["A is the only node.", "A est le seul maillon."],
        ],
        [
          same("Extraire() → 4"),
          ["Nil", "Nil", "∅"],
          [
            "Save the value, clear both links and free A.",
            "Garde la valeur, vide les deux liens et libère A.",
          ],
        ],
        [
          same("Enfiler(7) · Enfiler(3)"),
          ["B", "C", "7 → 3"],
          [
            "B is oldest. C is newest.",
            "B est le plus ancien. C est le plus récent.",
          ],
        ],
        [
          same("Avant() → 7"),
          ["B", "C", "7 → 3"],
          [
            "Inspection consumes no ticket.",
            "La consultation ne consomme aucun ticket.",
          ],
        ],
        [
          same("Extraire() → 7"),
          ["C", "C", "3"],
          [
            "The last remaining ticket has both roles.",
            "L’unique ticket restant occupe les deux rôles.",
          ],
        ],
      ),
    ],
    [
      "Handle Nil before accessing the value.",
      "Traite Nil avant de consulter la valeur.",
    ],
    [
      "For a removal, save the address, advance Tete, clear Queue if necessary, then free the saved cell.",
      "Pour un retrait, garde l’adresse, avance Tete, efface Queue si nécessaire puis libère la cellule conservée.",
    ],
    (r) =>
      run(
        [
          `Write procedure Servir(Var f : FileTickets, retirer : Booléen). If empty print VIDE. If retirer, print and remove the oldest ticket. Otherwise print the ${r ? "newest" : "oldest"} without removing it. The caller uses positives for arrivals, 0 for removal and −1 for inspection.`,
          `Écris la procédure Servir(Var f : FileTickets, retirer : Booléen). Si la file est vide affiche VIDE. Si retirer est vrai, affiche et retire le plus ancien ticket. Sinon affiche le plus ${r ? "récent" : "ancien"} sans le retirer. Le cadre utilise les positifs pour les arrivées, 0 pour le retrait et −1 pour la consultation.`,
        ],
        `Algorithme Guichet
Types
 Cellule = Structure
  v : Entier
  Suiv : ^Cellule
 FinStructure
 Liste = ^Cellule
 FileTickets = Structure
  Tete,Queue : Liste
 FinStructure
Var f : FileTickets
 i,n,x : Entier
 p : Liste
□
Début
 f.Tete ← Nil
 f.Queue ← Nil
 Lire(n)
 Pour i de 1 à n Faire
  Lire(x)
  Si x>0 Alors
   Allouer(p)
   p^.v ← x
   p^.Suiv ← Nil
   Si f.Queue=Nil Alors
    f.Tete ← p
   Sinon
    f.Queue^.Suiv ← p
   FinSi
   f.Queue ← p
  Sinon
   Servir(f,x=0)
  FinSi
 FinPour
 TantQue f.Tete # Nil Faire
  p ← f.Tete
  f.Tete ← p^.Suiv
  Libérer(p)
 FinTQ
Fin`,
        `Procédure Servir(Var f : FileTickets, retirer : Booléen)
Var q : Liste
Début
 Si f.Tete=Nil Alors
  Écrire("VIDE")
 Sinon
  Si retirer Alors
   q ← f.Tete
   Écrire(q^.v)
   f.Tete ← q^.Suiv
   Si f.Tete=Nil Alors
    f.Queue ← Nil
   FinSi
   Libérer(q)
  Sinon
   Écrire(f.${r ? "Queue" : "Tete"}^.v)
  FinSi
 FinSi
Fin`,
        [
          [4, 0, 7, 3, -1, 0],
          [0, -1],
          [2, -1, -1, 0, -1],
          [6, 6, 8, 0, 0, -1, 0, 9, 0],
          [1, 2, 3, -1, 0, 0],
        ].map((cmd) => {
          const queue: number[] = [],
            out: (number | string)[] = [];
          for (const x of cmd) {
            if (x > 0) queue.push(x);
            else
              out.push(
                (x === 0 ? queue.shift() : queue.at(r ? -1 : 0)) ?? "VIDE",
              );
          }
          return [lines([cmd.length, ...cmd]), lines(out)];
        }),
        [
          procedure,
          linked,
          grade(
            "Free each removed cell and leave pending cells for cleanup",
            "Libérer chaque retrait et laisser les autres cellules au nettoyage",
            (runs) => runs.every((x) => x.allocations === x.releases),
          ),
        ],
        [
          "Inspecting follows an address without changing it. A removal advances the head and frees exactly one cell when available.",
          "Consulter suit une adresse sans la modifier. Un retrait avance la tête et libère exactement une cellule si possible.",
        ],
        "routine",
      ),
  );
  add(
    p,
    "facIndices",
    ["Use a free list", "Gérer les cases libres"],
    [
      "An array slot number can replace an address. Chain the occupied slots from Tete and the unused ones from Libre. Zero ends either chain. A full array has Libre = 0 even though the last occupied link is also zero.",
      "Un numéro de case remplace une adresse. Chaîne les cases occupées depuis Tete et les autres depuis Libre. Zéro termine chaque chaîne. Dans un tableau plein Libre vaut zéro, tout comme le dernier lien occupé.",
    ],
    [
      walk(
        ["Reuse slot 2", "Réutiliser la case 2"],
        [
          ["Occupied", "Occupées"],
          ["Free", "Libres"],
          ["Values", "Valeurs"],
        ],
        [
          same("Tete = 2 · Libre = 3"),
          ["2 → 1 → 0", "3 → 0", "A B"],
          [
            "Indices describe the order. The letters are the stored values.",
            "Les indices indiquent l’ordre. Les lettres sont les valeurs stockées.",
          ],
        ],
        [
          ["Remove A", "Retirer A"],
          ["1 → 0", "2 → 3 → 0", "B"],
          [
            "Save the successor before linking slot 2 to the free list.",
            "Sauvegarde le suivant avant de rattacher la case 2 aux cases libres.",
          ],
        ],
        [
          ["Push C", "Empiler C"],
          ["2 → 1 → 0", "3 → 0", "C B"],
          [
            "Take the first free index and link it ahead of the old head.",
            "Prends le premier indice libre et relie-le à l’ancienne tête.",
          ],
        ],
        [
          ["Push D", "Empiler D"],
          ["3 → 2 → 1 → 0", "0", "D C B"],
          [
            "All three slots are occupied. Reject another push.",
            "Les trois cases sont occupées. Refuse tout ajout supplémentaire.",
          ],
        ],
      ),
      note(
        "A fixed table has a known capacity. A linked stack also needs memory, but there is no fixed last slot in its representation.",
        "Un tableau fixe a une capacité connue. Une pile chaînée a aussi besoin de mémoire mais sa représentation ne fixe pas de dernière case.",
      ),
    ],
    [
      "Use Tete and Libre as two separate heads.",
      "Utilise Tete et Libre comme deux têtes distinctes.",
    ],
    [
      "Save the current index. Advance the source chain first, then connect the saved slot to the destination.",
      "Conserve l’indice courant. Avance d’abord la chaîne source puis relie la case conservée à la destination.",
    ],
    (r) =>
      run(
        [
          `Implement a three-slot stack with Tete and Libre. Read n commands (1–12). Positive values push. Zero pops. Ignore impossible actions. Print ${r ? "the number of rejected actions" : "the final number of occupied slots"}. The caller prints the stack top first, then FIN and the free indices.`,
          `Réalise une pile de trois cases avec Tete et Libre. Lis n commandes (1 à 12). Un positif empile, zéro dépile. Ignore les actions impossibles. Affiche ${r ? "le nombre de refus" : "le nombre final de cases occupées"}. Le cadre affiche ensuite la pile depuis le sommet puis FIN et les indices libres.`,
        ],
        `Algorithme Cases
Types Cellule = Structure
 v,Suiv : Entier
FinStructure
Var T : Tableau[1..3] de Cellule
 Tete,Libre,i,n,x,k,j : Entier
Début
 Tete ← 0
 Libre ← 1
 T[1].Suiv ← 2
 T[2].Suiv ← 3
 T[3].Suiv ← 0
 Lire(n)
 □
 i ← Tete
 TantQue i # 0 Faire
  Écrire(T[i].v)
  i ← T[i].Suiv
 FinTQ
 Écrire("FIN")
 i ← Libre
 TantQue i # 0 Faire
  Écrire(i)
  i ← T[i].Suiv
 FinTQ
Fin`,
        `k ← 0
Pour i de 1 à n Faire
 Lire(x)
 Si (x>0) ET (Libre # 0) Alors
  j ← Libre
  Libre ← T[j].Suiv
  T[j].v ← x
  T[j].Suiv ← Tete
  Tete ← j${r ? "" : "\n  k ← k+1"}
 Sinon
  Si (x=0) ET (Tete # 0) Alors
   j ← Tete
   Tete ← T[j].Suiv
   T[j].Suiv ← Libre
   Libre ← j${r ? "\n  Sinon\n   k ← k+1" : "\n   k ← k-1"}
  FinSi
 FinSi
FinPour
Écrire(k)`,
        [
          [4, 8, 0, 6],
          [0],
          [7, 9, 2, 1, 0, 0],
          [1, 2, 3],
          [5, 0, 0, 8, 3, 0, 1, 5, 4],
        ].map((cmd) => {
          const a: number[] = [];
          let bad = 0;
          for (const x of cmd) {
            if (x === 0 && a.length) a.pop();
            else if (x > 0 && a.length < 3) a.push(x);
            else bad++;
          }
          return [
            lines([cmd.length, ...cmd]),
            lines([
              r ? bad : a.length,
              ...[...a].reverse(),
              "FIN",
              ...series(3 - a.length, a.length + 1),
            ]),
          ];
        }),
        [loop, branch, record, array],
        [
          "Moving an index between the two chains reuses a slot without moving the other records. Each operation takes constant time.",
          "Transférer un indice entre les deux chaînes réutilise une case sans déplacer les autres fiches. Chaque opération prend un temps constant.",
        ],
      ),
  );
}
