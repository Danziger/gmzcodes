'use client';

import { useEffect, useRef } from 'react';

import { JsPaint } from './js-paint';
import styles from './js-paint.module.scss';
import type { JsPaintBindings } from './js-paint.types';

export function JsPaintCanvas({ onReady }: JsPaintBindings) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return undefined;

    const jsPaint = new JsPaint(canvas);

    onReadyRef.current(jsPaint);

    return () => jsPaint.destroy();
  }, []);

  return <canvas ref={canvasRef} className={styles.root} />;
}
