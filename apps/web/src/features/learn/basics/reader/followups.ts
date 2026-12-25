import { local, t } from "../../journal.js";
import type { Text } from "../../course.js";
import { projectSteps, type ProjectId } from "../projects.js";
import { listing, esc } from "./blocks.js";
import { ticketHelp, ticketRetryCases } from "./ticket.js";
import { durationHelp, durationRetryCases } from "./duration.js";
import { fact } from "./routines.js";
export interface FollowUp {
  title: Text;
  prompt: Text;
  tests: [string, string][];
  help: (retry: boolean, passed: boolean) => string;
}
interface Worked {
  source: string;
  declarations: Text;
  explanation: Text;
  hint: Text;
  retryHints: [Text, Text];
}
export const assisted =
  (id: ProjectId, example: Worked) => (retry: boolean, passed: boolean) => {
    const [first, second] = retry
      ? example.retryHints
      : [projectSteps[id].hint, example.hint];
    return `<p>${id.startsWith("fac") ? t("Write the complete V2 algorithm with inline declarations before Début. Run an example before checking all cases.", "Écris tout l’algorithme V2 et déclare les objets dans le code avant Début. Essaie un exemple avant de vérifier tous les cas.") : t("Write the entire algorithm and fill in the TDO. Run an example before checking all cases.", "Écris tout l’algorithme et remplis le TDO. Essaie un exemple avant de vérifier tous les cas.")}</p>
 <details><summary>${t("Hint", "Indice")}</summary><p>${esc(local(first))}</p>
 <details><summary>${t("Another hint", "Autre indice")}</summary><p>${esc(local(second))}</p>
 ${!passed && !retry ? `<p>${t("Your draft will be saved. After viewing this solution you must solve a different problem for credit.", "Ton brouillon sera conservé. Après la correction, résous un autre problème pour valider le projet.")}</p><button class="plain" type="button" id="project-solution">${t("Show solution and try another", "Voir la solution et réessayer")}</button>` : ""}</details></details>
 ${passed || retry ? `<details ${passed ? "" : "open"}><summary>${t("Worked solution", "Correction")} · ${esc(local(projectSteps[id].title))}</summary><div class="book-text"><p>${esc(local(example.declarations))}</p>${listing(example.source)}<p>${esc(local(example.explanation))}</p></div></details>` : ""}`;
  };
