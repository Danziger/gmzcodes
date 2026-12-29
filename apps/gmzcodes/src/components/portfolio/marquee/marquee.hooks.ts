'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { MarqueeHover, MarqueeLogoId, MarqueeSizer } from './marquee.types';
import { initialLogoSizes, logoSizeLog, resizedLogo } from './marquee.utils';

export const MarqueeSizerContext = createContext<MarqueeSizer | null>(null);
export const MarqueeHoverContext = createContext<MarqueeHover | null>(null);

export function useMarqueeSizer(): MarqueeSizer | null {
  return useContext(MarqueeSizerContext);
}

export function useMarqueeHover(): MarqueeHover | null {
  return useContext(MarqueeHoverContext);
}

export function useMarqueeSizerState(): MarqueeSizer {
  const [sizes, setSizes] = useState(initialLogoSizes);
  const skipLog = useRef(true);

  const resize = useCallback((id: MarqueeLogoId, delta: number) => {
    setSizes((current) => {
      const nextSize = resizedLogo(current[id], delta);

      if (nextSize === current[id]) return current;

      return { ...current, [id]: nextSize };
    });
  }, []);

  const nudge = useCallback((id: MarqueeLogoId, delta: number) => {
    setSizes((current) => {
      const size = current[id];
      const offsetY = size.offsetY + delta;

      if (offsetY === size.offsetY) return current;

      return { ...current, [id]: { ...size, offsetY } };
    });
  }, []);

  useEffect(() => {
    if (skipLog.current) {
      skipLog.current = false;

      return;
    }

    console.log(logoSizeLog(sizes));
  }, [sizes]);

  return useMemo(() => ({ sizes, resize, nudge }), [sizes, resize, nudge]);
}
