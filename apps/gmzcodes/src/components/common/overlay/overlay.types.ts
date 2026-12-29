import type { ReactNode } from 'react';

export type OverlayRelease = () => void;

export interface OverlayContextValue {
  open: boolean;
  acquire: () => OverlayRelease;
}

export interface OverlayProviderProps {
  children: ReactNode;
}
