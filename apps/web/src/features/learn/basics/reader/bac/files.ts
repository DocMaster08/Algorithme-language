import { topic, bool } from "../topic.js";
import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  body,
} from "../practice.js";
import { code, flow, note, same, tdo } from "../model.js";
import { advancedFiles as a } from "../../bac/review.js";
const filePasses = topic(
  a.filePasses,
  [
    tdo(["F", "Fichier texte"], ["nom", "Chaîne"]),
    code(
      'Ouvrir("animaux.txt", F, "w")\nPour i de 0 à n-1 Faire\n    Lire(nom)\n    Écrire_nl(F, nom)\nFin Pour\nFermer(F)',
    ),
    note(
      "At the zoo, 2 < n < 30. The path names the physical file. F is its logical name. Virtual files last one run.",
      "Au zoo, 2 < n < 30. Le chemin indique le nom physique. F est le nom logique. Les fichiers virtuels durent une exécution.",
    ),
  ],
  ["The inequalities are strict.", "Les inégalités sont strictes."],
  [
    "Each accepted animal takes a line.",
    "Chaque animal accepté occupe une ligne.",
  ],
  (v) => {
    const n = [2, 3, 29, 30][v]!,
      ok = n > 2 && n < 30;
    return predict(
      [
        "Write Vrai or Faux for validity, then the number of lines written. A rejected batch writes nothing.",
        "Indique la validité par Vrai ou Faux puis le nombre de lignes écrites. Un lot refusé ne produit aucune ligne.",
      ],
      `2 < n < 30   n = ${n}`,
      ["2 < n < 30", ["Lines", "Lignes"]],
      [bool(ok), ok ? n : 0],
      [
        "The smallest accepted list has three names and the largest has 29.",
        "La liste acceptée va de trois à 29 noms.",
      ],
    );
  },
  skill(
    ["Reopen for display", "Rouvrir pour afficher"],
    [
      "Mode w clears old text, a appends and r reads. Lire_ligne consumes one line at a time. Lire on a freshly opened text file returns the whole string with its line breaks.",
      "Le mode w efface le texte existant, a ajoute à la fin et r permet la lecture. Lire_ligne consomme une ligne à la fois. Lire sur un fichier texte qui vient d’être ouvert renvoie tout le texte avec ses sauts de ligne.",
    ],
    [
      code(
        'Ouvrir("animaux.txt", F, "r")\nTant que Non Fin_fichier(F) Faire\n    Lire_ligne(F, nom)\n    Écrire(nom)\nFin Tant que\nFermer(F)',
      ),
    ],
    ["Count the separators too.", "Compte aussi les séparateurs."],
    ["One ↵ is one character.", "Un ↵ représente un caractère."],
    (v) => {
      const text = ["lion", "zèbre", "boa", "girafe"][v]! + "↵ours↵rat";
      return predict(
        [
          "Give the single mode letter to read the file and the number of characters returned by Lire. There is no final newline.",
          "Donne la lettre du mode de lecture et le nombre de caractères fournis par Lire. Il n’y a pas de saut de ligne final.",
        ],
        text,
        ["Mode", "Long(ch)"],
        ["r", text.length],
        [
          "Lire keeps the two line breaks.",
          "Lire conserve les deux sauts de ligne.",
        ],
      );
    },
  ),
);
const typedNumbers = unit(
  ["Build nombres.dat", "Construire nombres.dat"],
  [
    "Store a range as integers and inspect file modes.",
    "Stocke un intervalle d’entiers et étudie les modes d’ouverture.",
  ],
  skill(
    ["One value per write", "Une valeur par écriture"],
    [
      "A binary file of integers stores numbers directly. Create nombres.dat in wb once, then write 1 through 1000 inclusive. Each Écrire transfers one integer.",
      "Un fichier binaire d’entiers contient directement des nombres. Crée nombres.dat une fois en wb puis écris de 1 à 1000 inclus. Chaque Écrire transfère un entier.",
    ],
    [
      tdo(["F", "Fichier de entier"], ["i", "Entier"]),
      code(
        'Ouvrir("nombres.dat", F, "wb")\nPour i de 1 à 1000 Faire\n    Écrire(F,i)\nFin Pour\nFermer(F)',
      ),
    ],
    ["Count both endpoints.", "Compte les deux bornes."],
    [
      "Subtract the lower bound and add one.",
      "Soustrais la borne inférieure et ajoute un.",
    ],
    (v) =>
      predict(
        [
          "Give the file size and the first stored value.",
          "Donne la taille du fichier et la première valeur enregistrée.",
        ],
        `wb · Pour i de ${v + 2} à 12 Faire\n    Écrire(F,i)\nFin Pour`,
        ["Taille_fichier(F)", "F[0]"],
        [11 - v, 2 + v],
        [
          "The first value occupies position zero.",
          "La première valeur occupe la position zéro.",
        ],
      ),
  ),
  skill(
    ["Preserve existing data", "Conserver les données"],
    [
      "For existing binary data, choose ab to append and rb to read. Reopening in wb first resets the size to zero.",
      "Sur un fichier binaire existant, choisis ab pour ajouter et rb pour lire. Une réouverture en wb ramène d’abord la taille à zéro.",
    ],
    [flow(same("[3, 8]"), same("ab · Écrire(F,5)"), same("[3, 8, 5]"))],
    [
      "Start from the existing count for ab.",
      "Pars de la taille existante pour ab.",
    ],
    ["Use a separate calculation for wb.", "Recommence le calcul pour wb."],
    (v) =>
      predict(
        [
          `A file has ${v + 3} numbers. Give the resulting size for each independent opening after ${v + 1} writes.`,
          `Un fichier contient ${v + 3} nombres. Donne sa taille après ${v + 1} écritures pour chaque ouverture indépendante.`,
        ],
        "Écrire(F,i)",
        ["ab", "wb"],
        [4 + 2 * v, 1 + v],
        [
          "Only append retains the previous contents during writing.",
          "Seul l’ajout conserve les données précédentes lors de l’écriture.",
        ],
      ),
  ),
);
const perfectFile = unit(
  ["Annotate perfect numbers", "Signaler les nombres parfaits"],
  [
    "Combine a binary scan with a divisor test.",
    "Combine un parcours binaire et un test de diviseurs.",
  ],
  skill(
    ["Exclude the number itself", "Exclure le nombre lui-même"],
    [
      "A positive integer equals the sum of its proper positive divisors exactly when it is perfect. Only 6, 28 and 496 qualify between 1 and 1000.",
      "Un entier positif est parfait lorsque la somme de ses diviseurs positifs strictement inférieurs lui est égale. Seuls 6, 28 et 496 conviennent entre 1 et 1000.",
    ],
    [
      code(
        "s ← 0\nPour d de 1 à x DIV 2 Faire\n    Si x MOD d = 0 Alors\n        s ← s + d\n    Fin Si\nFin Pour\nRetourner s = x",
      ),
    ],
    ["Keep exact divisors.", "Garde les diviseurs exacts."],
    ["Compare the sum with x.", "Compare la somme à x."],
    (v) => {
      const x = [6, 8, 12, 28][v]!,
        s = [6, 7, 16, 28][v]!;
      return predict(
        [
          "Sum the proper divisors and give Vrai or Faux for perfection.",
          "Additionne les diviseurs propres et indique Vrai ou Faux pour la perfection.",
        ],
        `x = ${x}`,
        ["s", "s = x"],
        [s, bool(s === x)],
        [
          "For a positive x no proper divisor exceeds x DIV 2.",
          "Pour x positif aucun diviseur propre ne dépasse x DIV 2.",
        ],
      );
    },
  ),
  skill(
    ["Read before testing", "Lire avant le test"],
    [
      "Read every value in rb mode. Display every number, adding the message only for perfect numbers. To count records instead, update one counter after each read.",
      "Lis chaque valeur en mode rb. Affiche tous les nombres et ajoute le message uniquement pour les parfaits. Pour compter les éléments, incrémente un compteur après chaque lecture.",
    ],
    [
      code(
        'Tant que Non Fin_fichier(F) Faire\n    Lire(F,x)\n    Si Parfait(x) Alors\n        Écrire(x,"est parfait")\n    Sinon\n        Écrire(x)\n    Fin Si\nFin Tant que',
      ),
    ],
    [
      "Guard the read with Non Fin_fichier.",
      "Protège la lecture par Non Fin_fichier.",
    ],
    [
      "Consume one value on every iteration.",
      "Consomme une valeur à chaque tour.",
    ],
    (v) => {
      const f = ["F", "source", "fiche", "donnees"][v]!;
      return practice(
        "Tant que",
        [
          `Scan the open binary file ${f} into x. Count the integers in nb and add them to s.`,
          `Parcours le fichier binaire ouvert ${f} en lisant dans x. Compte les entiers dans nb et additionne-les dans s.`,
        ],
        body(
          `${f}: fichier de entier\nn,i,x,nb,s: entier`,
          `Lire(n)
Ouvrir("nombres.dat",${f},"wb")
Pour i de 1 à n Faire
    Lire(x)
    Écrire(${f},x)
Fin Pour
Fermer(${f})
Ouvrir("nombres.dat",${f},"rb")
nb ← 0
s ← 0
□
Fermer(${f})
Écrire(nb,s)`,
        ),
        `Tant que Non Fin_fichier(${f}) Faire\n    Lire(${f},x)\n    nb ← nb + 1\n    s ← s + x\nFin Tant que`,
        [
          ["0", "0 0"],
          ["2\n6\n28", "2 34"],
          ["3\n0\n1\n9", "3 10"],
        ],
        [
          "An empty file skips the loop.",
          "Un fichier vide ne déclenche aucun tour.",
        ],
      );
    },
  ),
);
const classData = unit(
  ["From student records to an array", "Des fiches au tableau"],
  [
    "Validate each field and transfer complete records.",
    "Valide les champs et transfère des fiches complètes.",
  ],
  skill(
    ["Define the element before the file", "Définir la fiche avant le fichier"],
    [
      "Use an integer id, alphabetic names no and pr, and a real mg between 0 and 20 inclusive. The class contains 3 to 9 students. One write saves all four fields.",
      "Utilise un identifiant id entier, un nom no et un prénom pr alphabétiques et une moyenne mg réelle entre 0 et 20 inclus. La classe contient de 3 à 9 élèves. Une écriture enregistre les quatre champs.",
    ],
    [
      code(
        "Eleve = Enregistrement\n    id : entier\n    no, pr : chaîne\n    mg : réel\nFin Eleve\nClasse = Fichier de Eleves",
      ),
      tdo(["F", "Classe"], ["v", "Eleve"], ["T", "Tableau de 9 Eleves"]),
    ],
    ["Test the name and the mark.", "Teste le nom et la moyenne."],
    ["Digits invalidate a name.", "Un chiffre invalide un nom."],
    (v) =>
      predict(
        [
          "Give Vrai or Faux for each record. Names must contain only letters and marks must be in [0,20].",
          "Donne Vrai ou Faux pour chaque fiche. Les noms sont alphabétiques et les moyennes dans [0,20].",
        ],
        "id | no | pr | mg",
        [`1 | Ali | Rim | ${[0, 21, 20, -1][v]}`, `2 | Sa${v} | Nour | 14`],
        [bool(v % 2 === 0), "Faux"],
        [
          "The bounds are valid marks. A name containing a digit fails.",
          "Les bornes sont valides. Un nom contenant un chiffre échoue.",
        ],
      ),
  ),
  skill(
    ["Transfer before rewriting", "Transférer avant de réécrire"],
    [
      "Read the original file completely in rb, increasing n after each transfer. Close it before ranking. The first free index n also counts the students.",
      "Lis tout le fichier initial en rb et augmente n après chaque transfert. Ferme-le avant le classement. Le premier indice libre n compte aussi les élèves.",
    ],
    [
      code(
        'Ouvrir("classe.dat", F, "rb")\nn ← 0\nTant que Non Fin_fichier(F) Faire\n    Lire(F,T[n])\n    n ← n + 1\nFin Tant que\nFermer(F)',
      ),
    ],
    ["The first record goes into T[0].", "La première fiche va dans T[0]."],
    [
      "The final occupied index is n − 1.",
      "Le dernier indice occupé vaut n − 1.",
    ],
    (v) =>
      predict(
        [
          "Give the final count and the index of the last student in T.",
          "Donne l’effectif final et l’indice du dernier élève dans T.",
        ],
        `Taille_fichier(F) = ${6 + v}`,
        ["n", ["Last index", "Dernier indice"]],
        [6 + v, 5 + v],
        [
          "At full capacity n is no longer a writable index.",
          "À pleine capacité n n’est plus un indice accessible.",
        ],
      ),
  ),
);
const fileRanking = topic(
  a.fileRanking,
  [
    code(
      "Pour i de 1 à n-1 Faire\n    v ← T[i]\n    j ← i\n    Tant que (j > 0) ET (T[j-1].mg < v.mg) Faire\n        T[j] ← T[j-1]\n        j ← j-1\n    Fin Tant que\n    T[j] ← v\nFin Pour",
    ),
  ],
  ["Keep the best marks at the left.", "Garde les meilleures notes à gauche."],
  [
    "Shift only strictly lower averages.",
    "Décale uniquement les moyennes strictement inférieures.",
  ],
  (v) => {
    const x = [15, 19, 12, 18][v]!,
      p = Number(18 >= x) + Number(12 >= x);
    return predict(
      [
        "Insert the final mark in descending order after any ties. Give its index and the number of shifts.",
        "Insère la dernière note par ordre décroissant après les ex æquo. Donne son indice et le nombre de décalages.",
      ],
      `[18,12]   v.mg = ${x}`,
      ["j", ["Shifts", "Décalages"]],
      [p, 2 - p],
      [
        "The saved record fills the gap left by smaller averages.",
        "La fiche sauvegardée remplit le vide laissé par les moyennes inférieures.",
      ],
    );
  },
  skill(
    ["Display the honours list", "Afficher les élites"],
    [
      "Write all sorted records back to classe.dat. Filter only the display, using an inclusive threshold of 15.",
      "Réécris toutes les fiches classées dans classe.dat. Filtre uniquement l’affichage avec un seuil inclusif de 15.",
    ],
    [
      code(
        'Ouvrir("classe.dat", F, "wb")\nPour i de 0 à n-1 Faire\n    Écrire(F,T[i])\n    Si T[i].mg >= 15 Alors\n        Écrire(T[i].no,T[i].pr)\n    Fin Si\nFin Pour\nFermer(F)',
      ),
    ],
    ["Count every file write.", "Compte toutes les écritures dans le fichier."],
    ["Include 15 on the screen.", "Inclus 15 à l’écran."],
    (v) => {
      const marks = [19, 15, [13, 15, 14, 16][v]!, 10].sort((a, b) => b - a);
      return predict(
        [
          "How many records remain in the file and how many students appear on screen?",
          "Combien de fiches restent dans le fichier et combien d’élèves apparaissent à l’écran ?",
        ],
        `mg ≥ 15   [${marks.join(", ")}]`,
        [
          ["File", "Fichier"],
          ["Screen", "Écran"],
        ],
        [marks.length, marks.filter((mark) => mark >= 15).length],
        [
          "The filter never removes a file record.",
          "Le filtre ne supprime aucune fiche du fichier.",
        ],
      );
    },
  ),
);
const topics = {
  filePasses,
  typedNumbers,
  perfectFile,
  classData,
  fileRanking,
};
export const book = { ...topics, bacFileReview: assessment(topics) };
