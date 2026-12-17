export function normalizeKeyword(keyword: string): string {
  return keyword
    .normalize("NFD")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function normalizeIdentifier(name: string): string {
  return name.normalize("NFC").toLowerCase().normalize("NFC");
}
