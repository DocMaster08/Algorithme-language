# Algo Language Specification (`SPEC.md`)

A French-keyword, procedural algorithmic programming language (no OOP/classes), designed for learning algorithms and running in both CLI and web playgrounds.

---

## 1. Lexical Rules

### 1.1 Character Encoding

- Source files use UTF-8.
- The lexer supports Unicode characters.
- Line endings may be LF (`\n`), CRLF (`\r\n`), or CR (`\r`).
- Line and column positions are 1-based.

### 1.2 Keywords

- Keywords are case-insensitive and accent-insensitive.
- Keyword matching uses Unicode normalization, accent removal,
  and case normalization.
- Accent removal applies only to keyword matching.
- Keywords are reserved and cannot be used as identifiers.

Examples:

- `DEBUT`, `debut`, `Début` are equivalent.
- `ÉCRIRE`, `ecrire` are equivalent.
- `JUSQU'À`, `jusqu'à`, `jusqu'a` are equivalent.

### 1.3 Identifiers

- Identifiers are case-insensitive but accent-sensitive.
- Identifiers are normalized to Unicode NFC before comparison.
- Identifier matching uses Unicode lowercase normalization.
- Accents must be preserved when comparing identifiers.
- Identifiers cannot use reserved keywords.

Identifier format:

- First character: Unicode letter or underscore.
- Subsequent characters: Unicode letters, Unicode digits,
  combining marks, or underscores.

Examples:

- `moyenne`, `Moyenne`, `MOYENNE` represent the same identifier.
- `élève` and `ÉLÈVE` represent the same identifier.
- `eleve` and `élève` are different identifiers.

### 1.4 Comments

Single-line comments:
`// comment`

Multiline comments:
`/* comment */`

- Comments are ignored by the parser.
- Multiline comments cannot be nested.
- Physical newlines inside comments are preserved for statement
  separation and source locations.

### 1.5 Whitespace and Statement Separators

- Spaces and tabs are ignored between tokens.
- Newlines separate statements outside parentheses and brackets.
- Semicolons (`;`) also separate statements.
- Blank lines are ignored.
- Multiple consecutive statement separators are equivalent to one.
- Newlines inside parentheses and brackets are treated as whitespace.
- A final newline is implicitly supplied at EOF when necessary
  to terminate the last source line.

### 1.6 Literals

Integer:

- One or more decimal digits (`0-9`).
- Leading zeros are allowed.
- No sign is included in the literal.

Real:

- One or more digits, followed by a decimal point,
  followed by one or more digits.
- Decimal separator is always `.`.
- Scientific notation is not supported in v0.1.

Boolean:

- `Vrai` and `Faux`, case-insensitive and accent-insensitive.

The reserved literal `nil` represents an empty pointer.

Character:

- Single-quoted.
- Must contain exactly one Unicode code point after escape decoding.

String:

- Double-quoted.
- May contain zero or more Unicode code points.

Supported escape sequences:

- `\n`: newline
- `\t`: tab
- `\r`: carriage return
- `\\`: backslash
- `\'`: single quote
- `\"`: double quote

Literal contents are decoded by the lexer.

### 1.7 Operators and Punctuation

Operators:

- Arithmetic: `+`, `-`, `*`, `/`, `^`, `div`, `mod`
- Comparison: `=`, `<>`, `!=`, `<`, `<=`, `>`, `>=`
- Logical: `et`, `ou`, `non`
- Assignment: `<-`

Punctuation:

- `(`, `)`
- `[`, `]`
- `,`
- `:`
- `.`
- `..`
- `;`

The lexer uses longest-match recognition for operators.
For example, `<=` is recognized as one token,
and `..` is recognized as one range token.

### 1.8 Source Locations

Every token contains:

- Its token type.
- Its original source lexeme.
- Its starting source position.
- Its ending source position.
- Its decoded literal value when applicable.

Positions are used for meaningful lexical, syntax,
semantic, and runtime error messages.

### 1.9 End of File

The lexer produces an explicit EOF token after the last source token.

## 2. Program Structure & Scoping

A file contains one main `Algorithme` block. Helper functions and procedures may precede or follow it.

```algo
fonction nom(p1: type1, var p2: type2): typeRetour
const ...
var ...
debut
    ...
fin

procedure nom(var T: tab, x, n: entier)
const ...
var ...
debut
    ...
fin

Algorithme exemple
type
    ...
const
    ...
var
    ...
debut
    ...
fin
```

- **Global `type` visibility:** Types declared in the main `Algorithme`'s `type` section are visible globally to `fonction` and `procedure` declarations anywhere in the file.
- **Section order:** `const` may precede or follow `type`. Both precede `var` and the body. Faculté also accepts modules before the main `debut`.
- **Local variables & shadowing:** Functions and procedures have their own local `const`/`var` scope; parameters are local to the function/procedure. In Faculté, unresolved names fall back to the main program’s values.

