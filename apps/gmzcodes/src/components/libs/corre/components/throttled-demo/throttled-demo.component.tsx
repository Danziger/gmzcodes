'use client';

import { useState } from 'react';
import { useThrottledCallback } from '@gmzcodes/corre';

import styles from './throttled-demo.module.scss';

export function ThrottledDemo() {
  const [clicks, setClicks] = useState(0);
  const [handled, setHandled] = useState(0);
  const throttled = useThrottledCallback(() => setHandled((h) => h + 1), 1000);
  return (
    <div>
      <p>useThrottledCallback: {handled} handled / {clicks} clicked</p>
      <button type="button" className={styles.button} onClick={() => { setClicks((c) => c + 1); throttled(); }}>
        Click fast
      </button>
    </div>
  );
}
