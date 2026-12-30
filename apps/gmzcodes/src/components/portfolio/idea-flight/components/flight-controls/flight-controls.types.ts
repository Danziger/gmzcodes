import type { IdeaFlightPointer } from '../../idea-flight.types';

export interface FlightControlsProps {
  onSteer: (pointer: IdeaFlightPointer) => void;
  onRelease: () => void;
}