---

## 3. Type System (Static)

### Primitive Types

- `entier` (integer)
- `reel` (real / floating-point; `entier` automatically promotes to `reel` in mixed arithmetic like `5 + 2.5` or `5 / 2`)
- `booleen` (`Vrai` / `Faux`)
- `caractere` (single character, single-quoted: `'a'`)
- `chaine` (string, double-quoted: `"hello"`; the first character is `ch[1]` in Faculté and `ch[0]` in Lycée)

## 3.1 Numeric Semantics

### Integer (`entier`)

- Signed arbitrary-precision integers.
- No fixed-width overflow.
- Practical memory and execution limits still apply.

### Real (`reel`)

- IEEE 754 double-precision floating-point.
- Non-finite values (NaN and Infinity) are not valid Algo values.
- Operations producing non-finite results raise runtime arithmetic errors.
- Floating-point rounding follows IEEE 754.

### Arithmetic

- `+`, `-`, `*`: numeric operands.
- Two integer operands produce an integer.
- If either operand is real, integer operands are promoted to real.
- `/`: accepts numeric operands and always returns a real.
- `div`, `mod`: require two integer operands.
- Division, integer division and modulo by zero raise runtime errors.
- `^`: right-associative exponentiation.
- Two integer operands with a nonnegative integer exponent
  produce an integer.
- Otherwise, exponentiation produces a real.
- `0^0` is defined as 1.
- Zero raised to a negative exponent raises a runtime error.
- A negative base with a non-integer real exponent raises
  a runtime domain error.

### Euclidean Division

For integers a and b, b != 0:

a = b * q + r

where q = a div b and r = a mod b.

The remainder always satisfies:

0 <= r < abs(b)

### Numeric Comparisons

- Comparisons between integer and real values are supported.
- Mixed comparisons compare mathematical values without
  lossy integer-to-real conversion.
- Comparisons return booleen.

## 3.2 Type Compatibility

### Implicit Conversion

The only implicit conversion in v0.1 is:

entier -> reel

Real-to-integer conversion is not implicit.
Conversions between unrelated types are not implicit.

### Assignment

A value can be assigned when:

- Source and destination types are identical.
- Source is entier and destination is reel.
- Source is `nil` and destination is a pointer.

### Operators

- Arithmetic operators require numeric operands.
- Logical operators require booleen operands.
- Conditions require booleen.
- String/character concatenation uses +.
- All concatenations produce chaine.
- Comparison rules follow the primitive type categories.

### Function Arguments and Return Values

- By-value arguments follow assignment compatibility.
- Function return expressions follow assignment compatibility.
- Reference arguments require an assignable target
  with an exactly matching declared type.
- Reference parameters cannot bind to temporary expressions.

### Comparisons

- Equality operators (`=`, `<>`, `!=`) accept:
  - Values of the same primitive type.
  - Mixed `entier` and `reel` values.
  - Compatible pointers, by allocation identity, and pointer comparisons with `nil`.
  - Two `nil` values are equal.
- Ordered comparison operators (`<`, `<=`, `>`, `>=`) accept:
  - Numeric values, including mixed `entier` and `reel`.
  - Two `caractere` values.
- Character ordering follows Unicode code-point order.
- Booleans support equality comparisons only. Strings support lexicographic comparisons in both editions.
- Records of the same declared type compare by field values. Pointers compare by allocation identity. Arrays have no direct comparison operator.
- All comparison expressions return `booleen`.

### Composite Types

#### 3.3 Arrays (`tableau`)

- Arrays contain elements of a single declared type.
- Algo v0.1 supports one-dimensional and two-dimensional arrays.
- Fixed array bounds are integer literals. Open arrays obtain their bounds at allocation.
- Bounds are inclusive.
- Lower bounds may be negative, zero, or positive.
- Upper bounds must be greater than or equal to lower bounds.

Syntax:

`tableau [low..high] de <Type>`

`tableau [low1..high1, low2..high2] de <Type>`

Examples:

```algo
tableau [1..50] de entier
tableau [0..9] de reel
tableau [-5..5] de entier
tableau [1..10, 1..10] de reel
```

Array elements may be primitive values, pointers, or named records.

Array declarations cannot contain other array types as their element type.
Arrays can, however, be declared as record fields.

##### Indexing

- Array indices must be expressions of type `entier`.
- The number of indices must match the array dimensions.
- Indexing uses the declared inclusive bounds.
- Out-of-bounds access raises a runtime error.
- Array bounds are checked at runtime.

Examples:

```algo
T[1] <- 10
M[2, 3] <- 20
```

##### Initialization

