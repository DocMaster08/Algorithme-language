import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  body,
} from "./practice.js";
import { code, flow, note, same, table, tdo } from "./model.js";

const fileAccess = unit(
  ["File organization and access", "Organisation et accès aux fichiers"],
  [
    "Locate the next item and choose an access method.",
    "Repère le prochain élément et choisis un mode d’accès.",
  ],
  skill(
    ["What does a file hold?", "Que contient un fichier ?"],
    [
      "A file is a named sequence stored on a medium such as a disk. Text files contain characters, programs contain instructions and typed data files contain elements of one declared type. A single element can be an entire record.",
      "Un fichier est une suite nommée enregistrée sur un support comme un disque. Un fichier texte contient des caractères, un programme contient des instructions et un fichier de données typé contient des éléments d’un même type déclaré. Une fiche complète peut former un seul élément.",
    ],
    [
      table(
        [
          ["Name", "Nom"],
          ["Content", "Contenu"],
          ["Unit", "Unité"],
        ],
        ["notes.txt", "12 ↵ 14", ["character", "caractère"]],
        ["Nombres.FCH", "8 | 0 | 13", ["integer", "entier"]],
        ["eleves.dat", "Nour, 12 | Sami, 14", ["record", "fiche"]],
      ),
      note(
        "The editor creates virtual files for each run. Create the data in the same program before reading it.",
        "L’éditeur crée des fichiers virtuels à chaque exécution. Crée les données dans le même programme avant de les lire.",
      ),
    ],
    ["Count complete records.", "Compte les fiches complètes."],
    ["The first position is zero.", "La première position vaut zéro."],
    (v) => {
      const n = v + 2;
      return predict(
        [
          "Give the number of stored elements and the index of the last one. Each row represents one record.",
          "Donne le nombre d’éléments enregistrés et l’indice du dernier. Chaque ligne représente une fiche.",
        ],
        ["Nour | 12", "Sami | 14", "Rim | 11", "Ali | 16", "Amir | 13"]
          .slice(0, n)
          .join("\n"),
        [
          ["Size", "Taille"],
          ["Last index", "Dernier indice"],
        ],
        [n, n - 1],
        [
          "Two fields belong to each record. The indices go from zero to the size minus one.",
          "Les deux champs appartiennent à la même fiche. Les indices vont de zéro à la taille moins un.",
        ],
      );
    },
  ),
  skill(
    ["Follow the cursor", "Suis le pointeur"],
    [
      "The cursor gives the position of the next operation. Sequential access reads every preceding element. Direct access moves straight to position p with Pointer(f,p). The program can use both methods on the same data file.",
      "Le pointeur indique la position de la prochaine opération. En accès séquentiel on lit chaque élément précédent. En accès direct Pointer(f,p) place le pointeur à la position p. Le programme peut employer les deux méthodes sur le même fichier de données.",
    ],
    [
      code("Pointer(f, 1)\nLire(f, x)\nLire(f, y)"),
      flow(
        same("[8, 0, 13]"),
        same("x = 0"),
        same("y = 13"),
        same("Fin_fichier(f) = Vrai"),
      ),
    ],
    [
      "Pointer only changes the position.",
      "Pointer modifie uniquement la position.",
    ],
    [
      "Each Lire advances the cursor by one.",
      "Chaque Lire avance le pointeur d’une position.",
    ],
    (v) => {
      const p = [1, 0, 3, 2][v]!,
        a = [9, 4, 7, 2, 8];
      return predict(
        [
          "Give both values and the next cursor position in this open integer file.",
          "Donne les deux valeurs et la prochaine position du pointeur dans ce fichier d’entiers ouvert.",
        ],
        `[9, 4, 7, 2, 8]\nPointer(f, ${p})\nLire(f, a)\nLire(f, b)`,
        ["a", "b", ["Position after b", "Position après b"]],
        [a[p]!, a[p + 1]!, p + 2],
        [
          "The last read may leave the cursor just beyond the final item.",
          "La dernière lecture peut laisser le pointeur juste après le dernier élément.",
        ],
      );
    },
  ),
);

