import { lesson, cells, pick, choose, enter } from "./activity.js";
import type { Scene } from "../mission.js";

export const gcd = {
  facSubtract: lesson(
    ["Repeated subtraction", "Soustractions successives"],
    [
      "How does a loop know when to stop?",
      "Comment une boucle sait-elle quand s’arrêter ?",
    ],
    [
      "For positive a and b, subtracting the smaller from the larger preserves their common divisors. TantQue a # b Faire repeats until the values meet. The sum decreases at every turn, so the loop must finish. Validate positive inputs first, since subtracting zero changes nothing.",
      "Pour a et b positifs, retrancher le plus petit du plus grand conserve leurs diviseurs communs. TantQue a # b Faire répète jusqu’à égalité. La somme décroît à chaque tour, ce qui assure l’arrêt. Vérifie la positivité des entrées car soustraire zéro ne change rien.",
    ],
    [
      "For 15 and 10 the pairs are (15,10), (5,10), (5,5). The greatest common divisor is 5.",
      "Pour 15 et 10, les couples sont (15,10), (5,10), (5,5). Le plus grand commun diviseur vaut 5.",
    ],
    ["Make the numbers meet", "Fais converger les deux nombres"],
    [
      "Reject unsafe inputs, then reduce 18 and 12. The bars show the current values.",
      "Écarte les entrées qui bloquent le calcul puis réduis 18 et 12. Les barres montrent les valeurs actuelles.",
    ],
    [
      choose(
        { code: "Répéter\n  Lire(a,b)\nJusqu’à …" },
        [
          "Which condition accepts two positive inputs?",
          "Quelle condition accepte deux entrées positives ?",
        ],
        ["a > 0 OU b > 0", "a > 0 ET b > 0", "a = b"],
        1,
      ),
      enter(
        { ruler: [18, 12], code: "a ← a - b" },
        ["New value of a?", "Nouvelle valeur de a ?"],
        6,
        ["Take 12 away from 18.", "Retire 12 de 18."],
      ),
      choose(
        { ruler: [6, 12], code: "a = 6     b = 12" },
        ["Which line reaches equality?", "Quelle ligne atteint l’égalité ?"],
        ["a ← a - b", "b ← b - a", "b ← b + a"],
        1,
      ),
    ],
    { ruler: [6, 6], code: "PGCD(18,12) = 6" },
    [
      "Change only the larger value on each turn.",
      "Modifie seulement la plus grande valeur à chaque tour.",
    ],
    [
      "Both values are now 6. Equality makes the loop condition false.",
      "Les deux valeurs sont maintenant 6. L’égalité rend la condition de boucle fausse.",
    ],
  ),
};

