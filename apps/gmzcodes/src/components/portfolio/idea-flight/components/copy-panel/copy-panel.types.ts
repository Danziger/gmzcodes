import type { ReactNode, RefObject } from 'react';

export interface CopyPanelProps {
  ref: RefObject<HTMLDivElement | null>;
  step: number;
  /** Fades out and stops taking input while the game runs. */
  isHidden: boolean;
  children?: ReactNode;
}
