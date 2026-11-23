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
        <a href="/blog">← Blog</a>
        {' · '}
        <a href="/">Home</a>
      </p>
    </main>
  );
}
