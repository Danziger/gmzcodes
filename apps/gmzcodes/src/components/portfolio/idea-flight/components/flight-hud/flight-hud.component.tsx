import { clsx } from 'clsx';
import { createPortal } from 'react-dom';

import styles from './flight-hud.module.scss';
import type { FlightHudProps } from './flight-hud.types';

const LOW_TIME = 5;

/** Clock, score, and the ways on: fly again, keep reading, or leave with Esc. */
export function FlightHud({ game, onRestart, onKeepReading, onExit }: FlightHudProps) {
  const { phase, score, best, secondsLeft, ending } = game;
  const rings = score === 1 ? '1 ring' : `${ score } rings`;

  return (
    <div className={styles.root}>
      <dl className={styles.stats}>
        <div className={clsx(styles.stat, secondsLeft <= LOW_TIME && styles.low)}>
          <dt>Time</dt>
          <dd>{secondsLeft}</dd>
        </div>
        <div className={styles.stat}>
          <dt>Rings</dt>
          <dd>{score}</dd>
        </div>
      </dl>

      {phase === 'ready' ? (
        <div className={styles.hint}>
          <p>Fly through the rings. Miss one and you have to circle back. Mind the mountains.</p>
          <p className={styles.mouseHint}>Steer with the mouse, the arrow keys or WASD.</p>
          <p className={styles.touchHint}>Drag anywhere to steer.</p>
        </div>
      ) : null}

      {phase === 'over' ? (
        <div className={styles.result} role="alert">
          <p className={styles.ending}>{ending === 'crash' ? 'Crashed.' : 'Out of time.'}</p>
          <p>{`${ rings }. Best so far: ${ best }.`}</p>
          <div className={styles.actions}>
            <button className={styles.again} type="button" autoFocus onClick={onRestart}>Fly again</button>
            <button className={styles.keepReading} type="button" onClick={onKeepReading}>Keep reading</button>
          </div>
        </div>
      ) : null}

      {/* Next to the nav, which is outside this section and above it. */}
      {createPortal(
        <button className={styles.escape} type="button" onClick={onExit}>Esc</button>,
        document.body,
      )}
    </div>
  );
}
