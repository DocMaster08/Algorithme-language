import { splitDeclarations } from "@algo/core";
import type { RunRequest } from "../../../execution/protocol.js";

const combination = `Procédure Saisir(@a: entier)
Début
  Répéter
    Lire(a)
  Jusqu'à a > 0
Fin

Fonction Fact(a: entier): entier
var
  i, f: entier
Début
  f ← 1
  Pour i de 1 à a Faire
    f ← f * i
  Fin Pour
  Retourner f
Fin

Fonction Calculer(n, p: entier): réel
Début
  Retourner Fact(n) / (Fact(p) * Fact(n - p))
Fin

Procédure Afficher(n, p: entier ; c: réel)
Début
  Écrire("C(" + ConvCh(n) + "," + ConvCh(p) + ")=" + ConvCh(c))
Fin

Algorithme Combinaison
var
  n, p: entier
  c: réel
Début
  Saisir(n)
  Répéter
    Saisir(p)
  Jusqu'à p <= n
  c ← Calculer(n, p)
  Afficher(n, p, c)
Fin`;

const input = `Procédure Saisir(@n: entier)
Début
  Répéter
    Lire(n)
  Jusqu'à n >= 5 et n <= 100
Fin

Procédure Remplir(@T: TAB ; n: entier)
var
  i: entier
Début
  Pour i de 0 à n - 1 Faire
    Lire(T[i])
  Fin Pour
Fin`;

const swap = `Procédure Permuter(@x: entier ; @y: entier)
var
  aux: entier
Début
  aux ← x
  x ← y
  y ← aux
Fin`;

const bubble = `Procédure TriBulle(@T: TAB ; n: entier)
var
  i: entier
  b: booléen
Début
  Répéter
    b ← Vrai
    Pour i de 0 à n - 2 Faire
      Si T[i] > T[i + 1] Alors
        Permuter(T[i], T[i + 1])
        b ← Faux
      Fin Si
    Fin Pour
  Jusqu'à b
Fin`;

const selection = `Fonction ChercherPosMin(T: TAB ; n, p: entier): entier
var
  i, posmin: entier
Début
  posmin ← p
  Pour i de p + 1 à n - 1 Faire
    Si T[i] < T[posmin] Alors
      posmin ← i
    Fin Si
  Fin Pour
  Retourner posmin
Fin

Procédure TriSel(@T: TAB ; n: entier)
var
  i, posmin: entier
Début
  Pour i de 0 à n - 2 Faire
    posmin ← ChercherPosMin(T, n, i)
    Si posmin <> i Alors
      Permuter(T[i], T[posmin])
    Fin Si
  Fin Pour
Fin`;

function sortSource(method: string, name: string) {
  return `${input}

${swap}

${method}

Procédure Afficher(T: TAB ; n: entier)
var
  i: entier
Début
  Pour i de 0 à n - 1 Faire
    Écrire(T[i])
  Fin Pour
Fin

Algorithme Tri
type
  TAB = Tableau de 100 entiers
var
  T: TAB
  n: entier
Début
  Saisir(n)
  Remplir(T, n)
  ${name}(T, n)
  Afficher(T, n)
Fin`;
}

const sequential = `Fonction RechSeq(T: TAB ; n, x: entier): booléen
var
  i: entier
  res: booléen
Début
  i ← 0
  Répéter
    res ← T[i] = x
    i ← i + 1
  Jusqu'à res ou i = n
  Retourner res
Fin`;

const binary = `Fonction RechDich(T: TAB ; n, x: entier): booléen
var
  d, f, mil: entier
  res: booléen
Début
  res ← Faux
  d ← 0
  f ← n - 1
  Répéter
    mil ← (d + f) div 2
    Si T[mil] = x Alors
      res ← Vrai
    Sinon Si T[mil] > x Alors
      f ← mil - 1
    Sinon
      d ← mil + 1
    Fin Si
  Jusqu'à res ou d > f
  Retourner res
Fin`;

function searchSource(method: string, name: string) {
  return `${input}

Procédure SaisirX(@x: entier)
Début
  Lire(x)
Fin

${method}

Procédure Afficher(res: booléen)
Début
  Si res Alors
    Écrire("Vrai")
  Sinon
    Écrire("Faux")
  Fin Si
Fin

Algorithme Recherche
type
  TAB = Tableau de 100 entiers
var
  T: TAB
  n, x: entier
  res: booléen
Début
  Saisir(n)
  Remplir(T, n)
  SaisirX(x)
  res ← ${name}(T, n, x)
  Afficher(res)
Fin`;
}

const sources = {
  combination,
  bubble: sortSource(bubble, "TriBulle"),
  selection: sortSource(selection, "TriSel"),
  sequential: searchSource(sequential, "RechSeq"),
  binary: searchSource(binary, "RechDich"),
};
export type Method = keyof typeof sources;
export function demoRequest(
  method: Method,
  values: number[],
  target?: number,
): RunRequest {
  const { source, rows } = splitDeclarations(sources[method]);
  const lines = method === "combination" ? values : [values.length, ...values];
  if (target !== undefined) lines.push(target);
  return { source, declarations: rows, input: lines.join("\n") };
}
