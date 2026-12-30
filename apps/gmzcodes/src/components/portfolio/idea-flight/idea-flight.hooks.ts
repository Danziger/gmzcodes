import { useCallback, useEffect, useRef, useState } from 'react';

import {
  MAX_DPR,
  MAX_FRAME_SECONDS,
  PLAY_REWIND_LIMIT,
  PLAY_WINDOW_END,
  PLAY_WINDOW_START,
  READING_LINE,
  ideaFlightBeatProgress,
  ideaFlightBeats,
} from './idea-flight.constants';
import type {
  IdeaFlightApi,
  IdeaFlightKeyboardInput,
  IdeaFlightMode,
  IdeaFlightPointer,
  IdeaFlightSceneController,
  TimelineStop,
} from './idea-flight.types';
import { clamp, ramp, sampleStops } from './idea-flight.utils';

import { prefersReducedMotion } from '@/components/common/notch/notch.utils';

const STEER_KEYS: Record<string, IdeaFlightKeyboardInput | undefined> = {
  ArrowUp: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: -1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

/** Scroll positions, in px from the section top, paired with timeline progress. */
function measureStops(root: HTMLElement): TimelineStop[] {
  const viewport = window.innerHeight;
  const { top, height } = root.getBoundingClientRect();
  const stops: TimelineStop[] = [[0, 0]];

  for (const { id } of ideaFlightBeats) {
    const beat = root.querySelector(`#${ id }`);

    if (!beat) continue;

    stops.push([beat.getBoundingClientRect().top - top - viewport * READING_LINE, ideaFlightBeatProgress[id]]);
  }

  stops.push([height - viewport, 1]);

  return stops;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && target.matches('input, textarea, select, [contenteditable="true"]');
}

/**
 * Owns everything between the page and the scene: scroll progress, the single
 * frame loop, input, and the switch to stills.
 */
export function useIdeaFlight(): IdeaFlightApi {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const pointerRef = useRef<IdeaFlightPointer>({ x: 0, y: 0 });
  const keyboardRef = useRef<IdeaFlightKeyboardInput>({ x: 0, y: 0 });
  const isPlayingRef = useRef(false);
  const peakRef = useRef(0);
  const [mode, setMode] = useState<IdeaFlightMode>('html');
  const [isPlaying, setIsPlaying] = useState(false);

  const setPlaying = useCallback((next: boolean) => {
    isPlayingRef.current = next;
    peakRef.current = 0;
    pointerRef.current = { x: 0, y: 0 };
    keyboardRef.current = { x: 0, y: 0 };
    setIsPlaying(next);
  }, []);

  const releaseControls = useCallback(() => setPlaying(false), [setPlaying]);
  const togglePlay = useCallback(() => setPlaying(!isPlayingRef.current), [setPlaying]);

  const steer = useCallback((pointer: IdeaFlightPointer) => {
    pointerRef.current = pointer;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const logo = logoRef.current;

    if (!root || !stage || !canvas || !logo) return undefined;

    let scene: IdeaFlightSceneController | null = null;
    let stops: TimelineStop[] = [];
    let frame = 0;
    let previous = 0;
    let isVisible = true;
    let isDisposed = false;

    const measure = () => {
      const stageBox = stage.getBoundingClientRect();
      const logoBox = logo.getBoundingClientRect();

      stops = measureStops(root);
      scene?.resize(stageBox.width, stageBox.height, Math.min(window.devicePixelRatio, MAX_DPR), {
        x: logoBox.left + logoBox.width / 2 - stageBox.left - stageBox.width / 2,
        y: logoBox.top + logoBox.height / 2 - stageBox.top - stageBox.height / 2,
        size: logoBox.width,
      });
    };

    /** Scroll jitter must not end play mode. A real rewind, or leaving the flight, does. */
    const checkPlay = (progress: number) => {
      if (!isPlayingRef.current) return;

      const hasStarted = peakRef.current > 0;
      const isInWindow = progress >= PLAY_WINDOW_START && progress <= PLAY_WINDOW_END;

      if (isInWindow) peakRef.current = Math.max(peakRef.current, progress);
      if (hasStarted && (!isInWindow || progress < peakRef.current - PLAY_REWIND_LIMIT)) setPlaying(false);
    };

    const tick = (now: number) => {
      const dtSeconds = Math.min((now - previous) / 1000, MAX_FRAME_SECONDS);
      const progress = clamp(sampleStops(stops, -root.getBoundingClientRect().top, ramp));

      previous = now;
      checkPlay(progress);
      scene?.tick(dtSeconds, {
        progress,
        isPlaying: isPlayingRef.current,
        pointer: pointerRef.current,
        keyboardInput: keyboardRef.current,
      });
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      if (frame || !scene || !isVisible) return;

      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const teardown = () => {
      stop();
      scene?.dispose();
      scene = null;
    };

    const fallBack = () => {
      isDisposed = true;
      teardown();
      setPlaying(false);
      setMode('stills');
    };

    const load = async () => {
      if (prefersReducedMotion()) {
        fallBack();

        return;
      }

      try {
        const { IdeaFlightScene } = await import('./idea-flight');

        if (isDisposed) return;

        const next = new IdeaFlightScene();
        const colors = getComputedStyle(root);

        scene = next;
        await next.mount(canvas, {
          palette: {
            background: colors.getPropertyValue('--cBg').trim(),
            primary: colors.getPropertyValue('--cPrimary').trim(),
            accent: colors.getPropertyValue('--cSecondary').trim(),
            ink: colors.getPropertyValue('--cTextOnBg').trim(),
          },
          onFirstFrame: () => setMode('webgl'),
          onContextLost: fallBack,
        });

        if (isDisposed) return;

        measure();
        start();
      } catch {
        // No WebGL, or the chunk did not load. The page still has to work.
        if (!isDisposed) fallBack();
      }
    };

    const resizeObserver = new ResizeObserver(measure);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;

      if (isVisible) start();
      else stop();
    });
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => {
      if (motionQuery.matches && !isDisposed) fallBack();
    };

    resizeObserver.observe(root);
    resizeObserver.observe(stage);
    visibilityObserver.observe(root);
    motionQuery.addEventListener('change', handleMotionChange);
    void load();

    return () => {
      isDisposed = true;
      teardown();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [setPlaying]);

  useEffect(() => {
    if (!isPlaying) return undefined;

    const pressed = new Set<string>();

    const readKeys = () => {
      const input = { x: 0, y: 0 };

      for (const key of pressed) {
        input.x += STEER_KEYS[key]?.x ?? 0;
        input.y += STEER_KEYS[key]?.y ?? 0;
      }

      keyboardRef.current = input;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPlaying(false);

        return;
      }

      if (!STEER_KEYS[event.key] || isTyping(event.target)) return;

      event.preventDefault();
      pressed.add(event.key);
      readKeys();
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      pressed.delete(event.key);
      readKeys();
    };

    const handleBlur = () => {
      pressed.clear();
      readKeys();
    };

    // Touch steers from the pad only, so the page can still scroll.
    const handlePointerMove = (event: PointerEvent) => {
      const box = stageRef.current?.getBoundingClientRect();

      if (!box || event.pointerType === 'touch') return;

      pointerRef.current = {
        x: clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1),
        y: clamp(1 - ((event.clientY - box.top) / box.height) * 2, -1, 1),
      };
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [isPlaying, setPlaying]);

  return { mode, isPlaying, rootRef, stageRef, canvasRef, logoRef, togglePlay, releaseControls, steer };
}
