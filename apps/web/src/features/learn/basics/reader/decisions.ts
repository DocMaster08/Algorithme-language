import {
  code,
  note,
  table,
  flow,
  fields,
  write,
  lesson,
  section,
  same,
  tdo,
  type Concept,
  type Question,
} from "./model.js";
import type { Text } from "../../course.js";

const truth = (n: number, reverse = false) =>
  fields(
    [
      "At the exact cutoff, which tests pass? Enter Vrai or Faux.",
      "Au seuil exact, quels tests réussissent ? Écris Vrai ou Faux.",
    ],
    reverse
      ? [same(n + " >= " + n), same(n + " > " + n), same(n + " = " + n)]
      : [same(n + " < " + n), same(n + " <= " + n), same(n + " <> " + n)],
    reverse ? ["Vrai", "Faux", "Vrai"] : ["Faux", "Vrai", "Faux"],
    reverse
      ? [
          "Both >= and = include equality. A strict > excludes it.",
          "Les signes >= et = incluent l’égalité. Le signe strict > l’exclut.",
        ]
      : [
          "Only <= allows equality here. The symbol <> means different.",
          "Ici, seul <= accepte l’égalité. Le symbole <> signifie différent.",
        ],
  );
function range(lo: number, hi: number, retry = false) {
  const inputs = retry ? [hi - 1, hi, lo - 1, lo] : [lo - 1, lo, hi - 1, hi];
  return fields(
    [
      "Enter Vrai or Faux for each value of n.",
      "Écris Vrai ou Faux pour chaque valeur de n.",
    ],
    inputs.map((n) => same("n = " + n)),
    inputs.map((n) => (n >= lo && n < hi ? "Vrai" : "Faux")),
    [
      "The first accepted integer is " +
        lo +
        " and the last is " +
        (hi - 1) +
        ". Both tests must pass.",
      "Le premier entier accepté est " +
        lo +
        " et le dernier est " +
        (hi - 1) +
        ". Les deux tests doivent réussir.",
    ],
    "(n >= " + lo + ") ET (n < " + hi + ")",
  );
}
function bonus(limit: number, gain: number) {
  return fields(
    [
      "Enter the score displayed for each starting value.",
      "Indique le score affiché pour chaque valeur de départ.",
    ],
    [limit - 1, limit, limit + gain - 1].map((n) => same("score = " + n)),
    [limit + gain - 1, limit, limit + gain - 1].map(String),
    [
      "Only " +
        (limit - 1) +
        " earns the bonus. Two different starting scores finish at " +
        (limit + gain - 1) +
        ".",
      "Seul " +
        (limit - 1) +
        " reçoit le bonus. Deux scores de départ différents donnent " +
        (limit + gain - 1) +
        " à la fin.",
    ],
    `Si score < ${limit} Alors
    score ← score + ${gain}
Fin Si
Écrire(score)`,
  );
}
function optional(n: number) {
  return fields(
    [
      "Write the output for each input. Use X for no output.",
      "Écris la sortie pour chaque entrée. Utilise X si rien ne s’affiche.",
    ],
    [n - 1, n, n + 1].map((v) => same("n = " + v)),
    [String(n - 1), "X", "X"],
    [
      "Écrire is inside the branch. At " +
        n +
        " or above, execution jumps past it.",
      "Écrire est dans la branche. À partir de " +
        n +
        ", on saute cette instruction.",
    ],
    `Si n < ${n} Alors
    Écrire(n)
Fin Si`,
  );
}
function price(limit: number, full = 8) {
  return fields(
    [
      "What price is displayed for each age?",
      "Quel prix s’affiche pour chaque âge ?",
    ],
    [limit - 1, limit, limit + 1].map((n) => same("age = " + n)),
    ["4", String(full), String(full)],
    [
      "At " +
        limit +
        " the strict test fails. Sinon assigns " +
        full +
        " before the shared display.",
      "À " +
        limit +
        " ans, le test strict échoue. Sinon affecte " +
        full +
        " avant l’affichage commun.",
    ],
    `Si age < ${limit} Alors
    prix ← 4
Sinon
    prix ← ${full}
Fin Si
Écrire(prix)`,
  );
}
function ordered(a: number, b: number, retry = false) {
  const inputs = retry ? [b, a - 1, a, b - 1] : [a - 1, a, b - 1, b];
  return fields(
    [
      "Which number is printed? Follow the tests in order.",
      "Quel nombre s’affiche ? Suis les tests dans l’ordre.",
    ],
    inputs.map((n) => same("n = " + n)),
    inputs.map((n) => (n < a ? "1" : n < b ? "2" : "3")),
    [
      "Below " +
        a +
        " both comparisons would be true. The first match ends the search. At " +
        b +
        " both fail.",
      "En dessous de " +
        a +
        ", les deux comparaisons seraient vraies. On s’arrête dès la première réussite. À " +
        b +
        ", les deux échouent.",
    ],
    `Si n < ${a} Alors
    Écrire(1)
Sinon Si n < ${b} Alors
    Écrire(2)
Sinon
    Écrire(3)
Fin Si`,
  );
}
function parity(n: number) {
  return fields(
    [
      "Test n MOD 2 = 0. Enter Vrai or Faux.",
      "Teste n MOD 2 = 0. Écris Vrai ou Faux.",
    ],
    [-n, 0, n + 1].map((v) => same("n = " + v)),
    [n % 2 ? "Faux" : "Vrai", "Vrai", n % 2 ? "Vrai" : "Faux"],
    [
      "Zero is twice zero. A negative multiple of 2 also leaves no remainder.",
      "Zéro vaut deux fois zéro. Un multiple négatif de 2 donne aussi un reste nul.",
    ],
  );
}
function traceSign(n: number) {
  return fields(
    [
      "Predict the exact word printed for each value.",
      "Prévois le mot exact affiché pour chaque valeur.",
    ],
    [n, 0, -n].map((v) => same("n = " + v)),
    [n < 0 ? "negatif" : "positif", "nul", n < 0 ? "positif" : "negatif"],
    [
      "At zero, both strict tests fail. Only the last branch can print nul.",
      "Pour zéro, les deux tests stricts échouent. Seule la dernière branche peut afficher nul.",
    ],
    'Si n < 0 Alors\n    Écrire("negatif")\nSinon Si n > 0 Alors\n    Écrire("positif")\nSinon\n    Écrire("nul")\nFin Si',
  );
}
function decision(task: Text, body: string, why: Text) {
  return write(
    "decision",
    [
      "An integer n is declared. Start with Lire(n). " +
        task[0] +
        " Write only the body.",
      "L’entier n est déclaré. Commence par Lire(n). " +
        task[1] +
        " Écris seulement le corps du programme.",
    ],
    "Lire(n)\n" + body,
    why,
    "n",
  );
}
function checkParity(divisor: number) {
  const even = divisor === 2;
  const yes = even ? "pair" : "multiple",
    no = even ? "impair" : "autre";
  return decision(
    [
      even
        ? 'Use MOD to test whether n is even. If so, display n followed by "pair" in one Écrire. Otherwise display n followed by "impair".'
        : "Use MOD to test divisibility by " +
          divisor +
          '. In one Écrire per branch, display n followed by "multiple" if divisible, or "autre" otherwise.',
      even
        ? 'Utilise MOD pour tester si n est pair. Si oui, affiche n suivi de "pair" dans un seul Écrire. Sinon affiche n suivi de "impair".'
        : "Utilise MOD pour tester la divisibilité par " +
          divisor +
          '. Avec un Écrire par branche, affiche n suivi de "multiple" si n est divisible, ou de "autre" sinon.',
    ],
    `Si n MOD ${divisor} = 0 Alors
    Écrire(n, "${yes}")
Sinon
    Écrire(n, "${no}")
Fin Si`,
    [
      "A zero remainder means exact division. Sinon covers every nonzero remainder. Écrire inserts one space.",
      "Un reste nul indique une division exacte. Sinon couvre tous les restes non nuls. Écrire insère une espace.",
    ],
  );
}
function classify(cut: number) {
  const [low, high, equal] =
    cut === 0 ? ["negatif", "positif", "nul"] : ["moins", "plus", "egal"];
  return decision(
    [
      `Use Si, Sinon Si and Sinon. Test below ${cut} first and above ${cut} second. Print just "${low}", "${high}" or "${equal}" for below, above or equal respectively.`,
      `Utilise Si, Sinon Si et Sinon. Teste d’abord si n est inférieur à ${cut}, puis s’il est supérieur à ${cut}. Affiche seulement "${low}", "${high}" ou "${equal}" selon que n est inférieur, supérieur ou égal.`,
    ],
    `Si n < ${cut} Alors
    Écrire("${low}")
Sinon Si n > ${cut} Alors
    Écrire("${high}")
Sinon
    Écrire("${equal}")
Fin Si`,
    [
      "Strict comparisons leave exactly one value for Sinon, " + cut + ".",
      "Les comparaisons strictes laissent une seule valeur pour Sinon, " +
        cut +
        ".",
    ],
  );
}
const boundaries = lesson(
  ["Testing a boundary", "Tester une limite"],
  [
    "Translate a rule into a comparison and check the exact cutoff.",
    "Traduis une règle en comparaison et vérifie la valeur limite.",
  ],
  section(
    ["Does twelve count?", "Douze ans, c’est inclus ?"],
    [
      "A museum offers a discount to children under 12. A condition is an expression with a Boolean result, Vrai or Faux. Substituting the age tells us whether the discount applies.",
      "Un musée accorde une réduction aux enfants de moins de 12 ans. Une condition est une expression dont le résultat est un booléen, Vrai ou Faux. Remplace l’âge par sa valeur pour savoir si la réduction s’applique.",
    ],
    [
      table(
        [same("age"), same("age < 12"), same("age <= 12")],
        ["11", "Vrai", "Vrai"],
        ["12", "Faux", "Vrai"],
        ["13", "Faux", "Faux"],
      ),
      note(
        "Under excludes 12. At most includes it. Use = to test equality and <> to test inequality. A comparison leaves the age unchanged.",
        "Moins de 12 exclut 12. Au plus 12 l’inclut. Utilise = pour tester l’égalité et <> pour tester la différence. La comparaison ne modifie pas l’âge.",
      ),
    ],
    ["Both sides have the same value.", "Les deux côtés ont la même valeur."],
    [
      "Look for the signs that allow equality.",
      "Cherche les signes qui autorisent l’égalité.",
    ],
    truth(7),
    truth(15, true),
  ),
  section(
    ["Between two limits", "Entre deux limites"],
    [
      "The next group starts at 12 and ends just before 18. ET requires both comparisons to be true. Check each end separately.",
      "Le groupe suivant commence à 12 ans et s’arrête juste avant 18 ans. ET exige que les deux comparaisons soient vraies. Vérifie chaque borne séparément.",
    ],
    [
      code("(age >= 12) ET (age < 18)"),
      flow(same("age = 18"), same("Vrai ET Faux"), same("Faux")),
    ],
    ["Substitute n in each half.", "Remplace n dans chaque partie."],
    [
      "Keep the lower bound. Exclude the upper bound.",
      "Inclus la borne inférieure. Exclus la borne supérieure.",
    ],
    range(4, 9),
    range(10, 16, true),
  ),
);
const optionalAction = lesson(
  ["An optional action", "Une action facultative"],
  [
    "Trace a simple Si and find where execution resumes.",
    "Suis un Si réduit et repère où reprend l’exécution.",
  ],
  section(
    ["When nothing happens", "Quand rien ne se passe"],
    [
      "A gate shows a warning only when no seats remain. Si checks the condition once. When it is true, the indented instructions run. Otherwise execution continues after Fin Si.",
      "Un portique affiche un avertissement seulement quand il ne reste aucune place. Si évalue la condition une fois. Si elle est vraie, les instructions en retrait s’exécutent. Sinon, on reprend après Fin Si.",
    ],
    [
      code('Si places = 0 Alors\n    Écrire("Complet")\nFin Si'),
      table(
        [same("places"), same("places = 0"), ["Output", "Sortie"]],
        ["0", "Vrai", "Complet"],
        ["3", "Faux", "—"],
      ),
    ],
    ["Locate Fin Si.", "Repère Fin Si."],
    [
      "If the test fails, skip every line up to Fin Si.",
      "Si le test échoue, saute toutes les lignes jusqu’à Fin Si.",
    ],
    optional(4),
    optional(9),
  ),
  section(
    ["Same result, different paths", "Même résultat, chemins différents"],
    [
      "Give two points to scores below 10. Écrire comes after Fin Si, so everyone sees their score. Work from the original value even when the bonus takes it above 10.",
      "Ajoute deux points aux scores inférieurs à 10. Écrire vient après Fin Si, donc chacun voit son score. Pars de la valeur initiale même si le bonus fait dépasser 10.",
    ],
    [
      code("Si score < 10 Alors\n    score ← score + 2\nFin Si\nÉcrire(score)"),
      table(
        [
          ["Start", "Départ"],
          ["Assignment", "Affectation"],
          ["Output", "Sortie"],
        ],
        ["9", "9 + 2", "11"],
        ["10", "—", "10"],
        ["11", "—", "11"],
      ),
    ],
    ["Test the original score once.", "Teste une fois le score initial."],
    [
      "On a false test, copy the starting value to the output.",
      "Si le test est faux, recopie la valeur de départ à la sortie.",
    ],
    bonus(8, 3),
    bonus(15, 4),
  ),
);
const alternatives = lesson(
  ["One of two paths", "Deux chemins possibles"],
  [
    "Assign a value in either branch and use it afterwards.",
    "Affecte une valeur dans chaque branche puis utilise-la après le choix.",
  ],
  section(
    ["A price for every visitor", "Un tarif pour chaque visiteur"],
    [
      "Without Sinon a visitor might reach Écrire with no price assigned. In a complete conditional exactly one branch runs. The lines after Fin Si belong to both paths.",
      "Sans Sinon, un visiteur pourrait arriver à Écrire sans prix défini. Dans une conditionnelle complète, une seule branche s’exécute. Les lignes après Fin Si sont communes aux deux chemins.",
    ],
    [
      tdo(["age", "Entier"], ["prix", "Entier"]),
      code(
        "Lire(age)\nSi age < 16 Alors\n    prix ← 3\nSinon\n    prix ← 7\nFin Si\nÉcrire(prix)",
      ),
      flow(same("age = 16"), same("16 < 16 → Faux"), same("prix ← 7")),
    ],
    [
      "Decide which side of Sinon runs.",
      "Détermine quel côté de Sinon s’exécute.",
    ],
    [
      "At equality, follow the second assignment.",
      "En cas d’égalité, suis la deuxième affectation.",
    ],
    price(14),
    price(18, 12),
  ),
);

