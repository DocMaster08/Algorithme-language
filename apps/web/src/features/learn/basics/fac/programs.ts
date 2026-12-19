export const facPrograms = {
  facDeclare: `Algorithme Bus
Const prix : Entier = 2
Var nb : Entier
Début
  Lire(nb)
  Écrire(nb * prix)
Fin`,
  facPerfect: `Algorithme Diviseurs
Var n,d,s : Entier
Début
  Lire(n)
  s ← 0
  Pour d De 1 à n DIV 2 Faire
    Si n MOD d = 0 Alors
      s ← s + d
    FinSi
  FinPour
  Écrire(s)
  Écrire(s = n)
Fin`,
  facSwap: `Algorithme Permutation
Var a,b : Entier
Procédure Echanger(Var x,y : Entier)
Var tmp : Entier
Début
  tmp ← x
  x ← y
  y ← tmp
Fin
Début
  Lire(a,b)
  Echanger(a,b)
  Écrire(a)
  Écrire(b)
Fin`,
  facText: `Algorithme Extrait
Var
  ch,partie : Chaine
  p : Entier
Début
  Lire(ch,partie)
  p ← Position(partie,ch)
  Écrire(p)
  Si p # 0 Alors
    Écrire(Copy(ch,p,Long(partie)))
  FinSi
Fin`,
  facEdit: `Algorithme Etiquette
Var
  ch,s : Chaine
  n : Entier
Début
  ch ← "AXXB"
  Lire(n)
  Efface(ch,2,2)
  Convch(n,s)
  Insert(s,ch,2)
  Écrire(ch)
Fin`,
  facComplex: `Algorithme Produit
Types
  Complexe = Structure
    re,im : Entier
  Fin Structure
Var x,y,z : Complexe
Début
  Lire(x.re,x.im,y.re,y.im)
  z.re ← x.re*y.re - x.im*y.im
  z.im ← x.re*y.im + x.im*y.re
  Écrire(z.re)
  Écrire(z.im)
Fin`,
  facHanoi: `Algorithme Tours
Var n : Entier
Procédure Deplacer(k : Entier, depart,arrivee,aux : Chaine)
Début
  Si k > 0 Alors
    Deplacer(k-1,depart,aux,arrivee)
    Écrire(depart + " → " + arrivee)
    Deplacer(k-1,aux,arrivee,depart)
  FinSi
Fin
Début
  Lire(n)
  Deplacer(n,"A","B","C")
Fin`,
  facHead: `Algorithme Inverser
Types
  Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
  Fin Structure
  Liste = ^Cellule
Var
  Tete,p : Liste
  i,n : Entier
Début
  Tete ← Nil
  Lire(n)
  Pour i De 1 à n Faire
    Allouer(p)
    Lire(p^.Elem)
    p^.Suiv ← Tete
    Tete ← p
  FinPour
  TantQue Tete # Nil Faire
    p ← Tete
    Écrire(p^.Elem)
    Tete ← p^.Suiv
    Libérer(p)
  FinTQ
Fin`,
  facLifo: `Algorithme Historique
Types
  Cellule = Structure
    Elem : Entier
    Suiv : ^Cellule
  Fin Structure
  Liste = ^Cellule
Var
  Sommet : Liste
  n,i,x : Entier
Procédure Empiler(Var s : Liste, v : Entier)
Var p : Liste
Début
  Allouer(p)
  p^.Elem ← v
  p^.Suiv ← s
  s ← p
Fin
Procédure Depiler(Var s : Liste)
Var p : Liste
Début
  Si s # Nil Alors
    p ← s
    Écrire(p^.Elem)
    s ← p^.Suiv
    Libérer(p)
  FinSi
Fin
Début
  Sommet ← Nil
  Lire(n)
  Pour i De 1 à n Faire
    Lire(x)
    Empiler(Sommet,x)
  FinPour
  TantQue Sommet # Nil Faire
    Depiler(Sommet)
  FinTQ
Fin`,
};
