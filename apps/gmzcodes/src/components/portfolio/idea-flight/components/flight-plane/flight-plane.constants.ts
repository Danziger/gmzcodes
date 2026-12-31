import type { PlanePoint, PlaneRect } from './flight-plane.types';

/**
 * Units are pixels of the 64px logo, with the origin at its centre.
 * The nose points to -z, the wing spans x, and y is up. Seen from above, the
 * assembled card plane is the logo.
 */
export const WING: PlaneRect = { x: 0, z: -7.75, width: 64, depth: 16.5 };

/** Painted on when the card becomes the 3D plane. Relative to the wing centre. */
export const WING_PANELS: readonly PlaneRect[] = [
  { x: -16, z: 0, width: 27, depth: 11.5 },
  { x: 16, z: 0, width: 27, depth: 11.5 },
];

export const STABILIZER_Z = 26;

/** `[x, z]`, relative to `STABILIZER_Z`. */
export const STABILIZER_OUTLINE: readonly PlanePoint[] = [
  [-12, 6],
  [-12, -3.4],
  [-6, -5.6],
  [0, -6.6],
  [6, -5.6],
  [12, -3.4],
  [12, 6],
];

export const STABILIZER_PANELS: readonly PlaneRect[] = [
  { x: -5.2, z: 0.4, width: 7.6, depth: 4.6 },
  { x: 5.2, z: 0.4, width: 7.6, depth: 4.6 },
];

/** Side profile, `[z, y]`. The fin is part of it, as on the original cards. */
export const FUSELAGE_OUTLINE: readonly PlanePoint[] = [
  [-32, -1.6],
  [-31, 1],
  [-24, 2.6],
  [-16, 3.8],
  [-6, 4],
  [2, 3.6],
  [12, 2.4],
  [22, 1.8],
  [25, 4.6],
  [28.4, 9.8],
  [32, 9.8],
  [32, -0.6],
  [20, -2.2],
  [6, -4.4],
  [-6, -5.5],
  [-18, -5],
  [-29, -3.2],
];

/** Fuselage thickness along x at each stage. */
export const FUSELAGE_MARK_WIDTH = 3.4;
export const FUSELAGE_CARD_WIDTH = 0.8;
export const FUSELAGE_PLANE_WIDTH = 11;

/**
 * An 85:55 business card. The wing and the fuselage are both as long as the
 * card, and the stabilizer comes out of the space left under the tail.
 */
export const CARD_WIDTH = 64;
export const CARD_DEPTH = 41.4;
export const CARD_WING_Z = -12.45;
export const CARD_FUSELAGE_Z = 5.6;
export const CARD_STABILIZER_X = 20;
export const CARD_STABILIZER_Z = 14.7;

/** `[x, z]` offcuts: between the wing and the fuselage, and under the nose. */
export const CARD_OFFCUTS: readonly (readonly PlanePoint[])[] = [
  [
    [-32, -4.2], [28.4, -4.2], [25, 1], [22, 3.8], [12, 3.2], [2, 2],
    [-6, 1.6], [-16, 1.8], [-24, 3], [-31, 4.6], [-32, 7.2],
  ],
  [
    [-32, 7.2], [-29, 8.8], [-18, 10.6], [-6, 11.1], [6, 10], [20, 7.8], [32, 6.2],
    [32, 11.3], [26, 9.1], [20, 8.1], [14, 9.1], [8, 11.3], [8, 20.7], [-32, 20.7],
  ],
];

/** Lowest point of the main wheels, and of the tail skid. */
export const WHEEL_BOTTOM = -13;
/** Nose-up angle when all three wheels are on the ground. */
export const PARKED_PITCH = 0.166;