- Array elements are individually uninitialized when declared. Pointer elements default to `nil`.
- Reading an uninitialized element raises a runtime error.
- Assigning an element initializes that element.
- Assigning an entire array copies all elements and their initialization states.

##### Compatibility

Array types use structural compatibility.

Two arrays are compatible if they have:

- The same number of dimensions.
- Identical lower and upper bounds for every dimension.
- Compatible element types.

Element types must match exactly, including nominal record identity.
There is no implicit conversion between array element types.

##### Assignment and Parameters

- Array assignment uses value semantics.
- Assigning an array creates an independent copy.
- Passing an array by value creates an independent copy.
- Passing an array with `var` provides access to the caller's original array.

#### 3.4 Records (`enregistrement` / `structure`)

- `enregistrement` and `structure` are equivalent keywords.
- Records are named composite types.
- Fields have individual names and declared types.
- Field names follow the identifier comparison rules.
- Duplicate fields within the same record are forbidden.
- Fields may use primitive types, named record types, or arrays.

Example:

```algo
type
    Date: enregistrement
        jour: entier
        mois: entier
        annee: entier
    fin enregistrement

    Etudiant: enregistrement
        nom: chaine
        naissance: Date
        notes: tableau [1..5] de reel
    fin enregistrement
```

##### Field Access

Fields are accessed using the dot operator.

```algo
e.nom
e.naissance.annee
```

Field access can be used for reading and assignment.

Accessing a nonexistent field raises a semantic error.

##### Type Compatibility

Records use nominal typing.

- Two separately declared record types are incompatible,
  even if their fields have identical names and types.
- Type aliases preserve the identity of their original type.
- Different record types cannot be assigned to each other.
- Field types are checked individually.

##### Initialization

- Record fields are individually uninitialized when a record is declared. Pointer fields default to `nil`.
- Reading an uninitialized field raises a runtime error.
- Assigning a field initializes that field.
- Assigning an entire record copies all fields and their initialization states.

##### Assignment and Parameters

- Record assignment uses value semantics.
- Assigning a record creates an independent copy.
- Passing a record by value creates an independent copy.
- Passing a record with `var` provides access to the caller's original record.

##### Recursive Records

All declared types in the global type section are available
when resolving type definitions.

A record may reference another declared record type even when
that type appears later in the type section.

A recursive record must use a pointer somewhere along every cycle in its
definition. A record cannot contain itself by value, directly or through other
records or arrays. A cycle through pointers and type aliases also needs a named
record in the cycle.

#### 3.5 Pointers (`^Type`)

- Declare a pointer as `p: ^Type`. New pointer variables start at `nil`.
  Multiple levels of indirection use repeated carets, as in `pp: ^^entier`.
- `allouer(p)` creates a fresh allocation of the pointed-to type. The target
  must be a writable pointer slot. It can be a variable, field, array element,
  or a dereference of a pointer to a pointer.
- `p^` reads or writes the allocation. Dereferencing `nil` raises a runtime
  error. A newly allocated primitive must be assigned before it is read.
- Pointer assignment and by-value arguments copy the reference. Aliases share
  the same allocation. A `var` pointer parameter can also rebind the caller's
  pointer slot. Constant pointer bindings cannot be rebound, while their
  pointees remain writable.
- An array or record copy copies its contents by value, with pointer fields and
  elements retaining their references. Two pointers have matching types when
  their pointee types match exactly. Numeric promotion does not apply to
  pointer types.
- Reassigning a pointer, including with another call to `allouer`, leaves other
  references to the original allocation valid. `Libérer(p)` invalidates all aliases and sets p to `nil`. Allocations are reclaimed when
  they are no longer reachable.

##### Runtime-sized arrays

- `p: ^tableau de Type` declares a pointer to an open one-dimensional array.
  `allouer(p, n)` evaluates the `entier` length once and creates an array with
  bounds `1..n`. Zero creates an empty array. A negative length raises a
  runtime error.
- Use `p^[i]` to access an element. Elements follow the same bounds and
  initialization rules as fixed arrays. Open and fixed array types are
  distinct. Two open arrays have matching types when their element types
  match exactly, regardless of allocated length.
- Whole-array assignment such as `p^ <- q^` between open arrays copies the
  contents and bounds into the destination allocation. Its existing aliases
  see the new contents. Reallocating with `allouer(p, n)` instead gives `p`
  a fresh allocation.
- A pointer to a fixed array, such as `p: ^tableau [-2..2] de entier`, takes
  no length argument in `allouer`.

### Constants

- Declared in `const` before `var`:
  ```algo
  const
      N: entier = 50
      PI: reel = 3.14
  ```

---

## 4. Operators & Precedence (Highest to Lowest)

