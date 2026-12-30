import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import styles from '@/styles/site-page.module.scss';

export function BlogPage() {
  return (
    <main className={styles.main}>
      <PageHeader
        variant="page"
        title="Blog"
        description="Notes from the GMZcodes monorepo."
        hasBottomSeparator
        hasBottomMargin
      />
      <div className={styles.body}>
        <ul className={styles.list}>
          <li className={styles.listItem}>
            <Link href="/blog/stack">How I pick a stack</Link>
            <p>
              Most products I ship start from the same place: TypeScript end to end, a React UI,
              and a backend I can still reason about on a Friday afternoon.
            </p>
          </li>
          <li className={styles.listItem}>
            <Link href="/blog/hello">Hello</Link>
            <time dateTime="2026-07-05">7/5/2026</time>
            <p>Welcome to the GMZcodes blog.</p>
          </li>
        </ul>
        <p className={styles.nav}><Link href="/">← Home</Link></p>
      </div>
    </main>
  );
}
