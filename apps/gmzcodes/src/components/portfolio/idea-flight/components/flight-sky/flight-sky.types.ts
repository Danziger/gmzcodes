export interface Cloud {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface FlightSkyState {
  progress: number;
  travel: number;
  drift: number;
  /** 0 is the side view, 1 is the game camera behind the plane. */
  chase: number;
}
