import {
  ex,
  solve,
  procedure,
  moduleFrame,
  cases,
  lines,
  seq,
  grade,
  same,
  loop,
  record,
  routine,
  binaryFile,
  textFile,
  sort,
  some,
  type Entry,
} from "./kit.js";

const students = `Eleve = Enregistrement
 id : entier
 no,pr : chaîne
 mg : réel
Fin Eleve
Tab = Tableau[0..8] de Eleve
Classe = Fichier de Eleve`;
const list = `Ouvrir("classe.dat",F,"rb")
Tant que Non Fin_fichier(F) Faire
 Lire(F,v)
 Écrire(v.id,v.no,v.pr,v.mg)
Fin Tant que
Fermer(F)`;
const perfect = `Fonction Parfait(x : entier) : booléen
Var s,d : entier
Début
 s ← 1
 d ← 2
 Tant que d*d <= x Faire
  Si x MOD d = 0 Alors
   s ← s+d
   Si d*d <> x Alors
    s ← s+x DIV d
   Fin Si
  Fin Si
  d ← d+1
 Fin Tant que
 Retourner (x>1) ET (s=x)
Fin`;
export const items: Entry[] = [
  ex(
    14,
    ["The Belvédère zoo", "Le zoo du Belvédère"],
    [
      "A text file stores lines. Close the writer before reopening the same name for reading.",
      "Un fichier texte conserve des lignes. Ferme le fichier avant de le rouvrir en lecture.",
    ],
    'Écrire_nl(F,"lion") → animaux.txt → Lire_ligne(F,nom)',
    [
      "Check the count before opening. Use one newline per name and read until the end of the file.",
      "Valide l’effectif avant l’ouverture. Écris un nom par ligne et relis jusqu’à la fin du fichier.",
    ],
    (r) =>
      solve(
        [
          `Write Taille(), Sauver(n : entier) and Afficher(). Validate 2 < n < 30. Store n animal names in animaux.txt, one per line${r ? ", in uppercase" : ""}. Reopen it and print all its lines.`,
          `Écris Taille(), Sauver(n : entier) et Afficher(). Valide 2 < n < 30. Enregistre n noms d’animaux dans animaux.txt, un par ligne${r ? ", en majuscules" : ""}. Rouvre-le et affiche toutes ses lignes.`,
        ],
        moduleFrame("n : entier", "n ← Taille()\nSauver(n)\nAfficher()"),
        `Fonction Taille() : entier
Var n : entier
Début
Répéter
 Lire(n)
Jusqu'à (n>2) ET (n<30)
Retourner n
Fin
Procédure Sauver(n : entier)
Var F : fichier texte
 nom : chaîne
 i : entier
Début
Ouvrir("animaux.txt",F,"w")
Pour i de 1 à n Faire
 Lire(nom)
 Écrire_nl(F,${r ? "Majus(nom)" : "nom"})
Fin Pour
Fermer(F)
Fin
Procédure Afficher()
Var F : fichier texte
 nom : chaîne
Début
Ouvrir("animaux.txt",F,"r")
Tant que Non Fin_fichier(F) Faire
 Lire_ligne(F,nom)
 Écrire(nom)
Fin Tant que
Fermer(F)
Fin`,
        [
          ["lion", "chat", "ours brun"],
          ["coq", "coq", "paon", "renard"],
          seq(29).map((i) => "animal " + i),
        ].map((a, i) => [
          lines([...(i === 1 ? [2, 30] : []), a.length, ...a]),
          lines(r ? a.map((x) => x.toUpperCase()) : a),
        ]),
        [
          textFile,
          procedure,
          loop,
          grade("Read every saved line", "Relire chaque ligne", (runs) =>
            runs.every((x, i) => x.fileReads === [3, 4, 29][i]),
          ),
        ],
      ),
  ),
  ex(
    15,
    ["Perfect numbers in nombres.dat", "Nombres parfaits dans nombres.dat"],
    [
      "When d divides x, x DIV d is another divisor. Count the square root only once. This avoids hundreds of thousands of trials.",
      "Si d divise x, x DIV d est un autre diviseur. Compte une seule fois la racine d’un carré. Tu évites ainsi des centaines de milliers de tests.",
    ],
    "28 → 1 + (2 + 14) + (4 + 7) = 28",
    [
      "Write every integer in binary mode. Start the divisor sum at 1 for x > 1. Reopen the file before annotating each value.",
      "Écris tous les entiers en mode binaire. Pour x > 1, commence le cumul à 1. Rouvre le fichier avant de commenter chaque valeur.",
    ],
    (r) =>
      solve(
        [
          `Write Parfait and Traiter. Store 1 through n in nombres.dat, then reread and display every number on its own line. ${r ? "Prefix perfect numbers with parfait and one space." : "Append one space and est parfait to perfect numbers."} Test n = 1000 as well as shorter runs.`,
          `Écris Parfait et Traiter. Stocke 1 à n dans nombres.dat puis relis et affiche un entier par ligne. ${r ? "Fais précéder les nombres parfaits de parfait et d’une espace." : "Ajoute une espace puis est parfait après les nombres parfaits."} Traite n = 1000 et les séries plus courtes.`,
        ],
        moduleFrame("n : entier", "Lire(n)\nTraiter(n)"),
        `${perfect}
Procédure Traiter(n : entier)
Var
 F : fichier de entier
 i,x : entier
Début
 Ouvrir("nombres.dat",F,"wb")
 Pour i de 1 à n Faire
  Écrire(F,i)
 Fin Pour
 Fermer(F)
 Ouvrir("nombres.dat",F,"rb")
 Tant que Non Fin_fichier(F) Faire
  Lire(F,x)
  Si Parfait(x) Alors
   Écrire(${r ? '"parfait",x' : 'x,"est parfait"'})
  Sinon
   Écrire(x)
  Fin Si
 Fin Tant que
 Fermer(F)
Fin`,
        cases([8, 1, 28, 1000], (n) =>
          lines(
            seq(n, 1).map((x) =>
              [6, 28, 496].includes(x)
                ? r
                  ? "parfait " + x
                  : x + " est parfait"
                : x,
            ),
          ),
        ),
        [
          binaryFile,
          routine,
          grade(
            "Read all 1000 numbers back",
            "Relire les 1000 entiers",
            (runs) => runs.some((x) => x.fileReads === 1000),
          ),
        ],
      ),
  ),
  ex(
    16,
    ["Rebuild the class file", "Reconstruire classe.dat"],
    [
      "A filtered screen can hide lost records. Sort all records by insertion, rewrite the complete file, then filter the display.",
      "Une liste filtrée peut masquer une perte de fiches. Trie toutes les fiches par insertion, réécris tout le fichier puis filtre l’affichage.",
    ],
    "14 · 18 · 16 → 18 · 16 · 14 → 18 · 16",
    [
      "Keep the entire key in v. Test j > 0 before accessing j−1. Shift strictly lower marks and reopen in wb to replace the old order.",
      "Sauvegarde la fiche entière dans v. Vérifie j > 0 avant l’accès à j−1. Décale les moyennes strictement inférieures et rouvre en wb pour remplacer l’ancien ordre.",
    ],
    (r) =>
      solve(
        [
          `Write Creer(@n : entier), Trier(n : entier) and Elites(). Validate n (3–9). Read ID, surname and first name (repeat each until it contains only letters A–Z or a–z), mark (repeat outside 0–20). Save in classe.dat, reread into T, stable insertion-sort by decreasing mark and rewrite the file. Reread and print all four fields for marks ≥ ${r ? 16 : 15}. The supplied final pass prints every stored row for verification.`,
          `Écris Creer(@n : entier), Trier(n : entier) et Elites(). Valide n (3 à 9). Lis identifiant, nom et prénom (répète chaque saisie jusqu’à obtenir uniquement des lettres A–Z ou a–z), moyenne (à relire hors de [0,20]). Écris dans classe.dat, relis dans T, trie par insertion décroissante stable et réécris le fichier. Relis et affiche les quatre champs dès ${r ? 16 : 15} de moyenne. Le dernier parcours fourni affiche ensuite tout le fichier pour vérification.`,
        ],
        moduleFrame(
          "F : Classe\nv : Eleve\nn : entier",
          "Creer(n)\nTrier(n)\nElites()\n" + list,
          students,
        ),
        `Fonction Nom() : chaîne
Var s : chaîne
 i : entier
 ok : booléen
Début
 Répéter
  Lire(s)
  ok ← Long(s)>0
  Pour i de 0 à Long(s)-1 Faire
   ok ← ok ET (Pos(Majus(s[i]),"ABCDEFGHIJKLMNOPQRSTUVWXYZ")>=0)
  Fin Pour
 Jusqu'à ok
 Retourner s
Fin
Procédure Creer(@n : entier)
Var F : Classe
 v : Eleve
 i : entier
Début
Répéter
 Lire(n)
Jusqu'à (n>2) ET (n<10)
Ouvrir("classe.dat",F,"wb")
Pour i de 0 à n-1 Faire
 Lire(v.id)
 v.no ← Nom()
 v.pr ← Nom()
 Répéter
  Lire(v.mg)
 Jusqu'à (v.mg>=0) ET (v.mg<=20)
 Écrire(F,v)
Fin Pour
Fermer(F)
Fin
Procédure Trier(n : entier)
Var F : Classe
 v : Eleve
 T : Tab
 i,j : entier
Début
Ouvrir("classe.dat",F,"rb")
Pour i de 0 à n-1 Faire
 Lire(F,T[i])
Fin Pour
Fermer(F)
Pour i de 1 à n-1 Faire
 v ← T[i]
 j ← i
 Tant que (j>0) ET (T[j-1].mg<v.mg) Faire
  T[j] ← T[j-1]
  j ← j-1
 Fin Tant que
 T[j] ← v
Fin Pour
Ouvrir("classe.dat",F,"wb")
Pour i de 0 à n-1 Faire
 Écrire(F,T[i])
Fin Pour
Fermer(F)
Fin
Procédure Elites()
Var F : Classe
 v : Eleve
Début
Ouvrir("classe.dat",F,"rb")
Tant que Non Fin_fichier(F) Faire
 Lire(F,v)
 Si v.mg >= ${r ? 16 : 15} Alors
  Écrire(v.id,v.no,v.pr,v.mg)
 Fin Si
Fin Tant que
Fermer(F)
Fin`,
        [
          [12, 15, 18],
          [9, 9, 7.5],
          [0, 16, 15, 17, 20, 17, 12, 19, 15.5],
        ].map((a, k) => {
          const rows = a.map((v, i) => [
            100 + i,
            ["Ben", "Jaziri", "Saidi"][i % 3]!,
            ["Sara", "Ines", "Rami", "Aziz"][i % 4]!,
            v,
          ]);
          const sorted = [...rows].sort((a, b) => Number(b[3]) - Number(a[3]));
          return [
            lines([
              ...(k === 2 ? [2, 10] : []),
              a.length,
              ...rows.flat(),
            ]).replace("Ben\nSara\n0", "B5n\nBen\nS-ra\nSara\n-1\n21\n0"),
            lines(
              [
                ...sorted.filter((x) => Number(x[3]) >= (r ? 16 : 15)),
                ...sorted,
              ].map((x) => x.join(" ")),
            ),
          ];
        }),
        [
          binaryFile,
          record,
          grade(
            "Transfer, shift and reread the class",
            "Transférer, décaler puis relire la classe",
            (runs) =>
              runs.some((x) => x.moves > x.swaps) &&
              runs.every((x, i) => x.fileReads >= 3 * [3, 3, 9][i]!),
          ),
        ],
      ),
  ),
];
