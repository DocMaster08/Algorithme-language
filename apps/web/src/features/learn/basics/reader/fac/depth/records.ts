import {
  type Course,
  add,
  more,
  run,
  lines,
  series,
  code,
  table,
  same,
  note,
  input,
  record,
  array,
  procedure,
  routine,
  feature,
  multiplication,
} from "./kit.js";
export function extend(p: Course) {
  more(
    p,
    "facProduct",
    table(
      [
        ["Field", "Champ"],
        ["Read", "Lecture"],
        ["Use", "Usage"],
      ],
      ["code", "007", ["Keep the leading zeros", "Garder les zéros initiaux"]],
      ["stock", "7", ["Add a delivery", "Ajouter une livraison"]],
      ["prix", "4.5", ["Compute the value", "Calculer la valeur"]],
    ),
    note(
      "When the supplier distinguishes 007 from 7, read that code as text. The quantity remains a number even if it looks like the code.",
      "Si le fournisseur distingue 007 et 7, lis ce code comme texte. La quantité reste numérique même si elle ressemble au code.",
    ),
  );
  add(
    p,
    "facCopy",
    ["Keep an independent snapshot", "Conserver une copie indépendante"],
    [
      "A price quote freezes the original record. Later changes to the stock must leave that snapshot intact. Copy before you make the first change.",
      "Un devis conserve la fiche initiale. Les modifications du stock doivent laisser cet instantané intact. Copie la fiche avant la première modification.",
    ],
    [
      table(
        [["Step", "Étape"], same("produit.qte"), same("devis.qte")],
        ["devis ← produit", "8", "8"],
        ["produit.qte ← 3", "3", "8"],
      ),
    ],
    [
      "Copy the whole structure, including its identifier.",
      "Copie la structure entière, identifiant compris.",
    ],
    [
      "Change only the quantity of the live product.",
      "Modifie seulement la quantité du produit courant.",
    ],
    (r) =>
      run(
        [
          `Copy p to avant, then ${r ? "remove" : "add"} k units from the current stock. k never exceeds the stock. Preserve the text code and the original quantity.`,
          `Copie p dans avant puis ${r ? "retire" : "ajoute"} k unités au stock courant. k ne dépasse jamais le stock. Garde le code textuel et l’ancienne quantité.`,
        ],
        `Algorithme Devis
Types Produit = Structure
 ref : Chaine
 qte : Entier
FinStructure
Var p,avant : Produit
 k : Entier
Début
 Lire(p.ref)
 Lire(p.qte,k)
 □
 Écrire(avant.ref,avant.qte)
 Écrire(p.ref,p.qte)
Fin`,
        `avant ← p
p.qte ← p.qte${r ? "-" : "+"}k`,
        [
          ["007", 8, 3],
          ["A4", 0, 0],
          ["P02", 5, 5],
        ].map((a) => [
          lines(a),
          lines([
            a[0] + " " + a[1],
            a[0] + " " + (Number(a[1]) + (r ? -1 : 1) * Number(a[2])),
          ]),
        ]),
        [
          record,
          feature(
            "Update the stock",
            "Actualiser la quantité",
            r ? "MINUS" : "PLUS",
          ),
        ],
        [
          "Assignment copies the code and quantity together. The later arithmetic changes just one field.",
          "L’affectation copie code et quantité ensemble. L’opération suivante modifie un seul champ.",
        ],
      ),
  );
  add(
    p,
    "facComplex",
    ["Calculate with the two components", "Calculer avec les deux composantes"],
    [
      "In a product, two imaginary factors contribute a negative real term because i² = −1. Collect the two mixed terms as the imaginary component.",
      "Dans le produit, deux facteurs imaginaires donnent un terme réel négatif car i² = −1. Regroupe les deux termes croisés dans la composante imaginaire.",
    ],
    [
      table(
        [["Term", "Terme"], same("(2 + 3i)(4 − i)")],
        ["ac", "8"],
        ["−bd", "3"],
        ["ad + bc", "−2 + 12 = 10"],
      ),
      note(
        "The product is 11 + 10i. To multiply by the conjugate of the second number, change only the sign of its imaginary part first.",
        "Le produit vaut 11 + 10i. Pour multiplier par le conjugué du second nombre, change d’abord uniquement le signe de sa partie imaginaire.",
      ),
    ],
    [
      "Keep both original pairs intact until the last calculation.",
      "Garde les deux couples d’origine jusqu’au dernier calcul.",
    ],
    [
      "For (a,b) and (c,d), compute ac−bd then ad+bc.",
      "Pour (a,b) et (c,d), calcule ac−bd puis ad+bc.",
    ],
    (r) =>
      run(
        [
          `Store x+y in s and ${r ? "x times the conjugate of y" : "x times y"} in z. The caller prints each pair on its own line.`,
          `Stocke x+y dans s et ${r ? "x multiplié par le conjugué de y" : "x multiplié par y"} dans z. Le cadre affiche chaque couple sur sa propre ligne.`,
        ],
        `Algorithme Complexes
Types Nombre = Structure
 re,im : Réel
FinStructure
Var x,y,s,z : Nombre
Début
 Lire(x.re,x.im,y.re,y.im)
 □
 Écrire(s.re,s.im)
 Écrire(z.re,z.im)
Fin`,
        `s.re ← x.re+y.re
s.im ← x.im+y.im
z.re ← x.re*y.re${r ? "+" : "-"}x.im*y.im
z.im ← x.im*y.re${r ? "-" : "+"}x.re*y.im`,
        [
          [2, 3, 4, -1],
          [0, 1, 0, 1],
          [-3, 0, 1.5, 2],
          [1.5, -2, 0.5, 2.5],
        ].map((data) => {
          const [a, b, c, d] = data as [number, number, number, number],
            e = r ? -d : d;
          return [
            lines(data),
            lines([
              [a + c, b + d].join(" "),
              [a * c - b * e, b * c + a * e].join(" "),
            ]),
          ];
        }),
        [record, multiplication],
        [
          "The ordinary sum uses the original components. In the product only the terms containing d change sign under conjugation.",
          "La somme utilise les composantes initiales. Dans le produit seuls les termes contenant d changent de signe par conjugaison.",
        ],
      ),
  );
  add(
    p,
    "facPayroll",
    ["Fill an employee table", "Remplir le tableau du personnel"],
    [
      "A row represents one employee. Keep the four fields together so that a salary always stays attached to the correct person. Use only the occupied prefix of the fifty rows.",
      "Une ligne représente un employé. Regroupe les quatre champs pour conserver chaque salaire avec la bonne personne. Utilise seulement les premières lignes occupées sur les cinquante disponibles.",
    ],
    [
      table(
        [
          same("Matricule"),
          ["Name", "Nom"],
          ["Salary", "Salaire"],
          ["Status", "État civil"],
        ],
        ["42", "Amal", "699.50", "C"],
        ["17", "Walid", "700.00", "M"],
      ),
      code(
        "Lire(T[i].matricule)\nLire(T[i].nom)\nLire(T[i].sal)\nLire(T[i].etat)",
      ),
    ],
    [
      "The procedure must change the caller’s array.",
      "La procédure doit modifier le tableau de l’appelant.",
    ],
    [
      "Use Var for T. Read the four fields separately because their types differ.",
      "Utilise Var pour T. Lis les quatre champs séparément car les types diffèrent.",
    ],
    (r) =>
      run(
        [
          `Write Remplir(Var T : Tab, n : Entier). Read n employees (1–50), one field per line in declaration order. Store them in ${r ? "reverse" : "input"} order.`,
          `Écris Remplir(Var T : Tab, n : Entier). Lis n employés (1 à 50), un champ par ligne dans l’ordre de déclaration. Stocke-les dans l’ordre ${r ? "inverse de la saisie" : "de saisie"}.`,
        ],
        `Algorithme Equipe
Types Employe = Structure
 matricule : Entier
 nom : Chaine
 sal : Réel
 etat : Caractère
FinStructure
 Tab = Tableau[1..50] de Employe
Var equipe : Tab
 i,n : Entier
□
Début
 Lire(n)
 Remplir(equipe,n)
 Pour i de 1 à n Faire
  Écrire(equipe[i].matricule,equipe[i].nom,equipe[i].sal,equipe[i].etat)
 FinPour
Fin`,
        `Procédure Remplir(Var T : Tab, n : Entier)
Var i,j : Entier
Début
 Pour i de 1 à n Faire
  j ← ${r ? "n+1-i" : "i"}
  Lire(T[j].matricule)
  Lire(T[j].nom)
  Lire(T[j].sal)
  Lire(T[j].etat)
 FinPour
Fin`,
        [2, 1, 5, 50].map((n) => {
          const a = series(n).map((i) => [
            100 + i,
            "Nom" + i,
            499.5 + i * 10,
            i % 2 ? "C" : "M",
          ]);
          return [
            lines([n, ...a.flat()]),
            lines((r ? [...a].reverse() : a).map((row) => row.join(" "))),
          ];
        }),
        [array, procedure, record],
        [
          "One index selects the row for all four fields. A real salary keeps the fractional part.",
          "Un même indice choisit la ligne pour les quatre champs. Un salaire réel conserve la partie décimale.",
        ],
        "routine",
      ),
  );
  more(
    p,
    "facStaff",
    table(
      [same("sal"), same("sal ≥ 500"), same("sal < 700"), ["Count", "Compter"]],
      ["499.99", "Faux", "Vrai", "0"],
      ["500", "Vrai", "Vrai", "1"],
      ["699.50", "Vrai", "Vrai", "1"],
      ["700", "Vrai", "Faux", "0"],
    ),
  );
}
