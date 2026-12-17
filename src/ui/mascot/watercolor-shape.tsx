import { Blur, Group, Path } from '@shopify/react-native-skia';

import { shade } from '../color';
import { PigmentTexture } from './pigment-texture';
import { skPath } from './sk-path';

export type WatercolorShapeProps = {
  /** SVG path in design units. */
  d: string;
  color: string;
  /** Blur of the bleeding edge, in design units. */
  bleed?: number;
  alpha?: number;
  /** Opacity of the darker pooled-pigment edge. */
  edge?: number;
  /** Opacity of the pigment texture. */
  texture?: number;
};

/**
 * Watercolor fill in 4 layers (design §5): blurred bleed, color body,
 * pigment texture (multiply) and a darker soft edge where the paint pools.
 */
export function WatercolorShape({
  d,
  color,
  bleed = 3,
  alpha = 0.9,
  edge = 0.35,
  texture = 0.32,
}: WatercolorShapeProps) {
  const path = skPath(d);
  return (
    <Group>
      <Path path={path} color={color} opacity={alpha * 0.55}>
        <Blur blur={bleed} />
      </Path>
      <Path path={path} color={color} opacity={alpha} />
      <PigmentTexture clip={path} opacity={texture} />
      <Path
        path={path}
        style="stroke"
        strokeWidth={2.2}
        strokeJoin="round"
        color={shade(color, -0.25)}
        opacity={edge}
      >
        <Blur blur={0.8} />
      </Path>
    </Group>
  );
}
