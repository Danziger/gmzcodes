'use client';

import { useEffect, useRef, type RefObject } from 'react';

import { JsPaint } from './js-paint';
import styles from './js-paint.module.scss';
import type { JsPaintOptions } from './js-paint.types';

type PaintBindings = Omit<JsPaintOptions, 'canvas' | 'contentRoot' | 'footerRoot'> & {
  contentRoot: RefObject<HTMLElement | null>;
  footerRoot: RefObject<HTMLElement | null>;
  onReady: (paint: JsPaint) => void;
};

export function JsPaintCanvas({
  contentRoot,
  footerRoot,
  cursor,
  attribution,
  isRulerActive,
  onReady,
}: PaintBindings) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bindings = useRef({ cursor, attribution, isRulerActive, onReady });

  useEffect(() => {
    bindings.current = { cursor, attribution, isRulerActive, onReady };
  }, [cursor, attribution, isRulerActive, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const content = contentRoot.current;
    const footer = footerRoot.current;

    if (!canvas || !content || !footer) return undefined;

    const paint = new JsPaint({
      canvas,
      contentRoot: content,
      footerRoot: footer,
      cursor: {
        update: (x, y, label) => bindings.current.cursor.update(x, y, label),
        setModeForElement: (target) => bindings.current.cursor.setModeForElement(target),
        hide: () => bindings.current.cursor.hide(),
        show: () => bindings.current.cursor.show(),
        disableNative: () => bindings.current.cursor.disableNative(),
        enableNative: () => bindings.current.cursor.enableNative(),
      },
      attribution: {
        show: (artist) => bindings.current.attribution.show(artist),
        hide: () => bindings.current.attribution.hide(),
      },
      isRulerActive: () => bindings.current.isRulerActive(),
    });

    bindings.current.onReady(paint);

    return () => paint.destroy();
  }, [contentRoot, footerRoot]);

  return <canvas ref={canvasRef} className={styles.root} />;
}
