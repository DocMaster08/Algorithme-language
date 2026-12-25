import {
  type Course,
  add,
  more,
  run,
  program,
  table,
  same,
  note,
  input,
  feature,
  branch,
  some,
  grade,
} from "./kit.js";
export function extend(p: Course) {
  more(
    p,
    "facAscii",
    table(
      [
        ["Input", "Entrée"],
        ["Code", "Code"],
        ["Uppercase", "Majuscule"],
      ],
      ["a", "97", "A · 65"],
      ["z", "122", "Z · 90"],
      ["!", "33", "! · 33"],
    ),
    note(
      "Subtract 32 only inside the lowercase range. Otherwise punctuation can turn into an unrelated character.",
      "Ne soustrais 32 que dans l’intervalle des minuscules. Sinon un signe de ponctuation peut devenir un tout autre caractère.",
    ),
  );
  add(
    p,
    "facVowels",
    ["Validate before classifying", "Valider avant de classer"],
    [
      "A failed vowel test can mean a consonant or an invalid input. Check the alphabet first. In this course Y belongs to the vowels.",
      "Un échec au test des voyelles peut indiquer une consonne ou une saisie invalide. Vérifie d’abord l’alphabet. Dans ce cours Y est une voyelle.",
    ],
    [
      table(
        [["Read", "Lecture"], same("Majus"), ["Action", "Action"]],
        ["?", "?", ["Read again", "Relire"]],
        ["7", "7", ["Read again", "Relire"]],
        ["y", "Y", ["Vowel", "Voyelle"]],
      ),
    ],
    [
      "Invalid reads do not produce output.",
      "Une saisie invalide ne produit aucun affichage.",
    ],
    [
      "Convert to uppercase for the range test. Position returns zero for a missing letter.",
      "Passe en majuscules pour tester l’intervalle. Position renvoie zéro pour une lettre absente.",
    ],
    (r) =>
      run(
        [
          `Read one ASCII character per line until a letter arrives. Print 1 for a ${r ? "consonant" : "vowel"} and 0 otherwise. Accept both cases.`,
          `Lis un caractère ASCII par ligne jusqu’à une lettre. Affiche 1 pour une ${r ? "consonne" : "voyelle"} et 0 sinon. Accepte les deux casses.`,
        ],
        program("c : Caractère", "□"),
        `Répéter
 Lire(c)
 c ← Majus(c)
Jusqu'à (c>='A') ET (c<='Z')
Si Position(c,"AEIOUY")${r ? "=" : ">"}0 Alors
 Écrire(1)
Sinon
 Écrire(0)
FinSi`,
        ["?\n7\ny", "Z", "a", "!\nB", "Y", "8\n[\n_\nE", "u", "z"].map((s) => [
          s,
          String(Number("AEIOUY".includes(s.slice(-1).toUpperCase()) !== r)),
        ]),
        [
          input,
          branch,
          grade(
            "Read through the first valid letter",
            "Lire jusqu’à la première lettre valide",
            (runs) => runs.some((x) => x.inputs === 4),
          ),
        ],
        [
          "Both tests use the accepted letter. Punctuation between Z and a cannot pass the uppercase range.",
          "Les deux tests utilisent la lettre acceptée. La ponctuation entre Z et a échoue au test en majuscules.",
        ],
      ),
  );
  more(
    p,
    "facText",
    table(
      [["Content", "Contenu"], same("Long"), ["First index", "Premier indice"]],
      ['""', "0", "—"],
      ['" "', "1", "1"],
      ['"SI"', "2", "1"],
    ),
    note(
      "S9 uses a maximum of 255 characters. Declare Chaine[20] to enforce a shorter capacity. Long gives the occupied length, not the capacity.",
      "S9 fixe une longueur maximale de 255 caractères. Déclare Chaine[20] pour imposer une capacité plus petite. Long donne la longueur utilisée, distincte de la capacité.",
    ),
  );
  add(
    p,
    "facEdit",
    ["Edit the first occurrence only", "Modifier la première occurrence"],
    [
      "Position gives an index starting at one. Keep it before deleting. Insert reuses the same index in the shortened string, including the position just after its last character.",
      "Position donne un indice à partir de un. Garde-le avant d’effacer. Insert réutilise cet indice dans la chaîne raccourcie, même juste après le dernier caractère.",
    ],
    [
      table(
        [["Operation", "Opération"], same("ch")],
        ['Position("XX",ch)', "AXXBX"],
        ["Efface(ch,2,2)", "ABX"],
        ['Insert("OK",ch,2)', "AOKBX"],
      ),
    ],
    [
      "Do nothing if the pattern is absent.",
      "Ne modifie rien si le motif est absent.",
    ],
    [
      "Pass the new text first to Insert. Efface receives a count as its last argument.",
      "Passe le nouveau texte en premier à Insert. Le dernier argument de Efface est une longueur.",
    ],
    (r) =>
      run(
        [
          `Replace the first XX by ${r ? "a single Z" : "OK"} using Position, Efface and Insert. Leave the other characters intact. The caller prints ch.`,
          `Remplace le premier XX par ${r ? "un seul Z" : "OK"} avec Position, Efface et Insert. Conserve les autres caractères. Le cadre affiche ch.`,
        ],
        program("ch : Chaine[40]\np : Entier", "Lire(ch)\n□\nÉcrire(ch)"),
        `p ← Position("XX",ch)
Si p>0 Alors
 Efface(ch,p,2)
 Insert("${r ? "Z" : "OK"}",ch,p)
FinSi`,
        ["AXXB", "XX", "X", "XXXX", "ABCXX", "XXABXX"].map((s) => [
          s,
          s.replace("XX", r ? "Z" : "OK"),
        ]),
        [
          feature(
            "Locate and edit the match",
            "Localiser et modifier le motif",
            "position",
            "efface",
            "insert",
          ),
        ],
        [
          "Reusing the original position replaces only the deleted segment. Testing p protects a missing match.",
          "Réutiliser la position initiale remplace seulement la partie effacée. Le test sur p protège le cas absent.",
        ],
      ),
  );
  more(
    p,
    "facMirrorPairs",
    table(
      [
        ["Word", "Mot"],
        ["Pairs in V2", "Paires en V2"],
        ["Last comparison", "Dernière comparaison"],
      ],
      ["AZIZA", "1↔5, 2↔4", "Z = Z"],
      ["ABCA", "1↔4, 2↔3", "B ≠ C"],
      ["A", "—", "—"],
    ),
    note(
      "For an even word the central pair is decisive. The strict guard i < n/2 would skip that pair. Use i ≤ n DIV 2.",
      "Pour une longueur paire, le couple central peut décider du résultat. Le test strict i < n/2 le sauterait. Utilise i ≤ n DIV 2.",
    ),
  );
}
