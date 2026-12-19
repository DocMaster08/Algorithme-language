import { step } from "./step.js";

export const conditionalSteps = {
  compareScore: step(
    ["When does the gate open?", "Quand la porte s’ouvre-t-elle ?"],
    [
      "You need at least 10 points. Predict the value of score ≥ 10 for each player.",
      "Il faut au moins 10 points. Prévois la valeur de score ≥ 10 pour chaque joueur.",
    ],
    [1, 0, 0],
    [
      "Start with 9 points. Does the player qualify?",
      "Commence avec 9 points. Le joueur peut-il passer ?",
    ],
    [
      "≥ means greater than or equal to. A score of exactly 10 qualifies.",
      "≥ signifie supérieur ou égal. Un score de 10 suffit.",
    ],
    [
      "Check which side of 10 the marker is on. Include the mark at 10.",
      "Regarde où se trouve le repère par rapport à 10. Inclus la graduation 10.",
    ],
    [
      "A comparison produces a boolean, Vrai or Faux. A condition uses that result to decide what runs.",
      "Une comparaison donne un booléen, Vrai ou Faux. Une condition utilise ce résultat pour décider des instructions à exécuter.",
    ],
  ),
  threshold: step(
    ["Move the boundary", "Déplace la limite"],
    [
      "The rule just changed. Only scores strictly above 10 qualify. Choose the sign that matches all three examples.",
      "La règle change. Seuls les scores strictement supérieurs à 10 passent. Choisis le signe qui convient aux trois exemples.",
    ],
    [2],
    [
      "Which comparison excludes 10 but accepts 11?",
      "Quelle comparaison exclut 10 mais accepte 11 ?",
    ],
    [
      "Compare the results for 10 and 11. Equality no longer counts.",
      "Compare les résultats pour 10 et 11. L’égalité ne suffit plus.",
    ],
    [
      "Look at the row for 10. The expected result is Faux. Now check 11 too.",
      "Observe la ligne de 10. On attend Faux. Vérifie aussi le cas de 11.",
    ],
    [
      "score > 10 excludes 10. Testing the boundary distinguishes > from ≥.",
      "score > 10 exclut 10. Tester la limite permet de distinguer > de ≥.",
    ],
  ),
  reduced: step(
    ["One optional instruction", "Une instruction facultative"],
    [
      "This Si has no Sinon. Predict what the screen shows for 10 points, then for 11.",
      "Ce Si n’a pas de Sinon. Prévois l’affichage pour 10 points, puis pour 11.",
    ],
    [1, 0],
    ["Does the indented line run?", "La ligne en retrait est-elle exécutée ?"],
    [
      "If the test is false, skip ahead to Fin Si. The next line always runs.",
      "Si la condition est fausse, va directement à Fin Si. La ligne suivante s’exécute toujours.",
    ],
    [
      "Only the line inside Si depends on the score. The star needs more than 10 points.",
      "Seule la ligne dans le Si dépend du score. L’étoile exige plus de 10 points.",
    ],
    [
      "In a reduced conditional, the body runs only for Vrai. Execution continues after Fin Si in both cases.",
      "Dans une structure conditionnelle simple réduite, le traitement s’exécute seulement pour Vrai. Dans les deux cas, on poursuit après Fin Si.",
    ],
  ),
  complete: step(
    ["Two possible paths", "Deux chemins possibles"],
    [
      "Now the game gives a star or a circle. Choose which branch runs for each score.",
      "Le jeu attribue maintenant une étoile ou un cercle. Choisis la branche exécutée pour chaque score.",
    ],
    [0, 1],
    ["Start with a score of 12.", "Commence avec un score de 12."],
    [
      "A true condition takes Alors. A false one takes Sinon.",
      "Si la condition est vraie, suis Alors. Sinon, suis la branche Sinon.",
    ],
    [
      "Compare the current score with 10 before choosing the branch.",
      "Compare le score actuel à 10 avant de choisir la branche.",
    ],
    [
      "A complete conditional runs exactly one branch. Sinon covers every case where the test is false.",
      "Une structure conditionnelle simple complète exécute une seule branche. Sinon couvre tous les cas où la condition est fausse.",
    ],
  ),
  pairs: step(
    ["Pair the counters", "Forme des paires"],
    [
      "An even number splits into pairs with nothing left over. Count the unpaired counters and select that number for 8, then for 7.",
      "Un nombre pair se répartit en groupes de deux sans reste. Compte les jetons isolés et choisis leur nombre pour 8, puis pour 7.",
    ],
    [0, 1],
    ["A pair contains two counters.", "Une paire contient deux jetons."],
    [
      "Count only the counters left outside a pair.",
      "Compte uniquement les jetons qui restent sans partenaire.",
    ],
    [
      "The pairs are already grouped. Look for a single counter at the end.",
      "Les paires sont déjà formées. Cherche un jeton seul à la fin.",
    ],
    [
      "8 is even because every counter has a partner. 7 leaves one counter, so it is odd.",
      "8 est pair car chaque jeton a un partenaire. Avec 7, il reste un jeton, donc 7 est impair.",
    ],
  ),
  remainder: step(
    ["Turn a remainder into a test", "Transforme un reste en condition"],
    [
      "Pick the condition that is true for every even number, including 0.",
      "Choisis la condition vraie pour tous les nombres pairs, y compris 0.",
    ],
    [1],
    [
      "Compare the quotient and the remainder.",
      "Compare le quotient et le reste.",
    ],
    [
      "MOD gives the remainder. An even number leaves nothing over.",
      "MOD donne le reste. Pour un nombre pair, il ne reste rien.",
    ],
    [
      "Try your condition with 8 and 0. Both must pass, and 7 must fail.",
      "Essaie ta condition avec 8 et 0. Elle doit être vraie pour les deux et fausse pour 7.",
    ],
    [
      "n MOD 2 = 0 also works for negative even integers. Zero is even.",
      "n MOD 2 = 0 fonctionne aussi pour les entiers pairs négatifs. Zéro est pair.",
    ],
  ),
  branches: step(
    ["Give each branch a message", "Place chaque message"],
    [
      "Fill the Alors branch first, then the Sinon branch. Each run should display one message.",
      "Complète d’abord la branche Alors, puis la branche Sinon. Chaque exécution doit afficher un seul message.",
    ],
    [1, 0],
    [
      "Which message follows a zero remainder?",
      "Quel message afficher si le reste vaut zéro ?",
    ],
    [
      "The condition is true for 8. What should the program display?",
      "La condition est vraie pour 8. Que doit afficher le programme ?",
    ],
    [
      "A zero remainder means even. Use the opposite message in Sinon.",
      "Un reste nul indique un nombre pair. Place le message opposé dans Sinon.",
    ],
    [
      "The two branches cover all integers. Now write the test yourself.",
      "Les deux branches couvrent tous les entiers. À toi d’écrire la condition.",
    ],
  ),
  parityCode: step(
    ["Run your parity algorithm", "Exécute ton algorithme de parité"],
    [
      "Type only the condition between Si and Alors. It must be true when n is even. Try your own integer, then select Check all cases.",
      "Écris uniquement la condition entre Si et Alors. Elle doit être vraie quand n est pair. Essaie un entier de ton choix, puis sélectionne « Vérifier tous les cas ».",
    ],
    [],
    [
      "Write just the condition between Si and Alors.",
      "Écris seulement la condition entre Si et Alors.",
    ],
    [
      "Use n MOD 2 = 0. Test 0, an odd number and a negative even number.",
      "Utilise n MOD 2 = 0. Essaie 0, un nombre impair et un nombre pair négatif.",
    ],
    [
      "Check the first failing input and the expected message.",
      "Observe la première entrée en échec et le message attendu.",
    ],
    [
      "Your program passed the parity tests. Try other inputs or continue to a decision with three outcomes.",
      "Ton programme a réussi les tests de parité. Essaie d’autres valeurs ou passe à une décision à trois issues.",
    ],
  ),
  line: step(
    ["Three places on a number line", "Trois zones sur une droite"],
    [
      "Classify each integer by its position relative to zero. The program needs three possible messages.",
      "Classe chaque entier selon sa position par rapport à zéro. Le programme doit prévoir trois messages.",
    ],
    [0, 2, 1],
    ["Start with −4.", "Commence par −4."],
    [
      "Negative numbers lie to the left of 0, positive numbers to the right. Zero is a separate case.",
      "Les nombres négatifs sont à gauche de 0 et les positifs à droite. Zéro est un cas à part.",
    ],
    [
      "Follow the marker. At the center, neither strict inequality is true.",
      "Suis le repère. Au centre, aucune des deux inégalités strictes n’est vraie.",
    ],
    [
      "We can test n < 0 first, then n > 0. The only remaining value is zero.",
      "On peut tester n < 0 puis n > 0. La seule valeur qui reste est zéro.",
    ],
  ),
  route: step(
    ["Trace the first true test", "Suis le premier test vrai"],
    [
      "For −4, 3 and 0, answer Vrai or Faux for the highlighted test only. A true test selects a branch. A false test takes you to the next choice.",
      "Pour −4, 3 et 0, réponds Vrai ou Faux uniquement pour le test en surbrillance. Si le test est vrai, sa branche s’exécute. Sinon, passe au choix suivant.",
    ],
    [0, 1, 0, 1, 1],
    ["Is −4 less than zero?", "−4 est-il inférieur à zéro ?"],
    [
      "Stop at the first true test. Two false tests lead to Sinon.",
      "Arrête-toi au premier test vrai. Deux tests faux mènent à Sinon.",
    ],
    [
      "Read the highlighted test again. Zero is neither strictly negative nor strictly positive.",
      "Relis le test surligné. Zéro n’est ni strictement négatif ni strictement positif.",
    ],
    [
      "A generalized conditional takes the first matching branch. Only 0 reaches Sinon here.",
      "Une structure conditionnelle généralisée exécute la première branche qui convient. Ici, seul 0 atteint Sinon.",
    ],
  ),
  zero: step(
    ["Find the missing zero", "Retrouve le zéro oublié"],
    [
      "This program calls 0 positive. Choose a replacement for the second comparison so that 0 reaches Sinon and 3 stays positive.",
      "Ce programme classe 0 parmi les positifs. Remplace la deuxième comparaison pour que 0 atteigne Sinon et que 3 reste positif.",
    ],
    [2],
    [
      "Trace the two tests with n equal to 0.",
      "Évalue les deux conditions avec n égal à 0.",
    ],
    [
      "The second test must reject equality. Use a strict comparison.",
      "Le deuxième test doit rejeter l’égalité. Utilise une comparaison stricte.",
    ],
    [
      "The second branch must accept 3 and reject 0.",
      "La deuxième branche doit accepter 3 et rejeter 0.",
    ],
    [
      "With n > 0, both comparisons fail for zero. The final Sinon is now reachable.",
      "Avec n > 0, les deux comparaisons sont fausses pour zéro. Le Sinon final est maintenant accessible.",
    ],
  ),
  signCode: step(
    ["Run your sign classifier", "Exécute ton test de signe"],
    [
      "Type a condition for negative numbers and another for positive numbers. Leave zero for Sinon. Try n = 0, then select Check all cases.",
      "Écris une condition pour les nombres négatifs et une autre pour les positifs. Réserve zéro à Sinon. Essaie n = 0, puis sélectionne « Vérifier tous les cas ».",
    ],
    [],
    [
      "Start with the negative case. Leave zero for Sinon.",
      "Commence par le cas négatif. Garde zéro pour Sinon.",
    ],
    [
      "Use n < 0 after Si and n > 0 after Sinon Si.",
      "Utilise n < 0 après Si et n > 0 après Sinon Si.",
    ],
    [
      "Check which comparison captures zero.",
      "Vérifie quelle comparaison intercepte zéro.",
    ],
    [
      "Your program passed the sign tests. Both strict comparisons leave 0 for Sinon.",
      "Ton programme a réussi les tests de signe. Les deux comparaisons strictes laissent 0 au Sinon final.",
    ],
  ),
};