const evenOdd = lesson(
  ["Activity 1 · Even or odd?", "Activité 1 · Pair ou impair ?"],
  [
    "Read an integer and report its parity, including zero and negative values.",
    "Lis un entier et indique sa parité, y compris pour zéro et les valeurs négatives.",
  ],
  section(
    ["Look for a remainder", "Observe le reste"],
    [
      "Arrange seven counters in pairs. Three pairs fit and one counter remains. DIV counts the pairs. MOD tells us whether a counter is left over. The test for evenness is n MOD 2 = 0.",
      "Range sept jetons par deux. Tu obtiens trois paires et un jeton isolé. DIV compte les paires. MOD indique s’il reste un jeton. Pour vérifier la parité, teste n MOD 2 = 0.",
    ],
    [
      table(
        [same("n"), ["Pairs", "Paires"], same("n MOD 2")],
        ["7", "●●  ●●  ●●  ·", "1"],
        ["6", "●●  ●●  ●●", "0"],
        ["0", "—", "0"],
      ),
      note(
        "Test for zero remainder. A negative odd number can give −1, so testing only for 1 misses cases.",
        "Teste si le reste vaut zéro. Un entier impair négatif peut donner −1. Tester seulement le reste 1 oublie des cas.",
      ),
    ],
    [
      "Can you write n as 2 times an integer?",
      "Peux-tu écrire n comme 2 fois un entier ?",
    ],
    ["For zero, try 2 × 0.", "Pour zéro, essaie 2 × 0."],
    parity(7),
    parity(6),
  ),
  section(
    ["From a test to a program", "Du test au programme"],
    [
      "A packing machine fills boxes of five. Here is its decision. Use the same structure for pairs. Keep the number outside the quotes so Écrire displays its value.",
      "Une machine remplit des boîtes de cinq objets. Voici sa décision. Reprends cette structure pour les paires. Laisse le nombre hors des guillemets pour afficher sa valeur.",
    ],
    [
      tdo(["n", "Entier"]),
      code(
        'Lire(n)\nSi n MOD 5 = 0 Alors\n    Écrire(n, "exact")\nSinon\n    Écrire(n, "reste")\nFin Si',
      ),
      note(
        "Input 12 prints 12 reste. The comma in the code becomes a space in the output.",
        "Pour 12, on obtient 12 reste. La virgule du code devient une espace à l’affichage.",
      ),
    ],
    [
      "Read once before testing divisibility.",
      "Lis une seule fois avant de tester la divisibilité.",
    ],
    [
      "Compare the remainder with zero. Put the second Écrire after Sinon.",
      "Compare le reste à zéro. Place le second Écrire après Sinon.",
    ],
    checkParity(2),
    checkParity(3),
  ),
);
const orderedTests = lesson(
  ["The first matching branch", "La première branche vérifiée"],
  [
    "Use Sinon Si to divide values into three disjoint groups.",
    "Utilise Sinon Si pour répartir les valeurs en trois groupes sans chevauchement.",
  ],
  section(
    ["Why order matters", "Pourquoi l’ordre compte"],
    [
      "A parcel under 2 kg costs 3 dinars. From 2 kg up to but excluding 5 kg it costs 6. All others cost 9. The second test is reached only if the first fails. At that point we already know the weight is at least 2 kg.",
      "Un colis de moins de 2 kg coûte 3 dinars. De 2 kg à moins de 5 kg, il coûte 6 dinars. Sinon il coûte 9 dinars. On atteint le deuxième test seulement si le premier échoue. On sait donc déjà que le poids vaut au moins 2 kg.",
    ],
    [
      code(
        "Si poids < 2 Alors\n    prix ← 3\nSinon Si poids < 5 Alors\n    prix ← 6\nSinon\n    prix ← 9\nFin Si",
      ),
      table(
        [same("poids"), same("< 2"), same("< 5"), same("prix")],
        ["1", "Vrai", ["Skipped", "Ignoré"], "3"],
        ["2", "Faux", "Vrai", "6"],
        ["5", "Faux", "Faux", "9"],
      ),
      note(
        "Putting < 5 first would charge 6 for a 1 kg parcel. A second independent Si would also test 1 < 5 and could overwrite the price.",
        "En plaçant < 5 en premier, on ferait payer 6 pour 1 kg. Un deuxième Si indépendant testerait aussi 1 < 5 et pourrait écraser le prix.",
      ),
    ],
    ["Stop at the first true test.", "Arrête-toi au premier test vrai."],
    [
      "Only two false tests lead to the final Sinon.",
      "Il faut deux tests faux pour arriver au dernier Sinon.",
    ],
    ordered(3, 7),
    ordered(5, 12, true),
  ),
);
const numberSign = lesson(
  [
    "Activity 2 · Negative, positive or zero?",
    "Activité 2 · Négatif, positif ou nul ?",
  ],
  [
    "Classify a number without losing the case where it equals zero.",
    "Détermine le signe d’un nombre sans oublier le cas où il vaut zéro.",
  ],
  section(
    ["What remains after two tests?", "Que reste-t-il après deux tests ?"],
    [
      "Start with the number line. Negative values lie to the left of zero and positive values to the right. At zero, neither strict comparison succeeds.",
      "Imagine une droite graduée. Les nombres négatifs sont à gauche de zéro et les positifs à droite. Pour zéro, aucune des deux comparaisons strictes ne réussit.",
    ],
    [
      table(
        [same("n"), same("n < 0"), same("n > 0"), ["Sign", "Signe"]],
        ["−1", "Vrai", "—", ["Negative", "Négatif"]],
        ["0", "Faux", "Faux", ["Zero", "Nul"]],
        ["1", "Faux", "Vrai", ["Positive", "Positif"]],
      ),
      note(
        "If you change > to >=, zero enters the positive branch. The last Sinon becomes unreachable.",
        "Si tu remplaces > par >=, zéro passe dans la branche positive. Le dernier Sinon devient inaccessible.",
      ),
    ],
    ["Follow one row at a time.", "Suis une ligne à la fois."],
    [
      "For n = 0, skip both strict comparisons’ bodies.",
      "Pour n = 0, saute les traitements des deux tests stricts.",
    ],
    traceSign(-4),
    traceSign(9),
  ),
  section(
    ["Write the three cases", "Écris les trois cas"],
    [
      "Plan a test on each side of the boundary and one exactly on it. The labels below are the exact text the program should print, without quotation marks in the output.",
      "Prévois une valeur de chaque côté de la limite et une sur la limite. Les mots ci-dessous sont les sorties exactes attendues, sans guillemets à l’affichage.",
    ],
    [
      tdo(["n", "Entier"]),
      table(
        [
          ["Input", "Entrée"],
          ["Output", "Sortie"],
        ],
        ["−8", "negatif"],
        ["0", "nul"],
        ["8", "positif"],
      ),
    ],
    [
      "Use a single chain after Lire(n).",
      "Utilise une seule chaîne de tests après Lire(n).",
    ],
    [
      "Test < first and > second. Save equality for Sinon and close with one Fin Si.",
      "Teste < puis >. Réserve l’égalité à Sinon et termine par un seul Fin Si.",
    ],
    classify(0),
    classify(10),
  ),
);
const topics = {
  boundaries,
  optionalAction,
  alternatives,
  evenOdd,
  orderedTests,
  numberSign,
};
function review(
  id: keyof typeof topics,
  index: number,
  a: Question,
  b: Question,
): Concept {
  const c = topics[id].concepts[index]!;
  return { ...c, reviewLesson: id, blocks: [], questions: [a, b] };
}
export const decisions = {
  ...topics,
  decisionReview: lesson(
    ["Chapter review", "Bilan des acquis"],
    [
      "Answer ten questions to validate these six lessons. You can start here if you already know conditionals. The ticket office is a separate project.",
      "Réponds à dix questions pour valider ces six leçons. Si tu connais déjà les conditionnelles, commence ici. La billetterie reste un projet indépendant.",
    ],
    review("boundaries", 0, truth(20), truth(30, true)),
    review("boundaries", 1, range(2, 6), range(15, 21, true)),
    review("optionalAction", 0, optional(6), optional(12)),
    review("optionalAction", 1, bonus(12, 5), bonus(20, 2)),
    review("alternatives", 0, price(12), price(9, 6)),
    review("evenOdd", 0, parity(10), parity(5)),
    review("evenOdd", 1, checkParity(4), checkParity(7)),
    review("orderedTests", 0, ordered(6, 10), ordered(8, 15, true)),
    review("numberSign", 0, traceSign(7), traceSign(-2)),
    review("numberSign", 1, classify(5), classify(20)),
  ),
};
