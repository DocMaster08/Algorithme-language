import { topic, bool, range, trace } from "./topic.js";
import {
  skill,
  unit,
  assessment,
  predict,
  practice,
  body,
  ints,
  seq,
} from "../practice.js";
import { code, flow, note, same, table, tdo } from "../model.js";
import { recursion as a } from "../../bac/recursion.js";
const calls = topic(
  a.calls,
  [
    code(
      "Fonction Som(n : entier) : entier\nDébut\n    Si n = 0 Alors\n        Retourner 0\n    Sinon\n        Retourner n + Som(n-1)\n    Fin Si\nFin",
    ),
    flow(same("Som(2)"), same("2 + Som(1)"), same("2 + 1 + 0"), same("3")),
  ],
  ["Include the initial call.", "Compte l’appel initial."],
  ["The last call receives zero.", "Le dernier appel reçoit zéro."],
  trace(
    [
      "For Som(n) = n + Som(n−1) with Som(0) = 0, give the total calls and the returned sum.",
      "Pour Som(n) = n + Som(n−1) avec Som(0) = 0, donne le nombre total d’appels et la somme renvoyée.",
    ],
    [["Calls", "Appels"], "Som(n)"],
    [
      ["n = 3", 4, 6],
      ["n = 0", 1, 0],
      ["n = 5", 6, 15],
      ["n = 1", 2, 1],
    ],
    [
      "There are n + 1 calls including the base case.",
      "Il y a n + 1 appels en comptant le cas de base.",
    ],
  ),
  skill(
    ["Factorial on return", "Factorielle à la remontée"],
    [
      "A loop multiplies successive integers into an accumulator initially equal to one. A recursive factorial delays each multiplication until the smaller product returns. Both must give 1 for 0!.",
      "Une boucle multiplie les entiers successifs dans un accumulateur initialisé à un. La factorielle récursive attend le produit précédent pour multiplier. Les deux versions donnent 1 pour 0!.",
    ],
    [
      flow(
        same("Fact(3)"),
        same("3 × Fact(2)"),
        same("3 × 2 × Fact(1)"),
        same("6"),
      ),
      code("p ← 1\nPour i de 1 à n Faire\n    p ← p * i\nFin Pour"),
    ],
    ["Keep the current factor.", "Conserve le facteur courant."],
    [
      "Call the same function with one less.",
      "Rappelle la même fonction avec un de moins.",
    ],
    (v) => {
      const x = ["n", "k", "p", "m"][v]!;
      return practice(
        "Fact",
        [
          "Return the recursive product for the nonzero case of Fact.",
          "Renvoie le produit récursif pour le cas non nul de Fact.",
        ],
        `Fonction Fact(${x}: entier): entier
Début
    Si ${x} = 0 Alors
        Retourner 1
    Sinon
        □
    Fin Si
Fin
Algorithme Calcul
var
a: entier
Début
Lire(a)
Écrire(Fact(a))
Fin`,
        `Retourner ${x} * Fact(${x}-1)`,
        [
          ["0", "1"],
          ["1", "1"],
          ["4", "24"],
          ["6", "720"],
        ],
        [
          "Reducing the argument by one eventually reaches zero.",
          "En diminuant l’argument de un on atteint zéro.",
        ],
      );
    },
  ),
);
const digitText = topic(
  a.digitText,
  [
    code(
      "Si Long(ch) = 0 Alors\n    Retourner 0\nFin Si\nreste ← Sous_chaine(ch,1,Long(ch))",
    ),
    flow(same("Bac2023"), same("2 + 0 + 2 + 3"), same("7")),
  ],
  ["Treat each digit separately.", "Traite les chiffres séparément."],
  ["A letter contributes zero.", "Une lettre contribue zéro."],
  trace(
    [
      "Give the number of digit characters and their sum.",
      "Donne le nombre de chiffres et leur somme.",
    ],
    [
      ["Digits", "Chiffres"],
      ["Sum", "Somme"],
    ],
    [
      ["B2C04", 3, 6],
      ["SI", 0, 0],
      ["x91y1", 3, 11],
      ["A00", 2, 0],
    ],
    [
      "Zero counts as a digit even when the sum stays unchanged.",
      "Zéro compte comme chiffre même si la somme ne change pas.",
    ],
  ),
  skill(
    ["Choose a smaller string", "Choisir une chaîne plus courte"],
    [
      "Convert only the first character if it lies between 0 and 9. Both branches process the suffix starting at index 1. An empty suffix gives zero.",
      "Convertis uniquement le premier caractère s’il est entre 0 et 9. Les deux branches traitent le suffixe qui commence à l’indice 1. Un suffixe vide donne zéro.",
    ],
    [
      code(
        "Si (ch[0] >= '0') ET (ch[0] <= '9') Alors\n    Retourner Ord(ch[0])-Ord('0') + SomChif(reste)\nSinon\n    Retourner SomChif(reste)\nFin Si",
      ),
    ],
    [
      "Drop the first character only.",
      "Retire uniquement le premier caractère.",
    ],
    ["Return the suffix without quotes.", "Donne le suffixe sans guillemets."],
    trace(
      [
        "Give the first contribution and the text of the next call without quotes.",
        "Indique le premier apport puis le texte de l’appel suivant sans guillemets.",
      ],
      [["Contribution", "Apport"], "reste"],
      [
        ["6AB1", 6, "AB1"],
        ["M12", 0, "12"],
        ["8xy", 8, "xy"],
        ["0A9", 0, "A9"],
      ],
      [
        "Each call consumes exactly one character.",
        "Chaque appel consomme exactement un caractère.",
      ],
    ),
  ),
);
const smaller = topic(
  a.smaller,
  [
    code(
      "Si y = 0 Alors\n    Retourner 1\nSinon\n    Retourner x * Puis(x,y-1)\nFin Si",
    ),
    code("p ← 1\nPour i de 1 à y Faire\n    p ← p*x\nFin Pour"),
  ],
  ["Reduce y, keep x fixed.", "Diminue y et garde x fixe."],
  [
    "Count the multiplications, excluding the base case.",
    "Compte les multiplications, sans le cas de base.",
  ],
  trace(
    [
      "Give the product and number of multiplications for this power using repeated multiplication.",
      "Indique le produit et le nombre de multiplications successives pour cette puissance.",
    ],
    ["Puis(x,y)", ["Multiplications", "Produits"]],
    [
      ["x=2  y=4", 16, 4],
      ["x=7  y=0", 1, 0],
      ["x=3  y=3", 27, 3],
      ["x=5  y=2", 25, 2],
    ],
    [
      "Each nonzero exponent adds one multiplication.",
      "Chaque exposant non nul ajoute une multiplication.",
    ],
  ),
  skill(
    ["Sum a prefix", "Sommer un préfixe"],
    [
      "Pass the same array with one fewer occupied cell. At size zero return immediately. Otherwise add T[n−1] on the way back.",
      "Transmets le même tableau avec une case utile de moins. À la taille zéro renvoie immédiatement zéro. Sinon ajoute T[n−1] à la remontée.",
    ],
    [
      code(
        "Si n = 0 Alors\n    Retourner 0\nSinon\n    Retourner T[n-1] + SomTab(T,n-1)\nFin Si",
      ),
      flow(same("[12,10,11,3,4,32]"), same("40 + 32"), same("72")),
    ],
    ["Only the first n cells count.", "Seules les n premières cases comptent."],
    ["The last index is n − 1.", "Le dernier indice vaut n − 1."],
    trace(
      [
        "Give the first value set aside and the sum of the active prefix.",
        "Donne la première valeur mise en attente et la somme du préfixe actif.",
      ],
      ["T[n-1]", "SomTab(T,n)"],
      [
        ["[5,2,7]  n=2", 2, 7],
        ["[4,1,8]  n=3", 8, 13],
        ["[9,3,1]  n=1", 9, 9],
        ["[1,-3,5]  n=2", -3, -2],
      ],
      [
        "The unused suffix never enters the sum.",
        "La partie inutilisée n’intervient pas dans la somme.",
      ],
    ),
  ),
);

