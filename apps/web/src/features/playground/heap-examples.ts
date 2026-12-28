const header = `Type
    Cellule = Enregistrement
        Valeur : Entier
        Suiv : ^Cellule
    Fin Enregistrement`;

export const heapExamples = {
  stack: {
    filename: "pile.algo",
    input: "",
    source: `Algorithme Historique
${header}
Var
    sommet : ^Cellule
Début
    Empiler(sommet, 4)
    Empiler(sommet, 7)
    Depiler(sommet)
    Depiler(sommet)
Fin

Procédure Empiler(Var s : ^Cellule ; v : Entier)
Var
    p : ^Cellule
Début
    Allouer(p)
    p^.Valeur ← v
    p^.Suiv ← s
    s ← p
Fin

Procédure Depiler(Var s : ^Cellule)
Var
    p : ^Cellule
Début
    Si s # Nil Alors
        p ← s
        Écrire(p^.Valeur)
        s ← p^.Suiv
        Libérer(p)
    FinSi
Fin`,
  },
  queue: {
    filename: "file-attente.algo",
    input: "",
    source: `Algorithme Attente
${header}
Var
    tete, queue, p : ^Cellule
Début
    Enfiler(tete, queue, 4)
    Enfiler(tete, queue, 7)
    TantQue tete # Nil Faire
        p ← tete
        Écrire(p^.Valeur)
        tete ← p^.Suiv
        Si tete = Nil Alors
            queue ← Nil
        FinSi
        Libérer(p)
    FinTantQue
Fin

Procédure Enfiler(Var premier, dernier : ^Cellule ; v : Entier)
Var
    nouveau : ^Cellule
Début
    Allouer(nouveau)
    nouveau^.Valeur ← v
    Si premier = Nil Alors
        premier ← nouveau
    Sinon
        dernier^.Suiv ← nouveau
    FinSi
    dernier ← nouveau
Fin`,
  },
  lost: {
    filename: "adresse-perdue.algo",
    input: "",
    source: `Algorithme AdressePerdue
Var
    p, q : ^Entier
Début
    Allouer(p)
    p^ ← 12
    q ← p
    p ← Nil
    Écrire(q^)
    q ← Nil
Fin`,
  },
  alias: {
    filename: "adresses.algo",
    input: "",
    source: `Algorithme Adresses
Var
    p, q : ^Entier
Début
    Allouer(p)
    p^ ← 7
    q ← p
    q^ ← 9
    Écrire(p^)
    Libérer(q)
    p ← Nil
Fin`,
  },
  links: {
    filename: "liens.algo",
    input: "",
    source: `Algorithme Liens
${header}
Var
    tete, milieu : ^Cellule
Début
    Allouer(tete)
    tete^.Valeur ← 12
    Allouer(tete^.Suiv)
    tete^.Suiv^.Valeur ← 37
    Allouer(milieu)
    milieu^.Valeur ← 25
    milieu^.Suiv ← tete^.Suiv
    tete^.Suiv ← milieu
    Écrire(tete^.Suiv^.Valeur)
    tete^.Suiv ← milieu^.Suiv
    Libérer(milieu)
    Libérer(tete^.Suiv)
    Libérer(tete)
Fin`,
  },
};
