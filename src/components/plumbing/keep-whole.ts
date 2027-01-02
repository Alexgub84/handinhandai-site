/** The line must not break inside "ה-AI"; the characters stay as written.
 * For the constant strings of src/data/plumbing.ts only: the result is HTML. */
export function keepWhole(text: string): string {
  return text.replaceAll("ה-AI", '<span style="white-space:nowrap">ה-AI</span>');
}
