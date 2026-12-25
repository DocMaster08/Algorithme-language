import { compile, parseSource, type Statement } from "@algo/core";
import type { Text } from "../../course.js";
import type { Question } from "./model.js";

export interface Issue {
  message: Text;
  field?: number;
  line?: number;
}
const fold = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ");
const error = (en: string, fr: string, line?: number): Issue => ({
  message: [en, fr],
  ...(line ? { line } : {}),
});
// Accept a French decimal comma in numeric fields only. Bit strings and digit
// groups must retain all their zeros.
function decimal(s: string) {
  return s
    .replace("−", "-")
    .replace(",", ".")
    .replace(/(\.\d*?)0+$/, "$1")
    .replace(/\.$/, "");
}
export function checkAnswer(q: Question, values: string[]): Issue | undefined {
  if (q.code) return checkCode(q, values[0] ?? "");
  for (const [field, expected] of q.answer.entries()) {
    const value = q.exactLine
      ? (values[field] ?? "")
      : (values[field]?.trim() ?? "");
    if (!value)
      return {
        field,
        message: [
          "Complete this answer before checking.",
          "Complète cette réponse avant de vérifier.",
        ],
      };
    if (q.choices) {
      if (value !== expected)
        return {
          field,
          message: q.choices[Number(value)]?.feedback ?? [
            "Choose one answer.",
            "Choisis une réponse.",
          ],
        };
    } else if (
      q.numericFields?.[field]
        ? decimal(value) !== expected
        : q.caseSensitive
          ? value !== expected
          : fold(value) !== fold(expected)
    ) {
      if (q.exactLine)
        return {
          field,
          message:
            value.trim().replace(/ +/g, " ") === expected
              ? [
                  "Use a single space between values with no leading or trailing space.",
                  "Mets une seule espace entre les valeurs, sans espace au début ni à la fin.",
                ]
              : [
                  "Keep the text inside quotes and calculate the unquoted expressions. Omit the quotes.",
                  "Recopie le texte entre guillemets et calcule les expressions sans guillemets. Retire les guillemets.",
                ],
        };
      const feedback = q.fieldFeedback?.[field] ?? q.fieldFeedback?.at(-1);
      if (feedback) return { field, message: feedback };
      const label = q.labels?.[field];
      if (q.trace && field > 0)
        return {
          field,
          message: [
            "At this row, start from " +
              q.answer[field - 1] +
              ". Apply only the operation on this line.",
            "À cette ligne, pars de " +
              q.answer[field - 1] +
              ". Applique uniquement l’opération de cette ligne.",
          ],
        };
      if (q.tdo && field === 0)
        return {
          field,
          message: [
            "Use the object name from the task, without a value or punctuation.",
            "Écris le nom de l’objet demandé, sans valeur ni ponctuation.",
          ],
        };
      if (q.tdo && expected.startsWith("Constante"))
        return {
          field,
          message: [
            "Use the full phrase Constante de valeur followed by the fixed number.",
            "Écris la mention complète Constante de valeur suivie du nombre fixé.",
          ],
        };
      if (
        ["Entier", "Réel", "Caractère", "Chaîne", "Booléen"].includes(expected)
      )
        return {
          field,
          message: [
            "Check the type for “" +
              label?.[0] +
              "”. Consider every possible value, then enter its French type name.",
            "Vérifie le type de « " +
              label?.[1] +
              " ». Considère toutes les valeurs possibles et écris le nom du type en français.",
          ],
        };

      if (expected.startsWith("Tableau de "))
        return {
          field,
          message: [
            "Use the TDO format Tableau de … entiers. Give the cell count, not the last index.",
            "Utilise la forme Tableau de … entiers dans le TDO. Indique le nombre de cases, pas le dernier indice.",
          ],
        };
      if (expected === "X")
        return {
          field,
          message: [
            "Check whether Écrire runs at all. Use X if it is skipped.",
            "Vérifie si Écrire s’exécute. Écris X si cette instruction est ignorée.",
          ],
        };
      if (expected === "nul")
        return {
          field,
          message: [
            "Zero is neither negative nor positive. Follow the final Sinon.",
            "Zéro n’est ni négatif ni positif. Suis le dernier Sinon.",
          ],
        };
      if (expected === "Vrai" || expected === "Faux")
        return {
          field,
          message: [
            "Recheck " +
              label?.[0] +
              ". Evaluate each condition and enter Vrai or Faux.",
            "Revois " +
              label?.[1] +
              ". Évalue chaque condition et écris Vrai ou Faux.",
          ],
        };
      return {
        field,
        message: [
          "Recheck “" +
            label?.[0] +
            "”. " +
            (q.caseSensitive
              ? "Use the exact characters without quotes."
              : "Work it out one operation at a time."),
          "Revois « " +
            label?.[1] +
            " ». " +
            (q.caseSensitive
              ? "Respecte les caractères exacts, sans guillemets."
              : "Refais le calcul opération par opération."),
        ],
      };
    }
  }
}
export function snippet(q: Question, text: string) {
  const kind = q.code;
  if (q.practice) {
    const [before, after] = q.practice.frame.split("□");
    return {
      source: before! + text + after!,
      offset: before!.split("\n").length - 1,
    };
  }
  if (kind === "skeleton") return { source: text, offset: 0 };
  const variable = q.variable;
  const vars = kind === "body" ? "quantite, total" : variable;
  const header = "Algorithme Exercice\nVar " + vars + ": Entier\nDébut\n";
  return { source: header + text + "\nFin", offset: 3 };
}
type Expression = Extract<Statement, { kind: "AssignmentStatement" }>["value"];
// Match the operation taught, allowing redundant parentheses and either order
// of commutative operands. No student code runs on the UI thread.
function expression(e: Expression): string {
  switch (e.kind) {
    case "GroupingExpression":
      return expression(e.expression);
    case "Identifier":
      return "var:" + e.normalizedName;
    case "IntegerLiteral":
      return "int:" + e.value;
    case "StringLiteral":
      return JSON.stringify(e.value);
    case "BinaryExpression": {
      const args = [expression(e.left), expression(e.right)];
      if (e.operator === "GREATER" || e.operator === "GREATER_EQUAL")
        return (
          e.operator.replace("GREATER", "LESS") +
          "(" +
          args.reverse().join(",") +
          ")"
        );
      if (["PLUS", "STAR", "EQUAL"].includes(e.operator)) args.sort();
      return e.operator + "(" + args.join(",") + ")";
    }
    default:
      return "unsupported";
  }
}
// The requested recurrence adds S(n-1) to the result. A mention inside
// a comment, an unrelated call or a discarded product does not establish it.
function addsPreviousSum(e: Expression): boolean {
  if (e.kind === "GroupingExpression") return addsPreviousSum(e.expression);
  if (e.kind === "BinaryExpression" && e.operator === "PLUS")
    return addsPreviousSum(e.left) || addsPreviousSum(e.right);
  return (
    e.kind === "CallExpression" &&
    expression(e.callee) === "var:s" &&
    e.arguments.length === 1 &&
    expression(e.arguments[0]!) === "MINUS(var:n,int:1)"
  );
}
function usesFact(e: Expression): boolean {
  if (e.kind === "GroupingExpression") return usesFact(e.expression);
  if (e.kind === "BinaryExpression")
    return usesFact(e.left) || usesFact(e.right);
  return (
    e.kind === "CallExpression" &&
    e.callee.kind === "Identifier" &&
    e.callee.normalizedName === "fact"
  );
}
function matches(a: Statement, b: Statement) {
  if (a.kind === "AssignmentStatement" && b.kind === a.kind)
    return (
      expression(a.target) === expression(b.target) &&
      expression(a.value) === expression(b.value)
    );
  if (a.kind === "ReadStatement" && b.kind === a.kind)
    return (
      a.targets.length === 1 &&
      expression(a.targets[0]!) === expression(b.targets[0]!)
    );
  if (a.kind === "WriteStatement" && b.kind === a.kind)
    return (
      a.arguments.length === b.arguments.length &&
      a.arguments.every(
        (arg, i) => expression(arg) === expression(b.arguments[i]!),
      )
    );
  return false;
}
function checkCode(q: Question, raw: string): Issue | undefined {
  const text = raw.trimEnd();
  if (!text.trim())
    return error(
      "Write your instructions in the editor first.",
      "Écris d’abord tes instructions dans l’éditeur.",
    );
  const independent = !!q.practice?.criteria;
  if (independent && text.length > 4000)
    return error(
      "Use at most 4000 characters.",
      "Limite ta réponse à 4000 caractères.",
    );
  if (!independent && text.length > 600)
    return error(
      "Keep this short exercise under 600 characters.",
      "Limite cet exercice à 600 caractères.",
    );
  if (
    q.code !== "skeleton" &&
    q.practice?.method !== "routine" &&
    q.practice?.method !== "declarations" &&
    /^\s*(algorithme|debut|début|var)\b/im.test(text)
  )
    return error(
      "The program frame is provided. Write only the requested instructions.",
      "La structure est fournie. Écris uniquement les instructions demandées.",
    );
  if (/^(?:set|updates|body)$/.test(q.code!)) {
    const lines = text.split("\n");
    const reversed = lines.findIndex((s) => /^\s*\d+\s*(?:←|<-)/.test(s));
    if (reversed >= 0)
      return error(
        "The arrow must point to a variable. Put its name on the left.",
        "La flèche doit pointer vers une variable. Écris son nom à gauche.",
        reversed + 1,
      );
    const equals = lines.findIndex((s) => /^\s*\w+\s*=/.test(s));
    if (equals >= 0)
      return error(
        "= compares values. Assign with ← or <- instead.",
        "Le signe = compare des valeurs. Utilise ← ou <- pour affecter.",
        equals + 1,
      );
  }
  const { source, offset } = snippet(q, text);
  const edition = q.practice?.edition ?? "school";
  const parsed = parseSource(source, edition);
  const checked = parsed.ok ? compile(source, edition) : parsed;
  if (!checked.ok) {
    const d = checked.diagnostic;
    const line = Math.min(
      text.split("\n").length,
      Math.max(1, d.span.start.line - offset),
    );
    return error(
      d.guidance?.en ?? d.message,
      d.guidance?.fr ?? d.message,
      line,
    );
  }
  if (!parsed.ok) throw Error("Invalid source");

  if (q.practice) {
    // Check only statements in the gap, not loops or calls in the supplied frame.
    // The worker separately checks the behaviour on multiple inputs.
    const { method } = q.practice;
    const last = offset + text.split("\n").length;
    function inserted(body: readonly Statement[]): Statement[] {
      const result: Statement[] = [];
      for (const s of body) {
        if (s.span.start.line > offset && s.span.start.line <= last)
          result.push(s);
        else if (
          s.kind === "ForStatement" ||
          s.kind === "WhileStatement" ||
          s.kind === "RepeatStatement"
        )
          result.push(...inserted(s.body));
        else if (s.kind === "IfStatement") {
          for (const branch of s.branches)
            result.push(...inserted(branch.body));
          if (s.elseBranch) result.push(...inserted(s.elseBranch));
        }
      }
      return result;
    }
    const statements = [parsed.value.main, ...parsed.value.subprograms].flatMap(
      (p) => inserted(p.body),
    );
    if (method === "routine") {
      if (
        !parsed.value.subprograms.some(
          (p) => p.span.start.line > offset && p.span.end.line <= last,
        )
      )
        return error(
          "Write the complete routine, including its header.",
          "Écris le module complet avec son en-tête.",
        );
      return;
    }
    if (method === "nested") {
      const loops = (body: readonly Statement[], depth = 0): boolean =>
        body.some((s) => {
          if (
            s.kind === "ForStatement" ||
            s.kind === "RepeatStatement" ||
            s.kind === "WhileStatement"
          )
            return depth > 0 || loops(s.body, depth + 1);
          if (s.kind === "IfStatement")
            return (
              s.branches.some((b) => loops(b.body, depth)) ||
              loops(s.elseBranch ?? [], depth)
            );
          return false;
        });
      if (!loops(statements))
        return error(
          "Place a second loop inside the first.",
          "Place une deuxième boucle dans la première.",
        );
      return;
    }
    if (method === "implementation" || method === "declarations") return;
    const s = statements[0];
    if (statements.length !== 1 || !s)
      return error(
        "Replace only the gap with one instruction or one complete loop.",
        "Remplace seulement les points de suspension par une instruction ou une boucle complète.",
      );
    if (method === "recursiveSum") {
      if (
        s.kind !== "AssignmentStatement" ||
        expression(s.target) !== "var:s" ||
        !addsPreviousSum(s.value)
      )
        return error(
          "Assign to S and add the result of S(n−1).",
          "Affecte le résultat à S en ajoutant la valeur de S(n−1).",
        );
    } else if (method === "writeThroughQ") {
      if (
        s.kind !== "AssignmentStatement" ||
        s.target.kind !== "DereferenceExpression" ||
        expression(s.target.pointer) !== "var:q"
      )
        return error(
          "Write through the alias. Put q^ on the left of the assignment.",
          "Écris via l’alias. Place q^ à gauche de l’affectation.",
        );
    } else if (method === "Fact") {
      if (s.kind !== "ReturnStatement" || !s.value || !usesFact(s.value))
        return error(
          "Use Retourner with a call to Fact.",
          "Utilise Retourner avec un appel à Fact.",
        );
    } else if (method === "Partager") {
      if (
        s.kind !== "CallStatement" ||
        s.call.callee.kind !== "Identifier" ||
        s.call.callee.normalizedName !== "partager"
      )
        return error(
          "Call Partager with the input and both result variables.",
          "Appelle Partager avec la donnée et les deux variables de résultat.",
        );
    } else if (
      s.kind !==
      (
        {
          Si: "IfStatement",
          Écrire: "WriteStatement",
          Pour: "ForStatement",
          "Tant que": "WhileStatement",
          Répéter: "RepeatStatement",
          Retourner: "ReturnStatement",
          "←": "AssignmentStatement",
        } as const
      )[method]
    ) {
      return error(
        "Use the requested instruction: " + method + ".",
        "Utilise l’instruction demandée : " + method + ".",
      );
    }
    return;
  }
  const reference = parseSource(snippet(q, q.answer[0]!).source, "school");
  if (!reference.ok) throw Error("Invalid exercise reference");
  const { main, subprograms } = parsed.value;
  if (
    subprograms.length ||
    main.types.length ||
    main.constants.length ||
    main.variables.length !== reference.value.main.variables.length
  )
    return error(
      "Leave out additional declarations and routines.",
      "N’ajoute aucune déclaration ni aucun module.",
    );
  if (
    q.code === "skeleton" &&
    main.name.normalizedName !== reference.value.main.name.normalizedName
  )
    return error(
      "Check the algorithm name in the task.",
      "Vérifie le nom demandé pour l’algorithme.",
      1,
    );
  const expected = reference.value.main.body;
  if (main.body.length !== expected.length)
    return error(
      "Expected " +
        expected.length +
        " instructions. Keep one operation per line.",
      "Nombre d’instructions attendu : " +
        expected.length +
        ". Mets une opération par ligne.",
    );
  for (const [i, b] of expected.entries()) {
    const a = main.body[i]!;
    const line = a.span.start.line - offset;

    if (b.kind === "IfStatement") {
      if (
        a.kind !== "IfStatement" ||
        a.branches.length !== b.branches.length ||
        !a.elseBranch
      )
        return error(
          "Use one Si chain with " +
            b.branches.length +
            " test(s) and a final Sinon.",
          "Utilise une seule structure Si avec " +
            b.branches.length +
            " test(s) et un Sinon final.",
          line,
        );
      for (const [j, branch] of b.branches.entries()) {
        const actual = a.branches[j]!.condition;
        if (expression(actual) !== expression(branch.condition)) {
          const at = actual.span.start.line - offset;
          return b.branches.length === 1
            ? error(
                "Use MOD with the requested divisor and compare the remainder with zero. DIV gives the quotient.",
                "Utilise MOD avec le diviseur demandé et compare le reste à zéro. DIV donne le quotient.",
                at,
              )
            : error(
                "Check the cutoff and direction. Equality must reach Sinon. Use a strict comparison.",
                "Vérifie le seuil et le sens du test. L’égalité doit atteindre Sinon. Utilise une comparaison stricte.",
                at,
              );
        }
      }
      const outputs = [...a.branches.map((v) => v.body), a.elseBranch];
      for (const [j, body] of [
        ...b.branches.map((v) => v.body),
        b.elseBranch!,
      ].entries()) {
        const result = outputs[j]!;
        if (result.length !== 1 || !matches(result[0]!, body[0]!))
          return error(
            "Check the output of branch " +
              (j + 1) +
              ". Use one Écrire with the exact arguments and spelling.",
            "Vérifie la sortie de la branche " +
              (j + 1) +
              ". Utilise un seul Écrire avec les arguments et l’orthographe demandés.",
            result[0] ? result[0].span.start.line - offset : line,
          );
      }
      continue;
    }
    if (matches(a, b)) continue;
    if (b.kind === "ReadStatement")
      return error(
        "Read into the variable named in the question. Leave out the quotes.",
        "Lis la valeur dans la variable demandée, sans guillemets.",
        line,
      );
    if (q.code === "updates" && i > 0)
      return i === 1
        ? error(
            "Add the gain to the previous score. Use score on both sides of the arrow.",
            "Ajoute le gain au score précédent. Écris score des deux côtés de la flèche.",
            line,
          )
        : error(
            "Subtract the loss from the previous score. Keep the variable in the calculation.",
            "Retire la perte du score précédent. Garde la variable dans le calcul.",
            line,
          );
    if (b.kind === "AssignmentStatement")
      return q.code === "body"
        ? error(
            "Store the quantity times the price plus one fee in total.",
            "Affecte à total la quantité multipliée par le prix puis ajoute les frais une seule fois.",
            line,
          )
        : error(
            "Check the variable name and the starting number.",
            "Vérifie le nom de la variable et la valeur initiale.",
            line,
          );
    if (q.code === "split")
      return i === 1
        ? error(
            "Print the whole groups using DIV.",
            "Affiche le nombre de groupes avec DIV.",
            line,
          )
        : error(
            "Print the leftover players using MOD.",
            "Affiche les joueurs restants avec MOD.",
            line,
          );
    return q.code === "body"
      ? error(
          "Display the variable total by itself.",
          "Affiche seulement la variable total.",
          line,
        )
      : error(
          "Check the exact label in quotes and the variable after the comma.",
          "Vérifie le texte exact entre guillemets et la variable après la virgule.",
          line,
        );
  }
}
