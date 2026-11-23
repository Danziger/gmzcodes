import { CorreDocs } from '@/components/libs/corre/corre-docs.component';
import styles from '@/styles/site-page.module.scss';

export function CorrePage() {
  return (
    <main className={styles.main}>
      <h1>@gmzcodes/corre</h1>
      <p>Declaratively control how and when your code is executed. React hooks for timers and animation frames.</p>
      <CorreDocs />
      <p className={styles.nav}>
        <a href="/libs">← Libs</a>
        {' · '}
        <a href="/">Home</a>
      </p>
    </main>
  );
}
