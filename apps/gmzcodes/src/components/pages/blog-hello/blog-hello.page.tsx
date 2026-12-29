import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import styles from '@/styles/site-page.module.scss';

export function BlogHelloPage() {
  return (
    <main className={styles.main}>
      <PageHeader variant="page" title="Hello" hasBottomSeparator hasBottomMargin />
      <article className={styles.body}>
        <time dateTime="2026-07-05">7/5/2026</time>
        <p>Welcome to the GMZcodes monorepo blog. This is the first post — more soon.</p>
        <p className={styles.nav}>
          <Link href="/blog">← Blog</Link>
          {' · '}
          <Link href="/">Home</Link>
        </p>
      </article>
    </main>
  );
}
