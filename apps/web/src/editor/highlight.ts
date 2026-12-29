import { normalizeKeyword, builtinNames } from "@algo/core";
const keywords = new Set(
  "algorithme debut fin type types const var variables fonction procedure retourner si alors sinon selon faire pour de par pas tant que repeter jusqua jusqu'a et ou xor concat non div mod finsi finpour finselon tantque fintq fintantque finstruct finstructure".split(
    " ",
  ),
);
const types = new Set(
  "entier reel booleen caractere chaine tableau fichier texte enregistrement structure struct".split(
    " ",
  ),
);
const builtins = new Set(["ecrire", "lire", "allouer", ...builtinNames]);
const literals = new Set(["vrai", "faux", "nil"]);
const tokens =
  /\(\*[\s\S]*?(?:\*\)|$)|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|[\p{L}_][\p{L}\p{M}\p{N}_]*(?:'[\p{L}\p{M}]+)?|\d+(?:\.\d+)?/gu;

function tokenClass(token: string): string {
  if (token.startsWith("/") || token.startsWith("(*")) return "t-comment";
  if (token.startsWith('"') || token.startsWith("'")) return "t-string";
  if (/^\d/.test(token)) return "t-number";

  const normalized = normalizeKeyword(token);
  if (keywords.has(normalized)) return "t-keyword";
  if (types.has(normalized)) return "t-type";
  if (builtins.has(normalized)) return "t-builtin";
  if (literals.has(normalized)) return "t-number";
  return "";
}
export function highlightTokens(
  text: string,
  append: (value: string, style?: string) => void,
) {
  let offset = 0;
  if (text.length <= 100_000)
    for (const match of text.matchAll(tokens)) {
      append(text.slice(offset, match.index));
      append(match[0], tokenClass(match[0]));
      offset = match.index + match[0].length;
    }
  append(text.slice(offset));
}
