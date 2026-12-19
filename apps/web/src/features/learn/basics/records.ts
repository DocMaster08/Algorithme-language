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
      "For each instruction, read the name after the dot and select that field in the record resultat. Watch which value changes when you assign a mark or read a coefficient.",
      "Pour chaque instruction, lis le nom après le point et sélectionne ce champ dans la fiche resultat. Observe ce qui change quand tu affectes une note ou lis un coefficient.",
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
      "Choose the TDO declaration for etudiant of type Fiche. Then select the field that should receive each value for Nour Kéfi. Store the date as text and the exam average as a real number.",
      "Choisis la déclaration de la variable etudiant de type Fiche dans le TDO. Puis sélectionne le champ qui reçoit chaque valeur de la fiche de Nour Kéfi. La date est une chaîne et la moyenne du bac est un réel.",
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
      "Accept or reject each value. The staff size n must be 4 to 120 inclusive. A grade is G1, G2, G3 or G4. The tax code is an integer ≥ 0. Insurance (am) accepts only O or N.",
      "Accepte ou refuse chaque valeur. L’effectif n doit être compris entre 4 et 120 inclus. Le grade vaut G1, G2, G3 ou G4. Le code fiscal est un entier ≥ 0. L’assurance (am) accepte seulement O ou N.",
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
      "Select the calls for Gestion in order. The size n is known. Load the employee records, read the requested grade g, count its matches in nb, then display the results.",
      "Choisis les appels de Gestion dans l’ordre. L’effectif n est connu. Remplis les fiches, lis le grade g demandé, mémorise le nombre de correspondances dans nb, puis affiche les résultats.",
    ],
    sequence(
      roster,
      [2, 0, 3, 1],
      [
        [
          "Which call loads the employee records?",
          "Quel appel remplit les fiches des employés ?",
        ],
        [
          "Which call asks for the grade to count?",
          "Quel appel demande le grade à compter ?",
        ],
        [
          "Which line stores the count for this grade?",
          "Quelle ligne mémorise l’effectif de ce grade ?",
        ],
        [
          "How do we display the results using nb?",
          "Comment afficher les résultats à partir de nb ?",
        ],
      ],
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
      "Select every G2 employee from left to right. Divide your count by the total staff size and multiply by 100. Choose that percentage, then try a different grade.",
      "Sélectionne tous les employés de grade G2 de gauche à droite. Divise leur nombre par l’effectif total et multiplie par 100. Choisis ce pourcentage, puis essaie un autre grade.",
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
