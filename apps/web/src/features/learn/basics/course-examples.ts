import { facPrograms } from "./fac/programs.js";
import { bacPrograms } from "./bac/programs.js";
import { splitDeclarations } from "@algo/core";
import type { RunRequest } from "../../../execution/protocol.js";

const pair = `Algorithme Calcul
var
  a, b: entier
Début
  Lire(a)
  Lire(b)`;
const euclidCode = `Fonction PGCD(a, b: entier): entier
var
  aux: entier
Début
  Tant que b <> 0 Faire
    aux ← a
    a ← b
    b ← aux mod b
  Fin Tant que
  Retourner a
Fin

${pair}
  Écrire(PGCD(a, b))
Fin`;

const multiples = `Fonction PPCM(a, b: entier): entier
var
  pasFixe, petit, candidat: entier
Début
  pasFixe ← Max(a, b)
  petit ← Min(a, b)
  candidat ← pasFixe
  Tant que candidat mod petit <> 0 Faire
    candidat ← candidat + pasFixe
  Fin Tant que
  Retourner candidat
Fin

${pair}
  Écrire(PPCM(a, b))
Fin`;
const primeStop = `Fonction Compter(n: entier): booléen
var
  i, nb: entier
Début
  nb ← 0
  Pour i de 1 à n Faire
    Si n mod i = 0 Alors
      nb ← nb + 1
    Fin Si
  Fin Pour
  Retourner nb = 2
Fin

Fonction Premier(n: entier): booléen
var
  i: entier
Début
  i ← 2
  Tant que i < n et n mod i <> 0 Faire
    i ← i + 1
  Fin Tant que
  Retourner n > 1 et i = n
Fin

Algorithme Test
var
  n: entier
Début
  Lire(n)
  Écrire(Compter(n))
  Écrire(Premier(n))
Fin`;
const product = `Fonction Factorielle(n: entier): entier
var
  f, i: entier
Début
  f ← 1
  Pour i de 1 à n Faire
    f ← f * i
  Fin Pour
  Retourner f
Fin

Algorithme Produit
var
  n: entier
Début
  Lire(n)
  Écrire(Factorielle(n))
Fin`;
const factorTree = `Procédure FactPremier(@Fact: Tab ; @f: entier ; n: entier)
var
  i: entier
Début
  i ← 2
  f ← 0
  Tant que n > 1 Faire
    Si n mod i = 0 Alors
      Fact[f] ← i
      f ← f + 1
      n ← n div i
    Sinon
      i ← i + 1
    Fin Si
  Fin Tant que
Fin

Algorithme Decomposition
type
  Tab = Tableau de 10 entiers
var
  T: Tab
  n, f, j: entier
Début
  Lire(n)
  FactPremier(T, f, n)
  Pour j de 0 à f - 1 Faire
    Écrire(T[j])
  Fin Pour
Fin`;
const studentDate = `Algorithme Classe
type
  Date = Enregistrement
    jour: entier
    mois: chaîne
    annee: entier
  Fin Date
  Fiche = Enregistrement
    nom, prenom: chaîne
    sexe: caractère
    date_nais: Date
    moy: réel
  Fin Fiche
  Tab = Tableau de 30 Fiches
var
  T: Tab
  i, n: entier
Début
  Lire(n)
  Pour i de 0 à n - 1 Faire
    Lire(T[i].nom)
    Lire(T[i].prenom)
    Lire(T[i].sexe)
    Lire(T[i].date_nais.jour)
    Lire(T[i].date_nais.mois)
    Lire(T[i].date_nais.annee)
    Lire(T[i].moy)
  Fin Pour
  Pour i de 0 à n - 1 Faire
    Écrire(T[i].prenom, T[i].date_nais.annee, T[i].moy)
  Fin Pour
Fin`;
const gradeCount = `Procédure Lecture(@g: chaîne)
Début
  Répéter
    Lire(g)
  Jusqu'à g = "G1" ou g = "G2" ou g = "G3" ou g = "G4"
Fin

Procédure Remplir(@T: Tab ; @n: entier)
var
  i: entier
Début
  Répéter
    Lire(n)
  Jusqu'à n >= 4 et n <= 120
  Pour i de 0 à n - 1 Faire
    Lire(T[i].nom)
    Lecture(T[i].grade)
    Lire(T[i].code)
    Répéter
      Lire(T[i].am)
    Jusqu'à T[i].am = 'O' ou T[i].am = 'N'
  Fin Pour
Fin

Fonction Chercher(T: Tab ; n: entier ; g: chaîne): entier
var
  i, nb: entier
Début
  nb ← 0
  Pour i de 0 à n - 1 Faire
    Si T[i].grade = g Alors
      nb ← nb + 1
    Fin Si
  Fin Pour
  Retourner nb
Fin

Procédure Afficher(T: Tab ; n, nb: entier)
var
  i: entier
Début
  Pour i de 0 à n - 1 Faire
    Écrire(T[i].nom, T[i].grade, T[i].code, T[i].am)
  Fin Pour
  Écrire(nb)
  Écrire(ConvCh(nb * 100 / n) + "%")
Fin

Algorithme Gestion
type
  Fiche = Enregistrement
    nom: chaîne de 40 caractères
    grade: chaîne
    code: entier non signé
    am: caractère
  Fin Fiche
  Tab = Tableau de 120 Fiches
var
  T: Tab
  n, nb: entier
  g: chaîne
Début
  Remplir(T, n)
  Lecture(g)
  nb ← Chercher(T, n, g)
  Afficher(T, n, nb)
Fin`;

