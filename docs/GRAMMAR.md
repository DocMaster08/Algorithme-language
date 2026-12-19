# Algo Language Grammar (`GRAMMAR.md`)

Informal EBNF for the Algo language.
_(Note: keywords below are matched case-insensitively and accent-insensitively.)_

```ebnf
program        = { subprogram } main_algo { subprogram } ;

main_algo      = "algorithme" IDENT NEWLINE
                 [ const_section ]
                 [ type_section ]
                 [ const_section ]
                 [ var_section ]
                 { subprogram } (* Faculté *)
                 block ;

subprogram     = func_decl | proc_decl ;

func_decl      = "fonction" IDENT "(" [ param_list ] ")" ":" type_ref NEWLINE
                 [ const_section ]
                 [ var_section ]
                 block ;

proc_decl      = "procedure" IDENT "(" [ param_list ] ")" NEWLINE
                 [ const_section ]
                 [ var_section ]
                 block ;

param_list     = param_group { ( "," | ";" ) param_group } ;
param_group    = [ "var" | "@" ] IDENT { "," IDENT } ":" type_ref ;

type_section   = ( "type" | "types" ) [ NEWLINE ] { type_decl } ;
type_decl      = IDENT ( ":" | "=" ) type_def NEWLINE ;

type_def       = type_ref | record_type ;

const_section  = "const" [ NEWLINE ] { const_decl } ;
const_decl     = IDENT ( ":" type_ref "=" expr | "=" literal ) NEWLINE ;

var_section    = "var" [ NEWLINE ] { var_decl } ;
var_decl       = IDENT { "," IDENT } ":" type_ref NEWLINE ;

type_ref       = primitive_type | array_type | pointer_type | file_type | IDENT ;
file_type      = "fichier" ( "texte" | "de" type_ref ) ;
primitive_type = "entier" [ "non" "signe" ] | "reel" | "booleen" | "caractere"
               | "chaine" [ "de" [ INT ] "caracteres" | "[" signed_integer "]" ] ;

pointer_type = "^" ( type_ref | open_array_type ) ;
open_array_type = "tableau" "de" type_ref ;
array_type   = "tableau" "[" array_range { "," array_range } "]" "de" type_ref ;
array_range  = signed_integer ".." signed_integer ;
signed_integer = [ "-" ] ( INT | IDENT ) ; (* previously declared integer literal constant *)

record_type    = ( "enregistrement" | "structure" | "struct" ) NEWLINE
                 { var_decl }
                 "fin" [ "enregistrement" | "structure" | "struct" | IDENT ] ;

block          = "debut" NEWLINE { stmt } "fin" NEWLINE ;

stmt           = assign_stmt
               | call_stmt
               | if_stmt
               | selon_stmt
               | while_stmt
               | repeat_stmt
               | for_stmt
               | return_stmt
               | alloc_stmt
               | io_stmt ;

assign_stmt    = lvalue ( "<-" | "←" ) expr STMT_END ;
call_stmt      = IDENT "(" [ arg_list ] ")" STMT_END ;
return_stmt    = "retourner" [ expr ] STMT_END ;
alloc_stmt     = "allouer" "(" lvalue [ "," expr ] ")" STMT_END ;

if_stmt        = "si" expr "alors" NEWLINE { stmt }
                 { "sinon" "si" expr "alors" NEWLINE { stmt } }
                 [ "sinon" NEWLINE { stmt } ]
                 "fin" "si" STMT_END ;

selon_stmt     = "selon" expr "faire" NEWLINE
                 { case_branch }
                 [ "sinon" ":" { stmt } ]
                 "fin" "selon" STMT_END ;
case_branch    = case_item { "," case_item } ":" { stmt } ;
case_item      = expr [ ".." expr ] ;

while_stmt     = "tant" "que" expr "faire" NEWLINE { stmt } "fin" "tant" "que" STMT_END ;
repeat_stmt    = "repeter" NEWLINE { stmt } "jusqu'a" expr STMT_END ;
for_stmt       = "pour" IDENT "de" expr "a" expr [ ( "pas" | "par" "pas" "de" ) expr ] "faire" NEWLINE
                 { stmt } "fin" "pour" [ "(" IDENT ")" ] STMT_END ;

io_stmt = "ecrire" "(" [ arg_list ] ")" STMT_END
        | "lire" "(" lvalue { "," lvalue } ")" STMT_END ;

(* Expressions - Pratt precedence *)
expr           = or_expr ;
or_expr        = and_expr { ( "ou" | "xor" ) and_expr } ;
and_expr       = cmp_expr { "et" cmp_expr } ;
cmp_expr       = add_expr [ ( "=" | "<>" | "!=" | "#" | "<" | "<=" | ">" | ">=" ) add_expr ] ;
add_expr       = mul_expr { ( "+" | "-" | "concat" ) mul_expr } ;
mul_expr       = unary_expr { ( "*" | "/" | "div" | "mod" ) unary_expr } ;
unary_expr     = ( "-" | "non" ) unary_expr | pow_expr ;
pow_expr       = postfix_expr [ ( "^" | "**" | "↑" ) unary_expr ] ;
postfix_expr   = primary { index_suffix | field_suffix | call_suffix | deref_suffix } ;
index_suffix   = "[" arg_list "]" ;
field_suffix   = "." IDENT ;
call_suffix    = "(" [ arg_list ] ")" ;
deref_suffix   = "^" ;

literal        = INT | REAL | STRING | CHAR | "vrai" | "faux" ;
primary        = literal | "nil"
               | IDENT
               | "(" expr ")" ;

lvalue         = postfix_expr ; (* Identifier, index, field or dereference with a writable location. *)
arg_list       = expr { "," expr } ;

STMT_END       = NEWLINE | ";" [ NEWLINE ] ;
```

See [Lycée and Faculté](EDITIONS.md) for the table representation, compact keywords, Unicode operators and Lycée range tests.

In expressions, a caret followed by a token that can start a unary expression
is parsed as exponentiation. Otherwise it is a postfix dereference. Write
`(p^) - 1` for subtraction and `pour i de (p^) a n faire` when the contextual
`a` follows a dereference.
