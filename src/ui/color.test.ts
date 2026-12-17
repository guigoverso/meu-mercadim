import { shade, withAlpha } from './color';

describe('withAlpha', () => {
  it('converts a hex color and alpha into rgba', () => {
    expect(withAlpha('#F4B393', 0.35)).toBe('rgba(244, 179, 147, 0.35)');
  });

  it('clamps alpha to 0–1', () => {
    expect(withAlpha('#000000', 2)).toBe('rgba(0, 0, 0, 1)');
    expect(withAlpha('#000000', -1)).toBe('rgba(0, 0, 0, 0)');
  });

  it('rejects malformed colors', () => {
    expect(() => withAlpha('red', 1)).toThrow();
  });
});

describe('shade', () => {
  it('darkens with a negative amount', () => {
    expect(shade('#C8C8C8', -0.25)).toBe('#969696');
  });

  it('lightens with a positive amount', () => {
    expect(shade('#000000', 0.5)).toBe('#808080');
  });
});
