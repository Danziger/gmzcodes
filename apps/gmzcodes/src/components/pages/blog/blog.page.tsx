import styles from '@/styles/site-page.module.scss';

export function BlogPage() {
  return (
    <main className={styles.main}>
      <h1>Blog</h1>
      <p>Notes from the GMZcodes monorepo.</p>
      <ul className={styles.list}>
        <li className={styles.listItem}>
          <a href="/blog/hello">Hello</a>
          <time dateTime="2026-07-05">7/5/2026</time>
          <p>Welcome to the GMZcodes blog.</p>
        </li>
      </ul>
      <p className={styles.nav}><a href="/">← Home</a></p>
    </main>
  );
}