const readWhole = unit(
  ["Activity 1 · Read notes.txt", "Activité 1 · Lire notes.txt"],
  [
    "Choose between reading a line and reading all the text.",
    "Choisis entre la lecture d’une ligne et celle du texte entier.",
  ],
  skill(
    ["Link the two names", "Relier les deux noms"],
    [
      "Ouvrir links a physical filename in quotes to the logical variable declared in the TDO. Mode r reads an existing text file. When the cursor reaches the end, Fin_fichier returns Vrai. Always close the file with Fermer.",
      "Ouvrir associe le nom physique entre guillemets à la variable logique déclarée dans le TDO. Le mode r lit un fichier texte existant. En fin de fichier, Fin_fichier renvoie Vrai. Ferme toujours le fichier avec Fermer.",
    ],
    [
      tdo(["fiche", "Fichier texte"], ["ch", "Chaîne"]),
      code(
        'Ouvrir("notes.txt", fiche, "r")\nSi Non Fin_fichier(fiche) Alors\n    Lire_ligne(fiche, ch)\nFin Si\nFermer(fiche)',
      ),
    ],
    [
      "The quoted name identifies the file.",
      "Le nom entre guillemets désigne le fichier.",
    ],
    [
      "Fermer takes the logical variable.",
      "Fermer reçoit la variable logique.",
    ],
    (v) => {
      const f = ["fiche", "entree", "source", "liste"][v]!,
        name = ["notes", "points", "mesures", "resultats"][v]! + ".txt";
      return predict(
        [
          "Give the physical name without quotes, the argument for Fermer and the initial value of Fin_fichier for an empty file (Vrai or Faux).",
          "Indique le nom physique sans guillemets, l’argument de Fermer et la valeur initiale de Fin_fichier pour un fichier vide (Vrai ou Faux).",
        ],
        `Ouvrir("${name}", ${f}, "r")`,
        [["Physical name", "Nom physique"], "Fermer(…)", `Fin_fichier(${f})`],
        [name, f, "Vrai"],
        [
          "An empty file has no first line to read.",
          "Un fichier vide ne contient aucune première ligne à lire.",
        ],
      );
    },
  ),
  skill(
    ["One line or all the text?", "Une ligne ou tout le texte ?"],
    [
      "Lire_ligne takes one line into a string and consumes the line break. On a freshly opened text file, Lire reads all the characters in one string, including line breaks. To convert each mark separately, loop over lines and use Valeur.",
      "Lire_ligne place une ligne dans une chaîne et consomme le saut de ligne. Sur un fichier texte qui vient d’être ouvert, Lire récupère tous les caractères dans une chaîne, sauts de ligne compris. Pour convertir les notes séparément, parcours les lignes avec Valeur.",
    ],
    [
      code('Ouvrir("notes.txt", fiche, "r")\nLire(fiche, ch)\nFermer(fiche)'),
      table(
        [same("12↵9"), ["Result", "Résultat"], ["Length", "Longueur"]],
        ["Lire_ligne", '"12"', "2"],
        ["Lire", '"12↵9"', "4"],
      ),
    ],
    ["Each ↵ represents one character.", "Chaque ↵ représente un caractère."],
    ["Count the decimal point too.", "Compte aussi le point décimal."],
    (v) => {
      const lines = [
        ["10", "13.5"],
        ["8", "12", "9"],
        ["9.5", "20"],
        ["16", "7.5", "8"],
      ][v]!;
      return predict(
        [
          "Compare two fresh opens. Give the first string from Lire_ligne and the length of the whole string from Lire. Each ↵ stands for one newline. There is no trailing newline.",
          "Compare deux ouvertures indépendantes. Donne la première chaîne obtenue par Lire_ligne et la longueur du texte entier obtenu par Lire. Chaque ↵ représente un saut de ligne. Aucun saut ne suit la dernière note.",
        ],
        lines.join("↵"),
        ["Lire_ligne", "Long(ch) · Lire"],
        [lines[0]!, lines.join("\n").length],
        [
          "The whole string keeps the separators between marks.",
          "La chaîne complète conserve les séparateurs entre les notes.",
        ],
      );
    },
  ),
);

