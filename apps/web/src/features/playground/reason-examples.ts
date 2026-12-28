export const reasoningExamples = {
  swapGuess: {
    filename: "echange.algo",
    input: "",
    source: `Algorithme Echange
Var
    x, y, tmp : Entier
Début
    x ← 5
    y ← 8
    x ← y
    y ← x
    Écrire(x, y)
Fin`,
  },
  searchGuess: {
    filename: "recherche.algo",
    input: "1",
    source: `Algorithme Recherche
Var
    gauche, droite, milieu, cible, tours : Entier
Début
    Lire(cible)
    gauche ← 0
    droite ← 1
    tours ← 0
    TantQue (gauche < droite) ET (tours < 4) Faire
        milieu ← (gauche + droite) Div 2
        Si milieu < cible Alors
            gauche ← milieu
        Sinon
            droite ← milieu
        FinSi
        tours ← tours + 1
    FinTantQue
    Écrire(gauche, tours)
Fin`,
  },
};