export const solutions = {
  facPrint:
    "Algorithme Imprimante\nTypes\n  Cellule = Structure\n    Elem : Entier\n    Suiv : ^Cellule\n  Fin Structure\n  Liste = ^Cellule\n  File = Structure\n    Tete,Queue : Liste\n  FinStructure\nVar\n  f : File\n  p : Liste\n  n,i,x : Entier\nDébut\n  f.Tete ← Nil\n  f.Queue ← Nil\n  Lire(n)\n  Pour i De 1 à n Faire\n    Lire(x)\n    Si x > 0 Alors\n      Allouer(p)\n      p^.Elem ← x\n      p^.Suiv ← Nil\n      Si f.Tete = Nil Alors\n        f.Tete ← p\n      Sinon\n        f.Queue^.Suiv ← p\n      FinSi\n      f.Queue ← p\n    Sinon\n      Si f.Tete = Nil Alors\n        Écrire(-1)\n      Sinon\n        p ← f.Tete\n        Écrire(p^.Elem)\n        f.Tete ← p^.Suiv\n        Si f.Tete = Nil Alors\n          f.Queue ← Nil\n        FinSi\n        Libérer(p)\n      FinSi\n    FinSi\n  FinPour\n  TantQue f.Tete # Nil Faire\n    p ← f.Tete\n    f.Tete ← p^.Suiv\n    Libérer(p)\n  FinTQ\n  f.Queue ← Nil\nFin",
  facLength:
    "Algorithme Taille\nTypes\n  Cellule = Structure\n    Elem : Entier\n    Suiv : ^Cellule\n  Fin Structure\n  Liste = ^Cellule\nVar\n  Tete,p : Liste\n  n,i : Entier\nFonction Longueur(L : Liste) : Entier\nDébut\n  Si L = Nil Alors\n    Longueur ← 0\n  Sinon\n    Longueur ← 1 + Longueur(L^.Suiv)\n  FinSi\nFin\nProcédure Retirer(Var L : Liste)\nVar q : Liste\nDébut\n  q ← L\n  L ← q^.Suiv\n  Libérer(q)\nFin\nDébut\n  Lire(n)\n  Tete ← Nil\n  Pour i De 1 à n Faire\n    Allouer(p)\n    Lire(p^.Elem)\n    p^.Suiv ← Tete\n    Tete ← p\n  FinPour\n  Si Tete # Nil Alors\n    Retirer(Tete)\n  FinSi\n  Écrire(Longueur(Tete))\n  TantQue Tete # Nil Faire\n    Retirer(Tete)\n  FinTQ\nFin",
  facFib:
    "Algorithme Suite\nVar rang : Entier\nFonction F(n : Entier) : Entier\nDébut\n    Si n <= 1 Alors\n        Retourner 1\n    FinSi\n    F ← F(n-1)+F(n-2)\nFin\nDébut\n    Lire(rang)\n    Écrire(F(rang))\nFin",
  facPay:
    "Algorithme Personnel\nTypes\n    Employe = Structure\n        nom : Chaine\n        sal : Réel\n    Fin Structure\n    Tab = Tableau[1..50] de Employe\nVar equipe : Tab\n    n,i : Entier\nFonction Compter(T : Tab, taille : Entier) : Entier\nVar j : Entier\nDébut\n    Compter ← 0\n    Pour j de 1 à taille Faire\n        Si (T[j].sal >= 500) et (T[j].sal < 700) Alors\n            Compter ← Compter+1\n        FinSi\n    FinPour\nFin\nDébut\n    Lire(n)\n    Pour i de 1 à n Faire\n        Lire(equipe[i].nom)\n        Lire(equipe[i].sal)\n    FinPour\n    Écrire(Compter(equipe,n))\nFin",
  facMirror:
    "Algorithme Miroir\nVar ch : Chaine\n    i,n,ecarts : Entier\nDébut\n    Lire(ch)\n    n ← Long(ch)\n    ecarts ← 0\n    Pour i de 1 à n DIV 2 Faire\n        Si ch[i] # ch[n+1-i] Alors\n            ecarts ← ecarts+1\n        FinSi\n    FinPour\n    Si ecarts = 0 Alors\n        Écrire(1)\n    Sinon\n        Écrire(0)\n    FinSi\nFin",
  facPpcm:
    "Algorithme Multiples\nVar x,y,d,m : Entier\nProcédure Lecture(Var a,b : Entier)\nDébut\n    Répéter\n        Lire(a)\n    Jusqu'à a > 0\n    Répéter\n        Lire(b)\n    Jusqu'à b > 0\nFin\nFonction PGCD(a,b : Entier) : Entier\nVar r : Entier\nDébut\n    Tant que b # 0 Faire\n        r ← a MOD b\n        a ← b\n        b ← r\n    FinTantQue\n    PGCD ← a\nFin\nProcédure Maximum(Var a,b : Entier)\nVar t : Entier\nDébut\n    Si a < b Alors\n        t ← a\n        a ← b\n        b ← t\n    FinSi\nFin\nFonction PPCM(a,b : Entier) : Entier\nVar c : Entier\nDébut\n    Maximum(a,b)\n    c ← a\n    Tant que c MOD b # 0 Faire\n        c ← c+a\n    FinTantQue\n    PPCM ← c\nFin\nProcédure Affichage(a,b : Entier)\nDébut\n    Écrire(a)\n    Écrire(b)\nFin\nDébut\n    Lecture(x,y)\n    d ← PGCD(x,y)\n    m ← PPCM(x,y)\n    Affichage(d,m)\nFin",
  facMarks:
    "Algorithme Notes\nVar\n    T : Tableau[1..20] de Entier\n    i,n,total,nb : Entier\nDébut\n    Lire(n)\n    total ← 0\n    Pour i de 1 à n Faire\n        Lire(T[i])\n        total ← total + T[i]\n    FinPour\n    nb ← 0\n    Pour i de 1 à n Faire\n        Si T[i]*n > total Alors\n            nb ← nb+1\n        FinSi\n    FinPour\n    Écrire(nb)\nFin",
  areaEstimate:
    "Algorithme Aire\nDébut\n    Lire(n)\n    h ← 2/n\n    s ← 0\n    Pour i de 0 à n-1 Faire\n        x ← i*h\n        y ← (i+1)*h\n        u ← 1/(1+x*x)\n        v ← 1/(1+y*y)\n        s ← s+h*(u+v)/2\n    Fin Pour\n    Écrire(Arrondi(1000*s))\nFin",
  toBinary:
    'Algorithme Binaire\nDébut\n    Lire(n)\n    ch ← ""\n    Répéter\n        ch ← ConvCh(n MOD 2)+ch\n        n ← n DIV 2\n    Jusqu\'à n = 0\n    Écrire(ch)\nFin',
  fiboTerm:
    "Algorithme Suite\nDébut\n    Lire(n)\n    a ← 1\n    b ← 1\n    Pour i de 3 à n Faire\n        c ← a+b\n        a ← b\n        b ← c\n    Fin Pour\n    Écrire(b)\nFin",
  recursiveSum:
    "Fonction Somme(n: entier): entier\nDébut\n    Si n < 10 Alors\n        Retourner n\n    Sinon\n        Retourner n MOD 10 + Somme(n DIV 10)\n    Fin Si\nFin\n\nAlgorithme Chiffres\nDébut\n    Lire(x)\n    Écrire(Somme(x))\nFin",
  insertMark:
    "Algorithme Insertion\nDébut\n    Pour i de 0 à 3 Faire\n        Lire(T[i])\n    Fin Pour\n    Lire(v)\n    j ← 4\n    Tant que (j > 0) ET (T[j-1] > v) Faire\n        T[j] ← T[j-1]\n        j ← j-1\n    Fin Tant que\n    T[j] ← v\n    Pour i de 0 à 4 Faire\n        Écrire(T[i])\n    Fin Pour\nFin",
  honours:
    'Algorithme Mentions\nDébut\n    Ouvrir("notes.dat", f, "wb")\n    Pour i de 1 à 4 Faire\n        Lire(x)\n        Écrire(f,x)\n    Fin Pour\n    Fermer(f)\n    Ouvrir("notes.dat", f, "rb")\n    nb ← 0\n    Tant que Non Fin_fichier(f) Faire\n        Lire(f,x)\n        Si x >= 15 Alors\n            nb ← nb + 1\n        Fin Si\n    Fin Tant que\n    Fermer(f)\n    Écrire(nb)\nFin',
  diagonalSums:
    "Algorithme Diagonales\nDébut\n    Pour i de 0 à 2 Faire\n        Pour j de 0 à 2 Faire\n            Lire(M[i,j])\n        Fin Pour\n    Fin Pour\n    p ← 0\n    s ← 0\n    Pour i de 0 à 2 Faire\n        p ← p + M[i,i]\n        s ← s + M[i,2-i]\n    Fin Pour\n    Écrire(p)\n    Écrire(s)\nFin",
  lastEntry:
    'Algorithme Dernier\nDébut\n    Ouvrir("valeurs.FCH", f, "wb")\n    Lire(v)\n    Tant que v >= 0 Faire\n        Écrire(f,v)\n        Lire(v)\n    Fin Tant que\n    Fermer(f)\n    Ouvrir("valeurs.FCH", f, "rb")\n    n ← Taille_fichier(f)\n    Écrire(n)\n    Si n > 0 Alors\n        Pointer(f,n-1)\n        Lire(f,v)\n        Écrire(v)\n    Sinon\n        Écrire(-1)\n    Fin Si\n    Fermer(f)\nFin',
  weightedMark:
    "Algorithme NotePonderee\nDébut\n    Lire(resultat.matiere)\n    Lire(resultat.valeur,resultat.coefficient)\n    Écrire(resultat.matiere)\n    Écrire(resultat.valeur * resultat.coefficient)\nFin",
  reduceFraction:
    "Algorithme Fraction\nDébut\n    Lire(a,b)\n    x ← a\n    y ← b\n    Tant que y <> 0 Faire\n        r ← x MOD y\n        x ← y\n        y ← r\n    Fin Tant que\n    Écrire(a DIV x)\n    Écrire(b DIV x)\nFin",
  firstMatch:
    "Algorithme Premiere\nDébut\n    Pour i de 0 à 4 Faire\n        Lire(T[i])\n    Fin Pour\n    Lire(x)\n    pos ← -1\n    Pour i de 0 à 4 Faire\n        Si (T[i] = x) ET (pos = -1) Alors\n            pos ← i\n        Fin Si\n    Fin Pour\n    Écrire(pos)\nFin",
  orderFive:
    "Algorithme Scores\nDébut\n    Pour i de 0 à 4 Faire\n        Lire(T[i])\n    Fin Pour\n    Pour p de 1 à 4 Faire\n        Pour i de 0 à 3 Faire\n            Si T[i] > T[i+1] Alors\n                x ← T[i]\n                T[i] ← T[i+1]\n                T[i+1] ← x\n            Fin Si\n        Fin Pour\n    Fin Pour\n    Pour i de 0 à 4 Faire\n        Écrire(T[i])\n    Fin Pour\nFin",
  tally: `Algorithme Mesures
Début
    Lire(n)
    s ← 0
    Pour i de 1 à n Faire
        Lire(x)
        Si x > 0 Alors
            s ← s + 1
        Fin Si
    Fin Pour
    Écrire(s)
Fin`,
  reverseWeek: `Algorithme Retour
Début
    Pour i de 0 à 6 Faire
        Lire(T[i])
    Fin Pour
    Pour i de 6 à 0 Pas -1 Faire
        Écrire(T[i])
    Fin Pour
Fin`,
  factorialSum:
    fact.replace("var\n    f, i: entier\n", "") +
    `\n\nAlgorithme Somme
Début
    Lire(a)
    Lire(b)
    Écrire(Fact(a) + Fact(b))
Fin`,
};
const followups: Partial<Record<ProjectId, FollowUp>> = {
  facPrint: {
    title: ["Print a pair of copies", "Imprimer deux exemplaires"],
    prompt: [
      "Read n (1–20) then n commands, one per line. Queue positive job numbers in linked cells. For each zero remove the oldest job and print its number twice on separate lines, or print −1 once if empty. Free pending jobs silently.",
      "Lis n (1–20) puis n commandes, une par ligne. Enfile les numéros positifs dans des maillons. À chaque zéro retire la tâche la plus ancienne et affiche deux fois son numéro sur deux lignes, ou −1 une seule fois si la file est vide. Libère le reste sans affichage.",
    ],
    tests: [
      ["1\n0", "-1"],
      ["6\n8\n2\n0\n7\n0\n0", "8\n8\n2\n2\n7\n7"],
      ["5\n9\n0\n0\n1\n0", "9\n9\n-1\n1\n1"],
      ["4\n3\n5\n4\n0", "3\n3"],
    ],
    help: assisted("facPrint", {
      source: solutions.facPrint,
      declarations: [
        "File holds the two ends of the linked queue.",
        "File contient les deux extrémités de la file chaînée.",
      ],
      explanation: [
        "Link at the rear and serve at the front. Reset the rear after the last removal. Free pending jobs silently.",
        "Enfile à l’arrière et sers en tête. Remets la queue à Nil après le dernier retrait. Libère les tâches restantes sans affichage.",
      ],
      hint: [
        "Try 7, 0, 0, 3, 0 to test an empty queue and a restart.",
        "Essaie 7, 0, 0, 3, 0 pour tester la file vide et le redémarrage.",
      ],
      retryHints: [
        ["Each job occupies one cell.", "Chaque tâche occupe une cellule."],
        [
          "Print twice before releasing the cell once.",
          "Affiche deux fois avant de libérer la cellule une seule fois.",
        ],
      ],
    }),
  },
  facLength: {
    title: ["Remove up to two heads", "Retirer jusqu’à deux têtes"],
    prompt: [
      "Read n (0–20) then n integers, one per line. Prepend each to a linked list. Remove and release up to two heads. Print the recursive length of the rest and release all remaining nodes.",
      "Lis n (0–20) puis n entiers, un par ligne. Insère chacun en tête d’une liste chaînée. Retire et libère jusqu’à deux têtes. Affiche la longueur récursive du reste et libère les maillons restants.",
    ],
    tests: [
      ["0", "0"],
      ["1\n5", "0"],
      ["2\n4\n6", "0"],
      ["4\n7\n7\n2\n0", "2"],
      ["5\n7\n0\n1\n3\n8", "3"],
    ],
    help: assisted("facLength", {
      source: solutions.facLength,
      declarations: [
        "Use a pointer type Liste and a node type Cellule.",
        "Déclare le type pointeur Liste et le type Cellule.",
      ],
      explanation: [
        "Save the old head and advance before releasing. Recursive length ends at Nil. A final loop frees the remaining cells.",
        "Conserve l’ancienne tête et avance avant de la libérer. La longueur récursive s’arrête à Nil. Une boucle finale libère le reste.",
      ],
      hint: [
        "Test empty and singleton lists first.",
        "Teste d’abord une liste vide puis une liste à un maillon.",
      ],
      retryHints: [
        [
          "Check the head before each removal.",
          "Vérifie la tête avant chaque retrait.",
        ],
        [
          "Call Longueur only after both attempts.",
          "Appelle Longueur après les deux tentatives.",
        ],
      ],
    }),
  },
  facFib: {
    title: ["Lucas numbers", "Nombres de Lucas"],
    prompt: [
      "Read n from 0 to 12. Write recursive F with F(0)=2, F(1)=1 and F(n)=F(n−1)+F(n−2) for n ≥ 2. Print F(n).",
      "Lis n de 0 à 12. Écris F récursive avec F(0)=2, F(1)=1 et F(n)=F(n−1)+F(n−2) pour n ≥ 2. Affiche F(n).",
    ],
    tests: [
      ["0", "2"],
      ["1", "1"],
      ["2", "3"],
      ["4", "7"],
      ["8", "47"],
      ["12", "322"],
    ],
    help: assisted("facFib", {
      source: solutions.facFib,
      declarations: [
        "The parameter n belongs to each call.",
        "Chaque appel possède son paramètre n.",
      ],
      explanation: [
        "Return at both bases before branching. For 4 the two subtrees give 3 and 2.",
        "Renvoie les deux bases avant la ramification. Pour 4 les deux sous-arbres donnent 3 et 2.",
      ],
      hint: ["Draw the calls for F(2).", "Dessine les appels de F(2)."],
      retryHints: [
        ["The base cases now differ.", "Les cas de base diffèrent maintenant."],
        ["Handle zero before one.", "Traite zéro avant un."],
      ],
    }),
  },
  facPay: {
    title: ["Beyond the salary band", "Hors de la tranche"],
    prompt: [
      "Read n (1–50), then each name and real salary on separate lines into an array of records. Use Compter to count salaries below 500 or at least 700. Print the count.",
      "Lis n (1–50) puis chaque nom et salaire réel sur des lignes séparées dans un tableau de structures. Avec Compter, compte les salaires inférieurs à 500 ou supérieurs ou égaux à 700. Affiche le nombre obtenu.",
    ],
    tests: [
      ["3\nLina\n500\nHedi\n699\nAya\n700", "1"],
      ["2\nRim\n499\nAli\n700", "2"],
      ["1\nSana\n550", "0"],
      ["4\nRim\n499.5\nAmal\n500.25\nYara\n699.99\nAli\n700.5", "2"],
      ["4\nAli\n0\nRim\n501\nAmal\n800\nSana\n905", "3"],
    ],
    help: assisted("facPay", {
      source: solutions.facPay,
      declarations: [
        "Declare Employe before the array type Tab.",
        "Déclare Employe avant le type tableau Tab.",
      ],
      explanation: [
        "Read each field separately. Compter scans only the n occupied rows and returns one count.",
        "Lis les champs séparément. Compter parcourt uniquement les n lignes remplies et renvoie un seul effectif.",
      ],
      hint: ["Test 499, 500, 699 and 700.", "Teste 499, 500, 699 et 700."],
      retryHints: [
        [
          "Separate the two excluded ranges.",
          "Distingue les deux zones exclues.",
        ],
        ["Either condition suffices.", "Une seule condition suffit."],
      ],
    }),
  },
  facMirror: {
    title: ["Count mismatched pairs", "Compter les paires différentes"],
    prompt: [
      "Read a word of 1–255 uppercase letters or digits. Print the number of mirrored pairs with unequal characters, counting each pair once.",
      "Lis un mot de 1 à 255 lettres majuscules ou chiffres. Affiche le nombre de paires symétriques de caractères différents, chaque paire comptée une fois.",
    ],
    tests: [
      ["ABCD", "2"],
      ["A", "0"],
      ["ABCA", "1"],
      ["AZIZA", "0"],
      ["ABCDEF", "3"],
      ["A".repeat(127) + "B".repeat(128), "127"],
    ],
    help: assisted("facMirror", {
      source: solutions.facMirror,
      declarations: [
        "Use a string and three integer counters.",
        "Déclare une chaîne et trois entiers.",
      ],
      explanation: [
        "Visit each mirrored pair once. A word is symmetric exactly when no pair differs.",
        "Visite chaque paire symétrique une fois. Le mot est symétrique si aucune paire ne diffère.",
      ],
      hint: [
        "Check the inner pair of ABCA.",
        "Vérifie la paire centrale de ABCA.",
      ],
      retryHints: [
        [
          "Visit all pairs even after a mismatch.",
          "Parcours toutes les paires même après un désaccord.",
        ],
        ["Print the counter itself.", "Affiche le compteur lui-même."],
      ],
    }),
  },
  facPpcm: {
    title: ["How many common units?", "Combien d’unités communes ?"],
    prompt: [
      "Read two positive integers. Use Euclid in PGCD and compute PPCM. Print PGCD, then the number of times PGCD fits into PPCM on a new line.",
      "Lis deux entiers strictement positifs. Utilise Euclide dans PGCD et calcule PPCM. Affiche le PGCD puis, à la ligne, combien de fois le PGCD est contenu dans le PPCM.",
    ],
    tests: [
      ["18\n12", "6\n6"],
      ["7\n7", "7\n1"],
      ["3\n8", "1\n24"],
      ["4\n16", "4\n4"],
    ],
    help: assisted("facPpcm", {
      source: solutions.facPpcm,
      declarations: [
        "Keep r and c local to their functions.",
        "Déclare r et c localement dans leurs fonctions.",
      ],
      explanation: [
        "Each function works on its own copies. Euclid reduces the pair while PPCM advances by the larger number.",
        "Chaque fonction travaille sur ses copies. Euclide réduit le couple et PPCM avance par pas égaux au plus grand nombre.",
      ],
      hint: [
        "Try 8 and 3. The candidates are 8, 16 and 24.",
        "Essaie 8 et 3. Les candidats sont 8, 16 et 24.",
      ],
      retryHints: [
        ["Store both results.", "Mémorise les deux résultats."],
        [
          "Use integer division in the second output.",
          "Utilise la division entière pour la seconde sortie.",
        ],
      ],
    }),
  },
  facMarks: {
    title: ["Below the mean", "Sous la moyenne"],
    prompt: [
      "Read n (1–20), then n integer marks one per line into a one-based array. Print just the number strictly below their mean.",
      "Lis n (1 à 20), puis n notes entières une par ligne dans un tableau indicé à partir de 1. Affiche uniquement le nombre de notes strictement sous la moyenne.",
    ],
    tests: [
      ["4\n1\n8\n8\n8", "1"],
      ["1\n9", "0"],
      ["3\n5\n6\n7", "1"],
      ["5\n0\n1\n1\n1\n9", "4"],
    ],
    help: assisted("facMarks", {
      source: solutions.facMarks,
      declarations: [
        "Reserve 20 integers in Var. The active range is 1 through n.",
        "Réserve 20 entiers dans Var. La partie utile va de 1 à n.",
      ],
      explanation: [
        "Use two passes. Multiplication by the positive count avoids rounding the mean.",
        "Utilise deux parcours. Multiplier par l’effectif positif évite d’arrondir la moyenne.",
      ],
      hint: [
        "Equal marks at the mean must be excluded.",
        "Exclus les notes égales à la moyenne.",
      ],
      retryHints: [
        [
          "Keep the original marks until the sum is known.",
          "Garde les notes jusqu’au calcul de la somme.",
        ],
        ["Reverse the strict inequality.", "Inverse l’inégalité stricte."],
      ],
    }),
  },
  areaEstimate: {
    title: ["A shorter interval", "Un intervalle plus court"],
    prompt: [
      "Read n from 1 to 100. Use n equal trapezoids to approximate the area under f(x) = 1/(1+x²) on [0,1]. Print only the area multiplied by 1000 and rounded with Arrondi.",
      "Lis n de 1 à 100. Utilise n trapèzes de même largeur pour approcher l’aire sous f(x) = 1/(1+x²) sur [0,1]. Affiche seulement l’aire multipliée par 1000 et arrondie avec Arrondi.",
    ],
    tests: [
      ["1", "750"],
      ["2", "775"],
      ["4", "783"],
      ["10", "785"],
      ["100", "785"],
    ],
    help: assisted("areaEstimate", {
      source: solutions.areaEstimate,
      declarations: [
        "TDO · Declare n and i as Entier. Declare h, s, x, y, u and v as Réel.",
        "TDO · Déclare n et i de type Entier. Déclare h, s, x, y, u et v de type Réel.",
      ],
      explanation: [
        "Each strip joins the two endpoint heights. Its width times their mean is its area. Scale the final sum by 1000 before rounding.",
        "Chaque bande relie les deux hauteurs aux extrémités. Sa largeur multipliée par leur moyenne donne son aire. Multiplie la somme finale par 1000 avant l’arrondi.",
      ],
      hint: [
        "For n = 1 use both heights 1 and 0.2.",
        "Pour n = 1 utilise les deux hauteurs 1 et 0.2.",
      ],
      retryHints: [
        [
          "Recalculate the width from the new endpoints.",
          "Recalcule la largeur avec les nouvelles bornes.",
        ],
        [
          "The rightmost sample is now 1.",
          "La dernière abscisse vaut maintenant 1.",
        ],
      ],
    }),
  },
  toBinary: {
    title: ["Octal display", "Affichage octal"],
    prompt: [
      "Read an integer from 0 to 65535. Print its octal digits without leading zeros using successive divisions. For zero print 0.",
      "Lis un entier de 0 à 65535. Affiche ses chiffres octaux sans zéros initiaux par divisions successives. Pour zéro affiche 0.",
    ],
    tests: [
      ["0", "0"],
      ["7", "7"],
      ["8", "10"],
      ["31", "37"],
      ["65", "101"],
      ["65535", "177777"],
    ],
    help: assisted("toBinary", {
      source: solutions.toBinary,
      declarations: [
        "TDO · Declare n as Entier and ch as Chaîne.",
        "TDO · Déclare n de type Entier et ch de type Chaîne.",
      ],
      explanation: [
        "Prepending each bit reverses the order of extraction. Répéter handles zero in one pass.",
        "Chaque bit placé en tête inverse l’ordre d’extraction. Répéter traite zéro en un tour.",
      ],
      hint: [
        "Use the quotient as the new value of n.",
        "Utilise le quotient comme nouvelle valeur de n.",
      ],
      retryHints: [
        ["Octal digits run from 0 to 7.", "Les chiffres octaux vont de 0 à 7."],
        [
          "Use the same base for DIV and MOD.",
          "Utilise la même base pour DIV et MOD.",
        ],
      ],
    }),
  },
  fiboTerm: {
    title: ["A different starting pair", "Un autre couple de départ"],
    prompt: [
      "Read n from 1 to 30 and print Uₙ for U₁ = 2, U₂ = 3 and Uₙ = Uₙ₋₁ + Uₙ₋₂. Use a loop with two previous terms.",
      "Lis n de 1 à 30 et affiche Uₙ avec U₁ = 2, U₂ = 3 et Uₙ = Uₙ₋₁ + Uₙ₋₂. Utilise une boucle et les deux termes précédents.",
    ],
    tests: [
      ["1", "2"],
      ["2", "3"],
      ["3", "5"],
      ["6", "21"],
      ["10", "144"],
      ["30", "2178309"],
    ],
    help: assisted("fiboTerm", {
      source: solutions.fiboTerm,
      declarations: [
        "TDO · Declare n, i, a, b, c as Entier.",
        "TDO · Déclare n, i, a, b, c de type Entier.",
      ],
      explanation: [
        "Both first terms equal one. From the third term onward, store the sum before shifting the pair.",
        "Les deux premiers termes valent un. À partir du troisième, conserve la somme avant de décaler le couple.",
      ],
      hint: [
        "At rank 3 combine the two initial terms.",
        "Au rang 3 combine les deux termes initiaux.",
      ],
      retryHints: [
        [
          "The two base values differ this time.",
          "Cette fois les valeurs initiales diffèrent.",
        ],
        [
          "Handle n = 1 separately at output.",
          "Traite n = 1 séparément à l’affichage.",
        ],
      ],
    }),
  },
  recursiveSum: {
    title: ["Recursive digit product", "Produit récursif des chiffres"],
    prompt: [
      "Read an integer from 0 to 999999. Recursively multiply its decimal digits and print only the product. For 0 print 0.",
      "Lis un entier de 0 à 999999. Multiplie récursivement ses chiffres décimaux et affiche seulement le produit. Pour 0 affiche 0.",
    ],
    tests: [
      ["234", "24"],
      ["0", "0"],
      ["7", "7"],
      ["102", "0"],
      ["999999", "531441"],
    ],
    help: assisted("recursiveSum", {
      source: solutions.recursiveSum,
      declarations: [
        "TDO · Declare x as Entier in the main program. The function takes n of type Entier and returns Entier.",
        "TDO · Déclare x de type Entier dans le programme principal. La fonction reçoit n entier et renvoie un entier.",
      ],
      explanation: [
        "One digit is its own sum. For each longer number, add its last digit to the recursive result on the remaining prefix.",
        "Un chiffre seul vaut sa propre somme. Pour un nombre plus long, ajoute le dernier chiffre au résultat récursif sur le préfixe.",
      ],
      hint: [
        "DIV 10 drops the digit extracted with MOD 10.",
        "DIV 10 retire le chiffre extrait par MOD 10.",
      ],
      retryHints: [
        [
          "Return a single digit unchanged.",
          "Renvoie un chiffre seul sans le modifier.",
        ],
        [
          "A zero anywhere makes the product zero.",
          "Un zéro à toute position annule le produit.",
        ],
      ],
    }),
  },
  insertMark: {
    title: ["Insert into a longer list", "Insérer dans une liste plus longue"],
    prompt: [
      "Read five sorted integers in ascending order and a sixth integer, one per line. Insert it by right shifts and print the six values in ascending order, one per line. Keep ties.",
      "Lis cinq entiers triés par ordre croissant puis un sixième entier, un par ligne. Insère-le par décalages à droite et affiche les six valeurs en ordre croissant, une par ligne. Garde les doublons.",
    ],
    tests: [
      ["1\n2\n3\n4\n5\n0", "0\n1\n2\n3\n4\n5"],
      ["1\n2\n4\n4\n5\n4", "1\n2\n4\n4\n4\n5"],
      ["0\n1\n2\n3\n4\n9", "0\n1\n2\n3\n4\n9"],
      ["-2\n0\n2\n4\n6\n1", "-2\n0\n1\n2\n4\n6"],
    ],
    help: assisted("insertMark", {
      source: solutions.insertMark,
      declarations: [
        "TDO · T is an array of five integers. Declare i, j and v as Entier.",
        "TDO · T est un tableau de cinq entiers. Déclare i, j et v de type Entier.",
      ],
      explanation: [
        "The free cell starts at 4. Each copy moves that space to the left. Store v after the final shift.",
        "La case libre commence à 4. Chaque copie déplace cet espace à gauche. Range v après le dernier décalage.",
      ],
      hint: [
        "Test the boundary first to protect T[j−1].",
        "Teste la borne en premier pour protéger T[j−1].",
      ],
      retryHints: [
        ["Reserve one extra cell.", "Réserve une case de plus."],
        [
          "Use the first free index as the initial j.",
          "Initialise j au premier indice libre.",
        ],
      ],
    }),
  },
  honours: {
    title: ["Passes below honours", "Admis sans mention"],
    prompt: [
      "Save four integer marks from 0 to 20 in a binary file, one input per line. Reopen it and print only the number of marks from 10 inclusive to 15 exclusive.",
      "Enregistre quatre notes entières de 0 à 20 dans un fichier binaire, une saisie par ligne. Rouvre-le et affiche uniquement le nombre de notes entre 10 inclus et 15 exclu.",
    ],
    tests: [
      ["10\n15\n14\n9", "2"],
      ["0\n9\n15\n20", "0"],
      ["14\n10\n10\n11", "4"],
      ["12\n17\n8\n20", "1"],
    ],
    help: assisted("honours", {
      source: solutions.honours,
      declarations: [
        "TDO · f is a Fichier de entier. Declare i, x and nb as Entier.",
        "TDO · f est un Fichier de entier. Déclare i, x et nb de type Entier.",
      ],
      explanation: [
        "Reopen in rb and count after reading each stored mark. A mark of 15 qualifies.",
        "Rouvre en rb puis compte après la lecture de chaque note. La note 15 convient.",
      ],
      hint: [
        "Check the end before each read.",
        "Vérifie la fin avant chaque lecture.",
      ],
      retryHints: [
        ["Read every stored value back.", "Relis chaque valeur enregistrée."],
        [
          "Combine both boundaries with ET.",
          "Combine les deux bornes avec ET.",
        ],
      ],
    }),
  },
  diagonalSums: {
    title: ["A single cross", "Une seule croix"],
    prompt: [
      "Read nine integers into a 3 × 3 matrix in row order, one per line. Print a single sum of the cells on either diagonal, counting the center once.",
      "Lis neuf entiers dans une matrice 3 × 3 ligne par ligne, un entier par ligne. Affiche une seule somme des cases des deux diagonales en comptant le centre une fois.",
    ],
    tests: [
      ["1\n2\n3\n4\n5\n6\n7\n8\n9", "25"],
      ["0\n0\n0\n0\n8\n0\n0\n0\n0", "8"],
      ["-5\n0\n2\n0\n0\n0\n-1\n0\n1", "-3"],
      ["0\n1\n0\n1\n0\n1\n0\n1\n0", "0"],
    ],
    help: assisted("diagonalSums", {
      source: solutions.diagonalSums,
      declarations: [
        "TDO · M is a 3 × 3 matrix of integers. Declare i, j, p and s as Entier.",
        "TDO · M est une matrice 3 × 3 d’entiers. Déclare i, j, p et s de type Entier.",
      ],
      explanation: [
        "Read each row before summing. The two formulas both reach M[1,1].",
        "Lis chaque ligne avant le calcul. Les deux formules passent par M[1,1].",
      ],
      hint: [
        "Keep one accumulator per diagonal.",
        "Garde un accumulateur par diagonale.",
      ],
      retryHints: [
        [
          "Start with both diagonal sums.",
          "Commence avec les deux sommes diagonales.",
        ],
        [
          "The center contributes twice when you add them.",
          "Le centre contribue deux fois quand tu les additionnes.",
        ],
      ],
    }),
  },
  lastEntry: {
    title: ["Read the penultimate number", "Lire l’avant-dernier nombre"],
    prompt: [
      "Store nonnegative integers in a data file until the first negative, one input per line. Reopen the file. Print the count, then on another line the penultimate stored number or −1 if fewer than two numbers were saved.",
      "Stocke dans un fichier de données les entiers positifs ou nuls jusqu’au premier négatif, une saisie par ligne. Rouvre le fichier. Affiche la taille puis sur une autre ligne l’avant-dernier nombre enregistré ou −1 si moins de deux nombres ont été stockés.",
    ],
    tests: [
      ["8\n0\n13\n-1", "3\n0"],
      ["-4", "0\n-1"],
      ["0\n-1", "1\n-1"],
      ["21\n10\n-2\n5", "2\n21"],
      ["9\n5\n2\n0\n-1", "4\n2"],
    ],
    help: assisted("lastEntry", {
      source: solutions.lastEntry,
      declarations: [
        "In the TDO declare f as Fichier de entier and v, n as Entier.",
        "Dans le TDO déclare f de type Fichier de entier et v, n de type Entier.",
      ],
      explanation: [
        "Write only accepted numbers, then reopen for reading. The file size is also the first position past its contents. Guard the seek so an empty file never receives index −1.",
        "Écris uniquement les nombres acceptés puis rouvre le fichier en lecture. La taille indique la première position après le contenu. Protège le déplacement pour ne jamais viser l’indice −1 dans un fichier vide.",
      ],
      hint: [
        "Close and reopen in rb before using the file size.",
        "Ferme puis rouvre en rb avant d’utiliser la taille du fichier.",
      ],
      retryHints: [
        [
          "How many elements do you need before seeking?",
          "Combien d’éléments faut-il avant le déplacement ?",
        ],
        [
          "Move back two positions from the end.",
          "Recule de deux positions depuis la fin.",
        ],
      ],
    }),
  },
  weightedMark: {
    title: ["Add two weighted marks", "Additionne deux notes pondérées"],
    prompt: [
      "Read two Note records, each with subject, integer mark and integer coefficient, one field per line. Print the sum of their weighted marks on one line.",
      "Lis deux fiches de type Note contenant chacune matière, note entière et coefficient entier, un champ par ligne. Affiche la somme des deux notes pondérées sur une ligne.",
    ],
    tests: [
      ["Algo\n14\n3\nSport\n10\n2", "62"],
      ["Maths\n0\n4\nInfo\n20\n3", "60"],
      ["Anglais\n16\n1\nSVT\n0\n5", "16"],
      ["Algo\n5\n4\nMaths\n7\n2", "34"],
    ],
    help: assisted("weightedMark", {
      source: solutions.weightedMark,
      declarations: [
        "In the TDNT define Note as Enregistrement with matiere of type Chaîne and valeur and coefficient of type Entier. In the TDO declare resultat of type Note.",
        "Dans le TDNT définis Note comme Enregistrement avec matiere de type Chaîne et valeur et coefficient de type Entier. Dans le TDO déclare resultat de type Note.",
      ],
      explanation: [
        "Read the text separately. Use the same record for the two factors. Each Écrire produces one line.",
        "Lis le texte séparément. Utilise la même fiche pour les deux facteurs. Chaque Écrire produit une ligne.",
      ],
      hint: [
        "Select each field with resultat followed by a dot.",
        "Sélectionne chaque champ avec resultat suivi d’un point.",
      ],
      retryHints: [
        [
          "Declare two variables of type Note.",
          "Déclare deux variables du type Note.",
        ],
        [
          "Multiply each mark by its own coefficient before adding.",
          "Multiplie chaque note par son propre coefficient avant l’addition.",
        ],
      ],
    }),
  },
  reduceFraction: {
    title: ["Reduce the reciprocal", "Simplifier la fraction inverse"],
    prompt: [
      "Read two positive integers a then b, one per line. Reduce b/a using the PGCD. Print its numerator then denominator on separate lines.",
      "Lis deux entiers strictement positifs a puis b, un par ligne. Simplifie b/a avec le PGCD. Affiche son numérateur puis son dénominateur sur deux lignes.",
    ],
    tests: [
      ["12\n18", "3\n2"],
      ["5\n7", "7\n5"],
      ["16\n4", "1\n4"],
      ["9\n9", "1\n1"],
      ["21\n35", "5\n3"],
    ],
    help: assisted("reduceFraction", {
      source: solutions.reduceFraction,
      declarations: [
        "TDO · Declare a, b, x, y and r as integers.",
        "TDO · Déclare a, b, x, y et r entiers.",
      ],
      explanation: [
        "Euclid changes x and y. Keeping a and b intact lets us divide both by the same final x.",
        "Euclide modifie x et y. En gardant a et b, on peut les diviser par le même x final.",
      ],
      hint: [
        "Save x MOD y before changing x.",
        "Conserve x MOD y avant de modifier x.",
      ],
      retryHints: [
        [
          "The reciprocal has the same common divisor.",
          "L’inverse garde le même diviseur commun.",
        ],
        ["Divide b first, then a.", "Divise d’abord b puis a."],
      ],
    }),
  },
  firstMatch: {
    title: ["Last occurrence", "Dernière occurrence"],
    prompt: [
      "Read five integers into an array and then the target, one per line. Print its last zero-based index, or -1 if absent.",
      "Lis cinq entiers dans un tableau puis la cible, un par ligne. Affiche son dernier indice à partir de zéro, ou -1 en cas d’absence.",
    ],
    tests: [
      ["2\n5\n2\n9\n2\n2", "4"],
      ["1\n3\n4\n5\n6\n7", "-1"],
      ["9\n3\n3\n3\n4\n9", "0"],
      ["3\n2\n1\n1\n2\n1", "3"],
    ],
    help: assisted("firstMatch", {
      source: solutions.firstMatch,
      declarations: [
        "TDO · T holds five integers. Declare i, x and pos as integers.",
        "TDO · T est un tableau de 5 entiers. Déclare i, x et pos entiers.",
      ],
      explanation: [
        "Only the first match can replace −1. A target at index 0 is a success.",
        "Seule la première occurrence remplace −1. Une cible à l’indice 0 est un succès.",
      ],
      hint: [
        "Require both equality and pos = -1 before assigning i.",
        "Exige l’égalité et pos = -1 avant d’affecter i.",
      ],
      retryHints: [
        ["Visit all five cells.", "Visite les cinq cases."],
        [
          "On every match replace the saved position.",
          "À chaque égalité remplace la position mémorisée.",
        ],
      ],
    }),
  },
  orderFive: {
    title: ["Highest first", "Du plus grand au plus petit"],
    prompt: [
      "Read five integers, one per line. Sort by bubbles or selection in descending order and print every score on its own line, including ties.",
      "Lis cinq entiers, un par ligne. Trie par bulles ou sélection dans l’ordre décroissant et affiche chaque note sur sa ligne, doublons compris.",
    ],
    tests: [
      ["3\n8\n3\n6\n2", "8\n6\n3\n3\n2"],
      ["1\n2\n3\n4\n5", "5\n4\n3\n2\n1"],
      ["0\n0\n0\n0\n0", "0\n0\n0\n0\n0"],
      ["9\n7\n6\n3\n1", "9\n7\n6\n3\n1"],
    ],
    help: assisted("orderFive", {
      source: solutions.orderFive,
      declarations: [
        "TDO · T holds five integers. Declare i, p and x as integers.",
        "TDO · T est un tableau de 5 entiers. Déclare i, p et x entiers.",
      ],
      explanation: [
        "Four passes suffice for five values. Print after sorting so the first score can move all the way to the end.",
        "Quatre passages suffisent pour cinq valeurs. Affiche après le tri pour laisser la première note atteindre la fin.",
      ],
      hint: [
        "Keep a temporary copy before swapping.",
        "Garde une copie temporaire avant de permuter.",
      ],
      retryHints: [
        ["Try the pair 2, 7.", "Essaie la paire 2, 7."],
        [
          "Swap when the left value is smaller, or select a maximum.",
          "Permute si la valeur gauche est plus petite ou sélectionne un maximum.",
        ],
      ],
    }),
  },
  duration: {
    title: ["From hours to days", "Des heures aux jours"],
    prompt: [
      "Read a nonnegative whole number of hours. Print the number of full days (24 hours each), then the remaining hours on a new line, without labels.",
      "Lis un nombre entier d’heures positif ou nul. Affiche le nombre de jours complets de 24 heures puis les heures restantes sur la ligne suivante, sans texte.",
    ],
    tests: durationRetryCases,
    help: durationHelp,
  },
  ticket: {
    title: ["Parcel prices", "Tarifs des colis"],
    prompt: [
      "Read a nonnegative whole weight in kg. Below 5 kg the fee is 3 dinars. From 5 to 9 kg it is 6 dinars. From 10 kg it is 9 dinars. Display only the fee.",
      "Lis un poids entier positif ou nul en kg. Le tarif vaut 3 dinars en dessous de 5 kg, 6 dinars de 5 à 9 kg et 9 dinars à partir de 10 kg. Affiche seulement le tarif.",
    ],
    tests: ticketRetryCases,
    help: ticketHelp,
  },
  tally: {
    title: ["Count freezing days", "Compter les jours de gel"],
    prompt: [
      "Read n (1–100), then n integer temperatures, one per line. Use a loop to count the temperatures at or below zero. Print just the count.",
      "Lis n (1 à 100) puis n températures entières, une par ligne. Utilise une boucle pour compter les températures négatives ou nulles. Affiche seulement ce nombre.",
    ],
    tests: [
      ["4\n0\n-2\n3\n1", "2"],
      ["1\n0", "1"],
      ["2\n4\n8", "0"],
      ["3\n-1\n-1\n0", "3"],
      ["5\n1\n2\n3\n4\n-6", "1"],
    ],
    help: assisted("tally", {
      source: solutions.tally,
      declarations: [
        "TDO · n, i, x, s are integers.",
        "TDO · n, i, x, s sont entiers.",
      ],
      explanation: [
        "Each positive reading adds one, regardless of its size. Zero adds nothing.",
        "Chaque mesure positive ajoute un, quelle que soit sa valeur. Zéro ne change rien.",
      ],
      hint: [
        "Put Lire(x) and Si x > 0 inside the loop. Print once after Fin Pour.",
        "Place Lire(x) et Si x > 0 dans la boucle. Affiche une fois après Fin Pour.",
      ],
      retryHints: [
        ["Include zero this time.", "Cette fois, inclus zéro."],
        [
          "Increment the counter only when x <= 0.",
          "Augmente le compteur uniquement si x <= 0.",
        ],
      ],
    }),
  },
  reverseWeek: {
    title: ["Every other day", "Un jour sur deux"],
    prompt: [
      "Store seven integer prices, one per line, in an array. Print days 7, 5, 3 and 1 in that order, one price per line.",
      "Range sept prix entiers, un par ligne, dans un tableau. Affiche les prix des jours 7, 5, 3 et 1 dans cet ordre, un par ligne.",
    ],
    tests: [
      ["1\n2\n3\n4\n5\n6\n7", "7\n5\n3\n1"],
      ["9\n2\n9\n2\n9\n2\n9", "9\n9\n9\n9"],
      ["4\n3\n8\n1\n0\n6\n2", "2\n0\n8\n4"],
    ],
    help: assisted("reverseWeek", {
      source: solutions.reverseWeek,
      declarations: [
        "TDO · i is an integer. Declare T as Tableau de 7 entiers.",
        "TDO · i est entier. Déclare T comme Tableau de 7 entiers.",
      ],
      explanation: [
        "The first loop fills the array. The second reads it backwards without changing any price.",
        "La première boucle remplit le tableau. La seconde le parcourt à rebours sans modifier les prix.",
      ],
      hint: [
        "Read indices 0 through 6. Print from index 6 down to 0.",
        "Lis les indices de 0 à 6. Affiche de l’indice 6 à l’indice 0.",
      ],
      retryHints: [
        [
          "Read all seven days before printing.",
          "Lis les sept jours avant d’afficher.",
        ],
        [
          "Visit indices 6, 4, 2 and 0 with Pas -2.",
          "Parcours les indices 6, 4, 2 et 0 avec Pas -2.",
        ],
      ],
    }),
  },
  factorialSum: {
    title: ["A product of factorials", "Produit de factorielles"],
    prompt: [
      "Read two integers from 0 to 8, one per line. Define one factorial function. Call it twice and print only the product of its results.",
      "Lis deux entiers de 0 à 8, un par ligne. Définis une fonction factorielle. Appelle-la deux fois et affiche seulement le produit des résultats.",
    ],
    tests: [
      ["3\n4", "144"],
      ["0\n0", "1"],
      ["5\n1", "120"],
      ["2\n2", "4"],
      ["0\n6", "720"],
      ["8\n7", "203212800"],
    ],
    help: assisted("factorialSum", {
      source: solutions.factorialSum,
      declarations: [
        "TDO · a and b are integers in the main program. Declare f and i as integers in Fact’s own TDO.",
        "TDO · a et b sont entiers dans le programme principal. Déclare f et i entiers dans le TDO de Fact.",
      ],
      explanation: [
        "Fact resets f on each call. For 0 and 3, the two calls return 1 and 6, giving 7.",
        "Fact réinitialise f à chaque appel. Pour 0 et 3, les appels renvoient 1 et 6, soit 7 au total.",
      ],
      hint: [
        "Return f after the loop. Add the two calls inside Écrire.",
        "Renvoie f après la boucle. Additionne les deux appels dans Écrire.",
      ],
      retryHints: [
        [
          "Keep the product local to each call.",
          "Garde le produit local à chaque appel.",
        ],
        [
          "Multiply Fact(a) by Fact(b). Check that Fact(0) gives 1.",
          "Multiplie Fact(a) par Fact(b). Vérifie que Fact(0) vaut 1.",
        ],
      ],
    }),
  },
};
export const followUp = (id: ProjectId) => followups[id];
