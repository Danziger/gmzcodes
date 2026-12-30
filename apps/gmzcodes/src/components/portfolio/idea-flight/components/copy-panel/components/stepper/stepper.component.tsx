import { clsx } from 'clsx';

import { ideaFlightBeats } from '../../../../idea-flight.constants';

import styles from './stepper.module.scss';
import type { StepperProps } from './stepper.types';

/** One segment per step. The current one fills with `--stepProgress`, which the scroll loop sets. */
export function Stepper({ step }: StepperProps) {
  const next = ideaFlightBeats.at(step + 1);

  return (
    <nav className={styles.root} aria-label="Steps">
      <ol className={styles.list}>
        {ideaFlightBeats.map(({ id, title }, index) => (
          <li key={id} className={styles.item}>
            <a
              className={clsx(styles.link, index < step && styles.done, index === step && styles.current)}
              href={`#${ id }`}
              aria-current={index === step ? 'step' : undefined}
            >
              <span className="visuallyHidden">{title}</span>
            </a>
          </li>
        ))}
      </ol>
      <p className={styles.legend} aria-hidden="true">
        <span>{`${ step + 1 } / ${ ideaFlightBeats.length }`}</span>
        <span>{next ? `Next: ${ next.title.replace('.', '') }` : 'Next: About'}</span>
      </p>
    </nav>
  );
}
