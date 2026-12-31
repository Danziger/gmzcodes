import type { RefObject } from 'react';

export interface HeroProps {
  restRef: RefObject<HTMLElement | null>;
}

export interface HeroCanvasState {
  heroRef: RefObject<HTMLElement | null>;
  isAway: boolean;
  hasDrawn: boolean;
  isSession: boolean;
  showMore: () => void;
  resumeDrawing: () => void;
  exitSession: () => void;
  engageSession: () => void;
  onPristineChange: (pristine: boolean) => void;
}
