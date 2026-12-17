import { ColorMatrix, FractalNoise, Group, Rect, type SkPath } from '@shopify/react-native-skia';

import { DESIGN_SIZE } from './shapes';

const MARGIN = 50;

/** Grey map for noise: R' = G' = B' = k·R + b, A' = 1. */
function greyMatrix(k: number, b: number): number[] {
  // prettier-ignore
  return [
    k, 0, 0, 0, b,
    k, 0, 0, 0, b,
    k, 0, 0, 0, b,
    0, 0, 0, 0, 1,
  ];
}

const GRAIN = greyMatrix(0.5, 0.68);
const BLOTCHES = greyMatrix(0.75, 0.58);

type PigmentTextureProps = { clip: SkPath; opacity: number };

/**
 * Watercolor pigment: fine grain + low-frequency blotches, multiplied over the shape
 * (layer 3 of the recipe in design §5). Noise is in design units, so it scales with the mascot.
 */
export function PigmentTexture({ clip, opacity }: PigmentTextureProps) {
  const extent = DESIGN_SIZE + MARGIN * 2;
  return (
    <Group clip={clip} blendMode="multiply" opacity={opacity}>
      <Rect x={-MARGIN} y={-MARGIN} width={extent} height={extent}>
        <FractalNoise freqX={0.9} freqY={0.9} octaves={2} seed={7} />
        <ColorMatrix matrix={GRAIN} />
      </Rect>
      <Rect x={-MARGIN} y={-MARGIN} width={extent} height={extent}>
        <FractalNoise freqX={0.035} freqY={0.035} octaves={3} seed={11} />
        <ColorMatrix matrix={BLOTCHES} />
      </Rect>
    </Group>
  );
}
