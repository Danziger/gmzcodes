import styles from './trust-cue.module.scss';
import type { TrustCueProps } from './trust-cue.types';

export function TrustCue({ href }: TrustCueProps) {
  return (
    <a className={styles.root} href={href}>
      <span className={styles.line}>Who already trusted me</span>
      <svg className={styles.arrow} viewBox="0 0 48 72" aria-hidden="true">
        <path
          d="M24 4c2 18-8 28-6 46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M12 42c6 8 10 14 12 22 3-8 8-14 14-20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}
