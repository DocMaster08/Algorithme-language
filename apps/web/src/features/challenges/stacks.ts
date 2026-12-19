import { fac, program } from "./model.js";
export const stacks = [
  fac(
    "star",
    7,
    2,
    "Piles · 1",
    ["A mirror around a star", "Miroir autour d’une étoile"],
    [
      "Read a line of 1–100 characters. Using a stack, print Vrai if it is S followed by one * and the reverse of S, otherwise Faux. S can be empty. The reverse of ab2c is c2ba.",
      "Lis une ligne de 1 à 100 caractères. Avec une pile, affiche Vrai si elle contient S puis une seule étoile * puis le renversé de S, sinon Faux. S peut être vide. Le renversé de ab2c est c2ba.",
    ],
    [
      "Push until the first star. Match each following character with the top and pop it. Reject an extra star, a missing separator, an empty pop or leftover characters.",
      "Empile jusqu’à la première étoile. Compare chaque caractère suivant au sommet et dépile. Refuse une autre étoile, un séparateur absent, une pile vide en cours de lecture ou des caractères restants.",
    ],
    [
      ["ab2c*c2ba", "Vrai"],
      ["ab2c*b2ca", "Faux"],
      ["*", "Vrai"],
      ["ab", "Faux"],
      ["a**a", "Faux"],
      ["*x", "Faux"],
    ],
    program(
      "Star",
      `Var
  s : Chaine
  pile : Tableau[1..100] de Caractère
  h,i : Entier
  vu,ok : Booléen`,
      `Lire(s)
h ← 0
vu ← Faux
ok ← Vrai
Pour i De 1 à Long(s) Faire
  Si s[i]="*" Alors
    Si vu Alors
      ok ← Faux
    FinSi
    vu ← Vrai
  Sinon Si NON vu Alors
    h ← h+1
    pile[h] ← s[i]
  Sinon Si (h=0) OU (pile[h] # s[i]) Alors
    ok ← Faux
  Sinon
    h ← h-1
  FinSi
FinPour
Écrire(vu ET ok ET (h=0))`,
    ),
  ),
  fac(
    "stackWord",
    7,
    1,
    "Piles · 2",
    ["Palindrome on a stack", "Palindrome avec pile"],
    [
      "Read one word of 1–100 characters. Use a character stack to decide whether it is a palindrome. Print Vrai or Faux. Compare case exactly.",
      "Lis un mot de 1 à 100 caractères. Utilise une pile de caractères pour reconnaître un palindrome. Affiche Vrai ou Faux en respectant la casse.",
    ],
    [
      "After pushing the entire word, the top holds its last character. Pop once for each forward character. A mismatch proves the two directions differ.",
      "Après empilement du mot, le sommet contient sa dernière lettre. Dépile une fois par lettre lue dans le sens direct. Une différence suffit pour conclure.",
    ],
    [
      ["1991", "Vrai"],
      ["ETE", "Vrai"],
      ["Algo", "Faux"],
      ["Abba", "Faux"],
    ],
    program(
      "StackWord",
      `Var
  s : Chaine
  pile : Tableau[1..100] de Caractère
  i,h : Entier
  ok : Booléen`,
      `Lire(s)
h ← 0
Pour i De 1 à Long(s) Faire
  h ← h+1
  pile[h] ← s[i]
FinPour
ok ← Vrai
Pour i De 1 à Long(s) Faire
  Si pile[h] # s[i] Alors
    ok ← Faux
  FinSi
  h ← h-1
FinPour
Écrire(ok)`,
    ),
  ),
  fac(
    "cursor",
    7,
    3,
    "Piles · 3a",
    ["Two-stack text editor", "Éditeur à deux piles"],
    [
      "Start empty. Read a single command stream ending in $ (at most 100 characters). Ordinary characters insert before the cursor. Use < and > to move, ! to delete the next character, ? followed by a letter to move after its next match (or to the end), ^ for line start and $ to stop. Ignore impossible moves. Print the final line with _ at the cursor.",
      "Pars d’une ligne vide. Lis une suite terminée par $ (100 caractères au plus). Les caractères ordinaires s’insèrent avant le curseur. Utilise < et > pour reculer et avancer, ! pour supprimer à droite, ? suivi d’une lettre pour aller après sa prochaine occurrence (ou à la fin), ^ pour revenir au début et $ pour terminer. Ignore les mouvements impossibles. Affiche la ligne avec _ à la position du curseur.",
    ],
    [
      "Keep the left side in reading order and the right side in reverse. The last character of each stack touches the cursor. Moving transfers a single top. Searching repeatedly moves right including the matched character.",
      "Garde la gauche dans l’ordre de lecture et la droite en sens inverse. Le sommet de chaque pile touche le curseur. Un mouvement transfère un sommet. La recherche avance jusqu’à inclure le caractère trouvé.",
    ],
    [
      ["abc<<X>!$", "aXb_"],
      ["abc^?b$", "ab_c"],
      ["abc^?z$", "abc_"],
      ["<!$", "_"],
      ["abc^!$", "_bc"],
    ],
    program(
      "Cursor",
      `Var
  s,g,d : Chaine
  i : Entier
Procédure Transfert(Var a,b : Chaine)
Début
  Si Long(a)>0 Alors
    b ← b+a[Long(a)]
    Efface(a,Long(a),1)
  FinSi
Fin`,
      `Lire(s)
g ← ""
d ← ""
i ← 1
TantQue s[i] # "$" Faire
  Selon s[i] Faire
    '<' : Transfert(g,d)
    '>' : Transfert(d,g)
    '!' :
      Si Long(d)>0 Alors
        Efface(d,Long(d),1)
      FinSi
    '^' :
      TantQue Long(g)>0 Faire
        Transfert(g,d)
      FinTQ
    '?' :
      i ← i+1
      TantQue (Long(d)>0) ET (d[Long(d)] # s[i]) Faire
        Transfert(d,g)
      FinTQ
      Transfert(d,g)
    Sinon : g ← g+s[i]
  FinSelon
  i ← i+1
FinTQ
g ← g+"_"
TantQue Long(d)>0 Faire
  Transfert(d,g)
FinTQ
Écrire(g)`,
    ),
  ),
  fac(
    "eraseKeys",
    7,
    2,
    "Piles · 3b",
    ["Backspace and clear", "Retour arrière et effacement"],
    [
      "Read a line ending in $. Each # erases the last remaining character if possible. Each % clears everything typed so far. Print the resulting text without $, or VIDE if empty.",
      "Lis une ligne terminée par $. Chaque # efface le dernier caractère restant si possible. Chaque % efface tout ce qui précède. Affiche le texte obtenu sans $ ou VIDE si la ligne est vide.",
    ],
    [
      "The current text behaves like a stack. Append ordinary characters, remove just the top on # and reset the entire stack on %.",
      "Le texte courant joue le rôle de pile. Ajoute les caractères ordinaires, retire seulement le sommet avec # et vide toute la pile avec %.",
    ],
    [
      ["Jem# m'euh%Je m'#euh## suit#s trop#mp&#é$", "Je me suis trompé"],
      ["##A#$", "VIDE"],
      ["ab%xy$", "xy"],
      ["a##z$", "z"],
    ],
    program(
      "EraseKeys",
      `Var
  s,g : Chaine
  i : Entier`,
      `Lire(s)
g ← ""
Pour i De 1 à Long(s)-1 Faire
  Selon s[i] Faire
    '#' :
      Si Long(g)>0 Alors
        Efface(g,Long(g),1)
      FinSi
    '%' : g ← ""
    Sinon : g ← g+s[i]
  FinSelon
FinPour
Si Long(g)=0 Alors
  Écrire("VIDE")
Sinon
  Écrire(g)
FinSi`,
    ),
  ),
  fac(
    "postfix",
    7,
    3,
    "Piles · 4a",
    ["Infix to postfix", "De l’infixé au postfixé"],
    [
      "Read a valid infix expression of up to 100 characters with unsigned integers, parentheses and binary + - * / operators (ASCII, no spaces). Convert to postfix with one space between tokens.",
      "Lis une expression infixée valide de 100 caractères au plus avec entiers naturels, parenthèses et opérateurs binaires + - * / en ASCII sans espaces. Affiche la forme postfixée avec une espace entre les éléments.",
    ],
    [
      "Read consecutive digits as one number. Send numbers directly to output. Before pushing an operator, pop operators of higher or equal priority. A closing parenthesis flushes only up to its opening partner.",
      "Regroupe les chiffres consécutifs en un nombre. Envoie les nombres à la sortie. Avant d’empiler un opérateur dépile ceux de priorité supérieure ou égale. Une parenthèse fermante vide la pile jusqu’à l’ouvrante associée.",
    ],
    [
      ["3*7+2*(22-18)", "3 7 * 2 22 18 - * +"],
      ["9-4-2", "9 4 - 2 -"],
      ["(12+3)/5", "12 3 + 5 /"],
      ["42", "42"],
    ],
    program(
      "Postfix",
      `Var
  s,res : Chaine
  p : Tableau[1..100] de Caractère
  h,i : Entier
Fonction Priorite(c : Caractère) : Entier
Début
  Si (c="*") OU (c="/") Alors
    Retourner 2
  FinSi
  Retourner 1
Fin
Procédure Sortir()
Début
  res ← res+" "+p[h]
  h ← h-1
Fin`,
      `Lire(s)
i ← 1
h ← 0
res ← ""
TantQue i<=Long(s) Faire
  Si EstNum(s[i]) Alors
    Si Long(res)>0 Alors
      res ← res+" "
    FinSi
    TantQue (i<=Long(s)) ET EstNum(s[i]) Faire
      res ← res+s[i]
      i ← i+1
    FinTQ
  Sinon
    Si s[i]=")" Alors
      TantQue p[h] # "(" Faire
        Sortir()
      FinTQ
      h ← h-1
    Sinon
      Si s[i] # "(" Alors
        TantQue (h>0) ET (p[h] # "(") ET (Priorite(p[h])>=Priorite(s[i])) Faire
          Sortir()
        FinTQ
      FinSi
      h ← h+1
      p[h] ← s[i]
    FinSi
    i ← i+1
  FinSi
FinTQ
TantQue h>0 Faire
  Sortir()
FinTQ
Écrire(res)`,
    ),
  ),
  fac(
    "evalPost",
    7,
    3,
    "Piles · 4b",
    ["Evaluate postfix", "Évaluer le postfixé"],
    [
      "Read a valid postfix expression (up to 100 tokens) of integers and binary + - * / separated by single spaces. Use a stack and print the value. All divisions are exact.",
      "Lis une expression postfixée valide (100 éléments au plus) avec entiers et opérateurs binaires + - * / séparés par une espace. Utilise une pile et affiche la valeur. Toutes les divisions sont exactes.",
    ],
    [
      "Read left to right and push numbers. For an operator pop the right operand first, then the left. Push the result. The final stack contains one value.",
      "Lis de gauche à droite et empile les nombres. Pour un opérateur dépile d’abord l’opérande droit puis le gauche. Empile le résultat. Il reste une valeur à la fin.",
    ],
    [
      ["3 7 * 2 22 18 - * +", "29"],
      ["15 3 /", "5"],
      ["2 8 -", "-6"],
      ["13", "13"],
    ],
    program(
      "EvalPost",
      `Var
  s,tok : Chaine
  pile : Tableau[1..100] de Réel
  h,i : Entier
  a,b : Réel`,
      `Lire(s)
h ← 0
tok ← ""
s ← s+" "
Pour i De 1 à Long(s) Faire
  Si s[i] # " " Alors
    tok ← tok+s[i]
  Sinon
    Si EstNum(tok) Alors
      h ← h+1
      pile[h] ← Valeur(tok)
    Sinon
      b ← pile[h]
      h ← h-1
      a ← pile[h]
      Selon tok Faire
        "+" : pile[h] ← a+b
        "-" : pile[h] ← a-b
        "*" : pile[h] ← a*b
        "/" : pile[h] ← a/b
      FinSelon
    FinSi
    tok ← ""
  FinSi
FinPour
Écrire(pile[1])`,
    ),
  ),
  fac(
    "evalPre",
    7,
    3,
    "Piles · 4c",
    ["Evaluate prefix", "Évaluer le préfixé"],
    [
      "Read a valid prefix expression (up to 100 tokens) of integers and binary + - * / separated by single spaces. Print the result using a stack. All divisions are exact.",
      "Lis une expression préfixée valide (100 éléments au plus) avec entiers et opérateurs binaires + - * / séparés par une espace. Affiche le résultat avec une pile. Toutes les divisions sont exactes.",
    ],
    [
      "Scan from right to left. Prepend digits to rebuild each number. This time the first value popped is the left operand. Subtraction and division reveal any reversal.",
      "Parcours de droite à gauche. Ajoute les chiffres en tête pour reconstruire chaque nombre. Cette fois le premier opérande dépilé est celui de gauche. La soustraction et la division révèlent une inversion.",
    ],
    [
      ["+ * 3 7 * 2 - 22 18", "29"],
      ["/ 15 3", "5"],
      ["- 2 8", "-6"],
      ["13", "13"],
    ],
    program(
      "EvalPre",
      `Var
  s,tok : Chaine
  pile : Tableau[1..100] de Réel
  h,i : Entier
  a,b : Réel`,
      `Lire(s)
h ← 0
tok ← ""
s ← " "+s
Pour i De Long(s) à 1 Pas -1 Faire
  Si s[i] # " " Alors
    tok ← s[i]+tok
  Sinon
    Si EstNum(tok) Alors
      h ← h+1
      pile[h] ← Valeur(tok)
    Sinon
      a ← pile[h]
      h ← h-1
      b ← pile[h]
      Selon tok Faire
        "+" : pile[h] ← a+b
        "-" : pile[h] ← a-b
        "*" : pile[h] ← a*b
        "/" : pile[h] ← a/b
      FinSelon
    FinSi
    tok ← ""
  FinSi
FinPour
Écrire(pile[1])`,
    ),
  ),
  fac(
    "ticketQueue",
    7,
    2,
    "",
    ["Ticket counter", "File au guichet"],
    [
      "Read n (1–100), then n commands. Positive integers join the queue. For 0 print and remove the oldest ticket or print VIDE for an empty queue. Print FIN then the number of waiting tickets.",
      "Lis n (1–100) puis n commandes. Les entiers positifs rejoignent la file. Pour 0 affiche et retire le plus ancien ticket ou affiche VIDE si la file est vide. Affiche FIN puis le nombre de tickets en attente.",
    ],
    [
      "Use a head index for the next removal and a tail index for the last insertion. At most n tickets arrive, so no shifting or wraparound is needed.",
      "Un indice de tête désigne le prochain retrait et un indice de fin le dernier ajout. Au plus n tickets arrivent, donc aucun décalage ni retour au début n’est nécessaire.",
    ],
    [
      ["5|9|3|0|4|0", "9|3|FIN|1"],
      ["3|0|2|0", "VIDE|2|FIN|0"],
      ["2|5|8", "FIN|2"],
    ],
    program(
      "TicketQueue",
      `Var
  t : Tableau[1..100] de Entier
  n,i,x,g,d : Entier`,
      `Lire(n)
g ← 1
d ← 0
Pour i De 1 à n Faire
  Lire(x)
  Si x>0 Alors
    d ← d+1
    t[d] ← x
  Sinon Si g<=d Alors
    Écrire(t[g])
    g ← g+1
  Sinon
    Écrire("VIDE")
  FinSi
FinPour
Écrire("FIN")
Écrire(d-g+1)`,
    ),
  ),
];
