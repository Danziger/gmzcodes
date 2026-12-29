'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import type { HeroCanvasState, HeroProps } from './hero.types';

import { HAS_CURSOR, HAS_TOUCH } from '@/lib/browser.constants';

const HERO_IN_VIEW_RATIO = 0.92;

function subscribeToNothing() {
  return () => {};
}

function isTouchOnly() {
  return HAS_TOUCH && !HAS_CURSOR;
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function useHeroCanvas(restRef: HeroProps['restRef']): HeroCanvasState {
  const heroRef = useRef<HTMLElement>(null);
  const touchOnly = useSyncExternalStore(subscribeToNothing, isTouchOnly, () => false);
  const [isAway, setIsAway] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [isSession, setIsSession] = useState(false);

  const onPristineChange = useCallback((pristine: boolean) => {
    setHasDrawn(!pristine);
    setIsSession(!pristine);
  }, []);

  const engageSession = useCallback(() => {
    setIsSession(true);
  }, []);

  const exitSession = useCallback(() => {
    setIsSession(false);
  }, []);

  const showMore = useCallback(() => {
    restRef.current?.scrollIntoView({
      behavior: scrollBehavior(),
      block: 'start',
    });
  }, [restRef]);

  const resumeDrawing = useCallback(() => {
    setIsSession(true);
    window.scrollTo({
      top: 0,
      behavior: scrollBehavior(),
    });
  }, []);

  useEffect(() => {
    const hero = heroRef.current;

    if (!hero) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;

      const nextAway = entry.intersectionRatio < HERO_IN_VIEW_RATIO;

      setIsAway(nextAway);
      if (nextAway) setIsSession(false);
    }, { threshold: [0, 0.5, HERO_IN_VIEW_RATIO, 0.96, 1] });

    observer.observe(hero);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isSession) document.body.setAttribute('data-paint-session', '');
    else document.body.removeAttribute('data-paint-session');

    return () => {
      document.body.removeAttribute('data-paint-session');
    };
  }, [isSession]);

  useEffect(() => {
    if (!isSession) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsSession(false);
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSession]);

  useLayoutEffect(() => {
    if (!touchOnly || !isSession) return undefined;

    const html = document.documentElement;
    const previous = html.style.overflowY;

    window.scrollTo(0, 0);
    html.style.overflowY = 'hidden';

    const freeze = () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('scroll', freeze);

    return () => {
      window.removeEventListener('scroll', freeze);
      html.style.overflowY = previous;
    };
  }, [isSession, touchOnly]);

  return {
    heroRef,
    isAway,
    hasDrawn,
    isSession,
    showMore,
    resumeDrawing,
    exitSession,
    engageSession,
    onPristineChange,
  };
}
