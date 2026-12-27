export const structureExamples = {
  swap: {
    filename: "permutation.algo",
    input: "7\n2\n5\n1\n9",
    source: `Algorithme Permutation
Type
    Liste = Tableau [0..4] de Entier
Var
    T : Liste
    i, temp : Entier
Début
    Pour i De 0 à 4 Faire
        Lire(T[i])
    FinPour
    temp ← T[0]
    T[0] ← T[4]
    T[4] ← temp
    Écrire(T[0], T[4])
Fin`,
  },
  grid: {
    filename: "diagonale.algo",
    input: "",
    source: `Algorithme Diagonale
Type
    Grille = Tableau [0..2,0..2] de Entier
Var
    M : Grille
    i, j, somme : Entier
Début
    somme ← 0
    Pour i De 0 à 2 Faire
        Pour j De 0 à 2 Faire
            M[i,j] ← 3 * i + j + 1
        FinPour
        somme ← somme + M[i,i]
    FinPour
    Écrire(somme)
Fin`,
  },
  report: {
    filename: "fiches.algo",
    input: "",
    source: `Algorithme Fiches
Type
    Eleve = Enregistrement
        Nom : Chaine
        Note : Entier
    Fin Enregistrement
    Classe = Tableau [0..1] de Eleve
Var
    T : Classe
    copie : Eleve
Début
    T[0].Nom ← "Nour"
    T[0].Note ← 14
    T[1].Nom ← "Sami"
    T[1].Note ← 16
    copie ← T[0]
    copie.Note ← copie.Note + 1
    Écrire(T[0].Note, copie.Note)
Fin`,
  },
};
