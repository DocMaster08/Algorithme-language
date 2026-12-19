import { mission, sequence, type Move } from "./mission.js";

const marks = ["10", "13.5", "14"];
const data = ["8", "0", "13", "4"];
const people = ["Nour", "Sami", "Rim", "Amir"];
const gradesFile = { name: "notes.txt", items: marks };
const carnet = { name: "donnee_Eleve.dat", items: people };
const open = 'Ouvrir("notes.txt", fiche, "r")';
const line = "Lire_ligne(fiche, ch)";
const creation = [
  "Écrire(eleve, info)",
  "Fermer(eleve)",
  'Ouvrir("donnee_Eleve.dat", eleve, "wb")',
  "Lire(info.nom_prenom)",
];
const numberFile = { name: "Nombres.FCH", items: data };
const readCode = 'Ouvrir("donnee_Eleve.dat", eleve, "rb")';
const control = ["Lire(fiche, ch)", line, "Fin_fichier(fiche)"];
export const files = {
  blocks: mission(
    ["Where is the next read?", "Où aura lieu la prochaine lecture ?"],
    [
      "A named file stores a sequence of values. Its cursor points to the next one. Read the first three blocks in order.",
      "Un fichier nommé contient une suite de valeurs. Le pointeur désigne la prochaine. Lis les trois premiers blocs dans l’ordre.",
    ],
    [0, 1, 2].map((cursor) => ({
      tiles: { ...numberFile, cursor },
      code: "Lire(nombre, v)",
      question: ["Tap the next block.", "Touche le prochain bloc."],
      answer: cursor,
    })),
    { code: "Pointer(nombre, 2) → Lire(nombre, v) → v = 13" },
    [
      "Start at 0. Each read advances the cursor by one record.",
      "Commence à 0. Chaque lecture avance le pointeur d’un élément.",
    ],
    [
      "After three reads, the next value is 4. The file still contains all four numbers.",
      "Après trois lectures, la prochaine valeur est 4. Le fichier contient encore les quatre nombres.",
    ],
  ),
  direct: mission(
    ["Skip straight to a record", "Va directement à une fiche"],
    [
      "Reach Amir, the fourth student. First count how many reads it takes from the beginning. Then choose the index for Pointer to reach him directly. The first record has index 0.",
      "Retrouve Amir, le quatrième élève. Compte d’abord les lectures nécessaires depuis le début. Choisis ensuite l’indice à donner à Pointer pour y aller directement. La première fiche porte l’indice 0.",
    ],
    [
      {
        tiles: { ...carnet, cursor: 0 },
        question: [
          "How many sequential reads reach Amir?",
          "Combien de lectures séquentielles pour atteindre Amir ?",
        ],
        choices: ["1", "3", "4"],
        answer: 2,
      },
      {
        tiles: carnet,
        code: "Pointer(eleve, …)",
        question: [
          "Tap the position for a direct read of Amir.",
          "Touche la position pour lire Amir directement.",
        ],
        answer: 3,
      },
    ],
    {
      tiles: { ...carnet, cursor: 3 },
      code: "Pointer(eleve, 3)\nLire(eleve, info)",
    },
    [
      "The first position is 0. A direct access can skip earlier records.",
      "La première position est 0. L’accès direct peut sauter les fiches précédentes.",
    ],
    [
      "Sequential access visits preceding records. Direct access sets the cursor before reading.",
      "L’accès séquentiel parcourt les fiches précédentes. L’accès direct positionne le pointeur avant de lire.",
    ],
  ),
  textTypes: mission(
    ["1.1 · Plan the marks table", "1.1 · Prépare le tableau de notes"],
    [
      "Each line of notes.txt holds one mark as text. Choose a TDO type for each name. Distinguish the file itself, the text read from it, the converted mark and the integer counters.",
      "Chaque ligne de notes.txt contient une note en texte. Choisis un type dans le TDO pour chaque nom. Distingue le fichier, la ligne lue, la note convertie et les compteurs entiers.",
    ],
    ["fiche", "ch", "T", "i, cp"].map((v, i) => ({
      tiles: gradesFile,
      code: `TDO · ${v} : …`,
      question: ["Which declaration fits?", "Quelle déclaration convient ?"],
      choices: ["chaîne", "Tableau de 30 réels", "fichier texte", "entier"],
      answer: [2, 0, 1, 3][i]!,
    })),
    {
      sheet: {
        title: "TDO",
        fields: [
          ["fiche", "fichier texte"],
          ["ch", "chaîne"],
          ["T", "Tableau de 30 réels"],
          ["i, cp", "entier"],
        ],
      },
    },
    [
      "The raw line is text. Valeur turns it into a real number.",
      "La ligne brute est une chaîne. Valeur la convertit en réel.",
    ],
    [
      "The file name identifies the data. The variable fiche is the handle used by the algorithm.",
      "Le nom du fichier identifie les données. La variable fiche permet à l’algorithme de les manipuler.",
    ],
  ),
  openNotes: mission(
    ["1.2 · Open without erasing", "1.2 · Ouvre sans effacer"],
    [
      "Open notes.txt without changing the marks. Select the mode that lets fiche read the existing file.",
      "Ouvre notes.txt sans modifier les notes. Choisis le mode qui permet de lire le fichier existant avec fiche.",
    ],
    [
      {
        tiles: gradesFile,
        code: 'Ouvrir("notes.txt", fiche, …)',
        question: [
          "Which mode allows reading?",
          "Quel mode autorise la lecture ?",
        ],
        choices: ['"w"', '"r"', '"a"'],
        answer: 1,
      },
    ],
    { tiles: { ...gradesFile, cursor: 0 }, code: open },
    [
      "r reads. w replaces the contents. a adds text at the end.",
      "r lit. w remplace le contenu. a ajoute du texte à la fin.",
    ],
    [
      "The cursor starts at the first line. Use Fermer when finished.",
      "Le pointeur commence à la première ligne. Utilise Fermer à la fin.",
    ],
  ),
  readLines: mission(
    ["1.3 · Fill the array", "1.3 · Remplis le tableau"],
    [
      "Load the marks into an array. Choose how to read a line, convert it to a number and detect the end of the file. Track the cursor so you never read past the last line.",
      "Charge les notes dans un tableau. Choisis comment lire une ligne, la convertir en nombre et détecter la fin du fichier. Suis le pointeur pour ne jamais dépasser la dernière ligne.",
    ],
    [
      {
        tiles: { ...gradesFile, cursor: 0 },
        question: [
          "Which instruction reads a single line?",
          "Quelle instruction lit une seule ligne ?",
        ],
        choices: control,
        answer: 1,
      },
      {
        code: 'ch = "13.5"\nT[i] ← …',
        question: [
          "Which expression gives a number?",
          "Quelle expression donne un nombre ?",
        ],
        choices: ["Valeur(ch)", "ConvCh(ch)", "Long(ch)"],
        answer: 0,
      },
      ...marks.map((x, i): Move => ({
        tiles: { ...gradesFile, cursor: i },
        code: `ch = "${x}"   ·   i = ${i}`,
        question: [
          "Which cell receives the mark at index i?",
          "Quelle case reçoit la note d’indice i ?",
        ],
        choices: ["T[0]", "T[1]", "T[2]"],
        answer: i,
      })),
      {
        tiles: { ...gradesFile, cursor: 3 },
        code: "i = 3",
        question: [
          "Which action is safe now?",
          "Quelle action est sûre maintenant ?",
        ],
        choices: [line, "Fermer(fiche)"],
        answer: 1,
      },
    ],
    {
      tiles: { name: "T", items: marks },
      code: "Tant que Non Fin_fichier(fiche) Faire\n  Lire_ligne(fiche, ch)\n  T[i] ← Valeur(ch)\n  i ← i + 1\nFin Tant que",
    },
    [
      "Fin_fichier becomes true after the final line. Occupied indices run from 0 to i − 1.",
      "Fin_fichier devient vrai après la dernière ligne. Les indices remplis vont de 0 à i − 1.",
    ],
    [
      "Three reads filled T[0] to T[2]. Index 3 is the next free position.",
      "Trois lectures ont rempli T[0] à T[2]. L’indice 3 est la prochaine position libre.",
    ],
  ),
  readWhole: mission(
    ["1.4 · Read everything at once", "1.4 · Lis tout en une fois"],
    [
      "Reopen the file at the beginning. Recover its text without a loop, including the line breaks.",
      "Rouvre le fichier au début. Récupère tout le texte sans boucle, sauts de ligne compris.",
    ],
    [
      {
        tiles: { ...gradesFile, cursor: 0 },
        code: open,
        question: [
          "Which call reads all remaining text?",
          "Quel appel lit tout le texte restant ?",
        ],
        choices: control,
        answer: 0,
      },
    ],
    { code: open + "\nLire(fiche, ch)\nFermer(fiche)" },
    [
      "Lire_ligne stops at one line break. Lire consumes the remaining text.",
      "Lire_ligne s’arrête au premier saut de ligne. Lire récupère le texte restant.",
    ],
    [
      "The result is one string. The example first creates notes.txt because each run uses fresh virtual files.",
      "Le résultat est une seule chaîne. L’exemple crée d’abord notes.txt car chaque exécution utilise de nouveaux fichiers virtuels.",
    ],
  ),
  averageFile: mission(
    [
      "Activity 2 · Save the class average",
      "Activité 2 · Enregistre la moyenne",
    ],
    [
      "Calculate the mean of the three marks, then write it as text in moyenne.txt. Change the marks and inspect the saved result.",
      "Calcule la moyenne des trois notes puis écris-la sous forme de texte dans moyenne.txt. Modifie les notes et consulte le résultat enregistré.",
    ],
    [
      {
        tiles: { name: "T", items: marks },
        code: "s ← 0\nPour cp de 0 à i - 1 Faire\n  s ← s + …",
        question: [
          "Which cell changes each turn?",
          "Quelle case change à chaque tour ?",
        ],
        choices: ["T[i]", "T[cp]", "T[0]"],
        answer: 1,
      },
      {
        code: "moy ← 37.5 / 3",
        question: ["Predict the result.", "Prévois le résultat."],
        choices: ["12.5", "13.5", "37.5"],
        answer: 0,
      },
      {
        code: 'Ouvrir("moyenne.txt", ficheMoy, …)',
        question: [
          "Which mode replaces the previous average?",
          "Quel mode remplace la moyenne précédente ?",
        ],
        choices: ['"a"', '"r"', '"w"'],
        answer: 2,
      },
      {
        code: "Écrire(ficheMoy, …)",
        question: [
          "Convert the mean to text.",
          "Convertis la moyenne en texte.",
        ],
        choices: ["Valeur(moy)", "ConvCh(moy)"],
        answer: 1,
      },
    ],
    { tiles: { name: "moyenne.txt", items: ["12.5"] } },
    [
      "Sum each T[cp], divide by the count and replace the old text with w.",
      "Additionne les T[cp], divise par l’effectif puis remplace le texte avec w.",
    ],
    [
      "Close the output before reopening it for reading. Append mode a would keep the old mean too.",
      "Ferme le fichier avant de le relire. Le mode ajout a conserverait aussi l’ancienne moyenne.",
    ],
  ),
  carnetTypes: mission(
    ["3.1 · Design CARNET", "3.1 · Définis CARNET"],
    [
      "Store each student’s full name, sex, birth date and three marks together. Define the record before the file type.",
      "Conserve ensemble le nom complet, le sexe, la date de naissance et trois notes. Définis l’enregistrement avant le type fichier.",
    ],
    [
      {
        sheet: {
          title: "Fiche",
          fields: [
            ["nom_prenom", "chaîne"],
            ["sexe", "caractère"],
            ["date_naissance", "chaîne"],
            ["note1, note2, note3", "?"],
          ],
        },
        question: [
          "Which type accepts decimal marks?",
          "Quel type accepte les notes décimales ?",
        ],
        choices: ["entier", "réel", "booléen"],
        answer: 1,
      },
      {
        code: "TDNT · Carnet = …",
        question: [
          "What is stored in each block?",
          "Que contient chaque bloc ?",
        ],
        choices: ["Fichier de Fiches", "Fichier texte", "Fichier de réels"],
        answer: 0,
      },
    ],
    {
      sheet: {
        title: "TDO",
        fields: [
          ["info", "Fiche"],
          ["eleve", "Carnet"],
        ],
      },
    },
    [
      "One file element is an entire Fiche.",
      "Un élément du fichier est une Fiche complète.",
    ],
    [
      "info holds one student. eleve gives access to the sequence of records.",
      "info contient un élève. eleve donne accès à la suite des fiches.",
    ],
  ),
  writeStudent: mission(
    ["3.2 · Write a student record", "3.2 · Écris une fiche"],
    [
      "Create donnee_Eleve.dat. The other fields are ready. Read the student’s name, write the record and close the file.",
      "Crée donnee_Eleve.dat. Les autres champs sont prêts. Lis le nom de l’élève, écris la fiche puis ferme le fichier.",
    ],
    sequence(
      creation,
      [2, 3, 0, 1],
      [
        [
          "How do we create a binary file ready for writing?",
          "Comment créer un fichier binaire en écriture ?",
        ],
        [
          "Which field still needs the student’s name?",
          "Dans quel champ saisir le nom de l’élève ?",
        ],
        [
          "How do we save the entire record in one operation?",
          "Comment enregistrer toute la fiche en une seule opération ?",
        ],
        [
          "Which instruction finishes the write session?",
          "Quelle instruction termine l’écriture du fichier ?",
        ],
      ],
    ),
    { tiles: { ...carnet, items: ["Nour"] }, code: "Écrire(eleve, info)" },
    [
      "Open with wb before writing. Écrire stores the entire record in one operation.",
      "Ouvre avec wb avant d’écrire. Écrire enregistre toute la fiche en une opération.",
    ],
    [
      "wb creates or replaces a data file. Use ab to add another record without erasing the first.",
      "wb crée ou remplace un fichier de données. Utilise ab pour ajouter une fiche sans effacer la première.",
    ],
  ),
  readStudent: mission(
    ["3.3 · Read the class file", "3.3 · Consulte les fiches"],
    [
      "Read back each student and display all six fields. Choose how to open, read and access one mark.",
      "Relis chaque élève et affiche les six champs. Choisis comment ouvrir, lire puis accéder à une note.",
    ],
    [
      {
        tiles: carnet,
        question: [
          "Which mode keeps the records and allows reading?",
          "Quel mode conserve les fiches et permet la lecture ?",
        ],
        choices: ['"wb"', '"ab"', '"rb"'],
        answer: 2,
      },
      {
        tiles: { ...carnet, cursor: 0 },
        code: readCode,
        question: ["Read one entire record.", "Lis une fiche entière."],
        choices: ["Lire(eleve, info)", "Lire_ligne(eleve, ch)"],
        answer: 0,
      },
      {
        sheet: {
          title: "info",
          fields: [
            ["nom_prenom", "Nour Kéfi"],
            ["sexe", "F"],
            ["date_naissance", "27/11/1983"],
            ["note1", "10"],
            ["note2", "15"],
            ["note3", "20"],
          ],
        },
        code: "Écrire(info.note2)",
        question: ["Tap the displayed field.", "Touche le champ affiché."],
        answer: 4,
      },
    ],
    {
      code: "Tant que Non Fin_fichier(eleve) Faire\n  Lire(eleve, info)\n  Écrire(info.nom_prenom, info.sexe, info.date_naissance)\n  Écrire(info.note1, info.note2, info.note3)\nFin Tant que\nFermer(eleve)",
    },
    [
      "Read into info, then use a dot to select each field.",
      "Lis dans info puis utilise le point pour chaque champ.",
    ],
    [
      "Each Lire replaces info with the next record. Display its fields before advancing.",
      "Chaque Lire remplace info par la fiche suivante. Affiche les champs avant d’avancer.",
    ],
  ),
  countBoys: mission(
    ["3.4 · Count matching records", "3.4 · Compte les garçons"],
    [
      "Count the boys in four records. Start nbg at 0. For each record, select the new count. Add 1 if sexe = ‘G’ and keep the same count otherwise.",
      "Compte les garçons parmi les quatre fiches. Pars de nbg = 0. Pour chaque fiche, choisis le nouveau compteur. Ajoute 1 si sexe = ‘G’ et garde la même valeur sinon.",
    ],
    ["F", "G", "F", "G"].map((v, i) => ({
      tiles: { ...carnet, cursor: i },
      code: `info.sexe = '${v}'   ·   nbg = ${Math.floor(i / 2)}`,
      question: [
        "What is the count after this student?",
        "Combien après cet élève ?",
      ],
      choices: ["0", "1", "2", "3"],
      answer: Math.floor((i + 1) / 2),
    })),
    { tiles: { ...carnet, marked: [1, 3] }, code: "nbg = 2" },
    [
      "F leaves the count unchanged. G adds one.",
      "F conserve le compteur. G ajoute un.",
    ],
    [
      "Two records matched. Edit the class and rerun the complete write, read and count program.",
      "Deux fiches correspondent. Modifie la classe et relance l’écriture, la lecture et le comptage.",
    ],
  ),
  positiveFile: mission(
    ["Activity 4 · FichePositif", "Activité 4 · FichePositif"],
    [
      "Save nonnegative integers in Nombres.FCH. A negative input stops the procedure and stays out of the file. Then display everything stored.",
      "Enregistre les entiers positifs ou nuls dans Nombres.FCH. Une saisie négative arrête la procédure et reste hors du fichier. Affiche ensuite son contenu.",
    ],
    [
      ...[8, 0, 13, -1].map((v, i): Move => ({
        tiles: {
          name: "Nombres.FCH",
          items: [...data.slice(0, i), "·"],
          cursor: i,
        },
        code: `v = ${v}   ·   Tant que v >= 0 Faire`,
        question: [
          "Write this number or stop?",
          "Écrire ce nombre ou arrêter ?",
        ],
        choices: [
          ["Write", "Écrire"],
          ["Stop", "Arrêter"],
        ],
        answer: Number(v < 0),
      })),
      {
        code: 'Ouvrir("Nombres.FCH", nombre, "wb")\nSaisir(nombre)\nFermer(nombre)',
        question: [
          "Reopen before Afficher. Which mode?",
          "Rouvre avant Afficher. Quel mode ?",
        ],
        choices: ['"wb"', '"rb"', '"ab"'],
        answer: 1,
      },
    ],
    {
      tiles: { name: "Nombres.FCH", items: ["8", "0", "13"] },
      code: "Afficher(nombre)\nFermer(nombre)",
    },
    [
      "The test includes zero. Switch from wb to rb before reading.",
      "Le test inclut zéro. Passe de wb à rb avant de lire.",
    ],
    [
      "The stop value is never written. A negative first input gives an empty file.",
      "La valeur d’arrêt n’est jamais écrite. Une première valeur négative donne un fichier vide.",
    ],
  ),
  seekFile: mission(
    ["Append, measure and seek", "Ajoute, mesure et positionne"],
    [
      "Choose how to append 4 without losing the three numbers in the file. Predict the new size, then follow Pointer and Lire to select the value read. Count positions from 0.",
      "Choisis comment ajouter 4 sans perdre les trois nombres du fichier. Prévois la nouvelle taille, puis suis Pointer et Lire pour choisir la valeur lue. Compte les positions à partir de 0.",
    ],
    [
      {
        tiles: { ...numberFile, items: data.slice(0, 3) },
        question: [
          "Which mode preserves the three numbers when adding 4?",
          "Quel mode garde les trois nombres lors de l’ajout de 4 ?",
        ],
        choices: ['"rb"', '"wb"', '"ab"'],
        answer: 2,
      },
      {
        tiles: numberFile,
        code: "Taille_fichier(nombre)",
        question: [
          "How many values are stored now?",
          "Combien de valeurs sont enregistrées ?",
        ],
        choices: ["3", "4", "5"],
        answer: 1,
      },
      {
        tiles: numberFile,
        code: "Pointer(nombre, 2)\nLire(nombre, v)",
        question: [
          "Tap the value that will be read.",
          "Touche la valeur qui sera lue.",
        ],
        answer: 2,
      },
    ],
    { code: "Pointer(nombre, 2) → Lire(nombre, v) → v = 13" },
    [
      "The size counts all entries. The first position is zero.",
      "La taille compte tous les éléments. La première position vaut zéro.",
    ],
    [
      "The last valid record is at size − 1. Position size means end of file. Try both below.",
      "Le dernier élément est à taille − 1. La position taille désigne la fin. Essaie les deux ci-dessous.",
    ],
  ),
};
