/**
 * Split API ayah Arabic text into whitespace-separated tokens.
 */
export function tokenizeAyahArabic(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

export type AyahWordPick = {
  tokens: string[];
  index: number;
  word: string;
};

export function pickRandomAyahWord(text: string): AyahWordPick | null {
  const tokens = tokenizeAyahArabic(text);
  if (tokens.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random() * tokens.length);
  const word = tokens[index];
  if (!word) {
    return null;
  }
  return { tokens, index, word };
}

export function maskTokenAt(tokens: string[], hiddenIndex: number, placeholder: string): string {
  return tokens.map((w, i) => (i === hiddenIndex ? placeholder : w)).join(" ");
}
