'use client';

import { IntervalDemo } from './components/interval-demo/interval-demo.component';
import { RafDemo } from './components/raf-demo/raf-demo.component';
import { ThrottledDemo } from './components/throttled-demo/throttled-demo.component';
import { TimeoutDemo } from './components/timeout-demo/timeout-demo.component';
import styles from './corre.module.scss';

export function CorreDocs() {
  return (
    <div className={styles.root}>
      <section className={styles.section}>
        <h2 className={styles.title}>Live demos</h2>
        <TimeoutDemo />
        <IntervalDemo />
        <ThrottledDemo />
        <RafDemo />
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>Install</h2>
        <pre className={styles.codeBlock}><code>pnpm add @gmzcodes/corre</code></pre>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>API</h2>
        <ul className={styles.apiList}>
          <li><code>useTimeout(callback, delay, deps?)</code></li>
          <li><code>useInterval(callback, delay, deps?)</code></li>
          <li><code>useRAF(callback, isRunning?)</code></li>
          <li><code>useThrottledRAF(callback, delay, isRunning?)</code></li>
          <li><code>useThrottledCallback(callback, delay, deps?, options?)</code></li>
        </ul>
      </section>
    </div>
  );
}
