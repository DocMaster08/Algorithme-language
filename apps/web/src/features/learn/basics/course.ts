import { parts, units } from "./syllabus.js";
import type { ReadingId } from "./readings.js";
import {
  arithmeticSteps,
  unitSteps,
  recordSteps,
  fileSteps,
  arithmeticLessons,
  recordLessons,
  fileLessons,
  moduleSteps,
  sortSteps,
  searchSteps,
  moduleLessons,
  sortLessons,
  searchLessons,
} from "./chapters.js";
import { arraySteps } from "./array-steps.js";
import { loopSteps } from "./loop-steps.js";
import { projectSteps, type ProjectId } from "./projects.js";
import { conditionalSteps } from "./conditional-steps.js";
import { continuation } from "./continuation.js";
import type { Text } from "../course.js";

export interface Step {
  title: Text;
  prompt: Text;
  start: Text;
  retry?: Text;
  success: Text;
  hint: Text;
  // Button indices in the expected order. The free-text declaration has a separate check.
  answer: readonly number[];
}
export const steps = {
  draw: {
    title: [
      "Draw a disk, one step at a time",
      "Dessine un disque, étape par étape",
    ],
    prompt: [
      "Draw one shaded disk. Choose one instruction at a time. Look at what the tool drew before deciding what it can do next.",
      "Dessine un seul disque colorié. Choisis une instruction à la fois. Observe le dessin obtenu avant de décider ce que l’outil peut faire ensuite.",
    ],
    start: [
      "Pick a step to see its effect.",
      "Choisis une étape pour voir son effet.",
    ],
    retry: [
      "The circle needs a center. Mark the center first.",
      "Il faut un centre pour tracer le cercle. Marque-le d’abord.",
    ],
    success: [
      "You gave three precise steps in order and reached a goal. That sequence is an algorithm.",
      "Tu as donné trois instructions précises et ordonnées pour atteindre un objectif. Cette suite forme un algorithme.",
    ],
    hint: [
      "Start with the center, then draw the outline.",
      "Commence par le centre, puis trace le contour.",
    ],
    answer: [1, 2, 0],
  },
  stop: {
    title: ["When should the tool stop?", "Quand l’outil doit-il s’arrêter ?"],
    prompt: [
      "The goal is one shaded disk. Choose a final instruction that the tool can follow exactly.",
      "Le but est d’obtenir un seul disque colorié. Choisis une dernière instruction que l’outil peut suivre précisément.",
    ],
    start: ["The disk is already shaded.", "Le disque est déjà colorié."],
    retry: [
      "Repeating forever would draw more disks. We only need one.",
      "En répétant sans fin, tu obtiendrais plusieurs disques. Un seul suffit.",
    ],
    success: [
      "An algorithm is a finite, ordered set of precise instructions for solving a problem.",
      "Un algorithme est une suite finie et ordonnée d’instructions précises pour résoudre un problème.",
    ],
    hint: [
      "One shaded disk is enough. What ends the task?",
      "Un disque colorié suffit. Comment finir ?",
    ],
    answer: [1],
  },
  outline: {
    title: ["Give the steps a structure", "Donne une structure aux étapes"],
    prompt: [
      "First name the algorithm, then open and close the space for its instructions. Tap the lines in order.",
      "Nomme d’abord l’algorithme, puis délimite ses instructions. Touche les lignes dans l’ordre.",
    ],
    start: [
      "The indented line stands for the drawing steps. It is a placeholder.",
      "La ligne en retrait représente les étapes du dessin. Elle sert de repère.",
    ],
    retry: [
      "Start with the line that gives the algorithm its name.",
      "Commence par la ligne qui donne un nom à l’algorithme.",
    ],
    success: [
      "Algorithme Disque names the algorithm. The instructions go between Début and Fin.",
      "Algorithme Disque nomme l’algorithme. Les instructions se placent entre Début et Fin.",
    ],
    hint: ["Name, opening, closing.", "Nom, ouverture, fermeture."],
    answer: [1, 2, 0],
  },
  objects: {
    title: ["Where do the names go?", "Où placer les noms ?"],
    prompt: [
      "Where would you look up the objects used by an algorithm? Select the section that lists names and descriptions. TDO stands for Tableau de déclaration des objets.",
      "Où trouver les objets utilisés par un algorithme ? Sélectionne la partie qui donne leurs noms et leurs descriptions. TDO signifie « tableau de déclaration des objets ».",
    ],
    start: [
      "Choose the outline or the table.",
      "Choisis la structure ou le tableau.",
    ],
    retry: [
      "The block between Début and Fin holds instructions. Look for the column called Objet.",
      "Le bloc entre Début et Fin contient les instructions. Cherche la colonne Objet.",
    ],
    success: [
      "This is the Tableau de déclaration des objets, or TDO. Next, you’ll add the first object.",
      "C’est le tableau de déclaration des objets, ou TDO. Tu vas y ajouter ton premier objet.",
    ],
    hint: ["Look for Objet.", "Cherche Objet."],
    answer: [1],
  },
  compare: {
    title: ["What stays the same?", "Qu’est-ce qui reste fixe ?"],
    prompt: [
      "Two drawings belong to one run. We use 3.14 as an approximation of π. Which value stays the same in both drawings?",
      "Les deux dessins font partie d’une même exécution. On utilise 3,14 comme approximation de π. Quelle valeur reste la même ?",
    ],
    start: [
      "Compare both labels under each drawing.",
      "Compare les deux indications sous chaque dessin.",
    ],
    retry: [
      "The radius goes from 2 to 5. Compare the value beside Pi on both drawings.",
      "Le rayon passe de 2 à 5. Compare la valeur de Pi sous les deux dessins.",
    ],
    success: [
      "We choose Pi as a constant. Its value stays fixed throughout this run.",
      "On choisit Pi comme constante. Sa valeur reste fixe pendant toute cette exécution.",
    ],
    hint: [
      "Look for the number 3.14 in both captions.",
      "Cherche 3.14 dans les deux légendes.",
    ],
    answer: [1],
  },
  name: {
    title: ["Name or value?", "Nom ou valeur ?"],
    prompt: [
      "Every constant has a name and a value. First select its name, then select its value.",
      "Une constante possède un nom et une valeur. Sélectionne d’abord son nom, puis sa valeur.",
    ],
    start: [
      "Which part names the constant?",
      "Quelle partie nomme la constante ?",
    ],
    retry: [
      "3.14 is the number we chose. Which label refers to it?",
      "3.14 est le nombre choisi. Quelle étiquette le désigne ?",
    ],
    success: [
      "Pi is the name. Its value in this example is 3.14.",
      "Pi est le nom. Sa valeur dans cet exemple est 3,14.",
    ],
    hint: ["Pi names the number.", "Pi désigne le nombre."],
    answer: [1, 0],
  },
  declare: {
    title: ["Declare Pi in the TDO", "Déclare Pi dans le TDO"],
    prompt: [
      "Use the name Pi and the value 3.14. Fill the two empty fields, then check your declaration.",
      "Utilise le nom Pi et la valeur 3,14. Complète les deux champs puis vérifie ta déclaration.",
    ],
    start: [
      "The table already supplies the phrase “Constante de valeur”.",
      "Le tableau fournit déjà la mention « Constante de valeur ».",
    ],
    retry: [
      "Put the name Pi under Objet. The number belongs in the second column.",
      "Place le nom Pi sous Objet. Le nombre va dans la deuxième colonne.",
    ],
    success: [
      "Pi is declared. The whole row tells us its name, its role and its fixed value.",
      "Pi est déclarée. La ligne indique son nom, sa nature et sa valeur fixe.",
    ],
    hint: [
      "Enter Pi on the left and 3.14 on the right.",
      "Saisis Pi à gauche et 3.14 à droite.",
    ],
    answer: [],
  },
  fixed: {
    title: [
      "Can Pi change mid-run?",
      "Pi peut-elle changer en cours de route ?",
    ],
    prompt: [
      "The algorithm is running. It tries to replace 3.14 with 3.15. Predict what happens.",
      "L’algorithme est en cours d’exécution. Il tente de remplacer 3.14 par 3.15. Que va-t-il se passer ?",
    ],
    start: [
      "The original declaration is still visible.",
      "La déclaration initiale reste visible.",
    ],
    retry: [
      "The change is blocked. Pi was declared as a constant, so it still holds 3.14. Try again.",
      "La modification est refusée. Pi est une constante et garde la valeur 3.14. Réessaie.",
    ],
    success: [
      "The change is blocked. To use a different approximation, edit the declaration before a new run.",
      "La modification est refusée. Pour changer l’approximation, modifie la déclaration avant une nouvelle exécution.",
    ],
    hint: [
      "A constant keeps its declared value.",
      "Une constante garde sa valeur déclarée.",
    ],
    answer: [1],
  },
  radius: {
    title: ["One name, two drawings", "Un nom, deux dessins"],
    prompt: [
      "The cell named r holds the radius of the disk. Note its value, select Next drawing, then compare the two radii. What changed in the cell?",
      "La case r contient le rayon du disque. Repère sa valeur, sélectionne « Dessin suivant », puis compare les deux rayons. Qu’est-ce qui a changé dans la case ?",
    ],
    start: [
      "The first drawing has a radius of 2.",
      "Le premier dessin a un rayon de 2.",
    ],
    success: [
      "The same cell held 2, then 5. A variable is a named object whose content can change during execution.",
      "La même case a contenu 2 puis 5. Une variable est un objet nommé dont le contenu peut changer pendant l’exécution.",
    ],
    hint: ["Watch the number under r.", "Regarde le nombre sous r."],
    answer: [0],
  },
  inspect: {
    title: ["Inspect a variable", "Observe une variable"],
    prompt: [
      "Read the memory cell. Select its name first, then the type of value it accepts, then the value stored now. Here, entier means a whole number.",
      "Observe la case mémoire. Sélectionne son nom, puis le type de valeur qu’elle accepte, puis la valeur qu’elle contient maintenant. Ici, entier désigne un nombre sans partie décimale.",
    ],
    start: ["Which part names the cell?", "Quel élément nomme la case ?"],
    retry: [
      "The name lets us find the cell again. Look for the letter used for the radius.",
      "Le nom permet de retrouver la case. Cherche la lettre utilisée pour le rayon.",
    ],
    success: [
      "The name is r, the type is entier, and the current content is 5.",
      "Le nom est r, le type est entier et le contenu actuel est 5.",
    ],
    hint: [
      "r names a place. entier tells you what can go there. 5 is there now.",
      "r nomme une case. entier précise son type. 5 est son contenu actuel.",
    ],
    answer: [1, 2, 0],
  },
  empty: {
    title: ["Declare a fresh variable", "Déclare une nouvelle variable"],
    prompt: [
      "Start a new run. The name r is in the TDO. What goes in its Type / Nature cell?",
      "Nouvelle exécution. Le nom r est déjà dans le TDO. Que faut-il mettre dans sa case Type / Nature ?",
    ],
    start: [
      "We want r to hold whole numbers that can change.",
      "On veut que r puisse contenir des nombres entiers différents.",
    ],
    retry: [
      "5 was a value from the earlier run. The table asks what kind of value r can hold.",
      "5 était une valeur de l’exécution précédente. Le tableau demande quel genre de valeur r peut contenir.",
    ],
    success: [
      "The declaration reserves a place for r. Its type is entier. It starts empty. Zero would be a value.",
      "La déclaration réserve une case à r. Son type est entier. La case est vide. Zéro serait déjà une valeur.",
    ],
    hint: [
      "Use the type of a whole number.",
      "Utilise le type d’un nombre entier.",
    ],
    answer: [2],
  },
  score: {
    title: ["What changes after a goal?", "Que change un but ?"],
    prompt: [
      "The team has 2 goals. It scores once more. Pick the correct view of the variable score.",
      "L’équipe a 2 buts. Elle marque encore une fois. Choisis la bonne représentation de la variable score.",
    ],
    start: [
      "Compare the name, the type and the content.",
      "Compare le nom, le type et le contenu.",
    ],
    retry: [
      "The team scored again. The old number cannot still be the current score.",
      "L’équipe vient de marquer. L’ancien nombre ne peut plus représenter le score actuel.",
    ],
    success: [
      "Only the content changed, from 2 to 3. The name score and the type entier stayed the same.",
      "Seul le contenu change, de 2 à 3. Le nom score et le type entier restent les mêmes.",
    ],
    hint: [
      "Only the last column should change.",
      "Seule la dernière colonne doit changer.",
    ],
    answer: [2],
  },
  ...continuation,
  duration: projectSteps.duration,
  ...conditionalSteps,
  ticket: projectSteps.ticket,
  ...loopSteps,
  tally: projectSteps.tally,
  ...arraySteps,
  reverseWeek: projectSteps.reverseWeek,
  ...moduleSteps,
  factorialSum: projectSteps.factorialSum,
  ...sortSteps,
  orderFive: projectSteps.orderFive,
  ...searchSteps,
  firstMatch: projectSteps.firstMatch,
  ...arithmeticSteps,
  reduceFraction: projectSteps.reduceFraction,
  ...recordSteps,
  weightedMark: projectSteps.weightedMark,
  ...fileSteps,
  lastEntry: projectSteps.lastEntry,
  ...(Object.fromEntries(
    parts.flatMap((p) => [
      ...p.ids.map((k) => [k, unitSteps[k]]),
      [p.project, projectSteps[p.project]],
    ]),
  ) as typeof unitSteps &
    Pick<typeof projectSteps, (typeof parts)[number]["project"]>),
} satisfies Record<string, Step>;
export type StepId = keyof typeof steps;
export interface Lesson {
  id: ReadingId | "project";
  title: Text;
  goal: Text;
  steps: StepId[];
}
function project(id: ProjectId): Lesson {
  return {
    id: "project",
    title: projectSteps[id].title,
    goal: [
      "Write and test a complete algorithm from scratch.",
      "Écris et teste un algorithme complet en partant de zéro.",
    ],
    steps: [id],
  };
}
const foundations: Lesson[] = [
  {
    id: "introduction",
    title: ["Introduction", "Introduction"],
    goal: [
      "Draw a disk, then put the parts of an algorithm in order.",
      "Dessine un disque puis assemble la structure d’un algorithme.",
    ],
    steps: ["draw", "stop", "outline", "objects"],
  },
  {
    id: "constants",
    title: ["Constants", "Les constantes"],
    goal: [
      "Spot what stays fixed and declare Pi in the object table.",
      "Repère ce qui reste fixe et déclare Pi dans le TDO.",
    ],
    steps: ["compare", "name", "declare", "fixed"],
  },
  {
    id: "variables",
    title: ["Variables", "Les variables"],
    goal: [
      "Follow a changing radius and explore a variable in memory.",
      "Suis le rayon qui change et observe une variable en mémoire.",
    ],
    steps: ["radius", "inspect", "empty", "score"],
  },
  {
    id: "types",
    title: ["Simple data types", "Les types de données simples"],
    goal: [
      "Share counters, light up lamps and build a string.",
      "Partage des jetons, allume des lampes et compose une chaîne.",
    ],
    steps: ["groups", "real", "logic", "symbol", "text"],
  },
  {
    id: "io",
    title: ["Input, assignment and output", "Les entrées et sorties"],
    goal: [
      "Read a number, change it in memory and run a scoring program.",
      "Lis un nombre, modifie-le en mémoire et exécute un programme de score.",
    ],
    steps: ["read", "assign", "write", "program"],
  },
  {
    id: "functions",
    title: ["Built-in functions", "Les fonctions prédéfinies"],
    goal: [
      "Roll a die, decode a letter and extract part of a word.",
      "Lance un dé, décode une lettre et extrais une partie d’un mot.",
    ],
    steps: [
      "numbers",
      "dice",
      "truncate",
      "codes",
      "locate",
      "convert",
      "slice",
      "erase",
      "upper",
    ],
  },
  project("duration"),
];

