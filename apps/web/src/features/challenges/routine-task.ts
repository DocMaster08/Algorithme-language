import { local, t } from "../learn/journal.js";
import type { Text } from "../learn/course.js";

const tasks: Record<string, Text> = {
  classify: [
    "Return a Boolean for each character. The caller counts the matches.",
    "Renvoie un booléen par caractère. Le programme fourni compte les résultats.",
  ],
  positions: [
    "Set g and d to the first and last matching indices.",
    "Affecte à g et d les indices de la première et de la dernière occurrence.",
  ],
  halves: [
    "Put the first matching index in pos or set it to 0.",
    "Mets dans pos le premier indice trouvé ou 0.",
  ],
  locate: [
    "Set trouve and pos. The caller prints both.",
    "Affecte trouve et pos. Le programme fourni affiche les deux.",
  ],
  joinArrays: [
    "Fill w and set taille to its new length.",
    "Remplis w et affecte sa nouvelle longueur à taille.",
  ],
  anagram: ["Store your answer in egal.", "Place ta réponse dans egal."],
  hotel: [
    "The caller builds the counts. Afficher prints only nonzero child counts with their codes.",
    "Le programme fourni construit les effectifs. Afficher écrit seulement les effectifs non nuls des enfants avec leurs codes.",
  ],
  mirrors: [
    "Use the global string s between g and d inclusive. Skip spaces only if ignorer is true.",
    "Utilise la chaîne globale s entre g et d inclus. Saute les espaces seulement si ignorer vaut Vrai.",
  ],
  reverse: [
    "Reverse a between g and d inclusive. The caller prints the array.",
    "Inverse a entre g et d inclus. Le programme fourni affiche le tableau.",
  ],
  sumReal: [
    "Return the unrounded sum of t[1] through t[k]. The caller scales and rounds it.",
    "Renvoie la somme non arrondie de t[1] à t[k]. Le programme fourni la multiplie et l’arrondit.",
  ],
  recursiveCount: [
    "Count the global target x in the first k entries of t.",
    "Compte la cible globale x dans les k premières cases de t.",
  ],
  sequences: [
    "Use the supplied arrays a and b with lengths n and m. Extraite starts at indices g in a and d in b.",
    "Utilise les tableaux fournis a et b de tailles n et m. Extraite commence aux indices g dans a et d dans b.",
  ],
  displayList: [
    "Print the values and the final FIN yourself. The head p is supplied.",
    "Affiche toi-même les valeurs et le FIN final. La tête p est fournie.",
  ],
  totalList: [
    "Put the total in s. The caller prints it.",
    "Place le total dans s. Le programme fourni l’affiche.",
  ],
  admitted: [
    "The supplied list is in reverse order. Print only the names. The caller prints FIN.",
    "La liste fournie est en ordre inverse. Affiche seulement les noms. Le programme fourni écrit FIN.",
  ],
  buildList: [
    "Read n and the values inside Construire. Set a to the head and b to the tail.",
    "Lis n et les valeurs dans Construire. Affecte la tête à a et la queue à b.",
  ],
  listUnion: [
    "The caller supplies Ajouter and Appartient. Insere updates the head, tail and success flag.",
    "Le programme fournit Ajouter et Appartient. Insere actualise la tête, la queue et l’indicateur de réussite.",
  ],
  unlink: [
    "Retirer removes all matches when tous is true and only the first otherwise.",
    "Retirer supprime toutes les occurrences si tous vaut Vrai et seulement la première sinon.",
  ],
  inventory: [
    "Use the global list l. Ajouter receives a family code and must read the remaining item fields.",
    "Utilise la liste globale l. Ajouter reçoit le code famille et doit lire les autres champs de l’article.",
  ],
  promotion: [
    "Creer reads the students and subjects. Moyenne returns an unrounded result. Filtrer uses the global class mean seuil.",
    "Creer lit les étudiants et les matières. Moyenne renvoie un résultat non arrondi. Filtrer utilise la moyenne globale seuil.",
  ],
  ticket: [
    "Return the digit sum of one three-digit block. The caller compares the two sums.",
    "Renvoie la somme des chiffres d’un bloc de trois chiffres. Le programme compare les deux sommes.",
  ],
  hanoi: [
    "Write moves into the open file log. The caller prints the file.",
    "Écris les mouvements dans le fichier ouvert log. Le programme fourni affiche le fichier.",
  ],
};
export function routineTask(id: string) {
  if (id === "removeFirst" || id === "removeAll")
    return t(
      "Update a, taille and ok in place. The caller handles printing.",
      "Modifie a, taille et ok sur place. Le programme fourni gère l’affichage.",
    );
  if (id === "detach" || id === "predecessors")
    return t(
      "Unlink node z and update both endpoints. The caller finds z and prints both traversals.",
      "Détache le maillon z et actualise les deux extrémités. Le programme fourni trouve z et affiche les deux parcours.",
    );
  const task = tasks[id];
  return task
    ? local(task)
    : t(
        "Return the requested value. The caller handles reading and printing.",
        "Renvoie la valeur demandée. Le programme fourni gère la saisie et l’affichage.",
      );
}
