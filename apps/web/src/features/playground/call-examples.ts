export const callExamples = {
  recursive: {
    filename: "somme-recursive.algo",
    input: "",
    source: `Algorithme Somme
Début
    Écrire(Total(3))
Fin

Fonction Total(n : Entier) : Entier
Début
    Si n = 0 Alors
        Retourner 0
    FinSi
    Retourner n + Total(n - 1)
Fin`,
  },
  passing: {
    filename: "parametres.algo",
    input: "",
    source: `Algorithme Parametres
Var
    a, b : Entier
Début
    a ← 2
    b ← 10
    Ajouter(a, b)
    Écrire(a, b)
Fin

Procédure Ajouter(copie : Entier ; Var cible : Entier)
Début
    copie ← copie + 1
    cible ← cible + copie
Fin`,
  },
};
