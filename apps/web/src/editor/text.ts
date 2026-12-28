import type { Diagnostic } from "@algo/core";
import type { RunResult } from "../execution/protocol.js";

export type Language = "en" | "fr";

export const editorText = {
  en: {
    keyboard: "Tab indents · Esc then Tab leaves the editor",
    jump: "Go to error",
    run: "Run code",
    stop: "Stop",
    clear: "Clear",
    view: "View output",
    details: "See error",
    output: "Output",
    input: "Input",
    sourceLabel: "Algo source code",
    outputLabel: "Program output",
    inputLabel: "Program input",
    placeholder: "Type input here…",
    inputHelp: "One value per line, in the order your code reads them.",
    ready: "Ready",
    running: "Running",
    stopped: "Stopped",
    error: "Error",
    empty: "Run your code to see output.",
    runningOutput: "Running…",
    stoppedOutput: "Execution stopped.",
    noOutput: "Program finished without output.",
    finished: (ms: number) => `Finished in ${ms} ms`,
    position: (line: number, col: number) => `Ln ${line}, Col ${col}`,
    phases: {
      lexical: "Lexical error",
      syntax: "Syntax error",
      semantic: "Semantic error",
      runtime: "Runtime error",
    },
    timeout: "Execution stopped after 10 seconds.",
    workerError: "Execution unavailable. Retry or reload the page.",
  },
  fr: {
    keyboard: "Tab indente · Échap puis Tab quitte l’éditeur",
    jump: "Aller à l’erreur",
    run: "Exécuter",
    stop: "Arrêter",
    clear: "Effacer",
    view: "Voir le résultat",
    details: "Voir l’erreur",
    output: "Résultat",
    input: "Entrée",
    sourceLabel: "Code source Algo",
    outputLabel: "Résultat du programme",
    inputLabel: "Entrée du programme",
    placeholder: "Saisissez les entrées ici…",
    inputHelp: "Une valeur par ligne, dans l’ordre où le code les lit.",
    ready: "Prêt",
    running: "En cours",
    stopped: "Arrêté",
    error: "Erreur",
    empty: "Exécutez le code pour voir le résultat.",
    runningOutput: "Exécution en cours…",
    stoppedOutput: "Exécution arrêtée.",
    noOutput: "Le programme s’est terminé sans rien afficher.",
    finished: (ms: number) => `Terminé en ${ms} ms`,
    position: (line: number, col: number) => `L. ${line}, col. ${col}`,
    phases: {
      lexical: "Erreur lexicale",
      syntax: "Erreur de syntaxe",
      semantic: "Erreur sémantique",
      runtime: "Erreur d’exécution",
    },
    timeout: "Exécution arrêtée après 10 secondes.",
    workerError: "Exécution indisponible. Réessaie ou recharge la page.",
  },
};

export function describeDiagnostic(
  { phase, span, message, guidance }: Diagnostic,
  language: Language,
): string {
  const { line, column } = span.start;
  const text = editorText[language];
  const detail = guidance?.[language] ?? message;
  return language === "fr"
    ? `${text.phases[phase]} · ligne ${line}, colonne ${column}\n${detail}`
    : `${text.phases[phase]} · line ${line}, column ${column}\n${detail}`;
}

export function describeRunFailure(
  result: Exclude<RunResult, { kind: "done" }>,
  language: Language,
): string {
  if (result.kind === "diagnostic" && result.row !== undefined)
    return (
      (language === "fr" ? "Déclaration" : "Declaration") +
      " · " +
      (result.diagnostic.guidance?.[language] ?? result.diagnostic.message)
    );
  if (result.kind === "diagnostic")
    return describeDiagnostic(result.diagnostic, language);
  if (result.message === editorText.en.timeout)
    return editorText[language].timeout;
  if (
    result.unavailable ||
    result.message === "The playground could not run this program." ||
    result.message === editorText.en.workerError
  )
    return editorText[language].workerError;
  return result.message;
}
