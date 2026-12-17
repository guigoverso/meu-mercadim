function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Expected #RRGGBB, got "${hex}"`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

/** `#RRGGBB` + alpha (0–1) → `rgba(...)`. */
export function withAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/** Darken (amount < 0) or lighten (amount > 0) a `#RRGGBB` color (returns `#RRGGBB`); mirrors `shade` in illustrations.js. */
export function shade(hex: string, amount: number): string {
  const channel = (c: number) =>
    Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
  return `#${hexToRgb(hex)
    .map((c) => channel(c).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}
