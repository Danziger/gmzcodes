import Link from 'next/link';

import { StylingDocs } from '@/components/libs/styling/styling.component';
import styles from '@/styles/site-page.module.scss';

export function StylingPage() {
  return (
    <main className={styles.main}>
      <h1>@gmzcodes/styling</h1>
      <p>Shared SCSS reset, utilities, media-query mixins, tokens skeleton, and focusActive helper.</p>
      <StylingDocs />
      <p className={styles.nav}>
        <Link href="/libs">← Libs</Link>
        {' · '}
        <Link href="/">Home</Link>
      </p>
    </main>
  );
}
