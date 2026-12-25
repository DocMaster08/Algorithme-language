import type { Block } from "./model.js";
import type { PageId } from "./curriculum.js";
function link(href: string, en: string, fr: string): Block {
  return { kind: "link", href, label: [en, fr] };
}
export const practiceLinks: Partial<Record<PageId, Block[]>> = {
  narrowRange: [
    link(
      "./practice.html#find9",
      "Repair the two-cell search",
      "Corriger la recherche sur deux cases",
    ),
  ],
  selectionBac: [
    link(
      "#sorting/sortRace",
      "Review the two sorting methods",
      "Revoir les deux méthodes de tri",
    ),
  ],
  diagonals: [
    link(
      "#arrays/gridCells",
      "Review row and column indices",
      "Revoir les indices de ligne et de colonne",
    ),
  ],
  filePasses: [
    link(
      "#files/fileAccess",
      "Review file access",
      "Revoir les accès aux fichiers",
    ),
  ],
  differences: [
    link(
      "#arithmetic/euclidCode",
      "Review the Euclidean algorithm",
      "Revoir l’algorithme d’Euclide",
    ),
  ],
  facTail: [
    link(
      "./challenges.html#fac/buildList",
      "Challenge · Keep both ends",
      "Défi · Conserver les deux extrémités",
    ),
    link(
      "./challenges.html#fac/listUnion",
      "Challenge · Union without duplicates",
      "Défi · Union sans répétitions",
    ),
    link(
      "./challenges.html#fac/twoOrders",
      "Challenge · Two insertion orders",
      "Défi · Deux ordres d’insertion",
    ),
  ],
  facHead: [
    link(
      "./challenges.html#fac/displayList",
      "Challenge · Walk the chain",
      "Défi · Parcourir la chaîne",
    ),
    link(
      "./challenges.html#fac/totalList",
      "Challenge · Sum along the links",
      "Défi · Somme au fil des liens",
    ),
  ],
  facFind: [
    link(
      "./challenges.html#fac/memberList",
      "Challenge · Membership",
      "Défi · Appartenance",
    ),
    link(
      "./challenges.html#fac/lengthList",
      "Challenge · Length without a counter at input",
      "Défi · Longueur après saisie",
    ),
    link(
      "./challenges.html#fac/admitted",
      "Challenge · Passing students",
      "Défi · Étudiants admis",
    ),
  ],
  facRemove: [
    link(
      "./challenges.html#fac/unlink",
      "Challenge · Find, unlink, repeat",
      "Défi · Trouver, détacher, répéter",
    ),
    link(
      "./challenges.html#fac/promotion",
      "Challenge · Next year’s class",
      "Défi · Classe de l’année prochaine",
    ),
  ],
  facDouble: [
    link(
      "./challenges.html#fac/detach",
      "Challenge · Repair both links",
      "Défi · Réparer les deux liens",
    ),
    link(
      "./challenges.html#fac/predecessors",
      "Challenge · Remove the predecessors",
      "Défi · Retirer les prédécesseurs",
    ),
    link(
      "./challenges.html#fac/inventory",
      "Challenge · Families in stock",
      "Défi · Stocks par famille",
    ),
  ],
  facStackWords: [
    link(
      "./challenges.html#fac/star",
      "Challenge · A mirror around a star",
      "Défi · Miroir autour d’une étoile",
    ),
    link(
      "./challenges.html#fac/stackWord",
      "Challenge · Palindrome on a stack",
      "Défi · Palindrome avec pile",
    ),
  ],
  facLifo: [
    link(
      "./challenges.html#fac/cursor",
      "Challenge · Two-stack text editor",
      "Défi · Éditeur à deux piles",
    ),
    link(
      "./challenges.html#fac/eraseKeys",
      "Challenge · Backspace and clear",
      "Défi · Retour arrière et effacement",
    ),
  ],
  facPostfix: [
    link(
      "./challenges.html#fac/postfix",
      "Challenge · Infix to postfix",
      "Défi · De l’infixé au postfixé",
    ),
    link(
      "./challenges.html#fac/evalPost",
      "Challenge · Evaluate postfix",
      "Défi · Évaluer le postfixé",
    ),
    link(
      "./challenges.html#fac/evalPre",
      "Challenge · Evaluate prefix",
      "Défi · Évaluer le préfixé",
    ),
  ],
  facFifo: [
    link(
      "./challenges.html#fac/ticketQueue",
      "Challenge · Ticket counter",
      "Défi · File au guichet",
    ),
  ],
  thue: [
    link(
      "./challenges.html#bac/thue",
      "Challenge · Thue–Morse terms",
      "Défi · Termes de Thue-Morse",
    ),
  ],
};
