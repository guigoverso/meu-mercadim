/**
 * Mascot shapes as SVG path strings in a 200 × 200 design space.
 * Ported from docs/design/illustrations.js (SHAPES); edit them in any SVG viewer.
 */
export const DESIGN_SIZE = 200;

export const SHAPES = {
  aura: 'M100 20 C152 16 190 58 185 108 C181 160 140 192 95 187 C47 183 13 150 17 100 C21 50 56 24 100 20 Z',
  handle: 'M77 70 C73 33 127 33 123 70',
  leafLeft: 'M93 68 C86 45 69 35 58 41 C64 54 77 64 93 68 Z',
  leafRight: 'M106 68 C110 42 128 31 140 37 C134 52 121 64 106 68 Z',
  carrot: 'M110 68 L121 34 Q125 28 129 33 L121 68 Z',
  body: 'M52 71 Q50 65 56 64 L144 64 Q150 65 148 71 L160 171 Q161 181 151 181 L49 181 Q39 181 40 171 Z',
  band: 'M54 64 L146 64 Q150 65 149 71 L150 80 L50 80 L51 71 Q50 65 54 64 Z',
  eyeHappyL: 'M72 121 Q80 110 88 121',
  eyeHappyR: 'M112 121 Q120 110 128 121',
  mouthNeutral: 'M89 143 Q100 145 111 143',
  mouthSmileOpen: 'M85 135 Q100 158 115 135 Q100 141 85 135 Z',
  mouthGrin: 'M82 133 Q100 166 118 133 Q100 140 82 133 Z',
  mouthWavy: 'M85 147 Q92.5 140 100 147 Q107.5 154 115 147',
  browAlertL: 'M71 103 Q80 98 89 103',
  browAlertR: 'M111 103 Q120 98 129 103',
  browWorriedL: 'M71 111 Q80 106 89 103',
  browWorriedR: 'M129 111 Q120 106 111 103',
  sweat: 'M150 92 C143 104 145 112 151 112 C157 112 159 104 150 92 Z',
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Illustration-only palette (illustrations.js COLORS); UI colors live in ui/tokens. */
export const MASCOT_COLORS = {
  kraft: '#E7B48A',
  kraftDark: '#C98F62',
  handle: '#B07A52',
  leaf: '#8DBB8F',
  carrot: '#F0A26B',
  face: '#4A332D',
  cheek: '#F2A3A3',
  tongue: '#E58A8A',
  sweat: '#9CC3E6',
  shadow: '#2E2523',
  white: '#FFFFFF',
} as const;
