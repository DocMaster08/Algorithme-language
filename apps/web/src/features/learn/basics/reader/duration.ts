import { t } from "../../journal.js";
import { listing } from "./blocks.js";

// A worked solution never awards credit. The follow-up uses a different
// grouping size and keeps its own blank editor and tests.
export const durationRetryCases: [string, string][] = [
  ["51", "2\n3"],
  ["0", "0\n0"],
  ["23", "0\n23"],
  ["24", "1\n0"],
  ["25", "1\n1"],
  ["1000", "41\n16"],
];
export const timerSolution =
  "Algorithme Duree\nDébut\n    Lire(n)\n    Écrire(n DIV 60)\n    Écrire(n MOD 60)\nFin";
export function durationHelp(retry: boolean, passed: boolean) {
  const divisor = retry ? 24 : 60;
  const solved = `<div class="book-text">
 <p>${t("Declare n as Entier in the TDO. Lire stores the original duration in minutes. Both calculations use that same value.", "Déclare n de type Entier dans le TDO. Lire conserve la durée initiale en minutes. Les deux calculs utilisent cette même valeur.")}</p>
 ${listing(timerSolution)}
 <p>${t("For 135 minutes, DIV counts two full hours. MOD gives the 15 minutes left after subtracting 120. Two Écrire instructions produce separate lines.", "Pour 135 minutes, DIV donne deux heures entières. MOD donne les 15 minutes qui restent après avoir retiré 120. Deux instructions Écrire produisent deux lignes distinctes.")}</p></div>`;
  return `<p>${t("Add an Entier in the TDO. Leave the TDNT empty. Write the entire algorithm below. Try one input with Run code, then use Check all cases.", "Ajoute un Entier au TDO. Laisse le TDNT vide. Écris tout l’algorithme ci-dessous. Essaie une entrée avec Exécuter, puis vérifie tous les cas.")}</p>
 <details><summary>${t("Hint", "Indice")}</summary>
 <p>${t("How many whole groups of " + divisor + " fit? How many units remain? Try an exact multiple too.", "Combien de groupes de " + divisor + " peux-tu former ? Combien d’unités reste-t-il ? Essaie aussi un multiple exact.")}</p>
 <details><summary>${t("Another hint", "Autre indice")}</summary>
 <p>${t("Read the duration once. Print the quotient with DIV and the remainder with MOD in two separate calls.", "Lis la durée une fois. Affiche le quotient avec DIV et le reste avec MOD dans deux appels distincts.")}</p>
 ${!passed && !retry ? `<p>${t("Viewing the solution saves this draft and gives you a fresh conversion to solve for credit.", "Voir la correction conserve ce brouillon et te donne une nouvelle conversion à résoudre pour valider le projet.")}</p><button class="plain" id="project-solution">${t("Show solution and try another", "Voir la solution et réessayer")}</button>` : ""}
 </details></details>
 ${retry || passed ? `<details ${retry && !passed ? "open" : ""}><summary>${t("Worked solution · minutes to hours", "Correction · des minutes aux heures")}</summary>${solved}</details>` : ""}`;
}
