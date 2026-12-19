import { choose, enter, tape, unit } from "./activities.js";
import { sequence } from "../mission.js";

const square = [12, 10, 60, 10, 22, 14, 36, 11, 45, 93, 10, 18, 65, 71, 12, 86];
const grid = (marked: number[]) => ({
  tiles: { name: "M", items: square.map(String), columns: 4, marked },
});
const main = [0, 5, 10, 15],
  other = [3, 6, 9, 12];

export const revision = {
  cubes: unit(
    ["Sums of fractions", "Sommes de fractions"],
    [
      "How do you translate a series into a loop?",
      "Comment traduire une somme en boucle ?",
    ],
    [
      "Look for the changing index in each term. In 1/1³ + 1/2³ + … + 1/n³, i starts at 1 and ends at n. Use real division and keep a real accumulator. Group the entire denominator.",
      "Repère l’indice qui varie. Dans 1/1³ + 1/2³ + … + 1/n³, i va de 1 à n inclus. Utilise une division réelle et une somme de type réel. Regroupe tout le dénominateur.",
    ],
    [
      "For 1/i² with i = 2, 1/(i*i) gives 0.25. With DIV the fraction would be lost.",
      "Pour 1/i² avec i = 2, 1/(i*i) donne 0.25. Avec DIV on perdrait la fraction.",
    ],
    {
      title: [
        "Bac 2011 · Sum of reciprocal cubes",
        "Bac 2011 · Somme des inverses des cubes",
      ],
      prompt: [
        "Compute Sₙ for 1 ≤ n ≤ 100. Choose the loop update and evaluate the first two terms before trying your own n.",
        "Calcule Sₙ pour 1 ≤ n ≤ 100. Choisis la mise à jour puis évalue les deux premiers termes avant d’essayer ton propre n.",
      ],
      moves: [
        choose(
          { code: "s ← 0\nPour i de 1 à n Faire\n  s ← s + …\nFin Pour" },
          ["Which term should you add?", "Quel terme faut-il ajouter ?"],
          ["1 / i*i*i", "1 DIV (i*i*i)", "1 / (i*i*i)"],
          2,
        ),
        enter(
          { code: "i = 2    →    1 / (2*2*2)" },
          [
            "Type the denominator for i = 2.",
            "Saisis le dénominateur pour i = 2.",
          ],
          8,
          ["Multiply all three factors.", "Multiplie les trois facteurs."],
        ),
        choose(
          { code: "S₁ = 1    S₂ = 1 + 1/8" },
          ["What is S₂?", "Que vaut S₂ ?"],
          ["1.125", "1", "0.125"],
          0,
        ),
      ],
      result: { code: "S₂ = 1.125" },
      hint: [
        "The first term is 1. Each later term is a positive fraction.",
        "Le premier terme vaut 1. Chaque terme suivant est une fraction positive.",
      ],
      success: [
        "The denominator grows quickly, so each new addition is smaller.",
        "Le dénominateur augmente vite. Chaque ajout est donc plus petit.",
      ],
    },
  ),
  armstrong: unit(
    ["Digit filters", "Filtrer par chiffres"],
    [
      "How do you test each number without losing it?",
      "Comment tester chaque nombre sans le perdre ?",
    ],
    [
      "Work on a copy. MOD 10 extracts its last digit and DIV 10 removes that digit. For an Armstrong number with three digits, the sum of their cubes equals the original number.",
      "Travaille sur une copie. MOD 10 extrait le dernier chiffre et DIV 10 le retire. Pour un nombre d’Armstrong à trois chiffres, la somme des cubes des chiffres égale le nombre initial.",
    ],
    [
      "370 passes the test because 3³ + 7³ + 0³ = 370. Keep the original value for the comparison.",
      "370 convient car 3³ + 7³ + 0³ = 370. Conserve la valeur initiale pour la comparaison.",
    ],
    {
      title: ["From 125 to 153", "De 125 à 153"],
      prompt: [
        "Trace the digit sum for 125. Then change the update to test the four numbers for the Armstrong property.",
        "Déroule la somme des chiffres de 125. Modifie ensuite la mise à jour pour tester les quatre valeurs et repérer les nombres d’Armstrong.",
      ],
      moves: [
        enter(
          {
            code: "N ← 125\nR ← 0\nRépéter\n  R ← R + N MOD 10\n  N ← N DIV 10\nJusqu’à N = 0",
          },
          ["What is the final R?", "Que vaut R à la fin ?"],
          8,
          ["Add 5, then 2, then 1.", "Additionne 5, puis 2, puis 1."],
        ),
        choose(
          { code: "c ← N MOD 10" },
          [
            "Which update sums cubes?",
            "Quelle mise à jour additionne les cubes ?",
          ],
          ["R ← R + 3*c", "R ← R + c*c*c", "R ← R*c"],
          1,
        ),
        {
          ...tape("T", [125, 153, 210, 100]),
          question: [
            "Select the number equal to the sum of its cubed digits.",
            "Sélectionne le nombre égal à la somme des cubes de ses chiffres.",
          ],
          answer: 1,
        },
      ],
      result: { code: "153 = 1 + 125 + 27" },
      hint: [
        "Cube each digit separately. For 125 the sum is 134.",
        "Élève chaque chiffre au cube séparément. Pour 125, la somme vaut 134.",
      ],
      success: [
        "The loop is the same. The update changes what the accumulator measures.",
        "La boucle reste la même. La mise à jour change ce que mesure l’accumulateur.",
      ],
    },
  ),
  diagonals: unit(
    ["Square matrices", "Matrices carrées"],
    [
      "Which column belongs to each diagonal?",
      "Quelle colonne appartient à chaque diagonale ?",
    ],
    [
      "In an n × n grid, the main diagonal uses M[i,i]. On the other diagonal the row and column add up to n − 1. Use a separate sum for each diagonal.",
      "Dans une grille n × n, la diagonale principale utilise M[i,i]. Sur l’autre diagonale, la somme des deux indices vaut n − 1. Utilise une somme par diagonale.",
    ],
    [
      "For n = 3, row 0 uses columns 0 and 2. The middle cell M[1,1] belongs to both sums.",
      "Pour n = 3, la ligne 0 utilise les colonnes 0 et 2. La case centrale M[1,1] compte dans les deux sommes.",
    ],
    {
      title: ["Two paths across M", "Deux chemins dans M"],
      prompt: [
        "Enter the largest value, then select each diagonal from top to bottom. Finally total the highlighted cells. The small labels show row and column.",
        "Saisis le maximum, puis touche chaque diagonale de haut en bas. Additionne ensuite les cases surlignées. Les petits indices indiquent la ligne et la colonne.",
      ],
      moves: [
        enter(grid([]), ["What is the maximum?", "Quel est le maximum ?"], 93, [
          "Compare the largest value of each row.",
          "Compare le maximum de chaque ligne.",
        ]),
        ...[main, other].flatMap((indices, k) => [
          ...indices.map((answer, i) => ({
            ...grid(indices.slice(0, i)),
            answer,
            question:
              k === 0
                ? ([
                    `Main diagonal · row ${i}. Which cell?`,
                    `Diagonale principale · ligne ${i}. Quelle case ?`,
                  ] as const)
                : ([
                    `Other diagonal · row ${i}. Which cell?`,
                    `Autre diagonale · ligne ${i}. Quelle case ?`,
                  ] as const),
          })),
          enter(
            grid(indices),
            [
              "What is the sum of the four marked values?",
              "Quelle est la somme des quatre valeurs marquées ?",
            ],
            k ? 204 : 122,
            [
              "Use one marked value per row.",
              "Prends une seule valeur marquée par ligne.",
            ],
          ),
        ]),
      ],
      result: { code: "Σ M = 575\nΣ M[i,i] = 122\nΣ M[i,3−i] = 204" },
      hint: [
        "Start at the top left for the main diagonal and the top right for the other.",
        "Pars en haut à gauche pour la première diagonale et en haut à droite pour l’autre.",
      ],
      success: [
        "Each diagonal takes n visits. The entire matrix takes n × n.",
        "Chaque diagonale demande n visites. La matrice entière en demande n × n.",
      ],
    },
  ),
  developer: unit(
    ["Arrays inside records", "Tableaux dans une fiche"],
    [
      "Does the index go before or after the field?",
      "Où placer l’indice par rapport au champ ?",
    ],
    [
      "A record field can itself be an array. Start at the record, select the field with a dot, then use an index for the desired element. If the field is another record, use another dot.",
      "Un champ peut être un tableau. Pars de la fiche, sélectionne le champ par un point puis utilise un indice pour choisir l’élément. Si le champ est un enregistrement, utilise un autre point.",
    ],
    [
      "club.membres[1] is the second member of one club. clubs[1].nom is the name of the second club.",
      "club.membres[1] désigne le deuxième membre du club. clubs[1].nom donne le nom du deuxième club.",
    ],
    {
      title: ["A developer’s profile", "La fiche d’un développeur"],
      prompt: [
        "A developer d has five languages in prog and a birth date dt with fields j, m and a. Find the third language and the year.",
        "La fiche d contient cinq langages dans prog et une date de naissance dt de champs j, m et a. Repère le troisième langage et l’année.",
      ],
      moves: [
        {
          sheet: {
            title: "d",
            fields: [
              ["nom", "Inès"],
              ["prog", "Tableau"],
              ["dt", "Date"],
            ],
          },
          question: [
            "Open the list of languages.",
            "Ouvre la liste des langages.",
          ],
          answer: 1,
        },
        {
          ...tape("d.prog", ["C", "Java", "Algo", "SQL", "JS"]),
          question: [
            "Select the third language.",
            "Choisis le troisième langage.",
          ],
          answer: 2,
        },
        choose(
          { code: "d.prog[2] = « Algo »\nd.dt = (2, 3, 2006)" },
          ["Which expression gives 2006?", "Quelle expression donne 2006 ?"],
          ["d[2].dt", "d.dt.a", "d.prog[2]"],
          1,
        ),
      ],
      result: { code: "d.prog[2] → Algo\nd.dt.a → 2006" },
      hint: [
        "An array takes an index starting at 0. The year is named a.",
        "Un tableau utilise un indice à partir de 0. L’année est le champ a.",
      ],
      success: [
        "The type of each field determines whether the next step is an index or a name.",
        "Le type du champ détermine si la suite est un indice ou un nom.",
      ],
    },
  ),
  rankRecords: unit(
    ["Ranking records", "Classer des fiches"],
    ["What travels with a mark?", "Que déplace-t-on avec une moyenne ?"],
    [
      "Use the average mg as the sorting key. For descending bubble sort, exchange neighboring records when the left average is lower. Moving the whole record keeps the code and name with the mark.",
      "Utilise la moyenne mg comme clé de tri. Pour un tri à bulles décroissant, échange les fiches voisines si la moyenne de gauche est inférieure. Déplace la fiche entière pour conserver le code et le nom associés à la note.",
    ],
    [
      "For Inès 12 and Ali 16, Ali moves ahead with his 16. Equal marks can keep their original order.",
      "Avec Inès 12 et Ali 16, Ali passe devant avec son 16. Deux moyennes égales peuvent garder leur ordre initial.",
    ],
    {
      title: ["The admissions list", "La liste des admis"],
      prompt: [
        "Rank three students by average. Choose the swap, then select the admitted students in merit order. The pass mark is 10 inclusive.",
        "Classe trois élèves par moyenne. Choisis la permutation puis sélectionne les admis par ordre de mérite. Le seuil est de 10 inclus.",
      ],
      moves: [
        choose(
          tape("T", ["Sara 10", "Sami 17", "Amal 9"], [0, 1]),
          [
            "What should the first exchange move?",
            "Que doit déplacer le premier échange ?",
          ],
          ["T[0].mg ↔ T[1].mg", "T[0] ↔ T[1]", "T[1] ↔ T[2]"],
          1,
        ),
        ...[0, 1].map((answer) => ({
          ...tape("T", ["Sami 17", "Sara 10", "Amal 9"], answer ? [0] : []),
          answer,
          question: answer
            ? ([
                "Who else meets the threshold?",
                "Qui atteint aussi le seuil ?",
              ] as const)
            : (["Who is first?", "Qui est premier ?"] as const),
        })),
      ],
      result: { code: "Sami 17\nSara 10" },
      hint: [
        "Move complete records. A mark of exactly 10 qualifies.",
        "Échange les fiches entières. Une moyenne de 10 suffit.",
      ],
      success: [
        "Sorting decides the order. Filtering decides who appears.",
        "Le tri fixe l’ordre. Le filtre détermine qui apparaît.",
      ],
    },
  ),
};

