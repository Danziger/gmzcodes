import type { IdeaFlightGameStatus } from '../../idea-flight.types';

export interface FlightHudProps {
  game: IdeaFlightGameStatus;
  onRestart: () => void;
  onKeepReading: () => void;
  onExit: () => void;
}
