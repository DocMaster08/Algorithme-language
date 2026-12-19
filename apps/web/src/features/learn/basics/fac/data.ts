import { lesson, choose, enter, cells, pick } from "./activity.js";
const word = "TURBO PASCAL".split("");
word[5] = "␣";
export const strings = {
  facAscii: lesson(
    ["Codes and neighbours", "Codes et voisins"],
    [
      "How can you shift a letter by one place?",
      "Comment décaler une lettre d’un rang ?",
    ],
    [
      "Asc gives a character’s numeric code. Car performs the inverse. In the ASCII alphabet, uppercase letters occupy 65 to 90 and lowercase letters 97 to 122. Succ and Pred move by one code, even at the edge of the alphabet.",
      "Asc donne le code numérique d’un caractère. Car fait l’inverse. En ASCII, les majuscules occupent les codes 65 à 90, les minuscules 97 à 122. Succ et Pred avancent ou reculent d’un code, même au bord de l’alphabet.",
    ],
    [
      'Asc("b") is 98. Car(98 − 32) gives B. Subtract 32 only after checking the lowercase range.',
      'Asc("b") vaut 98. Car(98 − 32) donne B. Ne retire 32 qu’après avoir vérifié la plage des minuscules.',
    ],
    ["Decode a letter", "Décode une lettre"],
    [
      "Convert d to uppercase using its code, then move one place left.",
      "Transforme d en majuscule par son code puis recule d’un rang.",
    ],
    [
      enter(
        { code: 'Asc("d") = 100' },
        ["What is the code of D?", "Quel est le code de D ?"],
        68,
        ["Subtract 32.", "Retire 32."],
      ),
      choose(
        { code: "Pred(Car(68))" },
        ["Which character comes back?", "Quel caractère obtiens-tu ?"],
        ["E", "C", "c"],
        1,
      ),
    ],
    { code: 'Majus("d") = "D"\nSucc("C") = "D"' },
    [
      "Move from lowercase to uppercase before taking the predecessor.",
      "Passe de la minuscule à la majuscule avant de prendre le prédécesseur.",
    ],
    [
      "Pred moved from D to C. Succ reverses that step.",
      "Pred a reculé de D à C. Succ inverse ce pas.",
    ],
  ),
  facVowels: lesson(
    ["A loop over letters", "Une boucle sur les lettres"],
    [
      "How do you classify an entire alphabet?",
      "Comment classer tout un alphabet ?",
    ],
    [
      "A Caractère can serve as a loop counter. Pour advances its code by one. Convert each letter to uppercase for the test and use Position to look for it in AEIOUY. Here Y counts as a vowel. A zero result means absent.",
      "Un Caractère peut servir de compteur. Pour avance d’un code. Passe chaque lettre en majuscule pour le test et utilise Position pour la chercher dans AEIOUY. Ici Y compte comme voyelle. Un résultat nul signifie que la lettre est absente.",
    ],
    [
      'Position("E","AEIOUY") returns 2. Position("B","AEIOUY") returns 0.',
      'Position("E","AEIOUY") renvoie 2. Position("B","AEIOUY") renvoie 0.',
    ],
    ["Inspect the last three letters", "Examine les trois dernières lettres"],
    [
      "Follow the loop from x through z. Select the vowel and predict the position returned for the last letter.",
      "Suis la boucle de x à z. Sélectionne la voyelle et prévois la position renvoyée pour la dernière lettre.",
    ],
    [
      pick(
        { ...cells("c", ["x", "y", "z"]), code: 'Pour c De "x" à "z" Faire' },
        [
          "Which letter matches after Majus?",
          "Quelle lettre correspond après Majus ?",
        ],
        1,
        ["Use the six letters AEIOUY.", "Utilise les six lettres AEIOUY."],
      ),
      enter(
        { code: 'Position(Majus("z"),"AEIOUY")' },
        ["Which number means absent?", "Quel nombre signifie absent ?"],
        0,
        [
          "Positions start at 1. The missing marker comes just before it.",
          "Les positions débutent à 1. Le code d’absence vient juste avant.",
        ],
      ),
    ],
    { code: "x → 0\ny → 6\nz → 0" },
    [
      "Test uppercase X, Y and Z in order.",
      "Teste X, Y et Z en majuscules dans l’ordre.",
    ],
    [
      "The loop includes z. Only y passes the vowel test.",
      "La boucle inclut z. Seul y passe le test des voyelles.",
    ],
  ),
  facText: lesson(
    ["One-based strings", "Chaînes à partir de 1"],
    [
      "Where does a word start and how long is it?",
      "Où commence un mot et quelle est sa longueur ?",
    ],
    [
      "Chaine[20] reserves room for up to 20 characters. Long gives the current length. In V2 the first character is ch[1]. Position(fragment,ch) returns the first matching position or 0. Copy(ch,p,n) takes up to n characters starting at p. Count spaces too.",
      "Chaine[20] autorise jusqu’à 20 caractères. Long donne la longueur actuelle. En V2 le premier caractère est ch[1]. Position(fragment,ch) renvoie la première position trouvée ou 0. Copy(ch,p,n) extrait au plus n caractères à partir de p. Compte aussi les espaces.",
    ],
    [
      'In "BAC SI", Position("SI",ch) is 5 and Copy(ch,5,2) yields SI. Pos is a separate helper with offsets starting at zero.',
      'Dans "BAC SI", Position("SI",ch) vaut 5 et Copy(ch,5,2) donne SI. Pos est une autre fonction qui compte à partir de zéro.',
    ],
    ["Extract PASCAL", "Extrais PASCAL"],
    [
      "The symbol ␣ represents one space. Locate P, then supply the character count for Copy.",
      "Le symbole ␣ représente une espace. Repère P puis indique le nombre de caractères pour Copy.",
    ],
    [
      pick(cells("ch", word), ["Select ch[7].", "Sélectionne ch[7]."], 6, [
        "The space is at 6.",
        "L’espace occupe la position 6.",
      ]),
      enter(
        { ...cells("ch", word, [6, 7, 8, 9, 10, 11]), code: "Copy(ch,7,?)" },
        [
          "How many characters should be copied?",
          "Combien de caractères faut-il copier ?",
        ],
        6,
        ["Count from P to L inclusive.", "Compte de P à L inclus."],
      ),
    ],
    { code: 'Copy("TURBO PASCAL",7,6) = "PASCAL"' },
    [
      "The third argument is a count. The last index is 12.",
      "Le troisième argument est une quantité. Le dernier indice est 12.",
    ],
    [
      "Six characters occupy positions 7 through 12.",
      "Six caractères occupent les positions 7 à 12.",
    ],
  ),
  facEdit: lesson(
    ["Editing a string", "Modifier une chaîne"],
    [
      "Which operations change their destination?",
      "Quelles opérations modifient leur destination ?",
    ],
    [
      "Efface(ch,p,n) removes n characters starting at p. Insert(fragment,ch,p) puts text before the character at p. Convch(number,ch) writes digits into ch. These procedures change a variable. Copy and the concatenation operator + produce new strings.",
      "Efface(ch,p,n) supprime n caractères à partir de p. Insert(fragment,ch,p) place du texte avant le caractère en p. Convch(nombre,ch) écrit les chiffres dans ch. Ces procédures modifient une variable. Copy et la concaténation + produisent de nouvelles chaînes.",
    ],
    [
      'Starting with AC, Insert("B",ch,2) makes ABC. Efface(ch,2,1) restores AC.',
      'À partir de AC, Insert("B",ch,2) crée ABC. Efface(ch,2,1) redonne AC.',
    ],
    ["Repair a label", "Répare une étiquette"],
    [
      "Replace XX in AXXB with the digits of 12. Predict the intermediate text, then choose the insertion.",
      "Remplace XX dans AXXB par les chiffres de 12. Prévois le texte intermédiaire puis choisis l’insertion.",
    ],
    [
      choose(
        {
          ...cells("ch", ["A", "X", "X", "B"], [1, 2]),
          code: "Efface(ch,2,2)",
        },
        ["What remains in ch?", "Que reste-t-il dans ch ?"],
        ["AXB", "AB", "XX"],
        1,
      ),
      choose(
        { code: 'ch ← "AB"\nConvch(12,s)' },
        ["Which call builds A12B?", "Quel appel forme A12B ?"],
        ["Insert(ch,s,2)", "Insert(s,ch,3)", "Insert(s,ch,2)"],
        2,
      ),
    ],
    cells("ch", ["A", "1", "2", "B"], [1, 2]),
    [
      "The second argument of Insert is the string being edited. B is now at position 2.",
      "Le deuxième argument de Insert est la chaîne à modifier. B est maintenant en position 2.",
    ],
    [
      "After deletion, positions change. Inserting before B produces A12B.",
      "Après suppression, les positions changent. Insérer avant B produit A12B.",
    ],
  ),
};
export const records = {
  facCopy: lesson(
    ["Fields and copies", "Champs et copies"],
    [
      "Does assigning a record link the two variables?",
      "L’affectation d’une structure lie-t-elle les variables ?",
    ],
    [
      "A Structure groups fields that may have different types. The dot selects one field. Assignment copies all fields. Compare two records of the same type with = or #. One differing field is enough for inequality.",
      "Une Structure regroupe des champs de types éventuellement différents. Le point sélectionne un champ. L’affectation copie tous les champs. Compare deux structures de même type avec = ou #. Un seul champ différent suffit pour l’inégalité.",
    ],
    [
      "After q ← p, changing q.ville to Tunis leaves p.ville at Sfax. A field that holds a pointer copies the address.",
      "Après q ← p, changer q.ville en Tunis laisse p.ville à Sfax. Un champ pointeur copie l’adresse.",
    ],
    ["Move one resident", "Déménage un habitant"],
    [
      "Copy a complete address into q. Change only its street number and compare the two addresses.",
      "Copie une adresse complète dans q. Modifie seulement son numéro puis compare les deux adresses.",
    ],
    [
      enter(
        {
          sheet: {
            title: "p",
            fields: [
              ["ville", "Tunis"],
              ["num", "7"],
            ],
          },
          code: "q ← p\nq.num ← 12",
        },
        ["What is p.num now?", "Que vaut p.num maintenant ?"],
        7,
        ["The write targets q.", "L’écriture cible q."],
      ),
      choose(
        { code: "p.num = 7\nq.num = 12" },
        ["Which test is true?", "Quel test est vrai ?"],
        ["p = q", "p # q"],
        1,
      ),
    ],
    { code: "p → (Tunis, 7)\nq → (Tunis, 12)" },
    ["Follow the name before each dot.", "Suis le nom avant chaque point."],
    [
      "The city matches, but the numbers differ. The addresses are distinct.",
      "La ville est identique mais les numéros diffèrent. Les adresses sont distinctes.",
    ],
  ),
  facComplex: lesson(
    ["Complex numbers", "Nombres complexes"],
    [
      "How do two fields represent a product?",
      "Comment représenter un produit dans deux champs ?",
    ],
    [
      "Store a + bi as re = a and im = b. Addition works field by field. For multiplication expand (a + bi)(c + di). Since i² = −1, the real part is ac − bd and the imaginary coefficient is ad + bc. Write both into a fresh record.",
      "Stocke a + bi avec re = a et im = b. L’addition se fait champ par champ. Pour multiplier, développe (a + bi)(c + di). Comme i² = −1, la partie réelle vaut ac − bd et le coefficient imaginaire ad + bc. Écris les deux dans une nouvelle structure.",
    ],
    [
      "(1 + 2i)(3 + i) gives (3 − 2) + (1 + 6)i = 1 + 7i.",
      "Le produit (1 + 2i)(3 + i) donne (3 − 2) + (1 + 6)i = 1 + 7i.",
    ],
    ["Fill the product record", "Remplis la structure produit"],
    [
      "Multiply (2 + 3i) by (4 + i). Enter the two signed coefficients separately.",
      "Multiplie (2 + 3i) par (4 + i). Saisis les deux coefficients signés séparément.",
    ],
    [
      enter(
        { code: "z.re ← 2 * 4 - 3 * 1" },
        ["What is z.re?", "Que vaut z.re ?"],
        5,
        ["Subtract 3 from 8.", "Retire 3 de 8."],
      ),
      enter(
        {
          sheet: {
            title: "z",
            fields: [
              ["re", "5"],
              ["im", "?"],
            ],
          },
          code: "z.im ← 2 * 1 + 3 * 4",
        },
        ["What is z.im?", "Que vaut z.im ?"],
        14,
        ["Add 2 and 12.", "Additionne 2 et 12."],
      ),
    ],
    { code: "z = 5 + 14i" },
    [
      "The i² term changes sign. The two cross terms add.",
      "Le terme en i² change de signe. Les deux produits croisés s’ajoutent.",
    ],
    [
      "Both output fields depend on the original inputs. A separate result protects them.",
      "Les deux champs du résultat dépendent des entrées initiales. Un résultat séparé les préserve.",
    ],
  ),
  facStaff: lesson(
    ["Arrays of records", "Tableaux de structures"],
    [
      "How do you count salaries in a band?",
      "Comment compter les salaires d’une tranche ?",
    ],
    [
      "Define Employe with a name and a salary. In a Tableau of Employe, T[i] selects one person and .sal selects that person’s salary. Initialise Compter to zero, then add one for each matching row. The function result is available at Fin.",
      "Définis Employe avec un nom et un salaire. Dans un Tableau de Employe, T[i] sélectionne une personne et .sal son salaire. Initialise Compter à zéro puis ajoute un pour chaque ligne retenue. Le résultat de la fonction est disponible à Fin.",
    ],
    [
      "For the interval 500 ≤ s < 700, salaries 510 and 699 qualify. A salary of 710 is too high.",
      "Pour l’intervalle 500 ≤ s < 700, les salaires 510 et 699 conviennent. Un salaire de 710 est trop élevé.",
    ],
    ["Check the boundaries", "Vérifie les bornes"],
    [
      "Count salaries from 500 inclusive to 700 exclusive. Test each boundary before reporting the count.",
      "Compte les salaires de 500 inclus à 700 exclu. Teste chaque borne avant de donner le total.",
    ],
    [
      choose(
        { code: "T[1].sal = 500" },
        ["Does row 1 count?", "La ligne 1 compte-t-elle ?"],
        [
          ["Yes", "Oui"],
          ["No", "Non"],
        ],
        0,
      ),
      choose(
        { code: "T[4].sal = 700" },
        ["Does row 4 count?", "La ligne 4 compte-t-elle ?"],
        [
          ["Yes", "Oui"],
          ["No", "Non"],
        ],
        1,
      ),
      enter(
        cells("sal", [500, 480, 690, 700]),
        ["What does Compter return?", "Que renvoie Compter ?"],
        2,
        ["Include 500 and 690 only.", "Inclus seulement 500 et 690."],
      ),
    ],
    cells("sal", [500, 480, 690, 700], [0, 2]),
    [
      "Include the lower bound and exclude the upper one.",
      "Inclus la borne inférieure et exclus la borne supérieure.",
    ],
    [
      "Rows 1 and 3 add one each. The function finishes with 2.",
      "Les lignes 1 et 3 ajoutent chacune un. La fonction termine avec 2.",
    ],
  ),
};
