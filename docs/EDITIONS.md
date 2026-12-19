# Lycée and Faculté

The playground remembers the last edition in the browser. Switching editions moves declarations between tables and the source editor. Check string indices when switching. The toggle leaves expressions and input as written.

## V1 · Lycée

Enter the program in the editor and the declarations in the tables.

```algo
Algorithme Somme
Début
    s ← 0
    Pour i de 0 à N - 1 faire
        Lire(t[i])
        s ← s + t[i]
    Fin pour
    Écrire(s)
Fin
```

**TDNT** holds new types.

| Type name | Definition           |
| --------- | -------------------- |
| Tab       | Tableau de N entiers |

**TDO** holds objects and their types or roles.

| Object | Type / nature         |
| ------ | --------------------- |
| N      | Constante de valeur 3 |
| t      | Tab                   |
| i, s   | entier                |

With one input per line, the values 4, 7 and 2 produce 13. A size can be a positive integer or a declared integer literal constant. `Tableau de 2 lignes et 3 colonnes d’entiers` uses indices `[0..1, 0..2]`. For a record, put its name in TDNT and its multiline definition from `Enregistrement` to `Fin` in the second cell. A closing name such as `Fin Fiche` must match the type.

Use the TDO scope selector for a function or procedure’s local declarations. Parameters stay in the module header. Rows marking an object as `fonction` or `procédure` refer to modules defined in the editor.

Strings start at index 0. A range test such as `5 ≤ n ≤ 100` is shorthand for two comparisons joined by `et` when the middle operand is a variable. Strings can be ordered by Unicode code point.

## V2 · Faculté

The default edition keeps inline declarations. The same loop above uses the following lines between the algorithm header and `Début`.

```algo
type
    Tab = tableau [0..2] de entier
const
    N: entier = 3
var
    t: Tab
    i, s: entier
```

Strings start at index 1. Explicit array bounds apply in both editions. Open arrays allocated with `allouer(p, n)` retain the bounds `1..n` in both.

In Faculté, place declarations under `Const`, `Types` (or `Type`) and `Var`. A previously declared integer literal constant can supply an array bound. Functions and procedures can go between the declarations and the main `Début`. Parameters and local declarations shadow the main program’s names. Assigning to a function’s own name updates its result and execution continues. Use `Retourner` for immediate exit.

```algo
Algorithme Exemple
Const n = 3
Types Ligne = Tableau[1..n] de Entier
Var t : Ligne
Fonction Somme(a : Ligne) : Entier
Var i : Entier
Début
    Somme ← 0
    Pour i De 1 à n Faire
        Somme ← Somme + a[i]
    FinPour
Fin
Début
    Lire(t[1], t[2], t[3])
    Écrire(Somme(t))
Fin
```

`Pour` also accepts character counters and the step spelling `Par Pas De`. Use `#` for inequality, `XOR` for exclusive or and `Concat` to join text. `Struct … FinStruct` and `Structure … Fin Structure` define records. `Libérer(p)` releases an allocated cell and sets p to Nil. Trying to dereference or release a stale alias raises an error.

## Shared syntax and operations

Use `←` or `<-`, `≠` or `<>`, `≤` or `<=`, and `≥` or `>=`. The lexer accepts brace comments and compact keywords such as `FinSi`, `FinPour` and `TantQue`. Use `@` or `var` for reference parameters. For example, `Procédure Ajouter(@n: entier ; x: entier)` can modify the caller’s variable. Both `chaîne de 40 caractères` and `entier non signé` enforce their limits when values are written.

Built-in names ignore accents and case. A user-defined module takes precedence over a built-in of the same name.

| Operation                                  | Meaning                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `Ent(x)`, `Arrondi(x)`                     | Truncate toward zero or round to the nearest integer, with ties toward positive infinity.                     |
| `Abs(x)`, `RacineCarré(x)`                 | Absolute value or square root of a nonnegative number.                                                        |
| `Aléa(a,b)`                                | Random integer between a and b inclusive.                                                                     |
| `Min(a,b)`, `Max(a,b)`, `Sin(x)`, `Cos(x)` | Numeric extrema and trigonometric functions in radians.                                                       |
| `Ord(c)`, `Chr(n)`                         | Convert between a character and its Unicode code point, including ASCII.                                      |
| `Long(ch)`, `Majus(ch)`                    | Character count and uppercase text.                                                                           |
| `Pos(part,ch)`                             | First zero-based offset or −1 when absent.                                                                    |
| `Sous_chaine(ch,d,f)`, `Effacer(ch,d,f)`   | Return a slice or remove it from a writable variable. Both use zero-based offsets and exclude f.              |
| `ConvCh(x)`, `EstNum(ch)`, `Valeur(ch)`    | Format a number, test numeric text, or parse it. Assigning a fractional result to an integer raises an error. |
| `Asc(c)`, `Car(n)`, `Pred(c)`, `Succ(c)`   | Get a code, convert it back, or move to the previous or next code.                                            |
| `Position(part,ch)`                        | First one-based position or 0 when absent.                                                                    |
| `Copy(ch,p,n)`, `Efface(ch,p,n)`           | Copy or remove up to n characters starting at position p, counting from 1.                                    |
| `Insert(part,ch,p)`                        | Insert before position p in ch. Use Long(ch)+1 to append.                                                     |
| `Convch(x,ch)`                             | Store the formatted number in ch.                                                                             |

String functions count Unicode code points. Their offsets are identical across editions. In Faculté, add 1 to a successful `Pos` result before using it as a string subscript.

## Files

Each run starts with an empty in-memory filesystem. Names are isolated from the computer’s files. Create files in the same run before reading them.

- Declare `fichier texte` or `fichier de T` for a typed data file.
- `Ouvrir("notes.txt", f, "w")` creates or replaces a file. Use `"a"` to append or `"r"` to read. Typed files use `"wb"`, `"ab"` and `"rb"`.
- `Écrire(f, value)` writes text or one typed item. `Écrire_nl(f, ch)` adds a newline to text.
- `Lire_ligne(f, ch)` reads one line without its terminator. `Lire(f, x)` reads the remaining text or one typed item.
- For an open data file, `Taille_fichier(f)` returns the number of records. In `rb` mode, `Pointer(f, p)` sets the next read position. Index 0 selects the first record and the size selects the end of the file.
- `Fin_fichier(f)` tests the read position. Call `Fermer(f)` before reopening the handle.

## Core and CLI

`splitDeclarations(source)` extracts editable rows. `assembleDeclarations(source, rows)` returns inline source, any table issue and a function mapping diagnostic spans to editor positions or table rows. Pass the assembled source to `compile(source, "school")` or `compile(source, "university")`. The CLI accepts inline declarations and defaults to Faculté. Use `npm run dev -- --school --run examples/positions.algo` for Lycée.
