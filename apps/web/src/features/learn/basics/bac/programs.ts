// Programs run through the same Lycée declaration splitter and worker as the projects.
const inputArray = `var
  T: Tableau de 14 entiers
  n, i, j, p, v: entier
Début
  Lire(n)
  Pour i de 0 à n-1 Faire
    Lire(T[i])
  Fin Pour`;
const outputArray = `  Pour i de 0 à n-1 Faire
    Écrire(T[i])
  Fin Pour
Fin`;
const insert = `    v ← T[i]
    j ← i
    Tant que j >= p et T[j-p] > v Faire
      T[j] ← T[j-p]
      j ← j-p
    Fin Tant que
    T[j] ← v`;
export const bacPrograms = {
  cubes: `Algorithme Cubes
var
  i,n: entier
  s: réel
Début
  Lire(n)
  s ← 0
  Pour i de 1 à n Faire
    s ← s + 1/(i*i*i)
  Fin Pour
  Écrire(s)
Fin`,
  fileRanking: `Algorithme Classe
type
  Fiche = Enregistrement
    nom: chaîne
    mg: réel
  Fin Fiche
  Liste = Fichier de Fiches
  Tab = Tableau de 9 Fiches
var
  F: Liste
  T: Tab
  v: Fiche
  i,j,n: entier
Début
  Lire(n)
  Ouvrir("classe.dat", F, "wb")
  Pour i de 0 à n-1 Faire
    Lire(v.nom)
    Lire(v.mg)
    Écrire(F,v)
  Fin Pour
  Fermer(F)
  Ouvrir("classe.dat", F, "rb")
  Pour i de 0 à n-1 Faire
    Lire(F,T[i])
  Fin Pour
  Fermer(F)
  Pour i de 1 à n-1 Faire
    v ← T[i]
    j ← i
    Tant que j > 0 et T[j-1].mg < v.mg Faire
      T[j] ← T[j-1]
      j ← j-1
    Fin Tant que
    T[j] ← v
  Fin Pour
  Ouvrir("classe.dat", F, "wb")
  Pour i de 0 à n-1 Faire
    Écrire(F,T[i])
  Fin Pour
  Fermer(F)
  Ouvrir("classe.dat", F, "rb")
  Tant que Non Fin_fichier(F) Faire
    Lire(F,v)
    Si v.mg >= 15 Alors
      Écrire(v.nom)
    Fin Si
  Fin Tant que
  Fermer(F)
Fin`,
  armstrong: `Fonction Armstrong(x: entier): booléen
var
  c,s,v: entier
Début
  s ← 0
  v ← x
  Répéter
    c ← v MOD 10
    s ← s + c*c*c
    v ← v DIV 10
  Jusqu’à v = 0
  Retourner s = x
Fin

Algorithme Filtrer
var
  T: Tableau de 14 entiers
  i,n: entier
Début
  Lire(n)
  Pour i de 0 à n-1 Faire
    Lire(T[i])
    Si Armstrong(T[i]) Alors
      Écrire(T[i])
    Fin Si
  Fin Pour
Fin`,
  filePasses: `Algorithme Zoo
var
  F: fichier texte
  nom: chaîne
  i,n: entier
Début
  Lire(n)
  Ouvrir("animaux.txt", F, "w")
  Pour i de 1 à n Faire
    Lire(nom)
    Écrire_nl(F, nom)
  Fin Pour
  Fermer(F)
  Ouvrir("animaux.txt", F, "r")
  Tant que Non Fin_fichier(F) Faire
    Lire_ligne(F, nom)
    Écrire(nom)
  Fin Tant que
  Fermer(F)
Fin`,
  insertKey: `Algorithme Insertion
${inputArray}
  p ← 1
  Pour i de p à n-1 Faire
${insert}
  Fin Pour
${outputArray}`,
  shellGap: `Algorithme Shell
${inputArray}
  p ← 1
  Tant que p < n Faire
    p ← 3*p+1
  Fin Tant que
  Tant que p > 1 Faire
    p ← p DIV 3
    Pour i de p à n-1 Faire
${insert
  .split("\n")
  .map((s) => "  " + s)
  .join("\n")}
    Fin Pour
  Fin Tant que
${outputArray}`,
  calls: `Fonction Som(n: entier): entier
Début
  Si n = 0 Alors
    Retourner 0
  Sinon
    Retourner n + Som(n-1)
  Fin Si
Fin

Algorithme Appels
var
  x: entier
Début
  Lire(x)
  Écrire(Som(x))
Fin`,
  thue: `Algorithme ThueMorse
var
  mot,suite: chaîne
  n,i,j: entier
Début
  Lire(mot)
  Lire(n)
  Écrire(mot)
  Pour i de 1 à n-1 Faire
    suite ← ""
    Pour j de 0 à Long(mot)-1 Faire
      Si mot[j] = "0" Alors
        suite ← suite + "01"
      Sinon
        suite ← suite + "10"
      Fin Si
    Fin Pour
    mot ← suite
    Écrire(mot)
  Fin Pour
Fin`,
  differences: `Algorithme Difference
var
  x,y: entier
Début
  Lire(x,y)
  Tant que x <> y Faire
    Si x > y Alors
      x ← x-y
    Sinon
      y ← y-x
    Fin Si
  Fin Tant que
  Écrire(x)
Fin`,
  constantsSeries: `Algorithme Euler
var
  n,i: entier
  s: réel
Début
  Lire(n)
  s ← 0
  Pour i de 1 à n Faire
    s ← s + 1/(i*i)
  Fin Pour
  Écrire(RacineCarré(6*s))
Fin`,
};
