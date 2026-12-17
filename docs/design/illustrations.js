/*
 * Meu Mercadim — illustration prototypes (Canvas 2D).
 *
 * Mirrors the approach chosen in ADR 0001 (React Native Skia):
 *   1. Shapes are SVG path strings (portable: Path2D here, Skia.Path.MakeFromSVGString in the app).
 *   2. Style (watercolor bleed, pigment texture, darker edges, blur) is applied in code.
 *
 * Works in the browser (classic <script>) and in Node with @napi-rs/canvas (for snapshots).
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Design tokens used by the illustrations (keep in sync with docs/design/README.md)
  // ---------------------------------------------------------------------------
  const COLORS = {
    cream: '#FBF6EF',
    sky: '#DCE9F5',
    skyDeep: '#B9D3EC',
    kraft: '#E7B48A',
    kraftDark: '#C98F62',
    handle: '#B07A52',
    leaf: '#8DBB8F',
    carrot: '#F0A26B',
    face: '#4A332D',
    cheek: '#F2A3A3',
    sweat: '#9CC3E6',
    white: '#FFFFFF',
  };

  // Mood → aura colour (budget usage). See docs/design/README.md § Mascote.
  const MOODS = {
    neutral: { aura: '#B9C4CC' },
    happy: { aura: '#9CC5A1' },
    alert: { aura: '#F2C35B' },
    worried: { aura: '#EE8B84' },
    celebrate: { aura: '#CDB8E3' },
  };

  // ---------------------------------------------------------------------------
  // Shapes (200 × 200 design space)
  // ---------------------------------------------------------------------------
  const SHAPES = {
    aura: 'M100 20 C152 16 190 58 185 108 C181 160 140 192 95 187 C47 183 13 150 17 100 C21 50 56 24 100 20 Z',
    handle: 'M77 70 C73 33 127 33 123 70',
    leafLeft: 'M93 68 C86 45 69 35 58 41 C64 54 77 64 93 68 Z',
    leafRight: 'M106 68 C110 42 128 31 140 37 C134 52 121 64 106 68 Z',
    carrot: 'M110 68 L121 34 Q125 28 129 33 L121 68 Z',
    body: 'M52 71 Q50 65 56 64 L144 64 Q150 65 148 71 L160 171 Q161 181 151 181 L49 181 Q39 181 40 171 Z',
    band: 'M54 64 L146 64 Q150 65 149 71 L150 80 L50 80 L51 71 Q50 65 54 64 Z',
    // faces
    eyeHappyL: 'M72 121 Q80 110 88 121',
    eyeHappyR: 'M112 121 Q120 110 128 121',
    mouthNeutral: 'M89 143 Q100 145 111 143',
    mouthSmileOpen: 'M85 135 Q100 158 115 135 Q100 141 85 135 Z',
    mouthWavy: 'M85 147 Q92.5 140 100 147 Q107.5 154 115 147',
    browAlertL: 'M71 103 Q80 98 89 103',
    browAlertR: 'M111 103 Q120 98 129 103',
    browWorriedL: 'M71 111 Q80 106 89 103',
    browWorriedR: 'M129 111 Q120 106 111 103',
    sweat: 'M150 92 C143 104 145 112 151 112 C157 112 159 104 150 92 Z',
    cloud: 'M30 60 C30 45 48 38 60 46 C66 32 90 30 98 46 C112 40 128 50 124 64 C134 66 134 82 120 82 L36 82 C20 82 18 62 30 60 Z',
  };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  function shade(hex, amount) {
    // amount < 0 darkens, > 0 lightens
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
    return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
  }

  // Deterministic PRNG so every render of a mood looks the same.
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createArt(env) {
    const { createCanvas, Path2D } = env;
    const pathCache = new Map();
    const P = (d) => {
      if (!pathCache.has(d)) pathCache.set(d, new Path2D(d));
      return pathCache.get(d);
    };

    // Pigment texture: fine grain + low-frequency blotches (watercolor pooling).
    let pigment = null;
    function pigmentTexture() {
      if (pigment) return pigment;
      const rand = mulberry32(7);
      const size = 256;
      const grain = createCanvas(size, size);
      const g = grain.getContext('2d');
      const img = g.createImageData(size, size);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 215 + rand() * 40;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);

      // Low-frequency blotches: soft radial stains drawn with wrap-around so the tile is seamless.
      g.globalCompositeOperation = 'multiply';
      for (let i = 0; i < 70; i++) {
        const x = rand() * size;
        const y = rand() * size;
        const r = 18 + rand() * 46;
        const v = Math.round(205 + rand() * 40);
        for (const dx of [-size, 0, size]) {
          for (const dy of [-size, 0, size]) {
            const grad = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
            grad.addColorStop(0, `rgba(${v}, ${v}, ${v}, 0.55)`);
            grad.addColorStop(1, `rgba(${v}, ${v}, ${v}, 0)`);
            g.fillStyle = grad;
            g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
          }
        }
      }
      pigment = grain;
      return pigment;
    }

    /**
     * Watercolor fill: blurred bleed + body + pigment texture + darker, soft edge.
     * `px` is the scale factor (canvas pixels per design unit) so blur stays proportional.
     */
    function watercolor(ctx, path, color, px, opts = {}) {
      const { bleed = 3, alpha = 0.9, edge = 0.35, texture = 0.32 } = opts;
      ctx.save();
      ctx.filter = `blur(${bleed * px}px)`;
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = color;
      ctx.fill(path);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fill(path);
      ctx.clip(path);
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = texture;
      ctx.fillStyle = ctx.createPattern(pigmentTexture(), 'repeat');
      ctx.fillRect(-50, -50, 300, 300);
      ctx.restore();

      ctx.save();
      ctx.filter = `blur(${0.8 * px}px)`;
      ctx.globalAlpha = edge;
      ctx.strokeStyle = shade(color, -0.25);
      ctx.lineWidth = 2.2;
      ctx.stroke(path);
      ctx.restore();
    }

    let strokeWeight = 1; // > 1 for small renders, so faces stay legible

    function ink(ctx, path, px, { width = 3.2, color = COLORS.face, fill = false } = {}) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width * strokeWeight;
      if (fill) ctx.fill(path); else ctx.stroke(path);
      ctx.restore();
    }

    function ellipse(ctx, x, y, rx, ry, color, alpha = 1, blur = 0, px = 1) {
      ctx.save();
      if (blur) ctx.filter = `blur(${blur * px}px)`;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function eyes(ctx, px, rx, ry, highlight) {
      rx *= strokeWeight > 1 ? 1.3 : 1;
      ry *= strokeWeight > 1 ? 1.3 : 1;
      [80, 120].forEach((x) => {
        ellipse(ctx, x, 120, rx, ry, COLORS.face);
        if (highlight) ellipse(ctx, x + rx * 0.35, 120 - ry * 0.4, rx * 0.35, rx * 0.35, COLORS.white, 0.95);
      });
    }

    function cheeks(ctx, px, alpha) {
      ellipse(ctx, 67, 136, 9, 5, COLORS.cheek, alpha, 2.2, px);
      ellipse(ctx, 133, 136, 9, 5, COLORS.cheek, alpha, 2.2, px);
    }

    function face(ctx, mood, px) {
      switch (mood) {
        case 'happy':
          ink(ctx, P(SHAPES.eyeHappyL), px);
          ink(ctx, P(SHAPES.eyeHappyR), px);
          ink(ctx, P(SHAPES.mouthSmileOpen), px, { fill: true });
          cheeks(ctx, px, 0.7);
          break;
        case 'alert':
          ink(ctx, P(SHAPES.browAlertL), px, { width: 2.6 });
          ink(ctx, P(SHAPES.browAlertR), px, { width: 2.6 });
          eyes(ctx, px, 5.2, 7, true);
          ctx.save();
          ctx.lineWidth = 3 * strokeWeight;
          ctx.strokeStyle = COLORS.face;
          ctx.beginPath();
          ctx.ellipse(100, 145, 4.5, 5.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          cheeks(ctx, px, 0.45);
          break;
        case 'worried':
          ink(ctx, P(SHAPES.browWorriedL), px, { width: 2.6 });
          ink(ctx, P(SHAPES.browWorriedR), px, { width: 2.6 });
          eyes(ctx, px, 4.2, 5.4, true);
          ink(ctx, P(SHAPES.mouthWavy), px);
          watercolor(ctx, P(SHAPES.sweat), COLORS.sweat, px, { bleed: 1, edge: 0.5, texture: 0.15 });
          cheeks(ctx, px, 0.3);
          break;
        case 'celebrate':
          ink(ctx, P(SHAPES.eyeHappyL), px);
          ink(ctx, P(SHAPES.eyeHappyR), px);
          ink(ctx, P('M82 133 Q100 166 118 133 Q100 140 82 133 Z'), px, { fill: true });
          ellipse(ctx, 100, 149, 7, 4, '#E58A8A', 0.9);
          cheeks(ctx, px, 0.8);
          break;
        case 'neutral':
        default:
          eyes(ctx, px, 4.2, 5.4, true);
          ink(ctx, P(SHAPES.mouthNeutral), px);
          cheeks(ctx, px, 0.4);
      }
    }

    function confetti(ctx, px) {
      const rand = mulberry32(42);
      const colors = ['#EE8B84', '#F2C35B', '#9CC5A1', '#B9D3EC', '#CDB8E3'];
      for (let i = 0; i < 26; i++) {
        const a = rand() * Math.PI * 2;
        const r = 70 + rand() * 25;
        const x = 100 + Math.cos(a) * r;
        const y = 100 + Math.sin(a) * r * 0.9;
        if (y > 150) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rand() * Math.PI);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = colors[i % colors.length];
        if (i % 3 === 0) {
          ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillRect(-4, -1.6, 8, 3.2);
        }
        ctx.restore();
      }
    }

    /**
     * Draw the mascot (a paper grocery bag) in a given mood.
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} size  output size in canvas pixels (square)
     * @param {'neutral'|'happy'|'alert'|'worried'|'celebrate'} mood
     * @param {{aura?: boolean, badge?: boolean}} opts
     *   aura  — soft blurred mood-coloured glow (large sizes)
     *   badge — flat mood-coloured disc + heavier strokes (small sizes, e.g. 32 dp)
     */
    function drawMascot(ctx, size, mood = 'neutral', opts = {}) {
      const { aura = true, badge = false } = opts;
      const px = size / 200;
      strokeWeight = badge ? 1.8 : 1;
      ctx.save();
      ctx.scale(px, px);

      if (badge) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = (MOODS[mood] || MOODS.neutral).aura;
        ctx.beginPath();
        ctx.arc(100, 100, 100, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (aura) {
        ctx.save();
        ctx.filter = `blur(${10 * px}px)`;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = (MOODS[mood] || MOODS.neutral).aura;
        ctx.fill(P(SHAPES.aura));
        ctx.restore();
      }
      if (mood === 'celebrate') confetti(ctx, px);

      // handle (behind the body)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.filter = `blur(${0.6 * px}px)`;
      ctx.strokeStyle = COLORS.handle;
      ctx.lineWidth = 7;
      ctx.stroke(P(SHAPES.handle));
      ctx.restore();

      // groceries peeking out
      watercolor(ctx, P(SHAPES.leafLeft), COLORS.leaf, px, { bleed: 1.5 });
      watercolor(ctx, P(SHAPES.carrot), COLORS.carrot, px, { bleed: 1.5 });
      watercolor(ctx, P(SHAPES.leafRight), shade(COLORS.leaf, -0.08), px, { bleed: 1.5 });

      // soft contact shadow
      ellipse(ctx, 100, 184, 52, 5, '#2E2523', 0.12, 3, px);

      // bag
      watercolor(ctx, P(SHAPES.body), COLORS.kraft, px, { bleed: 2.5, edge: 0.45 });
      watercolor(ctx, P(SHAPES.band), COLORS.kraftDark, px, { bleed: 0.8, alpha: 0.75, edge: 0.3 });

      face(ctx, mood, px);
      ctx.restore();
    }

    /** Watercolor sky with clouds, used behind headers and the welcome screen. */
    function drawSky(ctx, width, height, opts = {}) {
      const { clouds = 3, seed = 3 } = opts;
      const rand = mulberry32(seed);
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, COLORS.skyDeep);
      grad.addColorStop(0.55, COLORS.sky);
      grad.addColorStop(1, COLORS.cream);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // pigment wash
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = ctx.createPattern(pigmentTexture(), 'repeat');
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      for (let i = 0; i < clouds; i++) {
        // cloud shape spans ~104 × 52 design units; keep it within ~40% of the sky height
        const w = Math.min(width * (0.3 + rand() * 0.2), height * (0.8 + rand() * 0.4));
        const k = w / 120;
        const x = (i + 0.15 + rand() * 0.5) * (width / clouds) - w * 0.4;
        const y = height * (0.05 + rand() * 0.35) - 30 * k;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(k, k);
        ctx.filter = `blur(${3 * k}px)`;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = COLORS.white;
        ctx.fill(P(SHAPES.cloud));
        ctx.restore();
      }
    }

    return { COLORS, MOODS, SHAPES, drawMascot, drawSky };
  }

  const api = { createArt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MMArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
