import { mission, sequence, type Move } from "./mission.js";

const student = [
  ["nom", '"Kéfi"'],
  ["prenom", '"Nour"'],
  ["sexe", "'F'"],
  ["date_nais", '"27/11/1983"'],
  ["moy", "13.25"],
];
export const gradeRows = [
  ["Lina Ben Ali", "G2", "101", "O"],
  ["Amir Salem", "G1", "102", "N"],
  ["Nour Saïd", "G2", "103", "O"],
  ["Rami Kefi", "G4", "104", "O"],
];
const roster = [
  "Lecture(g)",
  "Afficher(T, n, nb)",
  "Remplir(T, n)",
  "nb ← Chercher(T, n, g)",
];
const note = [
  ["valeur", "entier"],
  ["coefficient", "entier"],
  ["matiere", "chaîne"],
];
export const records = {
  fields: mission(
    ["One row, several types", "Une fiche, plusieurs types"],
    [
      "A record groups related fields under one name. Choose the structure for each collection.",
      "Un enregistrement regroupe des champs liés sous un nom. Choisis la structure adaptée à chaque collection.",
    ],
    [
      {
        tiles: { name: "T", items: ["10", "12", "15"] },
        question: [
          "Which structure stores three integers by index?",
          "Quelle structure range trois entiers par indice ?",
        ],
        choices: ["Tableau", "Enregistrement"],
        answer: 0,
      },
      {
        sheet: {
          title: "Note",
          fields: [
            ["valeur", "15"],
            ["coefficient", "3"],
            ["matiere", "Algo"],
          ],
        },
        question: [
          "Which structure gives each value a name and a type?",
          "Quelle structure donne un nom et un type à chaque valeur ?",
        ],
        choices: ["Tableau", "Enregistrement"],
        answer: 1,
      },
    ],
    {
      code: "TDNT · Note = Enregistrement\n  valeur, coefficient: entier\n  matiere: chaîne\nFin Note",
    },
    [
      "Array elements share a type. Record fields can have different types.",
      "Les éléments d’un tableau ont le même type. Les champs d’un enregistrement peuvent avoir des types différents.",
    ],
    [
      "A field has a name. Use the TDNT to define the record and the TDO to declare a variable of that type.",
      "Un champ porte un nom. Définis le type dans le TDNT puis déclare la variable dans le TDO.",
    ],
  ),
  declareNote: mission(
    ["Activity 1 · Build Note", "Activité 1 · Construis Note"],
    [
      "Complete the TDNT for an integer mark, an integer coefficient and a subject name. Then give the variable its type.",
      "Complète le TDNT avec une note entière, un coefficient entier et le nom de la matière. Donne ensuite son type à la variable.",
    ],
    [
      ...note.map(([name, type], i): Move => ({
        sheet: {
          title: "TDNT · Note",
          fields: note.map(([k, v], j) => [k!, j < i ? v! : "?"]),
          active: i,
        },
        question: [`Type of ${name}?`, `Type de ${name} ?`],
        choices: ["chaîne", "entier", "booléen"],
        answer: type === "entier" ? 1 : 0,
      })),
      {
        sheet: { title: "TDNT · Note", fields: note },
        code: "TDO · resultat : …",
        question: [
          "Which type describes the whole record?",
          "Quel type décrit la fiche entière ?",
        ],
        choices: ["entier", "matiere", "Note"],
        answer: 2,
      },
    ],
    {
      sheet: { title: "TDNT · Note", fields: note },
      code: "TDO · resultat : Note",
    },
    [
      "The subject stores text. The TDO refers to the type by name.",
      "La matière contient du texte. Le TDO reprend le nom du type.",
    ],
    [
      "Every variable of type Note has the same three fields and its own values.",
      "Chaque variable de type Note a les mêmes trois champs et ses propres valeurs.",
    ],
  ),
  dotField: mission(
    ["Use the dot", "Utilise le point"],
    [
      "Give resultat a mark, read the coefficient and display the subject. Tap the field each instruction touches.",
      "Affecte une note à resultat, lis le coefficient puis affiche la matière. Touche le champ concerné par chaque instruction.",
    ],
    [
      "resultat.valeur ← 14",
      "Lire(resultat.coefficient)",
      "Écrire(resultat.matiere)",
    ].map((code, i) => ({
      code,
      sheet: {
        title: "resultat",
        fields: [
          ["valeur", i ? "14" : "?"],
          ["coefficient", i > 1 ? "3" : "?"],
          ["matiere", "Algo"],
        ],
      },
      question: ["Which field is accessed?", "Quel champ est utilisé ?"],
      answer: i,
    })),
    {
      sheet: {
        title: "resultat",
        fields: [
          ["valeur", "14"],
          ["coefficient", "3"],
          ["matiere", "Algo"],
        ],
      },
      code: "Écrire(resultat.matiere) → Algo",
    },
    [
      "Follow the name to the right of the dot.",
      "Suis le nom à droite du point.",
    ],
    [
      "Reading or writing one field leaves its neighbors unchanged.",
      "Lire ou modifier un champ conserve les autres valeurs.",
    ],
  ),
  studentCard: mission(
    ["Activity 2 · Nour’s file", "Activité 2 · La fiche de Nour"],
    [
      "Declare etudiant as a Fiche. Place each course value in its field, including the birth date as text and the baccalaureate average as a real.",
      "Déclare etudiant de type Fiche. Range chaque valeur du cours dans son champ, avec la date sous forme de texte et la moyenne du bac comme réel.",
    ],
    [
      {
        code: "TDNT · Fiche = Enregistrement\n  nom, prenom: chaîne\n  sexe: caractère\n  date_nais: chaîne\n  moy: réel\nFin Fiche",
        question: [
          "Choose the TDO declaration.",
          "Choisis la déclaration dans le TDO.",
        ],
        choices: ["Fiche : etudiant", "etudiant : Fiche", "etudiant : réel"],
        answer: 1,
      },
      ...[1, 4, 0, 3, 2].map((answer, i, order): Move => ({
        sheet: {
          title: "etudiant",
          fields: student.map(([k, v], j) => [
            k!,
            order.slice(0, i).includes(j) ? v! : "?",
          ]),
        },
        code: `etudiant.… ← ${student[answer]![1]}`,
        question: [
          "Tap the destination field.",
          "Touche le champ de destination.",
        ],
        answer,
      })),
    ],
    { sheet: { title: "etudiant", fields: student } },
    [
      "Kéfi is the surname and Nour the given name. F is one character.",
      "Kéfi est le nom et Nour le prénom. F est un caractère.",
    ],
    [
      "The date is one string. Next, split it into fields so we can read the year directly.",
      "La date est une seule chaîne. Décompose-la maintenant pour accéder directement à l’année.",
    ],
  ),
  studentDate: mission(
    [
      "Activity 3 · Inside an array of records",
      "Activité 3 · Dans un tableau de fiches",
    ],
    [
      "Represent a class of 4 to 30 students. Build Date before Fiche, then follow the path to the first student’s birth year.",
      "Représente une classe de 4 à 30 élèves. Construis Date avant Fiche puis suis le chemin jusqu’à l’année de naissance du premier élève.",
    ],
    [
      {
        sheet: {
          title: "Date",
          fields: [
            ["jour", "entier"],
            ["mois", "chaîne"],
            ["annee", "entier"],
          ],
        },
        code: "Fiche · date_nais : …",
        question: [
          "Which type groups the three parts?",
          "Quel type regroupe les trois parties ?",
        ],
        choices: ["Date", "chaîne", "entier"],
        answer: 0,
      },
      {
        code: "TDNT · Tab = …\nTDO · T : Tab",
        question: [
          "Reserve space for the largest class.",
          "Prévois la classe la plus grande.",
        ],
        choices: [
          "Tableau de 4 Fiches",
          "Tableau de 30 Dates",
          "Tableau de 30 Fiches",
        ],
        answer: 2,
      },
      {
        tiles: { name: "T", items: ["Nour", "Ali", "Inès", "Aziz"] },
        question: [
          "Open the first student’s record.",
          "Ouvre la fiche du premier élève.",
        ],
        answer: 0,
      },
      {
        sheet: {
          title: "T[0]",
          fields: [
            ...student.slice(0, 3),
            ["date_nais", "Date ↗"],
            ["moy", "13.25"],
          ],
        },
        question: [
          "Open the nested record.",
          "Ouvre l’enregistrement imbriqué.",
        ],
        answer: 3,
      },
      {
        sheet: {
          title: "T[0].date_nais",
          fields: [
            ["jour", "27"],
            ["mois", "11"],
            ["annee", "1983"],
          ],
        },
        question: ["Read the year.", "Lis l’année."],
        answer: 2,
      },
    ],
    { code: "T[0].date_nais.annee → 1983" },
    [
      "An index selects a student. Each dot opens one field.",
      "Un indice sélectionne un élève. Chaque point ouvre un champ.",
    ],
    [
      "All 30 slots share the same structure. The program uses only the first n.",
      "Les 30 cases ont la même structure. Le programme utilise seulement les n premières.",
    ],
  ),
  validateStaff: mission(
    [
      "Activity 4 · Check each employee",
      "Activité 4 · Contrôle chaque employé",
    ],
    [
      "The company stores a full name, grade G1 to G4, unsigned tax code and insurance O or N. Accept or reject each entry.",
      "La société conserve le nom complet, le grade G1 à G4, le code fiscal non signé et l’assurance O ou N. Valide ou refuse chaque saisie.",
    ],
    [
      ["n", "4", 1],
      ["n", "120", 1],
      ["grade", "G5", 0],
      ["grade", "G2", 1],
      ["code", "-8", 0],
      ["am", "O", 1],
      ["am", "Y", 0],
    ].map(([k, v, a]) => ({
      slots: [[String(k), String(v)]],
      question: ["Is this value allowed?", "Cette valeur est-elle autorisée ?"],
      choices: [
        ["Reject", "Refuser"],
        ["Accept", "Accepter"],
      ],
      answer: Number(a),
    })),
    {
      sheet: {
        title: "Fiche",
        fields: [
          ["nom", "chaîne"],
          ["grade", "chaîne"],
          ["code", "entier non signé"],
          ["am", "caractère"],
        ],
      },
    },
    [
      "4 ≤ n ≤ 120. Use G1–G4, a nonnegative code and O or N.",
      "4 ≤ n ≤ 120. Utilise G1 à G4, un code positif ou nul et O ou N.",
    ],
    [
      "Remplir validates each record. Lecture can check both a stored grade and the grade we want to find.",
      "Remplir contrôle chaque fiche. Lecture valide le grade saisi et le grade recherché.",
    ],
  ),
  staffPlan: mission(
    ["Connect the modules", "Relie les modules"],
    [
      "Build Gestion. Fill the array, read a grade, save the count and display the results.",
      "Construis Gestion. Remplis le tableau, lis un grade, conserve le nombre trouvé puis affiche les résultats.",
    ],
    sequence(
      roster,
      [2, 0, 3, 1],
      ["Which call comes next?", "Quel appel vient ensuite ?"],
    ),
    {
      code: "Remplir(T, n)\nLecture(g)\nnb ← Chercher(T, n, g)\nAfficher(T, n, nb)",
    },
    [
      "Chercher returns an integer. Keep it in nb before calling Afficher.",
      "Chercher renvoie un entier. Conserve-le dans nb avant d’appeler Afficher.",
    ],
    [
      "Chercher returns the count. Afficher can now list all records and calculate the percentage.",
      "Chercher renvoie l’effectif. Afficher peut lister toutes les fiches et calculer le pourcentage.",
    ],
  ),
  gradeCount: mission(
    ["Find the G2 employees", "Repère les employés G2"],
    [
      "Tap each G2 employee in order, then work out the percentage. Try another grade in the editable roster.",
      "Touche chaque employé G2 dans l’ordre puis calcule le pourcentage. Essaie un autre grade dans le tableau modifiable.",
    ],
    ...gradeMoves(),
    [
      "Match the grade exactly. Multiply the count by 100 and divide by the total number of employees.",
      "Compare les grades. Multiplie l’effectif par 100 et divise par le nombre total d’employés.",
    ],
    [
      "Two of four employees have grade G2. Test a grade that nobody has.",
      "Deux employés sur quatre ont le grade G2. Essaie un grade absent.",
    ],
  ),
};
function gradeMoves(): [Move[], { code: string }] {
  const fields = gradeRows.map(([name, grade]) => [name!, grade!]);
  return [
    [
      {
        sheet: { title: "G2 · nb = 0", fields },
        question: ["Select the first match.", "Choisis le premier résultat."],
        answer: 0,
      },
      {
        sheet: { title: "G2 · nb = 1", fields, active: 0 },
        question: ["Select the next match.", "Choisis le résultat suivant."],
        answer: 2,
      },
      {
        code: "nb = 2   ·   n = 4\np ← nb * 100 / n",
        question: [
          "Which percentage will be displayed?",
          "Quel pourcentage sera affiché ?",
        ],
        choices: ["2%", "25%", "50%", "100%"],
        answer: 2,
      },
    ],
    { code: "G2 → 2 / 4 → 50%" },
  ];
}
