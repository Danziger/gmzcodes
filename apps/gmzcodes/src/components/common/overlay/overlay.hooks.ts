'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import type { OverlayContextValue, OverlayRelease } from './overlay.types';

export const OverlayContext = createContext<OverlayContextValue | null>(null);

export function useOverlay(): OverlayContextValue {
  const overlay = useContext(OverlayContext);

  if (!overlay) throw new Error('OverlayProvider missing');

  return overlay;
}

export function useOverlayState(): OverlayContextValue {
  const [count, setCount] = useState(0);
  const acquire = useCallback((): OverlayRelease => {
    setCount((current) => current + 1);

    return () => {
      setCount((current) => Math.max(0, current - 1));
    };
  }, []);

  return useMemo(() => ({
    open: count > 0,
    acquire,
  }), [acquire, count]);
}

export function useOverlayLock(locked: boolean) {
  const { acquire } = useOverlay();

  useLayoutEffect(() => {
    if (!locked) return undefined;

    return acquire();
  }, [acquire, locked]);
}

export function useOverlayScrollLock(locked: boolean) {
  useLayoutEffect(() => {
    if (!locked) return undefined;

    const html = document.documentElement;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    const lock = () => {
      if (html.style.overflowY !== 'hidden') html.style.overflowY = 'hidden';
    };

    const freeze = () => {
      if (window.scrollX !== scrollX || window.scrollY !== scrollY) {
        window.scrollTo(scrollX, scrollY);
      }
    };

    html.setAttribute('data-overlay-open', '');
    lock();

    const observer = new MutationObserver(lock);

    observer.observe(html, { attributeFilter: ['style'], attributes: true });
    window.addEventListener('scroll', freeze);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', freeze);
      html.removeAttribute('data-overlay-open');
      html.style.overflowY = '';
      window.scrollTo(scrollX, scrollY);
    };
  }, [locked]);
}
