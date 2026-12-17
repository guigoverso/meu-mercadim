import { Blur, Group, Oval, Path } from '@shopify/react-native-skia';

import type { MascotMood } from './mood';
import { MASCOT_COLORS, SHAPES } from './shapes';
import { skPath } from './sk-path';
import { WatercolorShape } from './watercolor-shape';

const EYE_X = [80, 120] as const;
const EYE_Y = 120;

type Weight = { stroke: number; eye: number };

function Ink({
  d,
  width = 3.2,
  fill = false,
  weight,
}: {
  d: string;
  width?: number;
  fill?: boolean;
  weight: Weight;
}) {
  return (
    <Path
      path={skPath(d)}
      color={MASCOT_COLORS.face}
      style={fill ? 'fill' : 'stroke'}
      strokeWidth={width * weight.stroke}
      strokeCap="round"
      strokeJoin="round"
    />
  );
}

function Ellipse({
  cx,
  cy,
  rx,
  ry,
  color,
  opacity = 1,
  blur = 0,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  opacity?: number;
  blur?: number;
}) {
  return (
    <Oval x={cx - rx} y={cy - ry} width={rx * 2} height={ry * 2} color={color} opacity={opacity}>
      {blur ? <Blur blur={blur} /> : null}
    </Oval>
  );
}

function Eyes({ rx, ry, weight }: { rx: number; ry: number; weight: Weight }) {
  const erx = rx * weight.eye;
  const ery = ry * weight.eye;
  return (
    <>
      {EYE_X.map((x) => (
        <Group key={x}>
          <Ellipse cx={x} cy={EYE_Y} rx={erx} ry={ery} color={MASCOT_COLORS.face} />
          <Ellipse
            cx={x + erx * 0.35}
            cy={EYE_Y - ery * 0.4}
            rx={erx * 0.35}
            ry={erx * 0.35}
            color={MASCOT_COLORS.white}
            opacity={0.95}
          />
        </Group>
      ))}
    </>
  );
}

function Cheeks({ opacity }: { opacity: number }) {
  return (
    <>
      <Ellipse
        cx={67}
        cy={136}
        rx={9}
        ry={5}
        color={MASCOT_COLORS.cheek}
        opacity={opacity}
        blur={2.2}
      />
      <Ellipse
        cx={133}
        cy={136}
        rx={9}
        ry={5}
        color={MASCOT_COLORS.cheek}
        opacity={opacity}
        blur={2.2}
      />
    </>
  );
}

type MascotFaceProps = { mood: MascotMood; isBadge: boolean };

/** Face for each mood (design §5), drawn in design units. */
export function MascotFace({ mood, isBadge }: MascotFaceProps) {
  const weight: Weight = isBadge ? { stroke: 1.8, eye: 1.3 } : { stroke: 1, eye: 1 };
  switch (mood) {
    case 'happy':
      return (
        <Group>
          <Ink d={SHAPES.eyeHappyL} weight={weight} />
          <Ink d={SHAPES.eyeHappyR} weight={weight} />
          <Ink d={SHAPES.mouthSmileOpen} fill weight={weight} />
          <Cheeks opacity={0.7} />
        </Group>
      );
    case 'alert':
      return (
        <Group>
          <Ink d={SHAPES.browAlertL} width={2.6} weight={weight} />
          <Ink d={SHAPES.browAlertR} width={2.6} weight={weight} />
          <Eyes rx={5.2} ry={7} weight={weight} />
          <Oval
            x={100 - 4.5}
            y={145 - 5.5}
            width={9}
            height={11}
            color={MASCOT_COLORS.face}
            style="stroke"
            strokeWidth={3 * weight.stroke}
          />
          <Cheeks opacity={0.45} />
        </Group>
      );
    case 'worried':
      return (
        <Group>
          <Ink d={SHAPES.browWorriedL} width={2.6} weight={weight} />
          <Ink d={SHAPES.browWorriedR} width={2.6} weight={weight} />
          <Eyes rx={4.2} ry={5.4} weight={weight} />
          <Ink d={SHAPES.mouthWavy} weight={weight} />
          <WatercolorShape
            d={SHAPES.sweat}
            color={MASCOT_COLORS.sweat}
            bleed={1}
            edge={0.5}
            texture={0.15}
          />
          <Cheeks opacity={0.3} />
        </Group>
      );
    case 'celebrate':
      return (
        <Group>
          <Ink d={SHAPES.eyeHappyL} weight={weight} />
          <Ink d={SHAPES.eyeHappyR} weight={weight} />
          <Ink d={SHAPES.mouthGrin} fill weight={weight} />
          <Ellipse cx={100} cy={149} rx={7} ry={4} color={MASCOT_COLORS.tongue} opacity={0.9} />
          <Cheeks opacity={0.8} />
        </Group>
      );
    case 'neutral':
      return (
        <Group>
          <Eyes rx={4.2} ry={5.4} weight={weight} />
          <Ink d={SHAPES.mouthNeutral} weight={weight} />
          <Cheeks opacity={0.4} />
        </Group>
      );
  }
}
