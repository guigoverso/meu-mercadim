import { Blur, Canvas, Circle, Group, Oval, Path } from '@shopify/react-native-skia';
import { useEffect, useRef, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { shade } from '../color';
import { toEasing } from '../motion';
import { motion } from '../tokens';
import { Confetti } from './confetti';
import { MascotFace } from './mascot-face';
import { BADGE_MAX_SIZE, MOOD_AURA, type MascotMood } from './mood';
import { DESIGN_SIZE, MASCOT_COLORS, SHAPES } from './shapes';
import { skPath } from './sk-path';
import { WatercolorShape } from './watercolor-shape';

const BOUNCE_SCALE = 1.06;
const CONFETTI_DURATION_MS = 600;

export type MascotProps = {
  mood: MascotMood;
  /** Square size in dp. */
  size: number;
  /**
   * Mini variant for small sizes (32 dp in the total block): mood-colored disc instead of
   * the aura, 1.8× strokes. Defaults to `true` below 64 dp (design §10).
   */
  badge?: boolean;
  /** Spoken description (e.g. the mood phrase). Without it the mascot is decorative and hidden. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Mood-dependent background: badge disc or blurred aura. */
function MoodBackdrop({ mood, isBadge }: { mood: MascotMood; isBadge: boolean }) {
  const color = MOOD_AURA[mood];
  if (isBadge) return <Circle cx={100} cy={100} r={100} color={color} opacity={0.5} />;
  return (
    <Path path={skPath(SHAPES.aura)} color={color} opacity={0.55}>
      <Blur blur={10} />
    </Path>
  );
}

/** The paper bag with groceries; the same in every mood. */
function Bag() {
  return (
    <Group>
      <Path
        path={skPath(SHAPES.handle)}
        style="stroke"
        strokeWidth={7}
        strokeCap="round"
        color={MASCOT_COLORS.handle}
      >
        <Blur blur={0.6} />
      </Path>
      <WatercolorShape d={SHAPES.leafLeft} color={MASCOT_COLORS.leaf} bleed={1.5} />
      <WatercolorShape d={SHAPES.carrot} color={MASCOT_COLORS.carrot} bleed={1.5} />
      <WatercolorShape d={SHAPES.leafRight} color={shade(MASCOT_COLORS.leaf, -0.08)} bleed={1.5} />
      <Oval x={48} y={179} width={104} height={10} color={MASCOT_COLORS.shadow} opacity={0.12}>
        <Blur blur={3} />
      </Oval>
      <WatercolorShape d={SHAPES.body} color={MASCOT_COLORS.kraft} bleed={2.5} edge={0.45} />
      <WatercolorShape
        d={SHAPES.band}
        color={MASCOT_COLORS.kraftDark}
        bleed={0.8}
        alpha={0.75}
        edge={0.3}
      />
    </Group>
  );
}

/**
 * Paper-bag mascot whose mood follows the budget (design §5, ADR 0001).
 * On mood change the face crossfades (200 ms) and the bag bounces (1 → 1.06 → 1);
 * with reduce motion it is a 100 ms fade, with no bounce and no confetti (§12).
 */
export function Mascot({ mood, size, badge, accessibilityLabel, style, testID }: MascotProps) {
  const isBadge = badge ?? size < BADGE_MAX_SIZE;
  const isReduced = useReducedMotion();

  // Crossfade between the previous and the current mood.
  const [moods, setMoods] = useState<{ current: MascotMood; previous: MascotMood | null }>({
    current: mood,
    previous: null,
  });
  if (moods.current !== mood) setMoods({ current: mood, previous: moods.current });
  const currentMood = moods.current;

  const fade = useSharedValue(1);
  const bounce = useSharedValue(1);
  const confetti = useSharedValue(mood === 'celebrate' ? 1 : 0);
  const fadeOut = useDerivedValue(() => 1 - fade.value);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const quick = isReduced ? motion.instant : motion.quick;
    fade.value = 0;
    fade.value = withTiming(1, { duration: quick.durationMs, easing: toEasing('quick') });
    if (!isReduced) {
      const half = motion.instant.durationMs;
      bounce.value = withSequence(
        withTiming(BOUNCE_SCALE, { duration: half, easing: toEasing('instant') }),
        withTiming(1, { duration: half, easing: toEasing('instant') }),
      );
    }
    confetti.value = 0;
    if (currentMood === 'celebrate') {
      confetti.value = withTiming(1, { duration: CONFETTI_DURATION_MS, easing: toEasing('enter') });
    }
  }, [currentMood, isReduced, fade, bounce, confetti]);

  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));
  const showConfetti = moods.current === 'celebrate' && !isReduced;

  return (
    <View
      testID={testID}
      style={[{ width: size, height: size }, style]}
      accessible={accessibilityLabel !== undefined}
      accessibilityRole={accessibilityLabel !== undefined ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel !== undefined ? 'yes' : 'no-hide-descendants'}
      accessibilityElementsHidden={accessibilityLabel === undefined}
    >
      <Animated.View style={[{ width: size, height: size }, bounceStyle]}>
        <Canvas style={{ width: size, height: size }}>
          <Group transform={[{ scale: size / DESIGN_SIZE }]}>
            {moods.previous ? (
              <Group opacity={fadeOut}>
                <MoodBackdrop mood={moods.previous} isBadge={isBadge} />
              </Group>
            ) : null}
            <Group opacity={fade}>
              <MoodBackdrop mood={moods.current} isBadge={isBadge} />
            </Group>
            {showConfetti && !isBadge ? <Confetti progress={confetti} /> : null}
            <Bag />
            {moods.previous ? (
              <Group opacity={fadeOut}>
                <MascotFace mood={moods.previous} isBadge={isBadge} />
              </Group>
            ) : null}
            <Group opacity={fade}>
              <MascotFace mood={moods.current} isBadge={isBadge} />
            </Group>
          </Group>
        </Canvas>
      </Animated.View>
    </View>
  );
}
