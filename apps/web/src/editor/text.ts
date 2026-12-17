import type { Diagnostic } from "@algo/core";
import type { RunResult } from "../execution/protocol.js";

export type Language = "en" | "fr";

export const editorText = {
  en: {
    run: "Run code",
    stop: "Stop",
    clear: "Clear",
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
    workerError: "The playground could not run this program.",
    inputEnded:
      "The program tried to read another value after the input ended.",
  },
  fr: {
    run: "Exécuter",
    stop: "Arrêter",
    clear: "Effacer",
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
    workerError: "Le programme n’a pas pu être exécuté.",
    inputEnded:
      "Le programme a tenté de lire une valeur après la fin des entrées.",
  },
};

export function describeDiagnostic(
  { phase, span, message }: Diagnostic,
  language: Language,
): string {
  const { line, column } = span.start;
  const text = editorText[language];
  const detail =
    language === "fr" && message === "Unexpected end of input in lire."
      ? text.inputEnded
      : message;
  return language === "fr"
    ? `${text.phases[phase]} à ${line}:${column}\n${detail}`
    : `${text.phases[phase]} at ${line}:${column}\n${detail}`;
}

export function describeRunFailure(
  result: Exclude<RunResult, { kind: "done" }>,
  language: Language,
): string {
  if (result.kind === "diagnostic")
    return describeDiagnostic(result.diagnostic, language);
  if (result.message === editorText.en.timeout)
    return editorText[language].timeout;
  if (result.message === editorText.en.workerError)
    return editorText[language].workerError;
  return result.message;
}