| Precedence | Operators                                    | Associativity    | Notes                                                                           |
| :--------: | :------------------------------------------- | :--------------- | :------------------------------------------------------------------------------ |
|     1      | `(...)`, `f(...)`, `T[...]`, `r.champ`, `p^` | Left             | Grouping, calls, indexing, field access, dereference                            |
|     2      | `^`                                          | Right            | Exponentiation (`2^3^2 = 512`)                                                  |
|     3      | `-` (unary), `non`                           | Right            | Unary negation, logical NOT                                                     |
|     4      | `*`, `/`, `div`, `mod`                       | Left             | `/` returns `reel`; `div` & `mod` require `entier`                              |
|     5      | `+`, `-`                                     | Left             | Addition, subtraction, and string concatenation (`+` on `chaine` / `caractere`) |
|     6      | `=`, `<>`, `!=`, `<`, `<=`, `>`, `>=`        | Non-assoc / Left | Equality & relational                                                           |
|     7      | `et`                                         | Left             | Logical AND (short-circuiting)                                                  |
|     8      | `ou`                                         | Left             | Logical OR (short-circuiting)                                                   |

- Assignment `target <- expr` accepts writable variables, elements, fields,
  and dereferences.
- A caret followed by an expression operand is exponentiation, even when
  that operand begins with unary minus. Use `(p^) - 1` to subtract from a
  dereferenced value, or `(p^) a n` before the contextual `a` in a `pour` header.

---

## 5. Control Flow

1. **Conditional (`si` / `sinon si` / `sinon`):**
   ```algo
   si (cond1) alors
       ...
   sinon si (cond2) alors
       ...
   sinon
       ...
   fin si
   ```
2. **Switch (`selon`):**
   - Each branch can contain multiple statements (until the next case label, `sinon:`, or `fin selon`), and supports value lists (`1, 2:`) and inclusive ranges (`1..5:`, `'a'..'z':`).
   ```algo
   selon variable faire
       1, 2:
           ...
       3..5:
           ...
       sinon:
           ...
   fin selon
   ```
3. **Pre-test Loop (`tant que`):**
   ```algo
   tant que (cond) faire
       ...
   fin tant que
   ```
4. **Post-test Loop (`repeter ... jusqu'a`):**
   - Executes at least once; stops when `cond` becomes `Vrai`.
   ```algo
   repeter
       ...
   jusqu'a (cond)
   ```
5. **Counted Loop (`pour`):**
   - Inclusive bounds `[start..end]`, optional `pas <step>` (default `1`).

   ```algo
   pour i de 1 a n faire
       ...
   fin pour

   pour i de n a 1 pas -1 faire
       ...
   fin pour
   ```

   - The loop variable must be a previously declared,
     mutable variable of type `entier` or `caractere`.
   - Bounds match the counter type. A character counter accepts single-character literals. The step is an integer.
   - Bounds are inclusive.
   - The default step is `1`.
   - A positive step increments the loop variable.
   - A negative step decrements the loop variable.
   - A step of zero raises a runtime error.
   - If the step direction cannot reach the ending bound,
     the loop executes zero times.
   - Starting value, ending value, and step are evaluated once
     before the loop begins.

---

## 6. Functions, Procedures & Built-in I/O

See [Lycée and Faculté](EDITIONS.md) for the standard functions, procedures, declaration tables and virtual file operations.

- **Parameters:** Comma-separated groups (`var T: tab, x, n: entier`).
  - Default: pass-by-value.
  - `var`: pass-by-reference (mutates caller's variable/element).
- **Returning from a `fonction`:**
  - Both `nomFonction <- expr` and `retourner expr` are supported.
  - `retourner expr` exits immediately. In Faculté each call stores its own result. `nomFonction <- expr` updates that result and execution continues until `fin` or `retourner`. In Lycée assigning the function name exits immediately.
  - `procedure` does not return a value (calling it as a statement only; optional `retourner` with no value?).
- **I/O:**
  - `ecrire(arg1, arg2, ...)`: writes values separated by a single space and automatically appends a newline.
  - `lire(v1, v2, ...)`: reads values into assignable targets (`v1`, `T[i]`, `r.champ`); **all arguments in a single `lire(...)` call must share the same type**.

- Every function must return a compatible value on every
  possible execution path.
- A function must not reach its end without returning.
- A procedure may use `retourner` without an expression
  to exit early.
- A procedure cannot return a value.

### Contextual Keywords

- Most keywords are reserved and cannot be used as identifiers.
- Some language words may be contextual keywords.
- A contextual keyword is recognized as a keyword only in
  a specific grammatical position.
- Outside that position, it is treated as an ordinary identifier.
- Contextual keyword matching is case-insensitive
  and accent-insensitive.

In v0.1:

- `a` is a contextual keyword used between the starting
  and ending expressions of a `pour` loop.
- Outside a `pour` loop header, `a` is a valid identifier.
