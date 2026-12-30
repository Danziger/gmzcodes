export interface FlightGroundState {
  elapsedSeconds: number;
  /** Distance flown. The water and the grid scroll by it. */
  travel: number;
  height: number;
  gridOpacity: number;
  /** 0 is flat paper, 1 is open sea. */
  sea: number;
  /** How far the horizon curves away. */
  bend: number;
  /** z of the coast. Water is behind it, the paper landing strip ahead. */
  shoreZ: number;
  planeX: number;
  planeY: number;
  planeZ: number;
  planeShadow: number;
  cardShadow: number;
}
