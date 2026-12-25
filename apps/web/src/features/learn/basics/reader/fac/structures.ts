import { topic, trace } from "../topic.js";
import { skill, unit, assessment } from "../practice.js";
import { code, flow, same } from "../model.js";
import { v2, frame } from "./v2.js";
import { records as a } from "../../fac/data.js";
const facProduct = unit(
  ["Declare a product", "Déclarer un produit"],
  [
    "How can a name and two numbers describe one product?",
    "Comment un nom et deux nombres décrivent-ils un produit ?",
  ],
  skill(
    ["Choose fields by type", "Choisir les champs selon leur type"],
    [
      "A product has one name, a price and a quantity. Give this group a type name. Each variable of that type has its own fields.",
      "Un produit possède un nom, un prix et une quantité. Donne un nom de type à ce groupe. Chaque variable de ce type possède ses propres champs.",
    ],
    [
      code(
        "Types Produit = Structure\n    nom : Chaine\n    prix : Réel\n    stock : Entier\nFin Structure\nVar p : Produit",
      ),
    ],
    ["Follow the order of Lire.", "Suis l’ordre de Lire."],
    ["Look at the field after the dot.", "Observe le champ après le point."],
    trace(
      [
        "Read the values in the given order. Give the unit price and quantity in stock.",
        "Lis les valeurs dans l’ordre indiqué. Donne le prix unitaire et la quantité en stock.",
      ],
      ["p.prix", "p.stock"],
      [
        ["Lire(p.nom)\nLire(p.prix)\nLire(p.stock)\nStylo 2 14", 2, 14],
        ["Lire(p.stock)\nLire(p.nom)\nLire(p.prix)\n8 Livre 9", 9, 8],
        ["Lire(p.prix)\nLire(p.stock)\nLire(p.nom)\n12 6 Sac", 12, 6],
        ["Lire(p.nom)\nLire(p.stock)\nLire(p.prix)\nGomme 30 1", 1, 30],
      ],
      [
        "Each destination selects exactly one field.",
        "Chaque destination sélectionne exactement un champ.",
      ],
    ),
  ),
  skill(
    ["Update one field", "Modifier un champ"],
    [
      "Selling an item reduces stock. The price stays fixed. Multiplying price by the new quantity gives the remaining value.",
      "Une vente réduit le stock. Le prix reste fixe. Multiplier le prix par la nouvelle quantité donne la valeur restante.",
    ],
    [code("p.stock ← p.stock-vente\nÉcrire(p.prix*p.stock)")],
    ["Subtract the sale first.", "Soustrais d’abord la vente."],
    ["Use the remaining stock.", "Utilise le stock restant."],
    trace(
      [
        "Given price, stock and quantity sold, give the remaining stock and its value.",
        "Avec le prix, le stock et la quantité vendue, donne le stock restant et sa valeur.",
      ],
      ["p.stock", ["Value", "Valeur"]],
      [
        ["3 12 4", 8, 24],
        ["5 7 7", 0, 0],
        ["8 10 2", 8, 64],
        ["2 15 0", 15, 30],
      ],
      [
        "Only stock is assigned a new value.",
        "Seul le stock reçoit une nouvelle valeur.",
      ],
    ),
  ),
);
const facCopy = topic(
  a.facCopy,
  [code("q ← p\nq.stock ← q.stock+1")],
  ["Copy the current value.", "Copie la valeur actuelle."],
  [
    "Follow the destination of each arrow.",
    "Suis la destination de chaque flèche.",
  ],
  trace(
    [
      "After copying p to q and making the change shown, give both stock values.",
      "Après la copie de p dans q et le changement indiqué, donne les deux stocks.",
    ],
    ["p.stock", "q.stock"],
    [
      ["p.stock=5\nq ← p\np.stock ← 0", 0, 5],
      ["p.stock=2\nq ← p\nq.stock ← 9", 2, 9],
      ["p.stock=4\nq ← p\np.stock ← q.stock+2", 6, 4],
      ["p.stock=8\nq ← p\nq.stock ← p.stock-3", 8, 5],
    ],
    [
      "A copy preserves the fields as they were at assignment time.",
      "Une copie conserve les champs tels qu’ils étaient au moment de l’affectation.",
    ],
  ),
  skill(
    ["Compare complete records", "Comparer des structures entières"],
    [
      "For two products of the same type, equality requires agreement on every field. A price comparison alone ignores the name and quantity.",
      "Pour deux produits de même type, l’égalité exige l’accord de tous les champs. Comparer uniquement les prix ignore le nom et la quantité.",
    ],
    [code('q ← p\nq.nom ← "B"\nÉcrire(p=q)')],
    [
      "Compare the price column first.",
      "Compare la colonne des prix en premier.",
    ],
    ["Then check all three columns.", "Vérifie ensuite les trois colonnes."],
    trace(
      [
        "Each row contains name, price and stock. Give 1 for true or 0 for false for each comparison.",
        "Chaque ligne contient nom, prix et stock. Donne 1 pour vrai ou 0 pour faux pour chaque comparaison.",
      ],
      ["p.prix=q.prix", "p=q"],
      [
        ["A 2 3\nB 2 3", 1, 0],
        ["C 4 2\nC 4 2", 1, 1],
        ["D 1 7\nD 1 8", 1, 0],
        ["E 5 1\nE 6 1", 0, 0],
      ],
      [
        "A single differing field makes equality false.",
        "Un seul champ différent rend l’égalité fausse.",
      ],
    ),
  ),
);
const facComplex = topic(
  a.facComplex,
  [code("s.re ← x.re+y.re\ns.im ← x.im+y.im")],
  ["Read each pair as (re,im).", "Lis chaque couple comme (re,im)."],
  ["Keep signs when adding.", "Garde les signes dans l’addition."],
  trace(
    [
      "Give the two fields of the sum of these complex numbers.",
      "Donne les deux champs de la somme de ces complexes.",
    ],
    ["s.re", "s.im"],
    [
      ["(2,3) + (4,-2)", 6, 1],
      ["(0,-1) + (1,1)", 1, 0],
      ["(-2,5) + (2,4)", 0, 9],
      ["(3,-4) + (-5,3)", -2, -1],
    ],
    [
      "Add coefficients of the same kind.",
      "Additionne les coefficients de même nature.",
    ],
  ),
  skill(
    ["Multiply by a fixed complex number", "Multiplier par un complexe fixé"],
    [
      "Distribute each term. For (a+bi)(2+3i) the real part is 2a−3b because the last term contains i squared.",
      "Distribue chaque terme. Pour (a+bi)(2+3i) la partie réelle vaut 2a−3b car le dernier terme contient i au carré.",
    ],
    [code("z.re ← 2*x.re-3*x.im\nz.im ← 3*x.re+2*x.im")],
    [
      "Identify the coefficients of the fixed factor.",
      "Identifie les coefficients du facteur fixe.",
    ],
    [
      "Subtract the product of the imaginary coefficients.",
      "Soustrais le produit des coefficients imaginaires.",
    ],
    (v) => {
      const a = v + 1,
        b = 4 - v;
      return v2(
        "←",
        [
          `Assign to z.re the real part of x multiplied by (${a}+${b}i).`,
          `Affecte à z.re la partie réelle du produit de x par (${a}+${b}i).`,
        ],
        frame(
          "Types Complexe = Structure\n    re,im : Entier\nFin Structure\nVar x,z : Complexe",
          "Lire(x.re,x.im)\n□\nÉcrire(z.re)",
        ),
        `z.re ← ${a}*x.re-${b}*x.im`,
        [
          ["1\n0", String(a)],
          ["0\n1", String(-b)],
          ["2\n-3", String(2 * a + 3 * b)],
        ],
        [
          "The cross terms belong to z.im.",
          "Les termes croisés appartiennent à z.im.",
        ],
      );
    },
  ),
);
const facPayroll = unit(
  ["Fill a personnel table", "Remplir un tableau du personnel"],
  [
    "How do we keep an employee’s details together?",
    "Comment regrouper les données d’un employé ?",
  ],
  skill(
    ["Select a record before a field", "Choisir la structure avant le champ"],
    [
      "Use a one-based array of employees. The row index selects one employee. A staff number stored inside a record need not equal that index.",
      "Utilise un tableau d’employés à partir de 1. L’indice de ligne choisit un employé. Le matricule stocké dans la structure peut différer de cet indice.",
    ],
    [
      code(
        "Pour i de 1 à n Faire\n    Lire(T[i].mat)\n    Lire(T[i].nom)\n    Lire(T[i].sal)\nFinPour",
      ),
    ],
    ["Count rows from one.", "Numérote les lignes à partir de un."],
    ["The last column is salary.", "La dernière colonne donne le salaire."],
    trace(
      [
        "Rows hold staff number, name and salary. Read the requested row i and give both numbers.",
        "Chaque ligne contient matricule, nom et salaire. Lis la ligne i demandée et donne les deux nombres.",
      ],
      ["T[i].mat", "T[i].sal"],
      [
        ["i=2\n17 Lina 550\n42 Hedi 610", 42, 610],
        ["i=1\n30 Nada 700\n11 Amal 540", 30, 700],
        ["i=3\n3 Ali 500\n9 Aya 610\n2 Sami 490", 2, 490],
        ["i=2\n8 Rim 600\n1 Sana 720\n2 Hela 750", 1, 720],
      ],
      [
        "The row position is independent of the staff number.",
        "Le rang est indépendant du matricule.",
      ],
    ),
  ),
  skill(
    ["Pass the table to a procedure", "Passer le tableau à une procédure"],
    [
      "Remplir must change the caller’s table. Declare T with Var. Limit the loop to the n occupied rows even if the capacity is fifty.",
      "Remplir doit modifier le tableau de l’appelant. Déclare T avec Var. Limite la boucle aux n lignes occupées même si la capacité vaut cinquante.",
    ],
    [
      code(
        "Procédure Remplir(Var T : Tab, n : Entier)\nVar i : Entier\nDébut\n    Pour i de 1 à n Faire\n        Lire(T[i].nom)\n        Lire(T[i].sal)\n    FinPour\nFin",
      ),
    ],
    ["Read two values per row.", "Lis deux valeurs par ligne."],
    [
      "Only Var writes back to the caller.",
      "Seul Var modifie le tableau de l’appelant.",
    ],
    trace(
      [
        "A procedure reads name and salary for n rows into T. Give the number of values read and rows written back to the caller.",
        "Une procédure lit nom et salaire pour n lignes de T. Donne le nombre de valeurs lues et de lignes écrites chez l’appelant.",
      ],
      [
        ["Values", "Valeurs"],
        ["Rows", "Lignes"],
      ],
      [
        ["n=3   Var T : Tab", 6, 3],
        ["n=4   T : Tab", 8, 0],
        ["n=1   T : Tab", 2, 0],
        ["n=5   Var T : Tab", 10, 5],
      ],
      [
        "A value parameter receives its own array copy.",
        "Un paramètre par valeur reçoit une copie du tableau.",
      ],
    ),
  ),
);
const facStaff = topic(
  a.facStaff,
  [
    code(
      "Si (T[i].sal >= 500) et (T[i].sal < 700) Alors\n    Compter ← Compter+1\nFinSi",
    ),
  ],
  ["Include 500.", "Inclus 500."],
  ["Exclude 700.", "Exclus 700."],
  trace(
    [
      "Count salaries in [500,700) and those outside it.",
      "Compte les salaires dans [500,700[ et ceux en dehors.",
    ],
    [
      ["Inside", "Dedans"],
      ["Outside", "Dehors"],
    ],
    [
      ["499 500 700", 1, 2],
      ["600 699 701", 2, 1],
      ["700 800 499", 0, 3],
      ["501 650 500", 3, 0],
    ],
    [
      "The lower bound is included and the upper bound excluded.",
      "La borne inférieure est incluse et la borne supérieure exclue.",
    ],
  ),
  skill(
    ["Trace the function result", "Suivre le résultat de la fonction"],
    [
      "Compter starts at zero before the loop. Each accepted row adds one, even when several employees have the same salary.",
      "Compter démarre à zéro avant la boucle. Chaque ligne retenue ajoute un, même si plusieurs employés ont le même salaire.",
    ],
    [flow(same("500, 500, 720"), same("0 → 1 → 2 → 2"))],
    ["Stop briefly after row two.", "Fais une pause après la deuxième ligne."],
    ["Continue with the same counter.", "Poursuis avec le même compteur."],
    trace(
      [
        "Count salaries with 500 ≤ sal < 700. Give Compter after two rows and after all four.",
        "Compte les salaires vérifiant 500 ≤ sal < 700. Donne Compter après deux lignes puis après les quatre.",
      ],
      ["i=2", "i=4"],
      [
        ["500 700 510 510", 1, 3],
        ["490 480 600 700", 0, 1],
        ["650 650 699 500", 2, 4],
        ["700 699 499 800", 1, 1],
      ],
      [
        "Repeated salaries belong to distinct employees.",
        "Les salaires identiques appartiennent à des employés distincts.",
      ],
    ),
  ),
);
const topics = { facProduct, facCopy, facComplex, facPayroll, facStaff };
export const book = { ...topics, facRecordsReview: assessment(topics) };
