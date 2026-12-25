import {
  ex,
  solve,
  fill,
  main,
  moduleFrame,
  cases,
  lines,
  table,
  same,
  loop,
  digits,
  routine,
  input,
  type Entry,
} from "./kit.js";

const alphabet = "0123456789ABCDEF";
const conversion = moduleFrame("s : chaîne", "Lire(s)\nÉcrire(Convertir(s))");
function encode(base: number, r: boolean) {
  const prefix = r ? (base === 2 ? "0b" : "0x") : "";
  return solve(
    [
      `Write Convertir(n : entier) returning a base-${base} string by repeated division, for 0–65535. Use ${alphabet.slice(0, base)} without leading zeros${r ? ", prefixed with " + prefix : ""}.`,
      `Écris Convertir(n : entier) renvoyant une chaîne en base ${base} par divisions successives pour 0 à 65535. Utilise ${alphabet.slice(0, base)} sans zéros inutiles${r ? ", avec le préfixe " + prefix : ""}.`,
    ],
    moduleFrame("n : entier", "Lire(n)\nÉcrire(Convertir(n))"),
    `Fonction Convertir(n : entier) : chaîne
Var s,ch : chaîne
Début
 ch ← "${alphabet.slice(0, base)}"
 s ← ""
 Répéter
  s ← ch[n MOD ${base}]+s
  n ← n DIV ${base}
 Jusqu'à n=0
 Retourner ${r ? '"' + prefix + '"+' : ""}s
Fin`,
    cases(
      [base === 2 ? 13 : 5347, 0, 1, 10, 16, 255, 256, 48350, 65535],
      (n) => prefix + n.toString(base).toUpperCase(),
    ),
    [routine, digits, loop],
  );
}
export const items: Entry[] = [
  ex(
    50,
    ["One number, four bases", "Un nombre, quatre bases"],
    [
      "A change of base changes the digits but preserves the value. Group binary digits from the right by threes for octal and fours for hexadecimal.",
      "Un changement de base change l’écriture et conserve la valeur. Regroupe les bits depuis la droite par trois pour l’octal et par quatre pour l’hexadécimal.",
    ],
    table(
      [same("10"), same("2"), same("8"), same("16")],
      ["13", "1101", "15", "D"],
      ["16", "10000", "20", "10"],
    ),
    [
      "Start from the supplied base in each row. Check the row by summing digit times place value.",
      "Pars de la base donnée sur chaque ligne. Vérifie en additionnant les produits des chiffres par leur poids.",
    ],
    (r) => {
      const bases = [10, 2, 8, 16],
        values = r ? [27, 53, 129, 93] : [10, 35, 256, 100],
        fields: [string, string][] = [];
      const rows = values.map(
        (x, i) =>
          String.fromCharCode(65 + i) +
          "    " +
          bases
            .map((base, j) => {
              const value = x.toString(base).toUpperCase();
              if (j === i || (i === 3 && j === 2)) return value.padEnd(10);
              fields.push([
                String.fromCharCode(65 + i) + " · Base " + base,
                value,
              ]);
              return "□         ";
            })
            .join(""),
      );
      return fill(
        [
          "Complete the empty entries using uppercase digits, without prefixes or leading zeros.",
          "Complète les cases vides en majuscules, sans préfixes ni zéros inutiles.",
        ],
        lines(["     10        2         8         16", ...rows]),
        fields,
      );
    },
  ),
  ex(
    51,
    ["Decimal to binary", "Décimal vers binaire"],
    [
      "Each division by two reveals the next bit on the right. Prepend each remainder to the word built so far.",
      "Chaque division par deux révèle le prochain bit de droite. Place chaque reste devant le mot déjà construit.",
    ],
    "6 DIV 2 = 3 → 0\n3 DIV 2 = 1 → 10\n1 DIV 2 = 0 → 110",
    [
      "A repeat loop handles zero in one pass. Use ConvCh or index a digit string.",
      "Une boucle Répéter traite zéro en un passage. Utilise ConvCh ou indexe une chaîne de chiffres.",
    ],
    (r) => encode(2, r),
  ),
  ex(
    52,
    ["Decimal to hexadecimal", "Décimal vers hexadécimal"],
    [
      "Remainders 10 to 15 each need one letter. A zero-based alphabet makes the remainder the exact index of its digit.",
      "Les restes 10 à 15 prennent chacun une lettre. Avec un alphabet indexé à partir de zéro, le reste est l’indice du chiffre.",
    ],
    "254 = 15 × 16 + 14 → FE",
    [
      "Read remainders in reverse. Keep interior zeros and use uppercase letters.",
      "Lis les restes à l’envers. Conserve les zéros intérieurs et utilise les majuscules.",
    ],
    (r) => encode(16, r),
  ),
  ex(
    53,
    ["Read a binary word", "Lire un mot binaire"],
    [
      "Appending a bit shifts every previous place one position to the left. Double the current value and add the bit.",
      "Ajouter un bit décale tous les poids d’une position vers la gauche. Double la valeur courante puis ajoute le bit.",
    ],
    "1011 → 1 → 2 → 5 → 11",
    [
      'Convert a bit with Ord(s[i])−Ord("0"). Start from zero.',
      'Convertis un bit par Ord(s[i])−Ord("0"). Pars de zéro.',
    ],
    (r) =>
      solve(
        [
          `Write Convertir(s : chaîne) returning the integer encoded by ${r ? "flipping every bit of " : ""}a binary word (1–16 bits).`,
          `Écris Convertir(s : chaîne) qui renvoie l’entier représenté par un mot binaire de 1 à 16 bits${r ? " après inversion de chaque bit (0 ↔ 1)" : ""}.`,
        ],
        conversion,
        `Fonction Convertir(s : chaîne) : entier
Var v,i,d : entier
Début
 v ← 0
 Pour i de 0 à Long(s)-1 Faire
  d ← Ord(s[i])-Ord("0")
  v ← v*2+${r ? "(1-d)" : "d"}
 Fin Pour
 Retourner v
Fin`,
        ["1001101", "0", "1", "0100", "1111", "101010001"].map((s) => [
          s,
          String(r ? 2 ** s.length - 1 - parseInt(s, 2) : parseInt(s, 2)),
        ]),
        [routine, loop],
      ),
  ),
  ex(
    54,
    ["Read hexadecimal input", "Lire une saisie hexadécimale"],
    [
      "A letter carries a value from ten to fifteen. Pos returns −1 for an unknown digit. Check that result before accumulating.",
      "Une lettre vaut de dix à quinze. Pos renvoie −1 pour un chiffre absent. Vérifie ce résultat avant le cumul.",
    ],
    '2B → 2 × 16 + 11 = 43\nPos("G","0123456789ABCDEF") = −1',
    [
      "Reset the total at the start of each read. The next place multiplies it by 16.",
      "Remets le total à zéro à chaque saisie. Le passage au chiffre suivant le multiplie par 16.",
    ],
    (r) =>
      solve(
        [
          `Read a hexadecimal word of 1–4 digits (${r ? "uppercase only" : "both cases"}). Repeat until valid. Print its decimal integer value.`,
          `Lis un mot hexadécimal de 1 à 4 chiffres (${r ? "majuscules seulement" : "majuscules et minuscules"}). Répète jusqu’à validité. Affiche sa valeur décimale entière.`,
        ],
        main("s : chaîne\nv,i,d : entier\nok : booléen"),
        `Répéter
 Lire(s)
 ${r ? "" : "s ← Majus(s)\n "}ok ← (Long(s)>0) ET (Long(s)<=4)
 v ← 0
 Pour i de 0 à Long(s)-1 Faire
  d ← Pos(s[i],"${alphabet}")
  ok ← ok ET (d>=0)
  v ← 16*v+d
 Fin Pour
Jusqu'à ok
Écrire(v)`,
        [
          "1E5A",
          "0",
          "FFFF",
          "G2\n12345\nF0",
          r ? "ab\n4A" : "ab",
          r ? "a1\nB" : "a1",
          "00FF",
        ].map((s) => [s, String(parseInt(s.split("\n").at(-1)!, 16))]),
        [loop],
      ),
  ),
  ex(
    55,
    ["Four bits per digit", "Quatre bits par chiffre"],
    [
      "A hexadecimal place spans exactly four binary places. Each digit needs a full group, including any zeros at the front.",
      "Un rang hexadécimal couvre exactement quatre rangs binaires. Chaque chiffre exige un groupe complet, zéros initiaux compris.",
    ],
    "0A3 → 0000 1010 0011",
    [
      "Find each digit’s value with Pos. Extract exactly four bits even if the quotient becomes zero.",
      "Trouve la valeur avec Pos. Extrais exactement quatre bits même quand le quotient atteint zéro.",
    ],
    (r) =>
      solve(
        [
          `Write Convertir(s : chaîne) returning one four-bit group per uppercase hex digit, ${r ? "separated by one space" : "joined without spaces"}. Input length 1–8.`,
          `Écris Convertir(s : chaîne) qui renvoie quatre bits par chiffre hexadécimal majuscule, ${r ? "avec une espace entre groupes" : "sans espaces"}. Longueur de 1 à 8.`,
        ],
        conversion,
        `Fonction Convertir(s : chaîne) : chaîne
Var i,j,d : entier
 v,g : chaîne
Début
 v ← ""
 Pour i de 0 à Long(s)-1 Faire
  d ← Pos(s[i],"${alphabet}")
  g ← ""
  Pour j de 1 à 4 Faire
   g ← ConvCh(d MOD 2)+g
   d ← d DIV 2
  Fin Pour
  ${r ? 'Si i>0 Alors\n   v ← v+" "\n  Fin Si\n  ' : ""}v ← v+g
 Fin Pour
 Retourner v
Fin`,
        ["1E5A", "0", "00B", "FF", "A0193C7D"].map((s) => [
          s,
          [...s]
            .map((ch) => parseInt(ch, 16).toString(2).padStart(4, "0"))
            .join(r ? " " : ""),
        ]),
        [routine, loop],
      ),
  ),
  ex(
    56,
    ["Triples from the right", "Triplets depuis la droite"],
    [
      "One octal digit spans three bits. Align the rightmost group first. Padding the left with zeros preserves the value.",
      "Un chiffre octal couvre trois bits. Aligne d’abord le groupe de droite. Compléter à gauche par des zéros conserve la valeur.",
    ],
    "11010 → 011 010 → 32",
    [
      "Each group uses weights 4, 2, 1. Keep a digit even for a whole zero group.",
      "Chaque groupe utilise les poids 4, 2, 1. Garde un chiffre même pour un groupe nul.",
    ],
    (r) =>
      solve(
        [
          `Write Convertir(s : chaîne) returning an octal string for 1–18 bits. Keep one digit per group including the left partial group${r ? ", separated by a dash" : ""}.`,
          `Écris Convertir(s : chaîne) renvoyant une chaîne octale pour 1 à 18 bits. Garde un chiffre par groupe même incomplet à gauche${r ? ", avec un tiret entre chiffres" : ""}.`,
        ],
        conversion,
        `Fonction Convertir(s : chaîne) : chaîne
Var i,d : entier
 v : chaîne
Début
 Tant que Long(s) MOD 3<>0 Faire
  s ← "0"+s
 Fin Tant que
 v ← ""
 d ← 0
 Pour i de 0 à Long(s)-1 Faire
  d ← 2*d+Ord(s[i])-Ord("0")
  Si i MOD 3=2 Alors
   ${r ? 'Si i>2 Alors\n    v ← v+"-"\n   Fin Si\n   ' : ""}v ← v+ConvCh(d)
   d ← 0
  Fin Si
 Fin Pour
 Retourner v
Fin`,
        ["101111011", "1", "0", "10", "0101", "00000011", "1011001"].map(
          (s) => [
            s,
            parseInt(s, 2)
              .toString(8)
              .padStart(Math.ceil(s.length / 3), "0")
              .split("")
              .join(r ? "-" : ""),
          ],
        ),
        [routine, loop],
      ),
  ),
];
