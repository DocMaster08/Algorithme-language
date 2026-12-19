import { normalizeKeyword } from "./frontend/normalization.js";
import {
  BOOLEAN_TYPE,
  CHARACTER_TYPE,
  INTEGER_TYPE,
  REAL_TYPE,
  STRING_TYPE,
  type PrimitiveAlgoType,
} from "./semantics/types.js";

export type Parameter =
  | "number"
  | "integer"
  | "text"
  | "string variable"
  | "pointer variable"
  | "file"
  | "text file"
  | "data file";
type Signature = {
  args: Parameter[];
  result: PrimitiveAlgoType | "same" | null;
};
const signatures = new Map<string, Signature>();
function register(
  names: string,
  result: Signature["result"],
  ...args: Parameter[]
) {
  for (const name of names.split(" ")) signatures.set(name, { args, result });
}
register("abs", "same", "number");
register("min max", "same", "number", "number");
register("sin cos", REAL_TYPE, "number");
register("ent arrondi", INTEGER_TYPE, "number");
register(
  "racinecarre racinecarree racine_carre racine_carree",
  REAL_TYPE,
  "number",
);
register("alea", INTEGER_TYPE, "integer", "integer");
register("asc ord long", INTEGER_TYPE, "text");
register("car chr", CHARACTER_TYPE, "integer");
register("position pos", INTEGER_TYPE, "text", "text");
register("convch str", STRING_TYPE, "number");
register("estnum", BOOLEAN_TYPE, "text");
register("valeur", REAL_TYPE, "text");
register("sous_chaine souschaine", STRING_TYPE, "text", "integer", "integer");
register("majus", STRING_TYPE, "text");
register("liberer", null, "pointer variable");
register("insert", null, "text", "string variable", "integer");
register("succ pred", CHARACTER_TYPE, "text");
register("copy", STRING_TYPE, "text", "integer", "integer");
register("efface effacer", null, "string variable", "integer", "integer");
register("ouvrir", null, "text", "file", "text");
register("fermer", null, "file");
register("fin_fichier", BOOLEAN_TYPE, "file");
register("pointer", null, "data file", "integer");
register("taille_fichier", INTEGER_TYPE, "data file");
register("lire_ligne", null, "text file", "string variable");
register("ecrire_nl", null, "text file", "text");

export const builtinNames = [...signatures.keys()];
export function builtin(name: string, arity?: number): Signature | undefined {
  if (arity === 2 && normalizeKeyword(name) === "convch")
    return { result: null, args: ["number", "string variable"] };
  return signatures.get(normalizeKeyword(name));
}