const averageFile = unit(
  ["Activity 2 · Write moyenne.txt", "Activité 2 · Écrire moyenne.txt"],
  [
    "Convert text to marks, calculate the mean and save it safely.",
    "Convertis le texte en notes, calcule la moyenne et enregistre-la sans erreur.",
  ],
  skill(
    ["Fill only the occupied cells", "Remplir les cases utiles"],
    [
      "Assume at most 30 lines with one valid mark per line. Start i at zero. After each conversion i increases by one. At the end it counts the marks and points past the last occupied cell.",
      "On suppose au plus 30 lignes contenant chacune une note valide. Initialise i à zéro. Après chaque conversion i augmente de un. À la fin il compte les notes et désigne la case qui suit la dernière note.",
    ],
    [
      tdo(
        ["T", "Tableau de 30 réels"],
        ["i, cp", "Entier"],
        ["s, moy", "Réel"],
        ["fiche, ficheMoy", "Fichier texte"],
        ["ch", "Chaîne"],
      ),
      code(
        'Ouvrir("notes.txt", fiche, "r")\ni ← 0\nTant que Non Fin_fichier(fiche) Faire\n    Lire_ligne(fiche, ch)\n    T[i] ← Valeur(ch)\n    i ← i + 1\nFin Tant que\nFermer(fiche)',
      ),
    ],
    ["Check the end before each read.", "Teste la fin avant chaque lecture."],
    [
      "Read into ch, convert to a real and advance i.",
      "Lis dans ch, convertis en réel et avance i.",
    ],
    (v) => {
      const f = ["fiche", "f", "entree", "notes"][v]!;
      return practice(
        "Tant que",
        [
          `Write the loop that reads every line of open text file ${f} into ch, converts it to a mark in T[i] and advances i. There are at most 30 lines.`,
          `Écris la boucle qui lit chaque ligne du fichier texte ouvert ${f} dans ch, la convertit en note dans T[i] et avance i. Il y a au plus 30 lignes.`,
        ],
        body(
          `${f}: fichier texte\nT: Tableau[0..29] de réel\nch: chaîne\nn,i,cp: entier`,
          `Lire(n)
Ouvrir("notes.txt", ${f}, "w")
Pour cp de 0 à n - 1 Faire
    Lire(ch)
    Écrire_nl(${f},ch)
Fin Pour
Fermer(${f})
Ouvrir("notes.txt", ${f}, "r")
i ← 0
□
Fermer(${f})
Écrire(i)
Pour cp de 0 à i - 1 Faire
    Écrire(T[cp])
Fin Pour`,
        ),
        `Tant que Non Fin_fichier(${f}) Faire\n    Lire_ligne(${f},ch)\n    T[i] ← Valeur(ch)\n    i ← i + 1\nFin Tant que`,
        [
          ["0", "0"],
          ["1\n0", "1\n0"],
          ["3\n12\n9.5\n14", "3\n12\n9.5\n14"],
        ],
        [
          "The end test also protects an empty file. T[i] receives a number after conversion.",
          "Le test de fin protège aussi le cas du fichier vide. T[i] reçoit un nombre après conversion.",
        ],
      );
    },
  ),
  skill(
    ["Replace or append", "Remplacer ou ajouter"],
    [
      "Add cells 0 through i − 1. Skip division when i is zero. Convert the mean to text with ConvCh. Mode w creates or clears the output file. Mode a keeps existing text and appends. Écrire_nl adds a line break after the text.",
      "Additionne les cases de 0 à i − 1. Évite la division quand i vaut zéro. Convertis la moyenne en texte avec ConvCh. Le mode w crée ou vide le fichier de sortie. Le mode a conserve le texte existant et écrit à la fin. Écrire_nl ajoute un saut de ligne après le texte.",
    ],
    [
      code(
        's ← 0\nPour cp de 0 à i - 1 Faire\n    s ← s + T[cp]\nFin Pour\nSi i > 0 Alors\n    moy ← s / i\n    Ouvrir("moyenne.txt", ficheMoy, "w")\n    Écrire(ficheMoy, ConvCh(moy))\n    Fermer(ficheMoy)\nFin Si',
      ),
    ],
    [
      "Add only the marks that were read.",
      "Additionne uniquement les notes lues.",
    ],
    [
      "Choose w for one current result, a for a history.",
      "Choisis w pour un seul résultat actuel, a pour un historique.",
    ],
    (v) => {
      const a = 9 + v,
        b = 16 + v;
      return predict(
        [
          "Give the mean, the mode letter to replace yesterday’s result and the letter to append a new line to a history file.",
          "Indique la moyenne, la lettre du mode pour remplacer le résultat d’hier et celle pour ajouter une ligne à la fin d’un historique.",
        ],
        `T = [${a}, ${b}]   i = 2`,
        ["moy", ["Replace", "Remplacer"], ["Append", "Ajouter"]],
        [(a + b) / 2, "w", "a"],
        [
          "Two marks give a divisor of two. Appending preserves previous results.",
          "Deux notes donnent un diviseur égal à deux. L’ajout conserve les anciens résultats.",
        ],
      );
    },
  ),
);

