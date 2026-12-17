/**
 * Key used to recognize the same product across purchases (RN10):
 * lowercase, no accents, trimmed, inner spaces collapsed. `"  Café  Pilão "` → `"cafe pilao"`.
 */
export function normalizeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}
