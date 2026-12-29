# CLI examples

Build once with `npm run build` from the repository root. Run exactly one file per invocation. Without `--run` the CLI validates the file. Standard input supplies one value per line for `Lire`.

| Edition | Command                                                    | Expected output                 |
| ------- | ---------------------------------------------------------- | ------------------------------- |
| Faculté | `npm start -- --run examples/linked-list.algo`             | 10 then 20                      |
| Faculté | `echo 3 \| npm start -- --run examples/dynamic-array.algo` | 1, 4, 9 on separate lines       |
| Faculté | `npm start -- --run examples/complete-demo.algo`           | Positive result 6 then Ahmed 20 |
| Faculté | `npm start -- --run examples/lexer.algo`                   | Admis                           |
| Faculté | `npm start -- --run examples/lexer-demo.algo`              | Admis followed by Ahmed         |
| Faculté | `npm start -- --run examples/semantic-test.algo`           | Successful exit with no output  |
| Lycée   | `npm start -- --school --run examples/positions.algo`      | A Algo then Algoen Tunisie      |

The Lycée example uses a zero-based string index. Running it in Faculté mode produces a bounds error.

## Diagnostic fixtures

Each file in [invalid](invalid/) must fail with exit code 1. `empty.algo` lacks the termination expression, `example.algo` uses an invalid program header, and `test_comment.algo` assigns to undeclared variables. The [challenge definitions](challenges/) and [assistant examples](assistant/) are JSON for the web app.
