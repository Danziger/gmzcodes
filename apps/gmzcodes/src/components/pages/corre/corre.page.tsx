import Link from 'next/link';

import { CorreDocs } from '@/components/libs/corre/corre.component';
import styles from '@/styles/site-page.module.scss';

export function CorrePage() {
  return (
    <main className={styles.main}>
      <h1>@gmzcodes/corre</h1>
      <p>Declaratively control how and when your code is executed. React hooks for timers and animation frames.</p>
      <CorreDocs />
      <p className={styles.nav}>
        <Link href="/libs">← Libs</Link>
        {' · '}
        <Link href="/">Home</Link>
      </p>
    </main>
  );
}
