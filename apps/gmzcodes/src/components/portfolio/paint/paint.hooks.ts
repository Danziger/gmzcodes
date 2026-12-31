'use client';

import { useEffect, useRef } from 'react';

import { COLOR_TO_FREQ, PAINT_KEY_RATE } from './paint.constants';
import type { PaintInputArgs } from './paint.types';
import { eventElement, eventPoint, isPaintControl } from './paint.utils';

import { AudioService } from '@/lib/audio';
import { HAS_CURSOR, HAS_TOUCH, IS_DESKTOP } from '@/lib/browser.constants';
import { clamp } from '@/lib/math';

function playFill(style: string) {
  const frequency = COLOR_TO_FREQ[style.toUpperCase()];

  if (frequency == null) return;

  AudioService.playFreq(frequency);
  AudioService.resume();
}

export function usePaintInput({
  paintRoot,
  canvas,
  cursorRef,
  isActive,
  isSession,
}: PaintInputArgs) {
  const canvasRef = useRef(canvas);
  const drawingRef = useRef(isActive);
  const sessionRef = useRef(isSession);

  useEffect(() => {
    canvasRef.current = canvas;
    drawingRef.current = isActive;
    sessionRef.current = isSession;
  }, [canvas, isActive, isSession]);

  useEffect(() => {
    const root = paintRoot.current;

    if (!root || !canvas) return undefined;

    let pointerInside = false;
    let mousePressed = false;
    let spacePressed = false;
    let keysIntervalID: number | null = null;
    const pressedKeys: Record<string, boolean> = {};
    let resetHybrid = () => undefined;

    const currentCanvas = () => canvasRef.current;
    const currentCursor = () => cursorRef.current;

    const containsTarget = (target: EventTarget | null) => {
      const element = eventElement(target);

      return Boolean(element && root.contains(element));
    };

    const hideCursorOutside = () => {
      pointerInside = false;
      delete root.dataset.drawableHover;
      currentCursor()?.hide();
    };

    const isDrawableTarget = (target: EventTarget | null, clientX: number, clientY: number) => {
      const jsPaint = currentCanvas();
      const element = eventElement(target);

      if (!jsPaint || !jsPaint.containsClient(clientX, clientY)) return false;
      if (!element) return false;
      if (element.closest('nav')) return false;
      if (isPaintControl(element)) return false;

      return true;
    };

    const setMouseMode = () => {
      if (!HAS_CURSOR || !HAS_TOUCH) return;

      document.removeEventListener('touchstart', handleTouchStart);
      resetHybrid = () => {
        document.addEventListener('touchstart', handleTouchStart);
      };
    };

    const setTouchMode = () => {
      if (!HAS_CURSOR || !HAS_TOUCH) return;

      currentCursor()?.hide();
      document.addEventListener('touchmove', handleMove);
      document.addEventListener('touchend', handleStop);
      document.addEventListener('touchcancel', handleStop);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleStop);
      document.removeEventListener('mouseleave', handleStop);
      resetHybrid = () => {
        document.removeEventListener('touchmove', handleMove);
        document.removeEventListener('touchend', handleStop);
        document.removeEventListener('touchcancel', handleStop);
        document.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleStop);
        document.addEventListener('mouseleave', handleStop);
      };
    };

    const resetHybridMode = () => {
      if (!HAS_CURSOR || !HAS_TOUCH) return;

      resetHybrid();

      if (pointerInside) currentCursor()?.show();
    };

    const beginAt = (clientX: number, clientY: number, isPrimary: boolean) => {
      const jsPaint = currentCanvas();

      if (!jsPaint || !drawingRef.current) return;

      const point = jsPaint.toGrid(clientX, clientY);

      jsPaint.beginStroke(point.x, point.y, isPrimary);

      try {
        playFill(isPrimary ? jsPaint.color : '#FFFFFF');
      } catch { /* Keep drawing if audio fails. */ }

      currentCursor()?.update(point.clientX, point.clientY, `${ point.x + 1 } , ${ point.y + 1 }`);
    };

    const dragAt = (clientX: number, clientY: number, target: EventTarget | null) => {
      const jsPaint = currentCanvas();

      if (!jsPaint) return;

      const point = jsPaint.toGrid(clientX, clientY);
      const moved = jsPaint.cursorX !== point.x || jsPaint.cursorY !== point.y;

      if (jsPaint.drawing) jsPaint.continueStroke(point.x, point.y);
      else jsPaint.moveCursor(point.x, point.y);

      if (moved) {
        currentCursor()?.update(point.clientX, point.clientY, `${ point.x + 1 } , ${ point.y + 1 }`);
      }

      if (!jsPaint.drawing) currentCursor()?.setModeForElement(eventElement(target));

      if (AudioService.enabled) {
        const sample = jsPaint.drawing ? jsPaint.color : jsPaint.pixelColor(point.x, point.y);

        try {
          playFill(sample);
        } catch { /* Keep drawing if audio fails. */ }
      }
    };

    function handleTouchStart(event: TouchEvent) {
      setTouchMode();

      const jsPaint = currentCanvas();

      if (!jsPaint || keysIntervalID || jsPaint.disabled || !drawingRef.current) return;

      const target = eventElement(event.target);

      if (!containsTarget(target) || isPaintControl(target)) return;

      const touch = event.changedTouches[0] ?? event.touches[0];

      if (!touch) return;

      mousePressed = true;
      beginAt(touch.clientX, touch.clientY, true);
    }

    function handleMouseDown(event: MouseEvent) {
      setMouseMode();

      const jsPaint = currentCanvas();

      if (!jsPaint || keysIntervalID || jsPaint.disabled || !drawingRef.current) return;

      const element = eventElement(event.target);

      if (!containsTarget(element) || isPaintControl(element)) return;

      if (event.which !== 2) {
        mousePressed = true;
        beginAt(event.clientX, event.clientY, event.which === 1);
      }
    }

    function handleContextMenu(event: MouseEvent) {
      const jsPaint = currentCanvas();

      if (!jsPaint || jsPaint.disabled || !drawingRef.current) return;

      const target = eventElement(event.target);

      if (!containsTarget(target)) return;

      if (!target || (target.tagName !== 'A'
        && target.parentElement?.tagName !== 'A' && window.getSelection()?.toString() === '')) {
        event.preventDefault();
      }
    }

    function handleMove(event: MouseEvent | TouchEvent) {
      const jsPaint = currentCanvas();

      if (!root || !jsPaint || keysIntervalID) return;

      const point = eventPoint(event);

      if (!point) return;

      const drawable = isDrawableTarget(event.target, point.clientX, point.clientY);
      const inside = drawable || jsPaint.drawing;

      pointerInside = drawable;

      if (!inside) {
        hideCursorOutside();

        return;
      }

      event.stopPropagation();

      if (sessionRef.current && drawingRef.current && 'touches' in event && event.cancelable) {
        event.preventDefault();
      }

      if (drawable) {
        root.dataset.drawableHover = '';
        currentCursor()?.show();
      } else {
        delete root.dataset.drawableHover;
        currentCursor()?.hide();
      }

      dragAt(point.clientX, point.clientY, event.target);
    }

    function handleStop() {
      const jsPaint = currentCanvas();

      if (!spacePressed && !mousePressed) return;

      mousePressed = false;
      jsPaint?.endStroke();
      resetHybridMode();
    }

    function keysUpdate() {
      const jsPaint = currentCanvas();

      if (!jsPaint) return;

      let x = jsPaint.cursorX ?? 0;
      let y = jsPaint.cursorY ?? 0;

      x += pressedKeys.ArrowRight ? 1 : 0;
      x -= pressedKeys.ArrowLeft ? 1 : 0;
      y -= pressedKeys.ArrowUp ? 1 : 0;
      y += pressedKeys.ArrowDown ? 1 : 0;

      const nextX = clamp(0, x, (jsPaint.width - 1) / jsPaint.unit | 0);
      const nextY = clamp(0, y, (jsPaint.height - 1) / jsPaint.unit | 0);

      if (jsPaint.drawing) jsPaint.continueStroke(nextX, nextY);
      else jsPaint.moveCursor(nextX, nextY);
    }

    function handleKeyDown(event: KeyboardEvent) {
      const jsPaint = currentCanvas();

      if (!jsPaint || event.repeat || jsPaint.disabled || !pointerInside || !drawingRef.current) return;

      if (event.key === ' ' || (event.key === 'Shift' && spacePressed)) {
        spacePressed = true;
        jsPaint.beginStroke(jsPaint.cursorX ?? 0, jsPaint.cursorY ?? 0, !event.shiftKey);

        return;
      }

      if (!event.key.startsWith('Arrow')) return;

      currentCursor()?.disableNative();
      currentCursor()?.show();
      pressedKeys[event.key] = true;
      window.clearInterval(keysIntervalID ?? undefined);
      keysUpdate();
      keysIntervalID = window.setTimeout(() => {
        keysIntervalID = window.setInterval(keysUpdate, PAINT_KEY_RATE);
      }, PAINT_KEY_RATE * 2);
    }

    function handleKeyUp(event: KeyboardEvent) {
      const jsPaint = currentCanvas();

      if (!jsPaint || event.repeat || jsPaint.disabled) return;

      if (event.key === ' ') {
        spacePressed = false;
        jsPaint.endStroke();
      } else if (event.key === 'Shift') {
        jsPaint.setColor(jsPaint.color);
      }

      if (!event.key.startsWith('Arrow')) return;

      delete pressedKeys[event.key];

      if (Object.keys(pressedKeys).length === 0) {
        currentCursor()?.enableNative();
        window.clearInterval(keysIntervalID ?? undefined);
        keysIntervalID = null;
      }
    }

    const resize = () => {
      const jsPaint = currentCanvas();

      if (!jsPaint) return;

      const width = Math.round(root.clientWidth);
      const height = Math.round(root.clientHeight);

      if (width === 0 || height === 0) return;

      jsPaint.resize(width, height);
    };

    resize();

    const observer = new ResizeObserver(resize);

    observer.observe(root);
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);

    if (HAS_CURSOR) {
      document.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('mousemove', handleMove);
      document.addEventListener('mouseup', handleStop);
      document.addEventListener('mouseleave', handleStop);
    } else if (HAS_TOUCH) {
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchmove', handleMove, { passive: false });
      document.addEventListener('touchend', handleStop);
      document.addEventListener('touchcancel', handleStop);
    }

    if (HAS_CURSOR && HAS_TOUCH) {
      document.addEventListener('touchstart', handleTouchStart, { passive: true });
      document.addEventListener('touchmove', handleMove, { passive: false });
    }

    document.addEventListener('contextmenu', handleContextMenu);

    if (IS_DESKTOP) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('keyup', handleKeyUp);
    }

    return () => {
      observer.disconnect();
      window.clearInterval(keysIntervalID ?? undefined);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleStop);
      document.removeEventListener('mouseleave', handleStop);
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleStop);
      document.removeEventListener('touchcancel', handleStop);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [canvas, cursorRef, paintRoot]);
}
