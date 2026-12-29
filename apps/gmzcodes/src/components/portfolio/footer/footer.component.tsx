import { COPYRIGHT_HOLDER, COPYRIGHT_START_YEAR } from './footer.constants';
import styles from './footer.module.scss';

const copyrightYear = new Date().getFullYear();

function copyrightYears() {
  if (COPYRIGHT_START_YEAR === copyrightYear) return `${ copyrightYear }`;

  return `${ COPYRIGHT_START_YEAR }–${ copyrightYear }`;
}

export function Footer() {
  return (
    <footer className={styles.root}>
      <div className={styles.wrapper}>
        <div className={styles.meta}>
          <p className={styles.copyright}>© {copyrightYears()} {COPYRIGHT_HOLDER}</p>
          <ul className={styles.legal}>
            <li>
              <span className={styles.placeholder}>Legal</span>
            </li>
            <li>
              <span className={styles.placeholder}>Privacy</span>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
