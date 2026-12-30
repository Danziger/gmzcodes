import type { PixelFill, Stroke } from './flight-blueprint.types';

export const VOXEL_SIZE = 2;

/** `pixel-64.png` as rectangles. Later entries paint over earlier ones. */
export const PIXEL_FILLS: readonly PixelFill[] = [
  { rect: [30, 0, 4, 52], color: '#000' },
  { rect: [30, 0, 4, 4], color: '#99aa99' },
  { rect: [0, 16, 64, 20], color: '#000' },
  { rect: [4, 20, 26, 12], color: '#fff' },
  { rect: [34, 20, 26, 12], color: '#fff' },
  { rect: [30, 4, 4, 4], color: '#332b33' },
  { rect: [30, 20, 4, 4], color: '#335533' },
  { rect: [30, 24, 4, 4], color: '#99aa99' },
  { rect: [30, 28, 4, 4], color: '#332b33' },
  { rect: [22, 52, 20, 4], color: '#000' },
  { rect: [18, 56, 28, 8], color: '#000' },
  { rect: [22, 56, 20, 4], color: '#fff' },
];

const THIN = 0.22;
const THICK = 0.42;

function circle(x: number, z: number, radius: number) {
  return Array.from({ length: 65 }, (_, index) => {
    const angle = (index / 64) * Math.PI * 2 - Math.PI / 2;

    return [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius] as const;
  });
}

function rect(x: number, z: number, width: number, depth: number) {
  return [
    [x, z],
    [x + width, z],
    [x + width, z + depth],
    [x, z + depth],
    [x, z],
  ] as const;
}

export const BLUEPRINT_STROKES: readonly Stroke[] = [
  // Axes and guides run past the mark.
  { points: [[0, -48], [0, 48]], width: THIN, delay: 0 },
  { points: [[-52, -7.75], [52, -7.75]], width: THIN, delay: 0.04 },
  { points: [[-50, -16], [50, -16]], width: THIN, delay: 0.1 },
  { points: [[50, 0.5], [-50, 0.5]], width: THIN, delay: 0.14 },
  { points: [[-32, -26], [-32, 44]], width: THIN, delay: 0.12 },
  { points: [[32, 44], [32, -26]], width: THIN, delay: 0.16 },
  { points: [[-28, 19.4], [28, 19.4]], width: THIN, delay: 0.2 },
  { points: [[28, 32], [-28, 32]], width: THIN, delay: 0.22 },
  // Construction circles.
  { points: circle(0, 0, 32), width: THIN, delay: 0.18 },
  { points: circle(0, -7.75, 8.25), width: THIN, delay: 0.3 },
  { points: circle(0, 26, 12), width: THIN, delay: 0.34 },
  // The final outline.
  { points: rect(-32, -16, 64, 16.5), width: THICK, delay: 0.36 },
  {
    points: [
      [0, -32], [1.1, -32], [1.7, -16], [1.7, 0], [0.6, 32],
      [-0.6, 32], [-1.7, 0], [-1.7, -16], [-1.1, -32], [0, -32],
    ],
    width: THICK,
    delay: 0.44,
  },
  {
    points: [[-12, 32], [-12, 22.6], [-6, 20.4], [0, 19.4], [6, 20.4], [12, 22.6], [12, 32], [-12, 32]],
    width: THICK,
    delay: 0.52,
  },
  // Dimensions.
  { points: [[-32, 41], [32, 41]], width: THICK, delay: 0.5, isAccent: true },
  { points: [[-32, 39.4], [-32, 42.6]], width: THICK, delay: 0.5, isAccent: true },
  { points: [[32, 39.4], [32, 42.6]], width: THICK, delay: 0.6, isAccent: true },
  { points: [[44, -32], [44, 32]], width: THICK, delay: 0.54, isAccent: true },
  { points: [[42.4, -32], [45.6, -32]], width: THICK, delay: 0.54, isAccent: true },
  { points: [[42.4, 32], [45.6, 32]], width: THICK, delay: 0.62, isAccent: true },
];

/** Share of the drawing phase that a single stroke takes. */
export const STROKE_DURATION = 0.38;

export const strokeVertexShader = /* glsl */ `
  attribute float aOrder;
  attribute float aAccent;

  varying float vOrder;
  varying float vAccent;

  void main() {
    vOrder = aOrder;
    vAccent = aAccent;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const strokeFragmentShader = /* glsl */ `
  uniform vec3 uPrimary;
  uniform vec3 uAccent;
  uniform float uDrawn;
  uniform float uErased;

  varying float vOrder;
  varying float vAccent;

  void main() {
    if (vOrder > uDrawn || vOrder < uErased) discard;

    gl_FragColor = vec4(mix(uPrimary, uAccent, vAccent), 1.0);
  }
`;
