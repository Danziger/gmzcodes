'use client';

import { OverlayContext, useOverlayScrollLock, useOverlayState } from './overlay.hooks';
import type { OverlayProviderProps } from './overlay.types';

export function OverlayProvider({ children }: OverlayProviderProps) {
  const overlay = useOverlayState();

  useOverlayScrollLock(overlay.open);

  return (
    <OverlayContext.Provider value={overlay}>
      {children}
    </OverlayContext.Provider>
  );
}