const fileLines = [
  "Fermer(F)",
  "Écrire_nl(F, nom)",
  'Ouvrir("animaux.txt", F, "w")',
  'Ouvrir("animaux.txt", F, "r")',
];
export const advancedFiles = {
  filePasses: unit(
    ["Writing and rereading", "Écriture et relecture"],
    ["Why use separate passes?", "Pourquoi séparer les parcours ?"],
    [
      "Write each text line once. Close the file before reopening it for a new pass. In a typed file, each read gives a value you can test directly. Check Fin_fichier before the next read.",
      "Écris chaque ligne une fois. Ferme le fichier avant de le rouvrir pour un nouveau parcours. Dans un fichier typé, chaque lecture fournit une valeur directement testable. Vérifie Fin_fichier avant la lecture suivante.",
    ],
    [
      "A list of three animals takes three line writes. Reopening in r places the cursor before the first name.",
      "Trois animaux demandent trois écritures de ligne. La réouverture en mode r place le pointeur avant le premier nom.",
    ],
    {
      title: ["From the zoo to nombres.dat", "Du zoo à nombres.dat"],
      prompt: [
        "Build the file operations for the zoo. The write will run once per animal. Then inspect a record from a file of integers from 1 to 1000.",
        "Organise les opérations du zoo. L’écriture sera répétée pour chaque animal. Examine ensuite une valeur du fichier des entiers de 1 à 1000.",
      ],
      moves: [
        ...sequence(
          fileLines,
          [2, 1, 0, 3],
          [
            [
              "Create a fresh list. Which call?",
              "Comment créer une liste vide ?",
            ],
            [
              "Which instruction writes one name per line?",
              "Quelle instruction écrit un nom par ligne ?",
            ],
            ["How do you finish writing?", "Comment terminer l’écriture ?"],
            [
              "How do you start reading at the beginning?",
              "Comment relire depuis le début ?",
            ],
          ],
        ),
        choose(
          { code: "Lire(F, n) → n = 28\n1 + 2 + 4 + 7 + 14 = 28" },
          [
            "A perfect number equals the sum of its smaller positive divisors. What should be printed?",
            "Un nombre parfait égale la somme de ses diviseurs positifs plus petits. Que faut-il afficher ?",
          ],
          ["28", "28 est parfait"],
          1,
        ),
      ],
      result: { code: "6 est parfait\n28 est parfait\n496 est parfait" },
      hint: [
        "Use w only once. A perfect number excludes itself from the sum.",
        "Utilise w une seule fois. On exclut le nombre lui-même de la somme.",
      ],
      success: [
        "A second pass can display, filter or annotate the stored values.",
        "Un second parcours permet d’afficher, de filtrer ou d’annoter les données.",
      ],
    },
  ),
  fileRanking: unit(
    ["Sorting a file", "Trier un fichier"],
    [
      "How do we reorder a file without losing records?",
      "Comment réordonner un fichier sans perdre de fiches ?",
    ],
    [
      "Read all records into an array before reopening the file in wb. Insert each record into the already ranked part, shifting lower marks right. Rewrite every record. Apply the display filter separately.",
      "Lis toutes les fiches dans un tableau avant de rouvrir le fichier en wb. Insère chaque fiche dans la partie déjà classée en décalant les notes inférieures vers la droite. Réécris toutes les fiches. Applique le filtre seulement à l’affichage.",
    ],
    [
      "Inserting 16 into [18, 12] gives [18, 16, 12]. A threshold of 15 hides 12 on screen but leaves it in the file.",
      "Insérer 16 dans [18, 12] donne [18, 16, 12]. Un seuil de 15 masque 12 à l’écran mais le conserve dans le fichier.",
    ],
    {
      title: ["Rebuild classe.dat", "Réorganiser classe.dat"],
      prompt: [
        "Three students are stored in classe.dat. Rank them in descending order and display only averages of at least 15. Choose what happens at each stage.",
        "Trois élèves sont dans classe.dat. Classe-les par moyenne décroissante et affiche les moyennes de 15 ou plus. Choisis chaque étape.",
      ],
      moves: [
        choose(
          tape("classe.dat", ["Aziz 19", "Lina 12", "Rim 15"]),
          [
            "Which operation is safe first?",
            "Quelle opération est sûre au départ ?",
          ],
          ['Ouvrir("classe.dat", F, "wb")', 'Ouvrir("classe.dat", F, "rb")'],
          1,
        ),
        {
          ...tape("T", ["Aziz 19", "Lina 12", "Rim 15"], [2]),
          question: [
            "Rim is saved. Tap the cell where her record belongs after shifting.",
            "Rim est en mémoire. Touche la case où placer sa fiche après décalage.",
          ],
          answer: 1,
        },
        choose(
          tape("T", ["Aziz 19", "Rim 15", "Lina 12"]),
          ["How many records do you rewrite?", "Combien de fiches réécrire ?"],
          ["2", "3", "1"],
          1,
        ),
        enter(
          { code: "Si eleve.mg >= 15 Alors …" },
          [
            "How many students are displayed?",
            "Combien d’élèves sont affichés ?",
          ],
          2,
          ["Include the mark 15.", "Inclus la moyenne 15."],
        ),
      ],
      result: { code: "classe.dat → 19, 15, 12\nÉcran → Aziz, Rim" },
      hint: [
        "Opening in wb empties the file. Secure the three records first.",
        "Le mode wb vide le fichier. Conserve d’abord les trois fiches.",
      ],
      success: [
        "The file keeps all three records. The screen shows two.",
        "Le fichier garde les trois fiches. L’écran en affiche deux.",
      ],
    },
  ),
};
