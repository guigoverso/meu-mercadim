import { makeConfettiPieces } from './confetti-pieces';

describe('makeConfettiPieces', () => {
  it('is deterministic', () => {
    expect(makeConfettiPieces()).toEqual(makeConfettiPieces());
  });

  it('keeps confetti above the face and around the bag', () => {
    const pieces = makeConfettiPieces();
    expect(pieces.length).toBeGreaterThan(10);
    for (const p of pieces) {
      expect(p.y).toBeLessThanOrEqual(150);
      const distance = Math.hypot(p.x - 100, (p.y - 100) / 0.9);
      expect(distance).toBeGreaterThanOrEqual(69.9);
      expect(distance).toBeLessThanOrEqual(95.1);
    }
  });
});