const countBoys = unit(
  ["Activity 3 · A student register", "Activité 3 · Carnet des élèves"],
  [
    "Write complete records, display them and count boys.",
    "Écris des fiches complètes, affiche-les et compte les garçons.",
  ],
  skill(
    ["Define the file element", "Définir l’élément du fichier"],
    [
      "Each student has a name, a sex code F or G, a birth date and three marks. In the TDNT define Fiche before Carnet. The TDO then gives info a single record and eleve the file. Use wb for a new binary file, ab to add records and rb to read them.",
      "Chaque élève a un nom, un code de sexe F ou G, une date de naissance et trois notes. Dans le TDNT définis Fiche avant Carnet. Le TDO associe ensuite info à une fiche et eleve au fichier. Utilise wb pour créer ou remplacer le fichier binaire, ab pour ajouter des fiches et rb pour les lire.",
    ],
    [
      code(
        "Fiche = Enregistrement\n    nom_prenom : chaîne\n    sexe : caractère\n    date_naissance : chaîne\n    note1, note2, note3 : réel\nFin Fiche\nCarnet = Fichier de Fiches",
      ),
      tdo(["info", "Fiche"], ["eleve", "Carnet"]),
      code(
        'Ouvrir("donnee_Eleve.dat", eleve, "wb")\nLire(info.nom_prenom)\nLire(info.sexe)\nLire(info.date_naissance)\nLire(info.note1, info.note2, info.note3)\nÉcrire(eleve, info)\nFermer(eleve)',
      ),
    ],
    [
      "A single Écrire transfers the whole record.",
      "Une seule instruction Écrire transfère toute la fiche.",
    ],
    [
      "Opening in wb discards previous records.",
      "L’ouverture en wb efface les anciennes fiches.",
    ],
    (v) => {
      const n = 3 + v,
        m = v + 1;
      return predict(
        [
          `The file contains ${n} records. Give its final size after writing ${m} more records in each independent scenario, then give the mode to read the result.`,
          `Le fichier contient ${n} fiches. Donne sa taille après l’écriture de ${m} fiches dans chacun des deux cas indépendants, puis le mode de lecture du résultat.`,
        ],
        "Écrire(eleve, info)",
        ["wb", "ab", ["Read", "Lire"]],
        [m, m + n, "rb"],
        [
          "The size counts complete records. Only ab retains the original ones during writing.",
          "La taille compte les fiches complètes. Seul ab conserve les anciennes fiches pendant l’écriture.",
        ],
      );
    },
  ),
  skill(
    ["Test the record just read", "Tester la fiche qui vient d’être lue"],
    [
      "Close the writer and reopen for reading. Read one record per iteration, print its details and test info.sexe. The count starts at zero and increases once per matching record.",
      "Ferme le fichier puis rouvre-le en lecture. À chaque tour lis une fiche, affiche ses renseignements puis teste info.sexe. Le compteur part de zéro et augmente une fois par fiche correspondante.",
    ],
    [
      code(`Ouvrir("donnee_Eleve.dat", eleve, "rb")
nbg ← 0
Tant que Non Fin_fichier(eleve) Faire
    Lire(eleve, info)
    Écrire(info.nom_prenom, info.sexe, info.date_naissance)
    Écrire(info.note1, info.note2, info.note3)
    Si info.sexe = 'G' Alors
        nbg ← nbg + 1
    Fin Si
Fin Tant que
Fermer(eleve)
Écrire(nbg)`),
    ],
    [
      "Use the field of the current record.",
      "Utilise le champ de la fiche courante.",
    ],
    [
      "Compare a character in single quotes.",
      "Compare un caractère entre apostrophes.",
    ],
    (v) => {
      const sex = v % 2 ? "F" : "G",
        k = v < 2 ? "nb" : "total";
      return practice(
        "Si",
        [
          `For each record just read, write a Si block that increments ${k} only when info.sexe is '${sex}'.`,
          `Pour chaque fiche lue, écris un bloc Si qui augmente ${k} de un uniquement si info.sexe vaut '${sex}'.`,
        ],
        `Algorithme Compter
type
Fiche = Enregistrement
sexe: caractère
Fin Fiche
Carnet = Fichier de Fiche
var
info: Fiche
eleve: Carnet
i,n,${k}: entier
Début
Lire(n)
Ouvrir("liste.dat",eleve,"wb")
Pour i de 0 à n - 1 Faire
    Lire(info.sexe)
    Écrire(eleve, info)
Fin Pour
Fermer(eleve)
Ouvrir("liste.dat",eleve,"rb")
${k} ← 0
Tant que Non Fin_fichier(eleve) Faire
    Lire(eleve,info)
    □
Fin Tant que
Fermer(eleve)
Écrire(${k})
Fin`,
        `Si info.sexe = '${sex}' Alors\n    ${k} ← ${k} + 1\nFin Si`,
        [
          ["0", "0"],
          ["1\nG", sex === "G" ? "1" : "0"],
          ["3\nF\nG\nF", sex === "F" ? "2" : "1"],
        ],
        [
          "Reading advances the file cursor even when the counter stays unchanged.",
          "La lecture fait avancer le pointeur même quand le compteur ne change pas.",
        ],
      );
    },
  ),
);

