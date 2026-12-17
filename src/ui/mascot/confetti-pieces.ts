import { mulberry32 } from './random';

export type ConfettiPiece = {
  x: number;
  y: number;
  rotation: number;
  color: string;
  isDot: boolean;
};

const CONFETTI_COLORS = ['#EE8B84', '#F2C35B', '#9CC5A1', '#B9D3EC', '#CDB8E3'] as const;
const COUNT = 26;
const LOWEST_Y = 150;

/** Confetti around the bag, deterministic (seed 42 as in illustrations.js), none below the face. */
export function makeConfettiPieces(seed = 42): ConfettiPiece[] {
  const rand = mulberry32(seed);
  const pieces: ConfettiPiece[] = [];
  for (let i = 0; i < COUNT; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 70 + rand() * 25;
    const x = 100 + Math.cos(angle) * radius;
    const y = 100 + Math.sin(angle) * radius * 0.9;
    // Draw the rotation even when skipped, so positions match the prototype.
    const rotation = rand() * Math.PI;
    if (y > LOWEST_Y) continue;
    pieces.push({
      x,
      y,
      rotation,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length] ?? CONFETTI_COLORS[0],
      isDot: i % 3 === 0,
    });
  }
  return pieces;
}