export const accounts = {
  facBank: lesson(
    ["Parallel arrays", "Tableaux parallèles"],
    [
      "How do you keep each balance with its owner?",
      "Comment associer chaque solde à son titulaire ?",
    ],
    [
      "NUMERO[i] identifies an account and SOLDE[i] stores its balance. Search the first array once, then reuse the same index in the second. A D command adds a deposit, E subtracts a withdrawal and F ends processing. If the search fails, leave the balances alone.",
      "NUMERO[i] identifie un compte et SOLDE[i] donne son solde. Cherche le numéro dans le premier tableau puis réutilise le même indice dans le second. D ajoute un dépôt, E soustrait un retrait et F termine le traitement. Si le numéro est absent, conserve les soldes.",
    ],
    [
      "If C12 is at index 2 and SOLDE[2] is 90, depositing 10 sets SOLDE[2] to 100.",
      "Si C12 est à l’indice 2 et SOLDE[2] vaut 90, un dépôt de 10 porte SOLDE[2] à 100.",
    ],
    ["Post two transactions", "Enregistre deux opérations"],
    [
      "Find account C56. Deposit 123 and then withdraw 50 from that same account.",
      "Trouve le compte C56. Dépose 123 puis retire 50 sur ce même compte.",
    ],
    [
      pick(
        cells("NUMERO", ["C70", "C56", "C18"]),
        [
          "Select C56 and remember its index.",
          "Sélectionne C56 et retiens son indice.",
        ],
        1,
        [
          "Look for the identifier, not a balance.",
          "Cherche le numéro de compte.",
        ],
      ),
      pick(
        cells("SOLDE", [56, 200, 80]),
        ["Which balance belongs to C56?", "Quel solde appartient à C56 ?"],
        1,
        ["C56 has index 2.", "C56 est à l’indice 2."],
      ),
      enter(
        { ...cells("SOLDE", [56, 200, 80], [1]), code: "D 123\nE 50\nF" },
        ["Final balance for C56?", "Solde final de C56 ?"],
        273,
        ["Apply 200 + 123 − 50.", "Calcule 200 + 123 − 50."],
      ),
    ],
    cells("SOLDE", [56, 273, 80], [1]),
    [
      "Match indices across both arrays. Apply commands in order.",
      "Conserve l’indice dans les deux tableaux. Applique les commandes dans l’ordre.",
    ],
    [
      "Only SOLDE[2] changed. F stops the transaction loop.",
      "Seul SOLDE[2] a changé. F arrête la boucle des opérations.",
    ],
  ),
};
function board(reveal = false): Scene {
  const items = Array.from({ length: 64 }, (_, i) =>
    i === 27
      ? "♝"
      : reveal && Math.abs(Math.floor(i / 8) - 3) === Math.abs((i % 8) - 3)
        ? "1"
        : "0",
  );
  return {
    tiles: {
      name: "M",
      items,
      columns: 8,
      first: 1,
      hideIndices: true,
      marked: reveal ? items.flatMap((x, i) => (x === "0" ? [] : [i])) : [27],
    },
  };
}
export const bishop = {
  facBishop: lesson(
    ["Diagonals from any square", "Diagonales depuis une case"],
    [
      "Which squares can a bishop reach in one move?",
      "Quelles cases un fou peut-il atteindre en un coup ?",
    ],
    [
      "On an empty chessboard a bishop moves the same distance vertically and horizontally. From (r,c), mark a cell (i,j) when Abs(i − r) = Abs(j − c). The equality also marks the starting square. Count rows downwards and columns from left to right, starting at 1.",
      "Sur un échiquier vide, un fou avance autant verticalement qu’horizontalement. Depuis (r,c), marque (i,j) si Abs(i − r) = Abs(j − c). Cette égalité marque aussi le départ. Compte les lignes de haut en bas et les colonnes de gauche à droite à partir de 1.",
    ],
    [
      "From (2,5) the square (4,3) qualifies. Both distances equal 2.",
      "Depuis (2,5), la case (4,3) convient. Les deux distances valent 2.",
    ],
    ["Map a bishop’s moves", "Trace les déplacements du fou"],
    [
      "The bishop starts at row 4, column 4. Select two destinations, then predict whether the origin is marked.",
      "Le fou part de la ligne 4, colonne 4. Sélectionne deux destinations puis prévois si le départ est marqué.",
    ],
    [
      pick(
        board(),
        [
          "Select the square two rows up and two columns right.",
          "Sélectionne la case deux lignes plus haut et deux colonnes à droite.",
        ],
        13,
        ["Aim for row 2, column 6.", "Vise la ligne 2, colonne 6."],
      ),
      pick(
        board(),
        [
          "Go from the bishop three rows down and three columns left.",
          "Depuis le fou, descends de trois lignes et va trois colonnes à gauche.",
        ],
        48,
        ["Aim for row 7, column 1.", "Vise la ligne 7, colonne 1."],
      ),
      choose(
        { code: "Abs(4 - 4) = Abs(4 - 4)" },
        ["What value goes into M[4,4]?", "Quelle valeur placer dans M[4,4] ?"],
        ["0", "1"],
        1,
      ),
    ],
    board(true),
    [
      "Use the bishop as your starting point each time. The two distances must match.",
      "Repars du fou à chaque fois. Les deux distances doivent être égales.",
    ],
    [
      "The 13 reachable squares and the origin form two crossing diagonals. The bishop marks the starting 1.",
      "Les 13 cases accessibles et le départ forment deux diagonales croisées. Le fou représente le 1 de départ.",
    ],
  ),
};
export const multiples = {
  facEuclid: lesson(
    ["Euclid and common multiples", "Euclide et multiples communs"],
    [
      "How can two functions share the same inputs?",
      "Comment deux fonctions peuvent-elles partager les mêmes entrées ?",
    ],
    [
      "PGCD can skip repeated subtractions. Replace (a,b) by (b,a MOD b) until b reaches zero. Then a is the greatest common divisor. For PPCM, put the larger number first and test its successive positive multiples until the smaller divides one exactly. Work with copies to preserve the inputs.",
      "PGCD peut accélérer les soustractions. Remplace (a,b) par (b,a MOD b) jusqu’à ce que b soit nul. Alors a est le plus grand commun diviseur. Pour PPCM, place le plus grand nombre en premier et teste ses multiples positifs successifs jusqu’à en trouver un divisible par le plus petit. Travaille sur des copies pour préserver les entrées.",
    ],
    [
      "For 12 and 8, Euclid gives (8,4) then (4,0). Of the multiples 12 and 24, the first divisible by 8 is 24.",
      "Pour 12 et 8, Euclide donne (8,4) puis (4,0). Parmi les multiples 12 et 24, le premier divisible par 8 est 24.",
    ],
    ["Solve the pair (36,16)", "Traite le couple (36,16)"],
    [
      "Complete Euclid’s first step, read the final divisor and select the first common multiple.",
      "Complète la première étape d’Euclide, lis le diviseur final et sélectionne le premier multiple commun.",
    ],
    [
      enter(
        { code: "(36,16) → (16,36 MOD 16)" },
        ["What is the new b?", "Que vaut le nouveau b ?"],
        4,
        ["Remove two groups of 16.", "Retire deux groupes de 16."],
      ),
      enter(
        { code: "(16,4) → (4,0)" },
        ["What is PGCD(36,16)?", "Que vaut PGCD(36,16) ?"],
        4,
        ["When b is zero, take a.", "Lorsque b est nul, retiens a."],
      ),
      pick(
        cells("36 × i", [36, 72, 108, 144]),
        [
          "Which is the first multiple divisible by 16?",
          "Quel est le premier multiple divisible par 16 ?",
        ],
        3,
        [
          "Look for a remainder of 0. Try 16 × 9.",
          "Cherche un reste nul. Essaie 16 × 9.",
        ],
      ),
    ],
    { code: "PGCD(36,16) = 4\nPPCM(36,16) = 144" },
    [
      "Use the original inputs for PPCM. Test each multiple of 36 with MOD 16.",
      "Utilise les entrées initiales pour PPCM. Teste chaque multiple de 36 avec MOD 16.",
    ],
    [
      "The results cross-check each other. 4 × 144 equals 36 × 16.",
      "Les deux résultats se vérifient mutuellement. 4 × 144 vaut 36 × 16.",
    ],
  ),
};
