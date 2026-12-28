import { SimpleFormattedText } from '@gmzcodes/ui';

import { Logo } from '../logo/logo.component';

import styles from './mark.module.scss';
import type { MarkProps } from './mark.types';

export function Mark({ data, additionalProps }: MarkProps) {
  return (
    <li className={styles.item}>
      <span
        className={styles.mark}
        tabIndex={additionalProps.clone ? -1 : 0}
        aria-label={`${ data.name }. ${ data.description }`}
      >
        <Logo id={data.id} />
        <SimpleFormattedText className={styles.description} spacing="tight">
          <p>{data.description}</p>
        </SimpleFormattedText>
      </span>
    </li>
  );
}
