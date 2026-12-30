import { splitDeclarations } from "@algo/core";
import type { Settings, Pair, Problem, Draft } from "./contract.js";
export type Puzzle = {
  problem: Problem;
  tests: Pair[];
  solution: Draft;
  tip: Pair;
};
// Private race bank v1. The oracle computes outputs independently of the
// learner-language reference program. No imports from the public catalog.
export function puzzle(s: Settings, seed: number, round: number): Puzzle {
  const index = seed + round - 1;
  const topic = s.topics[index % s.topics.length]!;
  const other = Math.floor(index / s.topics.length) % 2 === 1;
  const medium = s.difficulty === 2;
  const k = 3 + ((seed + round - 1) % 15);
  const school = s.track !== "fac";
  let title: Pair, prompt: Pair, tip: Pair, body: string;
  let vars = "x,r : Entier";
  let tests: Pair[];
  if (topic === "conditions") {
    const high = k + 8;
    const rows = [k + 3, k, k - 1, 0, k + 1, high, high + 1, 97, 100];
    let oracle: (x: number) => number;
    if (!medium) {
      title = other ? ["Reserve", "Réserve"] : ["Bonus", "Prime"];
      prompt = other
        ? [
            `If x is below ${k}, print the amount missing to reach ${k}. Otherwise print 0.`,
            `Si x est inférieur à ${k}, affiche ce qui manque pour atteindre ${k}. Sinon affiche 0.`,
          ]
        : [
            `Print x plus 7 when x is at least ${k}. Otherwise print x.`,
            `Affiche x augmenté de 7 si x vaut au moins ${k}. Sinon affiche x.`,
          ];
      oracle = other ? (x) => Math.max(k - x, 0) : (x) => (x >= k ? x + 7 : x);
      body = other
        ? `Si x<${k} Alors
 r ← ${k}-x
Sinon
 r ← 0
FinSi`
        : `Si x>=${k} Alors
 r ← x+7
Sinon
 r ← x
FinSi`;
      tip = [
        "Try the threshold itself and one less. Which branch owns equality?",
        "Teste le seuil puis la valeur juste en dessous. Quelle branche prend en charge l’égalité ?",
      ];
    } else {
      title = other
        ? ["Distance to the zone", "Distance à la zone"]
        : ["Limiter", "Limiteur"];
      prompt = other
        ? [
            `Print the distance from x to the nearest integer in [${k}, ${high}]. Print 0 inside the interval.`,
            `Affiche la distance entre x et l’entier le plus proche dans [${k}, ${high}]. Affiche 0 dans l’intervalle.`,
          ]
        : [
            `Keep x in [${k}, ${high}]. Print x inside this range, otherwise the closest endpoint.`,
            `Ramène x dans [${k}, ${high}]. Affiche x dans cet intervalle, sinon la borne la plus proche.`,
          ];
      oracle = (x) => {
        const limit = Math.min(high, Math.max(k, x));
        return other ? Math.abs(x - limit) : limit;
      };
      body = `Si x<${k} Alors
 r ← ${other ? k + "-x" : k}
Sinon
 Si x>${high} Alors
  r ← ${other ? "x-" + high : high}
 Sinon
  r ← ${other ? "0" : "x"}
 FinSi
FinSi`;
      tip = [
        "Separate below, inside and above. Both endpoints are inside.",
        "Distingue les trois zones. Les deux bornes appartiennent à l’intervalle.",
      ];
    }
    prompt = [
      "Read an integer x (0–100). Use conditions. " + prompt[0],
      "Lis un entier x (0 à 100). Utilise des conditions. " + prompt[1],
    ];
    tests = rows.map((x) => [String(x), String(oracle(x))]);
    body = "Lire(x)\n" + body + "\nÉcrire(r)";
  } else {
    const rows = [
      [k - 1, k + 1, k + 3, k, k + 1],
      [k],
      [0],
      [k + 2],
      [-5, -3, -5],
      [k, k, k],
      [k + 1, k + 1, k, k + 1, k + 3, k + 6],
      [k - 2, k + 1, k - 2, k + 2],
      [-100, 100],
      [100, -100, 100, 0, 0, -100],
      Array.from({ length: 40 }, (_, i) => (i % 2 ? k + 1 : k - 1)),
    ];
    const read: Pair = [
      "Read n (1–40) then n integers from −100 to 100. ",
      "Lis n (1 à 40), puis n entiers entre −100 et 100. ",
    ];
    let oracle: (a: number[]) => string;
    if (topic === "loops") {
      vars = "x,n,i,r,s : Entier";
      const sign = other ? "<" : ">";
      const cond = other ? "below" : "above",
        fr = other ? "inférieurs à" : "supérieurs à";
      title = medium
        ? ["Longest streak", "Plus longue série"]
        : ["Sensor count", "Compteur de mesures"];
      prompt = medium
        ? [
            `Use a loop. Print the longest consecutive run of values strictly ${cond} ${k}, or 0 if none.`,
            `Utilise une boucle. Affiche la longueur de la plus longue série de nombres consécutifs strictement ${fr} ${k}, ou 0 si aucune.`,
          ]
        : [
            `Use a loop to count and print how many are strictly ${cond} ${k}.`,
            `Utilise une boucle et affiche le nombre de valeurs strictement ${fr} ${k}.`,
          ];
      oracle = (a) => {
        const bits = a
          .map((x) => ((other ? x < k : x > k) ? "1" : "0"))
          .join("");
        return String(
          medium
            ? Math.max(...bits.split("0").map((x) => x.length))
            : bits.replaceAll("0", "").length,
        );
      };
      body = `Lire(n)
r ← 0
s ← 0
Pour i De 1 à n Faire
 Lire(x)
 Si x${sign}${k} Alors
 ${
   medium
     ? ` s ← s+1
  Si s>r Alors
   r ← s
  FinSi
 Sinon
  s ← 0`
     : " r ← r+1"
 }
 FinSi
FinPour
Écrire(r)`;
      tip = medium
        ? [
            "Update the record on every extension, including the final value. Equality breaks the run.",
            "Mets à jour le record à chaque prolongement, même au dernier élément. L’égalité coupe la série.",
          ]
        : [
            "Check whether equality should contribute to your count.",
            "Vérifie si l’égalité doit augmenter le compteur.",
          ];
    } else {
      const d = school ? "Tableau de 40 entiers" : "Tableau[0..39] de Entier";
      vars = "n,i,j : Entier\n a : " + d;
      title = medium
        ? ["Circular buffer", "Tampon circulaire"]
        : ["Every other value", "Une valeur sur deux"];
      prompt = medium
        ? [
            `Use an array. Rotate the sequence by one position to the ${other ? "left" : "right"} and print each value on a new line.`,
            `Utilise un tableau. Décale les valeurs d’une position vers la ${other ? "gauche" : "droite"} de manière circulaire et affiche une valeur par ligne.`,
          ]
        : [
            `Use an array. Print positions 1, 3, 5, … counting from the ${other ? "last" : "first"} value, in that order, one per line.`,
            `Utilise un tableau. Affiche les positions 1, 3, 5, … en comptant depuis la ${other ? "dernière" : "première"} valeur, dans cet ordre, une par ligne.`,
          ];
      oracle = (a) =>
        (medium
          ? other
            ? [...a.slice(1), a[0]]
            : [a.at(-1), ...a.slice(0, -1)]
          : (other ? [...a].reverse() : a).filter((_, i) => i % 2 === 0)
        ).join("\n");
      body = `Lire(n)
Pour i De 0 à n-1 Faire
 Lire(a[i])
FinPour
Pour i De 0 à n-1 Faire
 ${
   medium
     ? `j ← (i+${other ? "1" : "n-1"}) MOD n
 Écrire(a[j])`
     : `Si i MOD 2=0 Alors
  Écrire(a[${other ? "n-1-i" : "i"}])
 FinSi`
 }
FinPour`;
      tip = [
        "Write the source index for each output position. Check n = 1 and n = 2.",
        "Écris l’indice source de chaque position affichée. Vérifie n = 1 et n = 2.",
      ];
    }
    prompt = [read[0] + prompt[0], read[1] + prompt[1]];
    tests = rows.map((a) => [[a.length, ...a].join("\n"), oracle(a)]);
  }
  const source =
    "Algorithme Sprint\nVar\n " + vars + "\nDébut\n" + body + "\nFin";
  const split = splitDeclarations(source);
  return {
    tests,
    tip,
    problem: { title, prompt, example: tests[0]!, topic },
    solution: school
      ? { source: split.source, declarations: split.rows }
      : { source, declarations: [] },
  };
}
