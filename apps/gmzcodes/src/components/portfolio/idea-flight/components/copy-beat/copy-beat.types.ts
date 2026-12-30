import type { ReactNode } from 'react';

import type { IdeaFlightBeat } from '../../idea-flight.types';

export interface CopyBeatProps {
  beat: IdeaFlightBeat;
  hasStill: boolean;
  children?: ReactNode;
}
