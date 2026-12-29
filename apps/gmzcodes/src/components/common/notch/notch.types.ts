/** Render state for the shared notch indicator. */
export interface NotchState {
  /** Left offset of the notch, in pixels, relative to its containing block. */
  x: number;
  width: number;
  /** `-1` leans left, `1` leans right, `0` is upright. */
  lean: number;
  /** Skip every notch transition, including the raise and lean path. */
  instant: boolean;
  /** `true` when the bite is open. `false` parks the tip on the baseline. */
  raised: boolean;
  /**
   * Snap the horizontal position while the path can still animate.
   * Used when the notch must stick to a moving target, such as a marquee reveal.
   */
  tracking: boolean;
}

/** Last committed notch box, used to decide appear versus move. */
export interface NotchBox {
  x: number;
  width: number;
}

/** Shared appear, hide, move, and follow controls for one notch. */
export interface NotchMotion {
  notch: NotchState;
  show: (x: number, width?: number) => void;
  hide: () => void;
  follow: (x: number, width?: number) => void;
}

export interface NotchProps {
  notch: NotchState;
  border?: number;
  borderColor?: string;
}
