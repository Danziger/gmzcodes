import Link from 'next/link';

import styles from '@/styles/site-page.module.scss';

export function BlogHelloPage() {
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1>Hello</h1>
          <time dateTime="2026-07-05">7/5/2026</time>
        </header>
        <p>Welcome to the GMZcodes monorepo blog. This is the first post — more soon.</p>
      </article>
      <p className={styles.nav}>
        <Link href="/blog">← Blog</Link>
        {' · '}
        <Link href="/">Home</Link>
      </p>
    </main>
  );
}
