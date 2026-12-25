import {
  recurse,
  sort,
  loop,
  textFile,
  binaryFile,
  matrix,
  procedure,
  feature,
  type Criterion,
} from "@algo/grading";
export const criteria: Partial<Record<PageId, Criterion[]>> = {
  calls: [recurse],
  facRows: [procedure, matrix],
  facEuclid: [
    feature(
      "Read and order the caller’s values",
      "Lire et ordonner les valeurs de l’appelant",
      "ref:lecture:1",
      "ref:lecture:2",
      "ref:maximum:1",
      "ref:maximum:2",
    ),
    feature(
      "Use Euclidean remainders and successive multiples",
      "Utiliser les restes d’Euclide et les multiples successifs",
      "reduce:pgcd",
      "loop:ppcm",
      "fn:ppcm",
      "proc:affichage",
    ),
  ],
  shellGap: [
    sort,
    feature("Reduce the gap with DIV", "Réduire le pas avec DIV", "DIV"),
  ],
  insertKey: [sort],
  fileRanking: [binaryFile],
  factorFile: [textFile],
  rectangles: [loop],
  optimize: [loop],
};
import type { Text } from "../../course.js";
import { bacPrograms } from "../bac/programs.js";
import type { PageId } from "./curriculum.js";

export type Workshop = {
  task: Text;
  hint: Text;
  frame: string;
  answer: string;
  tests: [string, string][];
  edition?: "university";
};
function extract(source: string, start: string, end: string) {
  const i = source.indexOf(start),
    j = source.indexOf(end, i + 1);
  if (i < 0 || j < i) throw Error("Invalid workshop boundary");
  return {
    frame: source.slice(0, i) + "□\n" + source.slice(j),
    answer: source.slice(i, j).trimEnd(),
  };
}
const sortCases: [string, string][] = [
  [7, 3, 7, 1, 2, 9],
  [-1, 2, -4, 2, 1, 0, 6, 3, 8, 9],
  [5],
  [2, 1],
  [0, 0, 0, 0, 0],
].map((a) => [[a.length, ...a].join("\n"), a.sort((a, b) => a - b).join("\n")]);
const interval = `Algorithme Intervalle
var
  p,q,i,d,x: entier
  ligne: chaîne
  F: fichier texte
Début
  Lire(p,q)
  □
  Ouvrir("decomp.txt",F,"r")
  Tant que Non Fin_fichier(F) Faire
    Lire_ligne(F,ligne)
    Écrire(ligne)
  Fin Tant que
  Fermer(F)
Fin`;
export const workshops: Partial<Record<PageId, Workshop>> = {
  calls: {
    task: [
      "Write a complete recursive function Som(n: entier): entier to sum 1 through n. Include the header and handle zero.",
      "Écris la fonction récursive complète Som(n: entier): entier qui additionne les entiers de 1 à n. Inclus l’en-tête et traite zéro.",
    ],
    hint: [
      "At zero return the empty sum. Otherwise keep n for the return from Som(n−1).",
      "À zéro, renvoie la somme vide. Sinon conserve n en attendant le retour de Som(n−1).",
    ],
    ...extract(bacPrograms.calls, "Fonction Som", "Algorithme Appels"),
    tests: [
      ["0", "0"],
      ["6", "21"],
      ["1", "1"],
      ["13", "91"],
    ],
  },
  insertKey: {
    task: [
      "Sort the entire array by insertion. The first cell already forms a sorted prefix.",
      "Trie le tableau entier par insertion. La première case forme déjà une partie triée.",
    ],
    hint: [
      "Save T[i] before shifting its larger neighbours one cell to the right.",
      "Sauvegarde T[i] avant de décaler ses voisins plus grands d’une case à droite.",
    ],
    ...extract(bacPrograms.insertKey, "  p ← 1", "  Pour i de 0 à n-1 Faire"),
    tests: sortCases,
  },
  shellGap: {
    task: [
      "Write the complete Shell sort. Grow p by 3p+1, then insert at decreasing gaps down to 1.",
      "Écris le tri de Shell complet. Fais croître p par 3p+1 puis insère à pas décroissants jusqu’à 1.",
    ],
    hint: [
      "Divide p by 3 before the pass. Check j ≥ p before reading T[j−p].",
      "Divise p par 3 avant la passe. Vérifie j ≥ p avant de lire T[j−p].",
    ],
    ...extract(bacPrograms.shellGap, "  p ← 1", "  Pour i de 0 à n-1 Faire"),
    tests: sortCases,
  },
  fileRanking: {
    task: [
      "Sort the records by descending average, preserving the order of ties. Rewrite every record to classe.dat. The reader prints each stored record and repeats the name for marks of at least 15.",
      "Trie les fiches par moyenne décroissante, en conservant l’ordre des ex æquo. Réécris chaque fiche dans classe.dat. La lecture affiche chaque fiche puis répète le nom si la moyenne atteint 15.",
    ],
    hint: [
      "Save a whole Fiche in v. Move only strictly lower marks, then open the file in wb mode.",
      "Conserve une fiche entière dans v. Décale seulement les moyennes inférieures, puis ouvre le fichier en mode wb.",
    ],
    ...extract(
      bacPrograms.fileRanking.replace(
        "    Si v.mg >= 15 Alors",
        "    Écrire(v.nom,v.mg)\n    Si v.mg >= 15 Alors",
      ),
      "  Pour i de 1 à n-1 Faire",
      '  Ouvrir("classe.dat", F, "rb")',
    ),
    tests: [
      [
        "4\nNoa\n15\nSami\n16\nLina\n15\nAli\n13",
        "Sami 16\nSami\nNoa 15\nNoa\nLina 15\nLina\nAli 13",
      ],
      [
        "3\nAya\n16\nSalma\n17\nRim\n18",
        "Rim 18\nRim\nSalma 17\nSalma\nAya 16\nAya",
      ],
      ["1\nTom\n14", "Tom 14"],
    ],
  },
  factorFile: {
    task: [
      "Write decomp.txt for 10 < p < q < 100000. First write p and q separated by one space. Then write one line per integer, including both endpoints, as in 12=2.2.3. The program reads the file back for you.",
      "Crée decomp.txt pour 10 < p < q < 100000. Écris p et q séparés par une espace sur la première ligne. Puis écris une ligne par entier, bornes incluses, par exemple 12=2.2.3. Le programme relit le fichier pour toi.",
    ],
    hint: [
      "Divide a copy of i. Append a dot only if another factor remains.",
      "Divise une copie de i. Ajoute un point seulement s’il reste un facteur.",
    ],
    frame: interval,
    answer: `Ouvrir("decomp.txt",F,"w")
Écrire_nl(F,ConvCh(p)+" "+ConvCh(q))
Pour i de p à q Faire
  x ← i
  d ← 2
  ligne ← ConvCh(i)+"="
  Tant que x > 1 Faire
    Si x MOD d = 0 Alors
      ligne ← ligne+ConvCh(d)
      x ← x DIV d
      Si x > 1 Alors
        ligne ← ligne+"."
      Fin Si
    Sinon
      d ← d+1
    Fin Si
  Fin Tant que
  Écrire_nl(F,ligne)
Fin Pour
Fermer(F)`,
    tests: [
      ["11\n13", "11 13\n11=11\n12=2.2.3\n13=13"],
      ["34\n36", "34 36\n34=2.17\n35=5.7\n36=2.2.3.3"],
      ["48\n49", "48 49\n48=2.2.2.2.3\n49=7.7"],
    ],
  },
  rectangles: {
    task: [
      "Read endpoints a and b with 0 ≤ a < b and n positive strips. Sum left rectangles for 1/(1+x²) in s. The program displays thousandths.",
      "Pour 0 ≤ a < b et n bandes, cumule dans s les rectangles à gauche de 1/(1+x²). Le programme affiche le résultat en millièmes.",
    ],
    hint: [
      "Use x = a+i×h for i from 0 to n−1. The final left edge is b−h.",
      "Prends x = a+i×h pour i de 0 à n−1. Le dernier bord gauche est b−h.",
    ],
    frame:
      "Algorithme Aire\nvar\na,b,h,x,s: réel\nn,i: entier\nDébut\nLire(a,b)\nLire(n)\n□\nÉcrire(Arrondi(1000*s))\nFin",
    answer:
      "h ← (b-a)/n\ns ← 0\nPour i de 0 à n-1 Faire\n  x ← a+i*h\n  s ← s+h/(1+x*x)\nFin Pour",
    tests: [
      [0, 2, 2],
      [1, 3, 4],
      [0, 1, 8],
      [2, 4, 1],
    ].map((a) => {
      const [lo, hi, n] = a as [number, number, number];
      const h = (hi - lo) / n;
      return [
        a.join("\n"),
        String(
          Math.round(
            1000 *
              Array.from(
                { length: n },
                (_, i) => h / (1 + (lo + i * h) ** 2),
              ).reduce((x, y) => x + y, 0),
          ),
        ),
      ];
    }),
  },
  optimize: {
    task: [
      "For a perimeter P in metres, try every positive whole-centimetre side x with y = P/2−2x > 0. Store in best the integer number of centimetres giving the greatest area.",
      "Pour un périmètre P en mètres, teste chaque côté x en centimètres entiers positifs avec y = P/2−2x > 0. Mémorise dans best le nombre entier de centimètres donnant l’aire maximale.",
    ],
    hint: [
      "Use x = i/100 in metres. Compare x×y + √3 × x²/2 before rounding.",
      "Avec x = i/100 en mètres, compare x×y + √3 × x²/2 avant tout arrondi.",
    ],
    frame:
      "Algorithme Plaque\nvar\np,i,best: entier\nx,y,s,maxi: réel\nDébut\nLire(p)\n□\nÉcrire(best)\nFin",
    answer: `maxi ← 0
best ← 0
Pour i de 1 à 25*p-1 Faire
  x ← i/100
  y ← p/2-2*x
  s ← x*y+RacineCarré(3)*x*x/2
  Si s > maxi Alors
    maxi ← s
    best ← i
  Fin Si
Fin Pour`,
    tests: [
      ["2", "44"],
      ["1", "22"],
      ["4", "88"],
      ["10", "220"],
    ],
  },
  facEuclid: {
    edition: "university",
    task: [
      "Implement five routines. Lecture reads two integers, repeating each nonpositive input. Maximum puts the larger first. Both procedures change both parameters with Var. PGCD uses Euclid and PPCM tests successive multiples of the larger number. Affichage prints its two arguments on separate lines. The caller checks the ordered pair first.",
      "Écris cinq modules. Lecture lit deux entiers en répétant chaque saisie non positive. Maximum place le plus grand en premier. Les deux procédures utilisent deux paramètres Var. PGCD applique Euclide et PPCM teste les multiples successifs du plus grand. Affichage écrit ses deux arguments sur deux lignes. Le cadre vérifie d’abord le couple ordonné.",
    ],
    hint: [
      "Save the remainder before overwriting a. Keep the step fixed when looking for the first common multiple.",
      "Garde le reste avant d’écraser a. Conserve un pas fixe pour chercher le premier multiple commun.",
    ],
    frame: `Algorithme Contrat
Var x,y,d,m : Entier
□
Début
 Lecture(x,y)
 Maximum(x,y)
 Affichage(x,y)
 d ← PGCD(x,y)
 m ← PPCM(x,y)
 Affichage(d,m)
Fin`,
    answer: `Procédure Lecture(Var a,b : Entier)
Début
 Répéter
  Lire(a)
 Jusqu'à a>0
 Répéter
  Lire(b)
 Jusqu'à b>0
Fin
Procédure Maximum(Var a,b : Entier)
Var t : Entier
Début
 Si a<b Alors
  t ← a
  a ← b
  b ← t
 FinSi
Fin
Fonction PGCD(a,b : Entier) : Entier
Var r : Entier
Début
 TantQue b # 0 Faire
  r ← a MOD b
  a ← b
  b ← r
 FinTQ
 PGCD ← a
Fin
Fonction PPCM(a,b : Entier) : Entier
Var c : Entier
Début
 c ← a
 TantQue c MOD b # 0 Faire
  c ← c+a
 FinTQ
 PPCM ← c
Fin
Procédure Affichage(a,b : Entier)
Début
 Écrire(a)
 Écrire(b)
Fin`,
    tests: [
      ["12\n18", "18\n12\n6\n36"],
      ["0\n-2\n7\n0\n7", "7\n7\n7\n7"],
      ["36\n16", "36\n16\n4\n144"],
      ["3\n8", "8\n3\n1\n24"],
    ],
  },
  facRows: {
    edition: "university",
    task: [
      "Write the entire procedure AfficherLigne(M : Grille, i : Entier) to display the three values of row i, one per line.",
      "Écris la procédure complète AfficherLigne(M : Grille, i : Entier) qui affiche les trois valeurs de la ligne i, une par ligne.",
    ],
    hint: [
      "Keep i fixed. Declare a local column index j and start it at 1.",
      "Garde i fixe. Déclare un indice de colonne local j et commence à 1.",
    ],
    frame: `Algorithme TableauNotes
Types Grille = Tableau[1..2,1..3] de Entier
Var T : Grille
    r,c,k : Entier
□
Début
  Pour r de 1 à 2 Faire
    Pour c de 1 à 3 Faire
      Lire(T[r,c])
    FinPour
  FinPour
  Lire(k)
  AfficherLigne(T,k)
Fin`,
    answer: `Procédure AfficherLigne(M : Grille, i : Entier)
Var j : Entier
Début
  Pour j de 1 à 3 Faire
    Écrire(M[i,j])
  FinPour
Fin`,
    tests: [
      ["1\n5\n3\n4\n2\n6\n2", "4\n2\n6"],
      ["5\n0\n-1\n2\n2\n2\n1", "5\n0\n-1"],
    ],
  },
};
