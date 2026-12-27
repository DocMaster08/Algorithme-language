export const scoreExample = {
  filename: "bonus.algo",
  input: "3\n5\n4",
  source: `Algorithme Bonus
Var
    tour, points, score : Entier
Début
    score ← 0
    Pour tour De 1 à 3 Faire
        Lire(points)
        Si points ≥ 5 Alors
            score ← score + points * 2
        Sinon
            score ← score + points
        FinSi
        Écrire("Score", score)
    FinPour
Fin`,
};
