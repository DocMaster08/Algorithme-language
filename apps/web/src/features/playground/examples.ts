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
      title: "Sum & swap",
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
      title: "Reverse an array",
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
      title: "Matrix sum",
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
      title: "Factorial",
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
    { title: "Blank editor", filename: "routines.algo", input: "", source: "" },
  ];
}
