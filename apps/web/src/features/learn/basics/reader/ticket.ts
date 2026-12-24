import { t } from "../../journal.js";
import { listing } from "./blocks.js";

export const ticketRetryCases: [string, string][] = [
  ["7", "6"],
  ["0", "3"],
  ["4", "3"],
  ["5", "6"],
  ["9", "6"],
  ["10", "9"],
  ["40", "9"],
];
export const ticketSolution = `Algorithme Billetterie
Début
    Lire(age)
    Si age < 12 Alors
        Écrire(4)
    Sinon Si age < 60 Alors
        Écrire(8)
    Sinon
        Écrire(5)
    Fin Si
Fin`;
export function ticketHelp(retry: boolean, passed: boolean) {
  return `<p>${t("Declare one integer in the TDO. Write the full program from Algorithme to Fin. Run your own example, then check all cases.", "Déclare un entier dans le TDO. Écris tout le programme d’Algorithme à Fin. Exécute ton propre exemple puis vérifie tous les cas.")}</p>
 <details><summary>${t("Hint", "Indice")}</summary><p>${retry ? t("Check 4, 5, 9 and 10 kg. Where does the price change?", "Teste 4, 5, 9 et 10 kg. Où le prix change-t-il ?") : t("Compare ages 11 and 12, then 59 and 60. Which pairs pay different prices?", "Compare 11 et 12 ans, puis 59 et 60 ans. Qui paie un tarif différent ?")}</p>
 <details><summary>${t("Another hint", "Autre indice")}</summary><p>${t("Test the smallest group first. When that fails you only need to test the next upper bound. Print a single number in the chosen branch.", "Teste le premier groupe. Si le test échoue, il suffit de vérifier la borne supérieure suivante. Affiche un seul nombre dans la branche choisie.")}</p>
 ${!passed && !retry ? `<p>${t("Seeing the solution saves this draft. Solve a parcel pricing problem for credit.", "Voir la correction conserve ce brouillon. Résous ensuite un problème de tarif de colis pour valider le projet.")}</p><button type="button" class="plain" id="project-solution">${t("Show solution and try another", "Voir la solution et réessayer")}</button>` : ""}</details></details>
 ${passed || retry ? `<details ${passed ? "" : "open"}><summary>${t("Worked solution · The ticket office", "Correction · La billetterie")}</summary><div class="book-text"><p>${t("Declare age as Entier. At age 12, the first comparison fails and the second succeeds. At 60, both fail and the final price is 5.", "Déclare age de type Entier. À 12 ans, le premier test échoue et le deuxième réussit. À 60 ans, les deux échouent et le prix vaut 5.")}</p>${listing(ticketSolution)}</div></details>` : ""}`;
}
