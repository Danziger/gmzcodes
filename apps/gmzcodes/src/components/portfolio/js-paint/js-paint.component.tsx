'use client';

import { useEffect, useRef } from 'react';

import { JsPaint } from './js-paint';
import styles from './js-paint.module.scss';
import type { PaintBindings } from './js-paint.types';

export function JsPaintCanvas({
  paintRoot,
  cursor,
  attribution,
  onReady,
}: PaintBindings) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bindings = useRef({ cursor, attribution, onReady });

  useEffect(() => {
    bindings.current = { cursor, attribution, onReady };
  }, [cursor, attribution, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = paintRoot.current;

    if (!canvas || !root) return undefined;

    const paint = new JsPaint({
      canvas,
      paintRoot: root,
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
    });

    bindings.current.onReady(paint);

    return () => paint.destroy();
  }, [paintRoot]);

  return <canvas ref={canvasRef} className={styles.root} />;
}
