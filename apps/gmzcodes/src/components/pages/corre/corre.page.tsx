import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import { CorreDocs } from '@/components/libs/corre/corre.component';
import styles from '@/styles/site-page.module.scss';

export function CorrePage() {
  return (
    <main className={styles.main}>
      <PageHeader
        variant="page"
        title="@gmzcodes/corre"
        description="Declaratively control how and when your code is executed. React hooks for timers and animation frames."
        hasBottomSeparator
        hasBottomMargin
      />
      <div className={styles.body}>
        <CorreDocs />
        <p className={styles.nav}>
          <Link href="/libs">← Libs</Link>
          {' · '}
          <Link href="/">Home</Link>
        </p>
      </div>
    </main>
  );
}
