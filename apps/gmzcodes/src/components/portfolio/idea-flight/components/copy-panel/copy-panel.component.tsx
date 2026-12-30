import { clsx } from 'clsx';

import { IDEA_FLIGHT_TITLE_ID, ideaFlightBeats, ideaFlightStoryTitle } from '../../idea-flight.constants';

import { ScrambleText } from './components/scramble-text/scramble-text.component';
import { Stepper } from './components/stepper/stepper.component';
import styles from './copy-panel.module.scss';
import type { CopyPanelProps } from './copy-panel.types';

/** Stays on the stage while the page scrolls, and rewrites itself for each step. */
export function CopyPanel({ ref, step, isHidden, children }: CopyPanelProps) {
  const { title, body } = ideaFlightBeats[step];

  return (
    <div ref={ref} className={clsx(styles.root, isHidden && styles.hidden)} inert={isHidden}>
      <h2 className={styles.story} id={IDEA_FLIGHT_TITLE_ID}>{ideaFlightStoryTitle}</h2>
      <Stepper step={step} />
      <div className={styles.copy} aria-hidden="true">
        <ScrambleText className={styles.title} text={title} charactersPerFrame={1} />
        <ScrambleText className={styles.body} text={body} charactersPerFrame={4} />
      </div>
      <div className={styles.action}>{children}</div>
    </div>
  );
}
