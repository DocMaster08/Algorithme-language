import type { StepId } from "./course.js";
import { step } from "./step.js";

export const loopSteps = {
  counter: step(
    ["A counter with a finish line", "Un compteur avec une limite"],
    [
      "Use Pour when you know how many times to repeat an action. Tap each value of i in order, including the final value.",
      "Utilise Pour quand le nombre de répétitions est connu. Touche les valeurs de i dans l’ordre, y compris la dernière.",
    ],
    [0, 2, 4],
    ["Begin at 1. The step is 2.", "Commence à 1. Le pas vaut 2."],
    [
      "Add 2 each time until the next value would exceed 5.",
      "Ajoute 2 à chaque tour tant que la valeur ne dépasse pas 5.",
    ],
    [
      "Read the start and the step. The counter advances automatically.",
      "Observe le départ et le pas. Le compteur avance automatiquement.",
    ],
    [
      "The counter visits 1, 3 and 5. Without Pas, it increases by 1. A negative step can count down.",
      "Le compteur prend les valeurs 1, 3 et 5. Sans Pas, il augmente de 1. Un pas négatif permet de descendre.",
    ],
  ),
  divisor: step(
    ["Which numbers count?", "Quels nombres faut-il retenir ?"],
    [
      "A perfect number equals the sum of its positive divisors excluding itself. Pick the divisors of 6 in increasing order, leaving out 6.",
      "Un nombre parfait est égal à la somme de ses diviseurs positifs sauf lui-même. Sélectionne les diviseurs de 6 par ordre croissant, sans 6.",
    ],
    [0, 1, 2],
    ["Test candidates from 1 to n − 1.", "Teste les candidats de 1 à n − 1."],
    [
      "A divisor leaves a remainder of zero. Start with 1.",
      "Un diviseur donne un reste nul. Commence par 1.",
    ],
    [
      "Check 6 MOD i. Select the smallest unused divisor first and exclude 6.",
      "Vérifie 6 MOD i. Choisis le plus petit diviseur restant et exclus 6.",
    ],
    [
      "1 + 2 + 3 = 6. We use sd to store the sum, starting at 0 and adding i only when n MOD i = 0.",
      "1 + 2 + 3 = 6. On initialise la somme sd à 0 et on ajoute i seulement si n MOD i = 0.",
    ],
  ),
  perfect: step(
    ["Finish the perfect number test", "Termine le test du nombre parfait"],
    [
      "The variable sd starts at 0 and stores the sum of the divisors found so far. When i divides n, which assignment adds i without losing the earlier sum? Then try another n.",
      "La variable sd part de 0 et contient la somme des diviseurs déjà trouvés. Quand i divise n, quelle affectation ajoute i sans perdre la somme précédente ? Essaie ensuite un autre n.",
    ],
    [2],
    [
      "When i divides n, add i to the previous sum.",
      "Quand i divise n, ajoute i à la somme précédente.",
    ],
    [
      "The new sum must include both the old sum and the current i.",
      "La nouvelle somme doit inclure la somme précédente et i.",
    ],
    [
      "Replacing the sum loses earlier divisors. Adding 1 only counts them.",
      "Remplacer la somme efface les diviseurs précédents. Ajouter 1 ne fait que les compter.",
    ],
    [
      "The loop tests every candidate below n. Try 28 or 12 and compare the results.",
      "La boucle teste chaque candidat inférieur à n. Essaie 28 ou 12 et compare les résultats.",
    ],
  ),
  traceFive: step(
    ["Trace the loop for 5", "Déroule la boucle pour 5"],
    [
      "For n = 5, start with sd = 0. For each i from 1 to 4, choose the new sum of divisors. Add i if 5 MOD i = 0. Otherwise keep the previous sum.",
      "Pour n = 5, pars de sd = 0. Pour chaque i de 1 à 4, choisis la nouvelle somme des diviseurs. Ajoute i si 5 MOD i = 0. Sinon, garde la somme précédente.",
    ],
    [1, 1, 1, 1],
    ["Start with sd = 0 and i = 1.", "Commence avec sd = 0 et i = 1."],
    [
      "Only 1 divides 5 before the loop ends at 4.",
      "Seul 1 divise 5 avant la fin de la boucle à 4.",
    ],
    [
      "Keep the old sum when the remainder is nonzero.",
      "Garde la somme précédente si le reste est différent de zéro.",
    ],
    [
      "The sum stays at 1. Since 1 ≠ 5, the number 5 is not perfect.",
      "La somme reste à 1. Comme 1 ≠ 5, le nombre 5 n’est pas parfait.",
    ],
  ),
  traceSix: step(
    ["Trace the loop for 6", "Déroule la boucle pour 6"],
    [
      "Is 6 a perfect number? Start sd at 0. For each i from 1 to 5, choose the sum after adding i only if it divides 6 exactly. Compare the final sd with 6.",
      "6 est-il parfait ? Pars de sd = 0. Pour chaque i de 1 à 5, choisis la somme obtenue en ajoutant i seulement s’il divise 6 sans reste. Compare la somme finale à 6.",
    ],
    [1, 2, 3, 3, 3],
    [
      "Reset sd to 0 for the new run.",
      "Remets sd à 0 pour la nouvelle exécution.",
    ],
    [
      "Add 1, then 2, then 3. The last two candidates leave a remainder.",
      "Ajoute 1, puis 2, puis 3. Les deux derniers candidats donnent un reste non nul.",
    ],
    [
      "Use the last value of sd, then decide whether to add i.",
      "Reprends la dernière valeur de sd puis décide s’il faut ajouter i.",
    ],
    [
      "The sums are 1, 3, 6, 6, 6. The final sum equals the input, so 6 is perfect.",
      "Les sommes sont 1, 3, 6, 6, 6. La somme finale est égale à l’entrée, donc 6 est parfait.",
    ],
  ),
  firstRead: step(
    ["Read before testing", "Lire avant de tester"],
    [
      "Ask for a positive integer. You cannot know how many attempts it will take. Put the three lines in execution order.",
      "Demande un entier positif. Le nombre d’essais est inconnu. Place les trois lignes dans l’ordre d’exécution.",
    ],
    [1, 2, 0],
    ["Start the loop before reading.", "Ouvre la boucle avant de lire."],
    [
      "Répéter starts the body. Jusqu’à checks the stopping condition after the read.",
      "Répéter ouvre le traitement. Jusqu’à teste la condition d’arrêt après la lecture.",
    ],
    [
      "You need a value for n before you can test it.",
      "Il faut une valeur de n avant de pouvoir la tester.",
    ],
    [
      "Répéter always executes its body at least once. A true stopping condition ends the loop.",
      "Répéter exécute le traitement au moins une fois. Une condition d’arrêt vraie termine la boucle.",
    ],
  ),
  positive: step(
    [
      "Stop at the first positive input",
      "Arrête-toi au premier entier positif",
    ],
    [
      "The loop needs the first integer strictly greater than 0. For each entry, choose whether to read another value or stop. Zero is not positive.",
      "La boucle attend le premier entier strictement supérieur à 0. Pour chaque saisie, choisis de redemander une valeur ou de t’arrêter. Zéro ne convient pas.",
    ],
    [0, 0, 1],
    ["Is −3 strictly positive?", "−3 est-il strictement positif ?"],
    [
      "Zero fails n > 0. Stop as soon as the first positive value appears.",
      "Zéro ne vérifie pas n > 0. Arrête-toi dès la première valeur positive.",
    ],
    [
      "Jusqu’à stops when its condition is true.",
      "Jusqu’à arrête la boucle lorsque la condition est vraie.",
    ],
    [
      "The loop reads −3, 0 and 4. It stops at 4, so 9 is never read.",
      "La boucle lit −3, 0 et 4. Elle s’arrête à 4 et ne lit jamais 9.",
    ],
  ),
  stopTest: step(
    ["Choose the stopping condition", "Choisis la condition d’arrêt"],
    [
      "Complete the input check. A valid value must be strictly positive. Then test a sequence of your own.",
      "Complète le contrôle de saisie. La valeur doit être strictement positive. Essaie ensuite ta propre suite de nombres.",
    ],
    [1],
    [
      "The expression after Jusqu’à describes success.",
      "L’expression après Jusqu’à décrit le succès.",
    ],
    [
      "The test must be false for −1 and 0, then true for 1.",
      "Le test doit être faux pour −1 et 0, puis vrai pour 1.",
    ],
    [
      "Check whether your test would accept zero or repeat on a positive value.",
      "Vérifie si ton test accepte zéro ou recommence avec un nombre positif.",
    ],
    [
      "The last Écrire shows the accepted value. Try starting with a positive number.",
      "Le dernier Écrire affiche la valeur acceptée. Essaie de commencer par un nombre positif.",
    ],
  ),
  whileTest: step(
    ["Can the loop run zero times?", "La boucle peut-elle faire zéro tour ?"],
    [
      "Tant que tests before each iteration. For each string, predict whether the body runs at least once. A dot marks a space.",
      "Tant que teste avant chaque tour. Pour chaque chaîne, prévois si le traitement sera exécuté au moins une fois. Un point représente un espace.",
    ],
    [1, 0],
    [
      "Pos returns −1 when there is no space.",
      "Pos renvoie −1 quand il n’y a aucun espace.",
    ],
    [
      "The body runs only when Pos finds a space.",
      "Le traitement s’exécute seulement si Pos trouve un espace.",
    ],
    [
      "Test the current string before removing anything.",
      "Teste la chaîne actuelle avant toute suppression.",
    ],
    [
      "The first string skips the body. The second enters it. Tant que may execute zero times.",
      "La première chaîne évite le traitement. La seconde entre dans la boucle. Tant que peut faire zéro tour.",
    ],
  ),
  spaces: step(
    ["Erase the first space", "Efface le premier espace"],
    [
      "Remove every space. Each dot marks a space. Tap the leftmost dot, then scan again from the beginning because the letters have shifted. Repeat until no dots remain.",
      "Supprime tous les espaces. Chaque point représente un espace. Touche le point le plus à gauche, puis repars du début car les lettres se sont décalées. Continue jusqu’à ce qu’il ne reste aucun point.",
    ],
    [1, 1, 2],
    [
      "Each dot represents one space in the string.",
      "Chaque point représente un espace dans la chaîne.",
    ],
    [
      "Start at the left every time. After a deletion the next character slides into the same position.",
      "Repars de la gauche à chaque fois. Après une suppression, le caractère suivant prend la même position.",
    ],
    [
      "Pos returns the first matching index. Look for the leftmost dot.",
      "Pos renvoie le premier indice qui convient. Cherche le point le plus à gauche.",
    ],
    [
      "The string is now ABC. Pos returns −1, so the loop ends.",
      "La chaîne est maintenant ABC. Pos renvoie −1, donc la boucle s’arrête.",
    ],
  ),
  eraseRange: step(
    ["Remove exactly one character", "Supprime un seul caractère"],
    [
      "The first space is at index p. Pick the instruction that removes it and preserves the next letter.",
      "Le premier espace est à l’indice p. Choisis l’instruction qui le supprime et conserve la lettre suivante.",
    ],
    [0],
    [
      "The end index of Effacer is excluded.",
      "L’indice de fin de Effacer est exclu.",
    ],
    [
      "The range starts at p and ends just before p + 1.",
      "L’intervalle commence à p et s’arrête juste avant p + 1.",
    ],
    [
      "An empty range changes nothing. Removing two characters also loses the next letter.",
      "Un intervalle vide ne change rien. Supprimer deux caractères fait aussi perdre la lettre suivante.",
    ],
    [
      "Effacer(ch, p, p + 1) shortens the string by one. Recompute p on the next pass.",
      "Effacer(ch, p, p + 1) raccourcit la chaîne d’un caractère. Recalcule p au tour suivant.",
    ],
  ),
  clean: step(
    ["Keep going while a space remains", "Continue tant qu’il reste un espace"],
    [
      "Complete the loop that removes every space, including single spaces between words. Then run it on your own text.",
      "Complète la boucle qui supprime tous les espaces, même ceux entre deux mots. Essaie ensuite ton propre texte.",
    ],
    [2],
    [
      "The loop needs the condition for continuing.",
      "La boucle attend une condition de continuation.",
    ],
    [
      "A space at index 0 must also be removed. Only −1 means no match.",
      "Un espace à l’indice 0 doit aussi disparaître. Seul −1 signifie qu’il n’y a plus d’espace.",
    ],
    [
      "A test that excludes index 0 will leave a leading space. Stop only when Pos returns −1.",
      "Un test qui exclut l’indice 0 laissera un espace au début. Arrête-toi seulement quand Pos renvoie −1.",
    ],
    [
      "Tant que continues while its condition is true. Répéter stops when its condition becomes true.",
      "Tant que continue si sa condition est vraie. Répéter s’arrête quand sa condition devient vraie.",
    ],
  ),
};

export type DemoId = "perfect" | "stopTest" | "clean";
export const isDemo = (id: StepId): id is DemoId =>
  id === "perfect" || id === "stopTest" || id === "clean";
