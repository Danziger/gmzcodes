import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import {
  AFTER_GAME_STEP_ID,
  GAME_STEP_ID,
  MAX_DPR,
  MAX_FRAME_SECONDS,
  TOUCH_STEER_RANGE,
  ideaFlightBeats,
} from './idea-flight.constants';
import type {
  IdeaFlightApi,
  IdeaFlightGameStatus,
  IdeaFlightMode,
  IdeaFlightPointer,
  IdeaFlightSceneController,
  TimelineStop,
} from './idea-flight.types';
import { clamp, ramp, sampleStops } from './idea-flight.utils';

import { prefersReducedMotion } from '@/components/common/notch/notch.utils';
import { useOverlayLock } from '@/components/common/overlay/overlay.hooks';

const STEER_KEYS: Record<string, IdeaFlightPointer | undefined> = {
  ArrowUp: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: -1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyW: { x: 0, y: 1 },
  KeyS: { x: 0, y: -1 },
  KeyA: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

/** Scroll positions, in px from the section top, paired with timeline progress. */
function measureStops(root: HTMLElement): TimelineStop[] {
  const { top, height } = root.getBoundingClientRect();
  const stops: TimelineStop[] = [];

  for (const { id, start } of ideaFlightBeats) {
    const beat = root.querySelector(`#${ id }`);

    if (beat) stops.push([beat.getBoundingClientRect().top - top, start]);
  }

  stops.push([height - window.innerHeight, 1]);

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
  const panelRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<IdeaFlightSceneController | null>(null);
  const steeringRef = useRef<IdeaFlightPointer>({ x: 0, y: 0 });
  const isPlayingRef = useRef(false);
  const [mode, setMode] = useState<IdeaFlightMode>('html');
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [game, setGame] = useState<IdeaFlightGameStatus | null>(null);

  const setPlaying = useCallback((next: boolean) => {
    isPlayingRef.current = next;
    steeringRef.current = { x: 0, y: 0 };
    setIsPlaying(next);
  }, []);

  const play = useCallback(() => setPlaying(true), [setPlaying]);
  const exit = useCallback(() => {
    // The page can only scroll once the lock is gone, and that happens in this render.
    flushSync(() => setPlaying(false));

    const beat = document.getElementById(GAME_STEP_ID);
    const box = beat?.getBoundingClientRect();

    // A phone that turned during the game changed the height of everything above.
    if (box && (box.top > 1 || box.bottom < 1)) beat?.scrollIntoView({ behavior: 'instant' });
  }, [setPlaying]);
  const keepReading = useCallback(() => {
    exit();
    document.getElementById(AFTER_GAME_STEP_ID)?.scrollIntoView();
  }, [exit]);
  const restart = useCallback(() => sceneRef.current?.restartGame(), []);

  useOverlayLock(isPlaying);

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

    /** Fills the current segment of the stepper as the next step gets closer. */
    const showStep = (scrolled: number) => {
      const next = stops.findIndex(([at], index) => index > 0 && at > scrolled + 1);
      const current = next === -1 ? ideaFlightBeats.length - 1 : next - 1;
      const filled = ramp(scrolled, stops[current][0], stops[current + 1][0]);

      panelRef.current?.style.setProperty('--stepProgress', filled.toFixed(4));
      setStep(current);
    };

    const tick = (now: number) => {
      const dtSeconds = Math.min((now - previous) / 1000, MAX_FRAME_SECONDS);
      const scrolled = -root.getBoundingClientRect().top;

      previous = now;

      if (!isPlayingRef.current) showStep(scrolled);

      scene?.tick(dtSeconds, {
        progress: clamp(sampleStops(stops, scrolled, ramp)),
        isPlaying: isPlayingRef.current,
        steering: steeringRef.current,
      });
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      if (frame || isDisposed || !isVisible) return;

      previous = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const teardown = () => {
      stop();
      scene?.dispose();
      scene = null;
      sceneRef.current = null;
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

        await next.mount(canvas, {
          palette: {
            background: colors.getPropertyValue('--cBg').trim(),
            primary: colors.getPropertyValue('--cPrimary').trim(),
            accent: colors.getPropertyValue('--cSecondary').trim(),
            ink: colors.getPropertyValue('--cTextOnBg').trim(),
          },
          onFirstFrame: () => setMode('webgl'),
          onContextLost: fallBack,
          onGameChange: setGame,
        });

        // Unmounted, or fell back, while the shaders were compiling.
        if (isDisposed) {
          next.dispose();

          return;
        }

        scene = next;
        sceneRef.current = next;
        measure();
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

    // The stepper works from the first frame, before the scene has loaded.
    measure();
    resizeObserver.observe(root);
    resizeObserver.observe(stage);
    visibilityObserver.observe(stage);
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
    const stage = stageRef.current;

    if (!isPlaying || !stage) return undefined;

    const pressed = new Set<string>();
    const playButton = playRef.current;
    let touch: PointerEvent | null = null;

    const readKeys = () => {
      const steering = { x: 0, y: 0 };

      for (const key of pressed) {
        steering.x += STEER_KEYS[key]?.x ?? 0;
        steering.y += STEER_KEYS[key]?.y ?? 0;
      }

      steeringRef.current = { x: clamp(steering.x, -1, 1), y: clamp(steering.y, -1, 1) };
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        exit();

        return;
      }

      if (!STEER_KEYS[event.code] || event.metaKey || event.ctrlKey || isTyping(event.target)) return;

      event.preventDefault();
      pressed.add(event.code);
      readKeys();
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (pressed.delete(event.code)) readKeys();
    };

    const handleBlur = () => {
      pressed.clear();
      touch = null;
      readKeys();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || touch) return;

      touch = event;
      stage.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event: PointerEvent) => {
      // A finger steers from wherever it landed.
      if (event.pointerType !== 'mouse') {
        if (event.pointerId !== touch?.pointerId) return;

        steeringRef.current = {
          x: clamp((event.clientX - touch.clientX) / TOUCH_STEER_RANGE, -1, 1),
          y: clamp((touch.clientY - event.clientY) / TOUCH_STEER_RANGE, -1, 1),
        };

        return;
      }

      // A nudged desk must not take over from the keyboard.
      if (pressed.size > 0) return;

      const box = stage.getBoundingClientRect();

      steeringRef.current = {
        x: clamp(((event.clientX - box.left) / box.width) * 2.4 - 1.2, -1, 1),
        y: clamp(1.2 - ((event.clientY - box.top) / box.height) * 2.4, -1, 1),
      };
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== touch?.pointerId) return;

      touch = null;
      steeringRef.current = { x: 0, y: 0 };
    };

    document.body.setAttribute('data-flight-session', '');
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerdown', handlePointerDown);
    stage.addEventListener('pointerup', handlePointerEnd);
    stage.addEventListener('pointercancel', handlePointerEnd);

    return () => {
      document.body.removeAttribute('data-flight-session');
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerdown', handlePointerDown);
      stage.removeEventListener('pointerup', handlePointerEnd);
      stage.removeEventListener('pointercancel', handlePointerEnd);
      playButton?.focus({ preventScroll: true });
    };
  }, [exit, isPlaying]);

  return {
    mode,
    step,
    isPlaying,
    game,
    rootRef,
    stageRef,
    canvasRef,
    logoRef,
    panelRef,
    playRef,
    play,
    restart,
    exit,
    keepReading,
  };
}
