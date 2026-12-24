import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  body,
  seq,
} from "./practice.js";
import { code, flow, note, same, table, tdo } from "./model.js";
const markFields = unit(
  ["Activity 1 · A mark record", "Activité 1 · Une note"],
  [
    "Choose fields for a record and distinguish the type from its variable.",
    "Choisis les champs d’un enregistrement et distingue le type de la variable.",
  ],
  skill(
    ["One object, several types", "Un objet, plusieurs types"],
    [
      "A mark belongs to a subject and has a coefficient. An integer array cannot also hold the subject name. A record groups these different values under field names.",
      "Une note concerne une matière et possède un coefficient. Un tableau d’entiers ne peut pas contenir aussi le nom de la matière. Un enregistrement réunit ces valeurs de types différents dans des champs nommés.",
    ],
    [
      table(
        [["Field", "Champ"], ["Example", "Exemple"], same("Type")],
        ["matiere", '"Algo"', "Chaîne"],
        ["valeur", "16", "Entier"],
        ["coefficient", "3", "Entier"],
      ),
    ],
    [
      "Look at the kind of value, not the field order.",
      "Observe la nature de la valeur et non l’ordre des champs.",
    ],
    [
      "Use Chaîne for a name and Entier for a whole number.",
      "Utilise Chaîne pour un nom et Entier pour un nombre entier.",
    ],
    (v) => {
      const keys = ["matiere", "valeur", "coefficient"];
      if (v % 2) keys.reverse();
      return predict(
        [
          "Use the French type names Chaîne or Entier for each field. Marks are whole numbers.",
          "Indique pour chaque champ le type Chaîne ou Entier. Les notes sont entières.",
        ],
        `matiere = "${["Algo", "Maths", "Anglais", "Histoire"][v]}"\nvaleur = ${v + 13}\ncoefficient = ${v + 1}`,
        keys,
        keys.map((k) => (k === "matiere" ? "Chaîne" : "Entier")),
        [
          "The name describes the subject. The two integers can enter a calculation.",
          "Le nom identifie la matière. Les deux entiers servent dans un calcul.",
        ],
      );
    },
  ),
  skill(
    ["Declare once, use twice", "Déclarer une fois, utiliser deux fois"],
    [
      "In the TDNT define Note with its three fields. In the TDO give each variable the type Note. Changing one variable leaves the other untouched.",
      "Définis Note et ses trois champs dans le TDNT. Dans le TDO attribue le type Note à chaque variable. Modifier une variable ne change pas l’autre.",
    ],
    [
      code(
        "Note = Enregistrement\n    valeur, coefficient : entier\n    matiere : chaîne\nFin Note",
      ),
      tdo(["a, b", "Note"]),
      note(
        "a.valeur and b.valeur refer to different storage.",
        "a.valeur et b.valeur désignent deux emplacements distincts.",
      ),
    ],
    [
      "The type is written before = Enregistrement.",
      "Le type précède = Enregistrement.",
    ],
    [
      "Follow the letter before each dot.",
      "Repère la lettre avant chaque point.",
    ],
    (v) =>
      predict(
        [
          "Give the TDO type of b and both final marks. Both variables are records of type Note.",
          "Donne le type de b dans le TDO puis les deux notes finales. Les deux variables sont de type Note.",
        ],
        `a.valeur ← ${10 + v}\nb.valeur ← a.valeur\na.valeur ← ${17 - v}`,
        ["b : ?", "a.valeur", "b.valeur"],
        ["Note", 17 - v, 10 + v],
        [
          "Copying a value does not link the fields.",
          "Copier une valeur ne relie pas les champs.",
        ],
      ),
  ),
);
const studentCardData = unit(
  ["Activity 2 · A student card", "Activité 2 · Fiche d’un élève"],
  [
    "Read and update individual fields using the dot.",
    "Lis et modifie des champs avec la notation pointée.",
  ],
  skill(
    ["Address a field by name", "Désigner un champ par son nom"],
    [
      "Declare nom, prenom and date_nais as strings, sexe as a character and moy as a real. A date written as text is convenient for display. Later we will separate its components.",
      "Déclare nom, prenom et date_nais comme chaînes, sexe comme caractère et moy comme réel. Une date sous forme de texte facilite l’affichage. Nous séparerons ensuite ses composantes.",
    ],
    [
      code(`etudiant.nom ← "Kéfi"
etudiant.prenom ← "Nour"
etudiant.sexe ← 'F'
etudiant.date_nais ← "27/11/1983"
etudiant.moy ← 13.25`),
      code("Lire(etudiant.moy)\nÉcrire(etudiant.prenom, etudiant.moy)"),
    ],
    ["Write the variable first.", "Écris d’abord la variable."],
    [
      "Separate the variable and field with a dot.",
      "Sépare la variable et le champ par un point.",
    ],
    (v) => {
      const a = ["eleve", "e", "fiche", "candidat"][v]!;
      return predict(
        [
          `Write the two field expressions for variable ${a}. Use the field names shown.`,
          `Écris les deux expressions d’accès de la variable ${a}. Utilise les noms de champs affichés.`,
        ],
        "nom · prenom · sexe · date_nais · moy",
        ["prenom", "moy"],
        [a + ".prenom", a + ".moy"],
        [
          "A field name needs its record to identify a particular student.",
          "Le nom du champ doit être associé à sa fiche pour identifier l’élève.",
        ],
      );
    },
  ),
  skill(
    ["Edit just the average", "Modifier seulement la moyenne"],
    [
      "An assignment can use the previous value of a field. The other fields stay unchanged. With a bonus of 0.5, Nour’s 13.25 becomes 13.75.",
      "Une affectation peut utiliser la valeur précédente d’un champ. Les autres champs restent inchangés. Avec un bonus de 0.5, la moyenne de Nour passe de 13.25 à 13.75.",
    ],
    [
      code("etudiant.moy ← etudiant.moy + 0.5"),
      flow(same("Nour · 13.25"), same("Nour · 13.75")),
    ],
    [
      "Keep the record name on both sides.",
      "Garde le nom de la fiche des deux côtés.",
    ],
    [
      "Add the bonus to the existing average.",
      "Ajoute le bonus à la moyenne existante.",
    ],
    (v) => {
      const k = v + 1;
      return practice(
        "←",
        [
          `The record e contains prenom (Chaîne) and moy (Réel). Add ${k} to e.moy in one assignment.`,
          `La fiche e contient prenom (Chaîne) et moy (Réel). Ajoute ${k} à e.moy en une affectation.`,
        ],
        `Algorithme Bonus\ntype\nFiche = Enregistrement\nprenom: chaîne\nmoy: réel\nFin Fiche\nvar\ne: Fiche\nDébut\nLire(e.prenom)\nLire(e.moy)\n□\nÉcrire(e.prenom,e.moy)\nFin`,
        `e.moy ← e.moy + ${k}`,
        [
          ["Nour\n13.25", "Nour " + (13.25 + k)],
          ["Ali\n8.5", "Ali " + (8.5 + k)],
          ["Lina\n0", "Lina " + k],
        ],
        [
          "Only the field on the left changes.",
          "Seul le champ à gauche est modifié.",
        ],
      );
    },
  ),
);
const studentDate = unit(
  ["Activity 3 · A class roster", "Activité 3 · Une classe"],
  [
    "Combine an array of records with a nested date.",
    "Combine un tableau de fiches et une date imbriquée.",
  ],
  skill(
    [
      "Build the types from the inside out",
      "Définir les types de l’intérieur vers l’extérieur",
    ],
    [
      "To compare birth years, store the date as a record. Define Date first because Fiche uses it. Define Tab last because it contains Fiche values.",
      "Pour comparer les années de naissance, représente la date par un enregistrement. Définis Date avant Fiche qui l’utilise. Définis Tab en dernier car il contient des fiches.",
    ],
    [
      code(
        "Date = Enregistrement\n    jour, annee : entier\n    mois : chaîne\nFin Date\nFiche = Enregistrement\n    nom, prenom : chaîne\n    sexe : caractère\n    date_nais : Date\n    moy : réel\nFin Fiche\nTab = Tableau de 30 Fiches",
      ),
      tdo(["T", "Tab"], ["n, i", "Entier"]),
    ],
    ["Start from T and select the record.", "Pars de T et choisis la fiche."],
    [
      "Open date_nais before selecting annee.",
      "Entre dans date_nais avant de sélectionner annee.",
    ],
    (v) =>
      predict(
        [
          "Give the types reached at each step. Use Fiche, Date and the French primitive types.",
          "Donne les types atteints à chaque étape. Utilise Fiche, Date et les types de base en français.",
        ],
        `T : Tableau de 30 Fiches\nFiche.date_nais : Date\nDate.jour, Date.annee : Entier\nDate.mois : Chaîne\ni = ${v}`,
        [
          "T[i]",
          "T[i].date_nais",
          "T[i].date_nais." + (v % 2 ? "mois" : "annee"),
        ],
        ["Fiche", "Date", v % 2 ? "Chaîne" : "Entier"],
        [
          "Index first, then follow each named field.",
          "Utilise l’indice puis suis chaque champ nommé.",
        ],
      ),
  ),
  skill(
    ["Capacity and class size", "Capacité et effectif"],
    [
      "There are 30 available cells but only n occupied ones, with 4 ≤ n ≤ 30. Read fields of T[i] for i from 0 to n − 1. A date needs one more dot.",
      "Le tableau offre 30 places mais seules n sont occupées, avec 4 ≤ n ≤ 30. Lis les champs de T[i] pour i de 0 à n − 1. Une date exige un point supplémentaire.",
    ],
    [
      code(
        "Lire(T[i].date_nais.annee)\nÉcrire(T[i].prenom, T[i].date_nais.annee, T[i].moy)",
      ),
      flow(same("T[2]"), same("date_nais"), same("annee")),
    ],
    [
      "The last occupied index depends on n.",
      "Le dernier indice occupé dépend de n.",
    ],
    [
      "Use a numerical index and two dots.",
      "Utilise un indice numérique et deux points de séparation.",
    ],
    (v) => {
      const n = [4, 30, 12, 21][v]!,
        f = v % 2 ? "jour" : "annee";
      return predict(
        [
          `Give the last occupied index and the expression accessing its ${f} field. Use a numeric index.`,
          `Donne le dernier indice occupé et l’expression pour accéder à son champ ${f}. Utilise un indice numérique.`,
        ],
        `T[i].date_nais.${f}   n = ${n}`,
        ["i max", f],
        [n - 1, `T[${n - 1}].date_nais.${f}`],
        [
          "Unused cells do not represent students.",
          "Les cases inutilisées ne représentent pas des élèves.",
        ],
      );
    },
  ),
);
const staffChecks = unit(
  [
    "Activity 4 · Validate employee records",
    "Activité 4 · Contrôler les fiches du personnel",
  ],
  [
    "Reject invalid counts, grades and insurance codes before storing a record.",
    "Refuse les effectifs, grades et codes d’assurance invalides avant de valider une fiche.",
  ],
  skill(
    ["Size the array for the maximum", "Prévoir l’effectif maximal"],
    [
      "Use a record for each employee and 120 cells for the company. Store the full name, grade, unsigned tax code and one insurance character. Only accept counts from 4 through 120.",
      "Prévois une fiche par employé et 120 cases pour l’entreprise. Stocke le nom complet, le grade, le code fiscal non signé et un caractère pour l’assurance. Accepte les effectifs de 4 à 120 inclus.",
    ],
    [
      code(
        "Fiche = Enregistrement\n    nom : chaîne de 40 caractères\n    grade : chaîne\n    code : entier non signé\n    am : caractère\nFin Fiche\nTab = Tableau de 120 Fiches",
      ),
      code("Répéter\n    Lire(n)\nJusqu'à (n >= 4) ET (n <= 120)"),
    ],
    [
      "Check the two limits separately.",
      "Vérifie séparément les deux limites.",
    ],
    ["Both endpoints are allowed.", "Les deux bornes sont admises."],
    (v) => {
      const a = [3 + v, v === 3 ? 121 : 120 - v, 121 + v];
      return predict(
        [
          "Enter Vrai or Faux for each proposed count.",
          "Écris Vrai ou Faux pour chaque effectif proposé.",
        ],
        "4 ≤ n ≤ 120",
        a.map((n) => "n = " + n),
        a.map((n) => (n >= 4 && n <= 120 ? "Vrai" : "Faux")),
        [
          "A full array is valid. A 121st employee would need another cell.",
          "Un tableau plein est valide. Un 121e employé nécessiterait une case supplémentaire.",
        ],
      );
    },
  ),
  skill(
    ["One validation per field", "Un contrôle par champ"],
    [
      "Use Lecture(@g) for a grade, both when filling the array and when requesting the search target. Validate insurance separately with uppercase O for yes or N for no. A mistake in one field should not erase the others.",
      "Utilise Lecture(@g) pour le grade lors du remplissage et pour la cible de recherche. Contrôle séparément l’assurance avec O pour oui ou N pour non. Une erreur sur un champ ne doit pas effacer les autres.",
    ],
    [
      code(
        'Répéter\n    Lire(g)\nJusqu\'à (g = "G1") OU (g = "G2") OU (g = "G3") OU (g = "G4")',
      ),
      code(
        "Répéter\n    Lire(T[i].am)\nJusqu'à (T[i].am = 'O') OU (T[i].am = 'N')",
      ),
    ],
    [
      "A grade must be one of G1 through G4.",
      "Le grade appartient à G1, G2, G3 ou G4.",
    ],
    [
      "The letter O differs from the digit 0.",
      "La lettre O est différente du chiffre 0.",
    ],
    (v) =>
      predict(
        [
          "For each grade and insurance pair, enter Vrai only if both are valid, otherwise Faux.",
          "Pour chaque couple grade et assurance, écris Vrai si les deux sont valides, Faux sinon.",
        ],
        "G1 … G4 · O / N",
        [
          "G" + (v + 1) + " · O",
          "G" + (v + 2) + " · N",
          v === 1 ? "G3 · O" : "G3 · 0",
        ],
        ["Vrai", v === 3 ? "Faux" : "Vrai", v === 1 ? "Vrai" : "Faux"],
        [
          "Both fields must pass their own checks.",
          "Les deux champs doivent réussir leurs contrôles.",
        ],
      ),
  ),
);
const gradeCount = unit(
  ["Activity 4 · Report by grade", "Activité 4 · Bilan par grade"],
  [
    "Display the roster and calculate a grade’s share of the workforce.",
    "Affiche les fiches et calcule la part d’un grade dans l’effectif.",
  ],
  skill(
    ["Separate the four jobs", "Séparer les quatre tâches"],
    [
      "Remplir passes back T and n. Lecture reads the requested grade. Chercher counts matches. Save its return value in nb before calling Afficher with the roster and the count.",
      "Remplir fournit T et n. Lecture lit le grade demandé. Chercher compte les correspondances. Mémorise son résultat dans nb avant d’appeler Afficher avec les fiches et l’effectif trouvé.",
    ],
    [
      code("Remplir(T,n)\nLecture(g)\nnb ← Chercher(T,n,g)\nAfficher(T,n,nb)"),
      code(
        "nb ← 0\nPour i de 0 à n - 1 Faire\n    Si T[i].grade = g Alors\n        nb ← nb + 1\n    Fin Si\nFin Pour\nRetourner nb",
      ),
    ],
    ["Start nb at zero.", "Initialise nb à zéro."],
    [
      "Add one only on an exact grade match.",
      "Ajoute un uniquement si les grades correspondent.",
    ],
    (v) => {
      const g = "G" + (v + 1),
        a = ["G2", "G1", "G2", "G4"];
      return predict(
        ["Give nb after each employee.", "Donne nb après chaque employé."],
        `g = ${g}\n${a.join(" | ")}`,
        seq(4).map((i) => "i = " + i),
        a.map((_, i) => a.slice(0, i + 1).filter((x) => x === g).length),
        [
          "A nonmatch leaves the previous count unchanged.",
          "Un grade différent laisse le compteur inchangé.",
        ],
      );
    },
  ),
  skill(
    ["Choose the denominator", "Choisir le dénominateur"],
    [
      "Display each record using T[i]. The percentage compares the selected grade with all employees, so divide by n. Use / to preserve a fractional percentage.",
      "Affiche chaque fiche avec T[i]. Le pourcentage compare le grade choisi à tout le personnel, donc divise par n. Utilise / pour garder la partie décimale.",
    ],
    [
      code(
        "Pour i de 0 à n - 1 Faire\n    Écrire(T[i].nom, T[i].grade, T[i].code, T[i].am)\nFin Pour\nÉcrire(nb)\nÉcrire(nb * 100 / n)",
      ),
      flow(same("2 / 4"), same("0.5"), same("50 %")),
    ],
    [
      "Multiply the matching count by 100.",
      "Multiplie l’effectif trouvé par 100.",
    ],
    [
      "Divide by the total number of employees.",
      "Divise par l’effectif total.",
    ],
    (v) => {
      const k = ["nb", "effectif", "trouves", "nombre"][v]!;
      return practice(
        "Écrire",
        [
          `Print just the numeric percentage. The integers ${k} and n hold the matching count and total respectively.`,
          `Affiche uniquement le pourcentage numérique. Les entiers ${k} et n indiquent respectivement l’effectif trouvé et le total.`,
        ],
        body(k + ", n: entier", `Lire(${k},n)\n□`),
        `Écrire(${k} * 100 / n)`,
        [
          ["2\n4", "50"],
          ["1\n8", "12.5"],
          ["0\n6", "0"],
          ["9\n9", "100"],
        ],
        [
          "DIV would lose the half point for one out of eight.",
          "DIV ferait perdre le demi-point pour une personne sur huit.",
        ],
      );
    },
  ),
);
const topics = {
  markFields,
  studentCardData,
  studentDate,
  staffChecks,
  gradeCount,
};
export const recordPages = { ...topics, recordReview: assessment(topics) };