// Files are local to a run, so create the exercise fixture in the same program.
const notes = `Algorithme Recuperer
var
  fiche, ficheMoy: fichier texte
  ch: chaîne
  n, i, cp: entier
  T: Tableau de 30 réels
  s, moy: réel
Début
  Lire(n)
  Ouvrir("notes.txt", fiche, "w")
  Pour i de 0 à n - 1 Faire
    Lire(ch)
    Écrire_nl(fiche, ch)
  Fin Pour
  Fermer(fiche)
  Ouvrir("notes.txt", fiche, "r")`;
const readWhole = `${notes}
  Lire(fiche, ch)
  Fermer(fiche)
  Écrire(ch)
Fin`;
const averageFile = `${notes}
  i ← 0
  Tant que Non Fin_fichier(fiche) Faire
    Lire_ligne(fiche, ch)
    T[i] ← Valeur(ch)
    i ← i + 1
  Fin Tant que
  Fermer(fiche)
  s ← 0
  Pour cp de 0 à i - 1 Faire
    s ← s + T[cp]
  Fin Pour
  Si i > 0 Alors
    moy ← s / i
    Ouvrir("moyenne.txt", ficheMoy, "w")
    Écrire(ficheMoy, ConvCh(moy))
    Fermer(ficheMoy)
    Ouvrir("moyenne.txt", ficheMoy, "r")
    Lire(ficheMoy, ch)
    Fermer(ficheMoy)
    Écrire(ch)
  Fin Si
Fin`;
const countBoys = `Algorithme CarnetClasse
type
  Fiche = Enregistrement
    nom_prenom: chaîne
    sexe: caractère
    date_naissance: chaîne
    note1, note2, note3: réel
  Fin Fiche
  Carnet = Fichier de Fiches
var
  info: Fiche
  eleve: Carnet
  n, i, nbg: entier
Début
  Lire(n)
  Ouvrir("donnee_Eleve.dat", eleve, "wb")
  Pour i de 0 à n - 1 Faire
    Lire(info.nom_prenom)
    Lire(info.sexe)
    Lire(info.date_naissance)
    Lire(info.note1, info.note2, info.note3)
    Écrire(eleve, info)
  Fin Pour
  Fermer(eleve)
  Ouvrir("donnee_Eleve.dat", eleve, "rb")
  nbg ← 0
  Tant que Non Fin_fichier(eleve) Faire
    Lire(eleve, info)
    Écrire(info.nom_prenom, info.sexe, info.date_naissance)
    Écrire(info.note1, info.note2, info.note3)
    Si info.sexe = 'G' Alors
      nbg ← nbg + 1
    Fin Si
  Fin Tant que
  Fermer(eleve)
  Écrire(nbg)
Fin`;
const numbers = (seek: boolean) => `Algorithme FichePositif
type
  F_Entiers = Fichier de entier
var
  nombre: F_Entiers
${seek ? "  v, p: entier\n" : ""}Début
  Ouvrir("Nombres.FCH", nombre, "wb")`;
const positiveFile = `Procédure Saisir(@f: F_Entiers)
var
  v: entier
Début
  Lire(v)
  Tant que v >= 0 Faire
    Écrire(f, v)
    Lire(v)
  Fin Tant que
Fin

Procédure Afficher(@f: F_Entiers)
var
  v: entier
Début
  Tant que Non Fin_fichier(f) Faire
    Lire(f, v)
    Écrire(v)
  Fin Tant que
Fin

${numbers(false)}
  Saisir(nombre)
  Fermer(nombre)
  Ouvrir("Nombres.FCH", nombre, "rb")
  Afficher(nombre)
  Fermer(nombre)
Fin`;
const seekFile = `${numbers(true)}
  Écrire(nombre, 8)
  Écrire(nombre, 0)
  Fermer(nombre)
  Ouvrir("Nombres.FCH", nombre, "ab")
  Écrire(nombre, 13)
  Écrire(nombre, 4)
  Fermer(nombre)
  Ouvrir("Nombres.FCH", nombre, "rb")
  Lire(p)
  Pointer(nombre, p)
  Écrire(Taille_fichier(nombre))
  Si Non Fin_fichier(nombre) Alors
    Lire(nombre, v)
    Écrire(v)
  Sinon
    Écrire("Fin")
  Fin Si
  Fermer(nombre)
Fin`;

export const programs = {
  ...bacPrograms,
  ...facPrograms,
  euclidCode,
  multiples,
  primeStop,
  product,
  factorTree,
  studentDate,
  gradeCount,
  readWhole,
  averageFile,
  countBoys,
  positiveFile,
  seekFile,
};
export type ExampleId = keyof typeof programs;
export function hasExample(id: string): id is ExampleId {
  return Object.hasOwn(programs, id);
}
export function lessonRequest(id: ExampleId, input: string): RunRequest {
  if (Object.hasOwn(facPrograms, id)) return { source: programs[id], input };
  const { source, rows } = splitDeclarations(programs[id]);
  return { source, declarations: rows, input };
}
