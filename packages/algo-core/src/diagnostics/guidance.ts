import type { Token, TokenKind } from "../frontend/token.js";

// Keep the learner-facing explanation with the error that knows the context.
export interface Guidance {
  readonly en: string;
  readonly fr: string;
}

export function undeclaredVariable(name: string, school = false): Guidance {
  if (school)
    return {
      en: `“${name}” is unknown here. Check its spelling or add it to TDO in the correct scope.`,
      fr: `« ${name} » est inconnu ici. Vérifiez son nom ou ajoutez-le au TDO dans la bonne portée.`,
    };
  return {
    en: `There is no variable named “${name}” here. Check the spelling or declare it in the var section before debut.`,
    fr: `La variable « ${name} » est inconnue ici. Vérifiez son nom ou déclarez-la dans la section var avant debut.`,
  };
}

export const unclosedQuote: Guidance = {
  en: "Close the text with the same quotation mark that opened it, before the end of the line.",
  fr: "Fermez le texte avec le même guillemet avant la fin de la ligne.",
};

const punctuation: Partial<Record<TokenKind, string>> = {
  ALGORITHME: "Algorithme",
  JUSQUA: "jusqu'a",
  LEFT_PAREN: "(",
  RIGHT_PAREN: ")",
  LEFT_BRACKET: "[",
  RIGHT_BRACKET: "]",
  COLON: ":",
  RANGE: "..",
  EQUAL: "=",
};

export function missingToken(kind: TokenKind, found: Token): Guidance {
  const before =
    found.kind === "EOF"
      ? ["at the end of the program", "à la fin du programme"]
      : found.kind === "NEWLINE"
        ? ["at the end of this line", "à la fin de cette ligne"]
        : [`before “${found.lexeme}”`, `avant « ${found.lexeme} »`];
  if (kind === "EOF")
    return {
      en: "The main program has already ended. Move instructions inside debut and fin, and place any subprogram definitions before Algorithme.",
      fr: "Le programme principal est déjà terminé. Placez les instructions entre debut et fin et les sous-programmes avant Algorithme.",
    };
  if (kind === "INTEGER_LITERAL")
    return {
      en: `Write a whole number, such as 5, ${before[0]}.`,
      fr: `Écrivez un entier, par exemple 5, ${before[1]}.`,
    };
  if (kind === "NEWLINE")
    return {
      en: `Start a new line ${before[0]}.`,
      fr: `Passez à la ligne ${before[1]}.`,
    };
  if (kind === "IDENTIFIER")
    return {
      en: `Choose a name, such as total, ${before[0]}.`,
      fr: `Donnez un nom, par exemple total, ${before[1]}.`,
    };
  const expected = punctuation[kind] ?? kind.toLowerCase();
  return {
    en: `Add “${expected}” ${before[0]}.`,
    fr: `Ajoutez « ${expected} » ${before[1]}.`,
  };
}
