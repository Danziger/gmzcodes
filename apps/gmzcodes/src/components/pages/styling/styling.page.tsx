import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import { StylingDocs } from '@/components/libs/styling/styling.component';
import styles from '@/styles/site-page.module.scss';

export function StylingPage() {
  return (
    <main className={styles.main}>
      <PageHeader
        variant="page"
        title="@gmzcodes/styling"
        description="Shared SCSS reset, utilities, media-query mixins, tokens skeleton, and focusActive helper."
        hasBottomSeparator
        hasBottomMargin
      />
      <div className={styles.body}>
        <StylingDocs />
        <p className={styles.nav}>
          <Link href="/libs">← Libs</Link>
          {' · '}
          <Link href="/">Home</Link>
        </p>
      </div>
    </main>
  );
}
