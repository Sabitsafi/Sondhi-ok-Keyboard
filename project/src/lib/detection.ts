// Word-boundary detection shared with the future native Kotlin IME.
// A trigger matches only when it is a complete token, so "token" never fires "ok".

const TOKEN_TRIM = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

export function normalizeToken(raw: string): string {
  return raw.replace(TOKEN_TRIM, '').toLowerCase();
}

/** Returns the trigger word if the final typed token is a full-word match, otherwise null. */
export function detectLastWord(text: string, triggerWords: string[]): string | null {
  if (!text || triggerWords.length === 0) return null;
  const parts = text.split(/\s+/);
  const last = parts[parts.length - 1];
  if (!last) return null;
  const token = normalizeToken(last);
  if (!token) return null;
  return triggerWords.some((w) => w.toLowerCase() === token) ? token : null;
}

/** Replaces the final token of the text with the chosen suggestion. */
export function applySuggestionToText(text: string, suggestion: string): string {
  const trimmedEnd = text.replace(/\s+$/, '');
  const lastSpace = trimmedEnd.lastIndexOf(' ');
  const prefix = lastSpace === -1 ? '' : trimmedEnd.slice(0, lastSpace + 1);
  return (prefix + suggestion).replace(/\s+$/, '') + ' ';
}