const seekFile = unit(
  ["Activity 4 · Nombres.FCH", "Activité 4 · Fichier Nombres.FCH"],
  [
    "Separate entry from display and locate a number directly.",
    "Sépare la saisie de l’affichage et accède directement à un nombre.",
  ],
  skill(
    ["Stop before writing a negative", "S’arrêter avant d’écrire un négatif"],
    [
      "The number of inputs is unknown. Saisir reads once before the loop, keeps zero and stops on the first negative. Pass the file by reference so each operation advances its cursor. Close it and reopen in rb before Afficher scans it.",
      "Le nombre de saisies est inconnu. Saisir lit une fois avant la boucle, conserve zéro et s’arrête au premier négatif. Passe le fichier par référence pour que chaque opération avance son pointeur. Ferme-le et rouvre-le en rb avant le parcours par Afficher.",
    ],
    [
      code("F_Entiers = Fichier de entier"),
      tdo(["nombre", "F_Entiers"]),
      code(
        'Ouvrir("Nombres.FCH", nombre, "wb")\nSaisir(nombre)\nFermer(nombre)\nOuvrir("Nombres.FCH", nombre, "rb")\nAfficher(nombre)\nFermer(nombre)',
      ),
      note(
        "Declare v as a local Entier in each procedure.",
        "Déclare v comme Entier local dans chaque procédure.",
      ),
      code(
        "Procédure Saisir(@f : F_Entiers)\nDébut\n    Lire(v)\n    Tant que v >= 0 Faire\n        Écrire(f, v)\n        Lire(v)\n    Fin Tant que\nFin",
      ),
      code(
        "Procédure Afficher(@f : F_Entiers)\nDébut\n    Tant que Non Fin_fichier(f) Faire\n        Lire(f, v)\n        Écrire(v)\n    Fin Tant que\nFin",
      ),
    ],
    [
      "Check the value before storing it.",
      "Teste la valeur avant de la stocker.",
    ],
    [
      "Read the next value inside the loop.",
      "Lis la valeur suivante dans la boucle.",
    ],
    (v) => {
      const x = ["v", "x", "valeur", "a"][v]!;
      return practice(
        "Tant que",
        [
          `Write the loop to store each nonnegative integer in f. The first integer is already in ${x}. Read another after each write.`,
          `Écris la boucle pour enregistrer chaque entier positif ou nul dans f. Le premier entier est déjà dans ${x}. Lis le suivant après chaque écriture.`,
        ],
        body(
          `f: fichier de entier\n${x}: entier`,
          `Ouvrir("Nombres.FCH", f, "wb")
Lire(${x})
□
Fermer(f)
Ouvrir("Nombres.FCH", f, "rb")
Écrire(Taille_fichier(f))
Tant que Non Fin_fichier(f) Faire
    Lire(f, ${x})
    Écrire(${x})
Fin Tant que
Fermer(f)`,
        ),
        `Tant que ${x} >= 0 Faire\n    Écrire(f, ${x})\n    Lire(${x})\nFin Tant que`,
        [
          ["-1", "0"],
          ["0\n-3", "1\n0"],
          ["8\n0\n13\n-2\n6", "3\n8\n0\n13"],
        ],
        [
          "The first negative ends input even if more values follow.",
          "Le premier négatif arrête la saisie même si d’autres valeurs suivent.",
        ],
      );
    },
  ),
  skill(
    ["Size and position", "Taille et position"],
    [
      "Taille_fichier counts stored elements. For n items, position n is the end of the file. To read the last item, check n > 0 before moving to n − 1. Pointer moves the cursor and Lire retrieves the value.",
      "Taille_fichier compte les éléments stockés. Pour n éléments, la position n marque la fin du fichier. Pour lire le dernier élément, vérifie n > 0 avant de viser n − 1. Pointer déplace le pointeur et Lire récupère la valeur.",
    ],
    [
      table(
        [same("p"), same("0"), same("1"), same("2"), same("3"), same("4")],
        ["Nombres.FCH", "8", "0", "13", "4", ["End", "Fin"]],
      ),
      code(
        "n ← Taille_fichier(nombre)\nSi n > 0 Alors\n    Pointer(nombre, n - 1)\n    Lire(nombre, v)\n    Écrire(v)\nFin Si",
      ),
    ],
    [
      "Ignore everything from the first negative onward.",
      "Ignore tout à partir du premier négatif.",
    ],
    [
      "If the file is empty there is no valid item index.",
      "Si le fichier est vide aucun indice d’élément n’est valide.",
    ],
    (v) => {
      const a = [[8, 0, 13], [], [0], [5, 6, 8, 0]][v]!;
      return predict(
        [
          "Saisir stops at the first negative and keeps zero. Give the size, the last index and the last stored number. Use −1 for each missing result.",
          "Saisir s’arrête au premier négatif et garde zéro. Donne la taille, le dernier indice et le dernier nombre stocké. Écris −1 pour chaque résultat absent.",
        ],
        [...a, -2, 17].join("  "),
        [
          "Taille_fichier(f)",
          ["Last index", "Dernier indice"],
          ["Last value", "Dernière valeur"],
        ],
        [a.length, a.length - 1, a.at(-1) ?? -1],
        [
          "The size can be zero. In that case there is no call to Pointer or Lire.",
          "La taille peut être nulle. Dans ce cas on n’appelle ni Pointer ni Lire.",
        ],
      );
    },
  ),
);

const topics = { fileAccess, readWhole, averageFile, countBoys, seekFile };
export const filePages = { ...topics, fileReview: assessment(topics) };
