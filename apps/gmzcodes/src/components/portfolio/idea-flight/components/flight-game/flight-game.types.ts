import type { Mesh, Vector3 } from 'three';

import type { IdeaFlightPalette, IdeaFlightGameStatus } from '../../idea-flight.types';

export interface FlightGameOptions {
  palette: IdeaFlightPalette;
  onChange: (status: IdeaFlightGameStatus) => void;
}

export interface Ring {
  mesh: Mesh;
  center: Vector3;
  heading: number;
  /** Seconds since the plane went through, or -1. */
  takenFor: number;
}

export interface Mountain {
  x: number;
  z: number;
  radius: number;
  height: number;
  turn: number;
  /** Number of the ring it was placed with. It is removed some rings later. */
  ring: number;
}

export interface Shard {
  position: Vector3;
  velocity: Vector3;
}