const decisions: Lesson[] = [
  {
    id: "conditions",
    title: ["Making decisions", "Les structures conditionnelles simples"],
    goal: [
      "Read a comparison, then trace Si with and without Sinon.",
      "Évalue une comparaison puis suis un Si avec et sans Sinon.",
    ],
    steps: ["compareScore", "threshold", "reduced", "complete"],
  },
  {
    id: "parity",
    title: ["Activity 1 · Even or odd?", "Activité 1 · Pair ou impair ?"],
    goal: [
      "Group counters in pairs and write a parity test that works for zero too.",
      "Forme des paires et écris un test de parité qui fonctionne aussi pour zéro.",
    ],
    steps: ["pairs", "remainder", "branches", "parityCode"],
  },
  {
    id: "sign",
    title: [
      "Activity 2 · The sign of a number",
      "Activité 2 · Le signe d’un nombre",
    ],
    goal: [
      "Trace a Sinon Si chain and handle the boundary at zero.",
      "Suis un enchaînement de Sinon Si et traite le cas de zéro.",
    ],
    steps: ["line", "route", "zero", "signCode"],
  },
  project("ticket"),
];
const loops: Lesson[] = [
  {
    id: "for",
    title: [
      "Activity 1 · Perfect numbers",
      "Activité 1 · Les nombres parfaits",
    ],
    goal: [
      "Follow a Pour loop and trace the divisors of 5 and 6.",
      "Suis une boucle Pour et déroule les calculs pour 5 et 6.",
    ],
    steps: ["counter", "divisor", "perfect", "traceFive", "traceSix"],
  },
  {
    id: "repeat",
    title: [
      "Activity 2 · Positive input",
      "Activité 2 · Saisir un entier positif",
    ],
    goal: [
      "Use Répéter to read until the input is valid.",
      "Utilise Répéter pour lire les valeurs jusqu’à une saisie valide.",
    ],
    steps: ["firstRead", "positive", "stopTest"],
  },
  {
    id: "while",
    title: [
      "Activity 3 · Removing spaces",
      "Activité 3 · Supprimer les espaces",
    ],
    goal: [
      "Use Tant que to find and remove one space at a time.",
      "Utilise Tant que pour trouver et effacer un espace à chaque tour.",
    ],
    steps: ["whileTest", "spaces", "eraseRange", "clean"],
  },
  project("tally"),
];
const arrays: Lesson[] = [
  {
    id: "arrays",
    title: ["One-dimensional arrays", "Les tableaux à une dimension"],
    goal: [
      "Find a cell by its index and declare an array in two ways.",
      "Repère une case par son indice et découvre deux façons de déclarer un tableau.",
    ],
    steps: ["elementType", "arrayIndex", "directArray", "namedArray"],
  },
  {
    id: "week",
    title: [
      "Activity 1 · Weekly prices",
      "Activité 1 · Les prix de la semaine",
    ],
    goal: [
      "Fill seven cells and calculate the total for one product.",
      "Remplis sept cases et calcule la somme des prix d’un produit.",
    ],
    steps: ["weekRange", "fillWeek", "weekSum", "weekProgram"],
  },
  {
    id: "matrices",
    title: ["Two-dimensional arrays", "Les tableaux à deux dimensions"],
    goal: [
      "Use a row and a column to locate a cell in a matrix.",
      "Retrouve une case dans une matrice grâce à sa ligne et sa colonne.",
    ],
    steps: ["coordinates", "directMatrix", "namedMatrix"],
  },
  {
    id: "products",
    title: ["Activity 2 · Five products", "Activité 2 · Cinq produits"],
    goal: [
      "Trace nested loops and total a 5 × 7 grid of prices.",
      "Suis deux boucles imbriquées et additionne les prix d’une grille de 5 × 7 cases.",
    ],
    steps: ["nestedBounds", "nextRow", "grandTotal", "matrixProgram"],
  },
  project("reverseWeek"),
];
export type Track = "course" | "bac" | "fac";
function chapter(
  number: number,
  title: Text,
  lessons: Lesson[],
  track: Track = "course",
  part = number,
) {
  return {
    number,
    track,
    part,
    level:
      track === "fac"
        ? "V2 · Faculté"
        : track === "bac"
          ? "4ème SI"
          : "3ème SI",
    title,
    lessons,
    steps: lessons.flatMap((l) => l.steps),
    recap: number === 1 ? "#recap" : "#recap/" + number,
  };
}
export const chapters = [
  chapter(1, ["Foundations", "Les bases"], foundations),
  chapter(
    2,
    ["Conditional structures", "Les structures conditionnelles"],
    decisions,
  ),
  chapter(3, ["Loops", "Les structures itératives"], loops),
  chapter(4, ["Arrays", "Les tableaux"], arrays),
  chapter(
    5,
    ["Subprograms", "Les sous-programmes"],
    [...moduleLessons, project("factorialSum")],
  ),
  chapter(
    6,
    ["Sorting algorithms", "Les algorithmes de tri"],
    [...sortLessons, project("orderFive")],
  ),
  chapter(
    7,
    ["Search algorithms", "Les algorithmes de recherche"],
    [...searchLessons, project("firstMatch")],
  ),
  chapter(
    8,
    ["Arithmetic", "Calcul arithmétique"],
    [...arithmeticLessons, project("reduceFraction")],
  ),
  chapter(
    9,
    ["Records", "Les enregistrements"],
    [...recordLessons, project("weightedMark")],
  ),
  chapter(
    10,
    ["Files", "Les fichiers"],
    [...fileLessons, project("lastEntry")],
  ),
  ...parts.map((p, i) =>
    chapter(
      11 + i,
      p.title,
      [
        ...p.ids.map((id): Lesson => ({
          id,
          title: units[id].topic,
          goal: units[id].reading.question,
          steps: [id],
        })),
        project(p.project),
      ],
      p.track,
      p.part,
    ),
  ),
];
export type Chapter = (typeof chapters)[number];
export const lessons = chapters.flatMap((c) => c.lessons);
export const path = chapters.flatMap((c) => c.steps);
export const chapterFor = (id: StepId) =>
  chapters.find((c) => c.steps.includes(id))!;