const fibCalls = topic(
  a.fibCalls,
  [
    code(
      "Si n < 2 Alors\n    Retourner n\nSinon\n    Retourner F(n-1) + F(n-2)\nFin Si",
    ),
  ],
  ["Compute the smaller terms first.", "Calcule les petits termes en premier."],
  ["Add the two preceding terms.", "Additionne les deux termes précédents."],
  trace(
    [
      "With F(0)=0 and F(1)=1, give both returned values and their sum.",
      "Avec F(0)=0 et F(1)=1, donne les deux valeurs renvoyées et leur somme.",
    ],
    ["F(n-1)", "F(n-2)", "F(n)"],
    [
      ["n=4", 2, 1, 3],
      ["n=2", 1, 0, 1],
      ["n=6", 5, 3, 8],
      ["n=5", 3, 2, 5],
    ],
    [
      "The call on n−1 returns the more recent term.",
      "L’appel sur n−1 donne le terme le plus récent.",
    ],
  ),
  skill(
    ["Count repeated calls", "Compter les appels répétés"],
    [
      "In the direct recursive version, each non-base call starts two more. Count the root too. Repeated arguments produce repeated work.",
      "Dans la version récursive directe chaque appel hors cas de base lance deux autres appels. Compte aussi la racine. Des arguments répétés entraînent des calculs répétés.",
    ],
    [
      code("F(3)\n    F(2)\n        F(1)\n        F(0)\n    F(1)"),
      note(
        "Five calls produce the value 2.",
        "Cinq appels produisent la valeur 2.",
      ),
    ],
    ["Each base call counts once.", "Chaque cas de base compte une fois."],
    [
      "Add one to the two subtree sizes.",
      "Ajoute un aux tailles des deux sous-arbres.",
    ],
    trace(
      [
        "Count all calls including the initial one using the given rule.",
        "Compte tous les appels, y compris le premier, selon la règle indiquée.",
      ],
      ["C(n)"],
      [
        ["C(0)=C(1)=1\nC(n)=1+C(n-1)+C(n-2)\nn=2", 3],
        ["C(0)=C(1)=1\nC(n)=1+C(n-1)+C(n-2)\nn=4", 9],
        ["C(0)=C(1)=1\nC(n)=1+C(n-1)+C(n-2)\nn=5", 15],
        ["C(0)=C(1)=1\nC(n)=1+C(n-1)+C(n-2)\nn=6", 25],
      ],
      [
        "Counting calls differs from summing the returned Fibonacci values.",
        "On compte ici les appels et non les valeurs de Fibonacci renvoyées.",
      ],
    ),
  ),
);
const ends = topic(
  a.ends,
  [
    code(
      'p ← Pos("  ",ch)\nSi p = -1 Alors\n    Retourner ch\nFin Si\nEffacer(ch,p,p+1)\nRetourner Nettoyer(ch)',
    ),
  ],
  ["Each dot stands for one space.", "Chaque point représente un espace."],
  ["Leave one space in each group.", "Conserve un espace par groupe."],
  trace(
    [
      "Each · is a space. Give the number removed and the final string length.",
      "Chaque · est un espace. Donne le nombre de suppressions et la longueur finale.",
    ],
    [["Removed", "Supprimés"], "Long(ch)"],
    [
      ["A···BC", 2, 4],
      ["SI·Bac", 0, 6],
      ["X··Y···Z", 3, 5],
      ["a····b", 3, 3],
    ],
    [
      "A run of k spaces requires k − 1 deletions.",
      "Une suite de k espaces demande k − 1 suppressions.",
    ],
  ),
  skill(
    ["Compare the ends", "Comparer les extrémités"],
    [
      "Validate at least three characters for the main input. Recursive calls may reach one or zero characters. Stop at the first mismatch. Otherwise compare the next pair inward.",
      "Exige au moins trois caractères à la saisie. Les appels récursifs peuvent atteindre un ou zéro caractère. Arrête au premier désaccord. Sinon avance vers la paire intérieure.",
    ],
    [
      code(
        "Si g >= d Alors\n    Retourner Vrai\nSinon Si ch[g] ≠ ch[d] Alors\n    Retourner Faux\nSinon\n    Retourner Pal(ch,g+1,d-1)\nFin Si",
      ),
    ],
    [
      "Do not compare the center with itself.",
      "Ne compare pas le centre à lui-même.",
    ],
    [
      "A mismatch ends all comparisons.",
      "Une différence arrête toutes les comparaisons.",
    ],
    trace(
      [
        "Give Vrai or Faux for a palindrome and the number of character pairs compared.",
        "Donne Vrai ou Faux pour un palindrome et le nombre de paires comparées.",
      ],
      ["Pal", ["Pairs", "Paires"]],
      [
        ["RADAR", "Vrai", 2],
        ["ABC", "Faux", 1],
        ["ABCA", "Faux", 2],
        ["ELLE", "Vrai", 2],
      ],
      [
        "Matching ends leave a shorter interior to check.",
        "Deux extrémités identiques laissent un intérieur plus court à tester.",
      ],
    ),
  ),
);
const topics = { calls, digitText, smaller, fibCalls, ends };
export const book = { ...topics, recursionReview: assessment(topics) };
