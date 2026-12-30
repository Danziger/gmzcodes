import type { PointerEvent } from 'react';

import { clamp } from '../../idea-flight.utils';

import styles from './flight-controls.module.scss';
import type { FlightControlsProps } from './flight-controls.types';

/** Shown while the visitor is flying. The pad is touch only, and the rest of the page still scrolls. */
export function FlightControls({ onSteer, onRelease }: FlightControlsProps) {
  const handleDrag = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();

    onSteer({
      x: clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1),
      y: clamp(1 - ((event.clientY - box.top) / box.height) * 2, -1, 1),
    });
  };

  return (
    <div className={styles.root}>
      <p className={styles.hint}>Mouse or arrow keys to steer. Esc to let go.</p>
      <div className={styles.pad} aria-hidden="true" onPointerDown={handleDrag} onPointerMove={handleDrag}>
        Drag here to steer
      </div>
      <button className={styles.release} type="button" onClick={onRelease}>
        Autopilot / Keep scrolling
      </button>
    </div>
  );
}
