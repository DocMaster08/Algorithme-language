import { topic, trace } from "../topic.js";
import { skill, unit, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { strings as a } from "../../fac/data.js";
const facAscii = topic(
  a.facAscii,
  [flow(same('Asc("C") = 67'), same('Pred("C") = B'), same('Succ("C") = D'))],
  [
    "Read the code of the middle character.",
    "Lis le code du caractère central.",
  ],
  ["Move one unit each way.", "Décale d’une unité dans chaque sens."],
  trace(
    [
      "Give the ASCII codes of the predecessor and successor of c.",
      "Donne les codes ASCII du prédécesseur et du successeur de c.",
    ],
    ["Asc(Pred(c))", "Asc(Succ(c))"],
    [
      ['c="A"', 64, 66],
      ['c="z"', 121, 123],
      ['c="a"', 96, 98],
      ['c="Z"', 89, 91],
    ],
    ["Moving past Z reaches a bracket.", "Après Z on atteint un crochet."],
  ),
  skill(
    ["Convert only lowercase letters", "Convertir seulement les minuscules"],
    [
      "Subtracting 32 works between a and z. Applying it to a digit would change its meaning.",
      "Retirer 32 convient entre a et z. L’appliquer à un chiffre changerait sa signification.",
    ],
    [code('Si (c >= "a") et (c <= "z") Alors\n    c ← Car(Asc(c)-32)\nFinSi')],
    ["Check the interval 97 to 122.", "Vérifie l’intervalle de 97 à 122."],
    [
      "Keep codes outside this interval.",
      "Garde les codes hors de cet intervalle.",
    ],
    trace(
      [
        "Convert lowercase ASCII letters to uppercase. Give the two resulting codes in order.",
        "Transforme les minuscules ASCII en majuscules. Donne les deux codes obtenus dans l’ordre.",
      ],
      ["1", "2"],
      [
        ["98 65", 66, 65],
        ["48 120", 48, 88],
        ["97 122", 65, 90],
        ["96 100", 96, 68],
      ],
      [
        "Only lowercase codes move.",
        "Seuls les codes des minuscules changent.",
      ],
    ),
  ),
);
const facVowels = topic(
  a.facVowels,
  [
    code(
      'Pour c de "a" à "d" Faire\n    Écrire(Position(Majus(c),"AEIOUY"))\nFinPour',
    ),
  ],
  ["Start at one for A.", "Commence à un pour A."],
  ["Give zero for a consonant.", "Donne zéro pour une consonne."],
  trace(
    [
      "Look up each letter in AEIOUY after conversion to uppercase. Give both positions.",
      "Cherche chaque lettre dans AEIOUY après conversion en majuscule. Donne les deux positions.",
    ],
    ["1", "2"],
    [
      ["a b", 1, 0],
      ["y e", 6, 2],
      ["h i", 0, 3],
      ["o u", 4, 5],
    ],
    [
      "Position gives the first match or zero.",
      "Position donne la première occurrence ou zéro.",
    ],
  ),
  skill(
    ["Count an inclusive interval", "Compter un intervalle inclusif"],
    [
      "A character loop visits both endpoints. Count vowels separately and subtract from the total to obtain consonants.",
      "Une boucle sur les caractères visite les deux bornes. Compte les voyelles à part puis soustrais-les du total pour obtenir les consonnes.",
    ],
    [flow(same("A → B → C → D → E"), same("A, E"), same("5 − 2 = 3"))],
    ["Write out the interval.", "Écris les lettres de l’intervalle."],
    ["Include Y as a vowel.", "Compte Y comme voyelle."],
    trace(
      [
        "Count vowels (AEIOUY) and consonants between these letters inclusive.",
        "Compte les voyelles (AEIOUY) et les consonnes entre ces lettres, bornes comprises.",
      ],
      [
        ["Vowels", "Voyelles"],
        ["Consonants", "Consonnes"],
      ],
      [
        ["C … G", 1, 4],
        ["X … Z", 1, 2],
        ["A … I", 3, 6],
        ["P … T", 0, 5],
      ],
      [
        "Each letter contributes to just one total.",
        "Chaque lettre contribue à un seul total.",
      ],
    ),
  ),
);
const facText = topic(
  a.facText,
  [
    flow(
      same('ch ← "TUNIS"'),
      same('Position("NI",ch) = 3'),
      same('Copy(ch,3,2) = "NI"'),
    ),
  ],
  ["Count spaces too.", "Compte aussi les espaces."],
  ["Stop at the first match.", "Arrête-toi à la première occurrence."],
  trace(
    [
      "Give the current length and Position of the quoted fragment in the first string.",
      "Donne la longueur actuelle et la Position du fragment entre guillemets dans la première chaîne.",
    ],
    ["Long", "Position"],
    [
      ['"LA MER"  "ME"', 6, 4],
      ['"BANANE"  "AN"', 6, 2],
      ['"TAXI"  "IX"', 4, 0],
      ['"AB ABA"  "AB"', 6, 1],
    ],
    [
      "The first index is one. An absent fragment gives zero.",
      "Le premier indice vaut un. Un fragment absent donne zéro.",
    ],
  ),
  skill(
    ["Extract a fixed window", "Extraire une fenêtre fixe"],
    [
      "Copy takes a starting position and a length. The last selected index is the start plus the length minus one.",
      "Copy prend une position de départ et une longueur. Le dernier indice choisi vaut le départ plus la longueur moins un.",
    ],
    [code('ch ← "AVRIL"\ns ← Copy(ch,2,3)\nÉcrire(s)')],
    ["Assign the result to s.", "Affecte le résultat à s."],
    [
      "Pass the length as the third argument.",
      "Passe la longueur en troisième argument.",
    ],
    (v) => {
      const p = v + 1,
        n = (v % 2) + 2;
      return v2(
        "←",
        [
          `Set s to the ${n} characters starting at position ${p} of ch.`,
          `Place dans s les ${n} caractères de ch à partir de la position ${p}.`,
        ],
        frame("Var ch,s : Chaine", "Lire(ch)\n□\nÉcrire(s)"),
        `s ← Copy(ch,${p},${n})`,
        ["ABCDEF", "VOYAGE", "123456"].map((x) => [
          x,
          x.slice(p - 1, p - 1 + n),
        ]),
        ["Copy leaves ch intact.", "Copy conserve ch intacte."],
      );
    },
  ),
);
const facEdit = topic(
  a.facEdit,
  [code('ch ← "PORT"\nEfface(ch,2,2)\nInsert("ON",ch,2)')],
  ["Delete on the original string.", "Supprime dans la chaîne initiale."],
  ["Insert in the shortened string.", "Insère dans la chaîne raccourcie."],
  trace(
    [
      "Give ch after each procedure, without quotes.",
      "Donne ch après chaque procédure, sans guillemets.",
    ],
    ["Efface", "Insert"],
    [
      ['ch ← "CHAT"\nEfface(ch,2,1)\nInsert("L",ch,2)', "CAT", "CLAT"],
      ['ch ← "ROSE"\nEfface(ch,2,2)\nInsert("A",ch,1)', "RE", "ARE"],
      ['ch ← "BLEU"\nEfface(ch,1,1)\nInsert("I",ch,2)', "LEU", "LIEU"],
      ['ch ← "TEST"\nEfface(ch,3,2)\nInsert("R",ch,2)', "TE", "TRE"],
    ],
    [
      "Insert places text before the selected character.",
      "Insert ajoute le texte avant le caractère choisi.",
    ],
  ),
  skill(
    ["Build a label", "Construire une étiquette"],
    [
      "Convch replaces its destination with the digits of a number. Adding two strings then joins them in order.",
      "Convch remplace sa destination par les chiffres d’un nombre. L’addition de deux chaînes les assemble ensuite dans l’ordre.",
    ],
    [code('Convch(12,s)\nref ← "P"+s')],
    ["Ignore the old content of s.", "Ignore l’ancien contenu de s."],
    ["Join the prefix and digits.", "Assemble le préfixe et les chiffres."],
    trace(
      [
        "After Convch(n,s) and ref ← prefix+s, give ref without quotes and its length.",
        "Après Convch(n,s) puis ref ← préfixe+s, donne ref sans guillemets et sa longueur.",
      ],
      ["ref", "Long(ref)"],
      [
        ['"AB"  42', "AB42", 4],
        ['"T"  0', "T0", 2],
        ['"C"  109', "C109", 4],
        ['"XY"  7', "XY7", 3],
      ],
      [
        "Concatenation keeps each digit as a character.",
        "La concaténation garde chaque chiffre comme caractère.",
      ],
    ),
  ),
);
const facMirrorPairs = unit(
  ["Mirror positions", "Positions symétriques"],
  [
    "Which pairs must agree for a palindrome?",
    "Quelles paires doivent coïncider dans un palindrome ?",
  ],
  skill(
    ["Find the opposite index", "Trouver l’indice opposé"],
    [
      "For length n, pair 1 with n and 2 with n−1. Each pair adds to n+1. The center of an odd word pairs with itself.",
      "Pour une longueur n, associe 1 à n et 2 à n−1. La somme des deux indices vaut n+1. Le centre d’un mot impair se correspond à lui-même.",
    ],
    [flow(same("RADAR"), same("1 ↔ 5"), same("2 ↔ 4"))],
    ["Count n first.", "Compte d’abord n."],
    ["Subtract i from n+1.", "Retire i de n+1."],
    trace(
      [
        "Give the index opposite i and the total number of distinct pairs excluding the center.",
        "Donne l’indice opposé à i et le nombre total de paires distinctes sans le centre.",
      ],
      ["j", ["Pairs", "Paires"]],
      [
        ["n=6  i=2", 5, 3],
        ["n=7  i=3", 5, 3],
        ["n=8  i=4", 5, 4],
        ["n=5  i=1", 5, 2],
      ],
      [
        "Integer division by two skips an isolated center.",
        "La division entière par deux écarte le centre isolé.",
      ],
    ),
  ),
  skill(
    ["Detect the first mismatch", "Repérer le premier désaccord"],
    [
      "Stop as soon as a pair differs. Even words need the innermost pair too. For one letter the loop never runs and the initial verdict holds.",
      "Arrête-toi dès qu’une paire diffère. Un mot de longueur paire exige aussi la paire centrale. Pour une lettre la boucle ne démarre pas et le verdict initial reste valable.",
    ],
    [
      code(
        "ok ← Vrai\ni ← 1\nTant que (i <= n DIV 2) et ok Faire\n    ok ← ch[i] = ch[n+1-i]\n    i ← i+1\nFinTantQue",
      ),
    ],
    ["Start at the two ends.", "Pars des deux extrémités."],
    [
      "Count the failed comparison too.",
      "Compte aussi la comparaison qui échoue.",
    ],
    trace(
      [
        "Compare from the ends until a mismatch. Give the number of pairs tested and 1 for a palindrome or 0 otherwise.",
        "Compare depuis les extrémités jusqu’au premier désaccord. Donne le nombre de paires testées puis 1 pour un palindrome ou 0 sinon.",
      ],
      [["Pairs", "Paires"], "Verdict"],
      [
        ["ABCA", 2, 0],
        ["RADAR", 2, 1],
        ["B", 0, 1],
        ["TUNIS", 1, 0],
      ],
      [
        "A single mismatch rules out symmetry.",
        "Un seul désaccord exclut la symétrie.",
      ],
    ),
  ),
);
const topics = { facAscii, facVowels, facText, facEdit, facMirrorPairs };
export const book = { ...topics, facStringsReview: assessment(topics) };
