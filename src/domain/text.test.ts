import { normalizeName } from './text';

describe('normalizeName (RN15)', () => {
  it.each([
    ['Arroz', 'arroz'],
    ['  Café  Pilão ', 'cafe pilao'],
    ['AÇÚCAR', 'acucar'],
    ['pão\tfrancês', 'pao frances'],
  ])('"%s" → "%s"', (input, expected) => {
    expect(normalizeName(input)).toBe(expected);
  });
});
