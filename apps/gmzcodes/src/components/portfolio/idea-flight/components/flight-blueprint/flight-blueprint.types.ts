/** `[x, y, width, height]` in the 64px logo, from its top-left corner. */
export type PixelRect = readonly [number, number, number, number];

export interface PixelFill {
  rect: PixelRect;
  color: string;
}

export interface Stroke {
  /** `[x, z]` points, in scene units. */
  points: readonly (readonly [number, number])[];
  width: number;
  /** 0..1 start time within the drawing phase. */
  delay: number;
  isAccent?: boolean;
}

export interface Voxel {
  x: number;
  z: number;
  jitter: number;
}
