import { Circle, Group, Rect, vec } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import { makeConfettiPieces } from './confetti-pieces';

const PIECES = makeConfettiPieces();
const CENTER = vec(100, 100);

type ConfettiProps = {
  /** 0 → 1: confetti burst outwards while spinning into place. */
  progress: SharedValue<number>;
};

export function Confetti({ progress }: ConfettiProps) {
  const transform = useDerivedValue(() => [
    { rotate: (progress.value - 1) * 0.6 },
    { scale: 0.6 + 0.4 * progress.value },
  ]);
  return (
    <Group origin={CENTER} transform={transform} opacity={progress}>
      {PIECES.map((p, i) => (
        <Group
          key={i}
          transform={[{ translateX: p.x }, { translateY: p.y }, { rotate: p.rotation }]}
        >
          {p.isDot ? (
            <Circle cx={0} cy={0} r={3} color={p.color} opacity={0.85} />
          ) : (
            <Rect x={-4} y={-1.6} width={8} height={3.2} color={p.color} opacity={0.85} />
          )}
        </Group>
      ))}
    </Group>
  );
}
