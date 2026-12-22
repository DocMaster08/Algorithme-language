import { t } from "../learn/journal.js";
export function routineExamples(school: boolean) {
  const start = school ? 0 : 1;
  const end = (name: string) => (school ? name + " - 1" : name);
  const ref = school ? "@" : "Var ";
  const vector = `Type
    Tab = Tableau [${start}..${start + 19}] de Entier`;
  const swap = `Procédure Permuter(${ref}a, b: Entier)
Var
    temp: Entier
Début
    temp ← a
    a ← b
    b ← temp
Fin`;
  return [
    {
      title: t("Sum & swap", "Somme et permutation"),
      filename: "somme.algo",
      input: "",
      source: `${vector}

Fonction Somme(T: Tab, N: Entier): Entier
Var
    i, s: Entier
Début
    s ← 0
    Pour i de ${start} à ${end("N")} Faire
        s ← s + T[i]
    Fin Pour
    Retourner s
Fin

${swap}`,
    },
    {
      title: t("Reverse an array", "Inverser un tableau"),
      filename: "inverser.algo",
      input: "",
      source: `${vector}

${swap}

Procédure Inverser(${ref}T: Tab, N: Entier)
Var
    i, j: Entier
Début
    i ← ${start}
    j ← ${end("N")}
    Tant que i < j Faire
        Permuter(T[i], T[j])
        i ← i + 1
        j ← j - 1
    Fin Tant Que
Fin`,
      target: "Inverser",
    },
    {
      title: t("Matrix sum", "Somme d’une matrice"),
      filename: "matrice.algo",
      input: "",
      source: `Type
    Mat = Tableau [${start}..${start + 9}, ${start}..${start + 9}] de Entier

Fonction Total(M: Mat, L, C: Entier): Entier
Var
    i, j, s: Entier
Début
    s ← 0
    Pour i de ${start} à ${end("L")} Faire
        Pour j de ${start} à ${end("C")} Faire
            s ← s + M[i, j]
        Fin Pour
    Fin Pour
    Retourner s
Fin`,
    },
    {
      title: t("Factorial", "Factorielle"),
      filename: "factorielle.algo",
      input: "",
      source: `Fonction Factorielle(N: Entier): Entier
Début
    Si N <= 1 Alors
        Retourner 1
    Sinon
        Retourner N * Factorielle(N - 1)
    Fin Si
Fin`,
    },
    {
      title: t("Student record", "Fiche élève"),
      filename: "eleve.algo",
      input: "",
      source: `Type
    Eleve = Enregistrement
        nom: Chaîne
        note: Réel
    Fin Enregistrement

Procédure Bonus(${ref}e: Eleve)
Début
    Si e.note < 20 Alors
        e.note ← e.note + 1
    Fin Si
    Écrire(e.nom, e.note)
Fin`,
    },
    {
      title: t("Allocate a pointer", "Allouer un pointeur"),
      filename: "pointeur.algo",
      input: "",
      source: `Procédure Incrementer(${ref}p: ^Entier)
Début
    Si p = nil Alors
        Allouer(p)
        p^ ← 0
    Fin Si
    p^ ← p^ + 1
Fin`,
    },
    {
      title: t("Linked list", "Liste chaînée"),
      filename: "liste.algo",
      input: "",
      source: `Type
    Noeud = Enregistrement
        valeur: Entier
        suivant: ^Noeud
    Fin Enregistrement

Procédure Ajouter(${ref}tete: ^Noeud, x: Entier)
Var
    nouveau: ^Noeud
Début
    Allouer(nouveau)
    nouveau^.valeur ← x
    nouveau^.suivant ← tete
    tete ← nouveau
Fin

Fonction Compter(tete: ^Noeud): Entier
Var
    n: Entier
Début
    n ← 0
    Tant que tete <> nil Faire
        n ← n + 1
        tete ← tete^.suivant
    Fin Tant Que
    Retourner n
Fin`,
    },
    {
      title: t("Dynamic array", "Tableau dynamique"),
      filename: "dynamique.algo",
      input: "",
      source: `Procédure Doubler(${ref}T: ^Tableau de Entier, N: Entier)
Var
    i: Entier
Début
    Pour i de 1 à N Faire
        T^[i] ← 2 * T^[i]
    Fin Pour
Fin`,
    },
    {
      title: t("Read a text file", "Lire un fichier texte"),
      filename: "lignes.algo",
      input: "",
      source: `Fonction Lignes(f: Fichier Texte): Entier
Var
    n: Entier
    ligne: Chaîne
Début
    n ← 0
    Tant que Non Fin_fichier(f) Faire
        Lire_ligne(f, ligne)
        Écrire(ligne)
        n ← n + 1
    Fin Tant Que
    Retourner n
Fin`,
    },
    {
      title: t("File of records", "Fichier d’enregistrements"),
      filename: "catalogue.algo",
      input: "",
      source: `Type
    Produit = Enregistrement
        nom: Chaîne
        prix: Entier
    Fin Enregistrement
    Catalogue = Fichier de Produit

Fonction TotalPrix(f: Catalogue): Entier
Var
    article: Produit
    s: Entier
Début
    s ← 0
    Tant que Non Fin_fichier(f) Faire
        Lire(f, article)
        s ← s + article.prix
    Fin Tant Que
    Retourner s
Fin`,
    },

    {
      title: t("Blank editor", "Éditeur vide"),
      filename: "routines.algo",
      input: "",
      source: "",
    },
  ];
}
