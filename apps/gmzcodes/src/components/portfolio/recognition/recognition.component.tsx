import { CyberLink } from '../cyber-link/cyber-link.component';

import { recognitionItems } from './recognition.constants';
import styles from './recognition.module.scss';

export function Recognition() {
  return (
    <section className={styles.root} aria-label="Recognition and fine print">
      <details className={styles.details}>
        <summary className={styles.summary}>+ recognition & fine print</summary>
        <ul className={styles.list}>
          {recognitionItems.map((item) => (
            <li key={item.id} className={styles.item}>
              {'href' in item ? <CyberLink href={item.href}>{item.label}</CyberLink> : item.label}
              <span className={styles.detail}>
                {' · '}
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
