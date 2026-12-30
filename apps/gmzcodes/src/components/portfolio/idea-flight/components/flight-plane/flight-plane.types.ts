import type { Material, Object3D } from 'three';

import type { IdeaFlightPalette } from '../../idea-flight.types';

export type PlanePoint = readonly [number, number];

export interface PlaneRect {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface FlightPlaneOptions {
  palette: IdeaFlightPalette;
  fontFamily: string;
}

/** A toy part that pops in once the card turns into the low-poly plane. */
export interface PopPart {
  object: Object3D;
  start: number;
}

export interface BoxOptions {
  size: readonly [number, number, number];
  position?: readonly [number, number, number];
  material: Material;
}
