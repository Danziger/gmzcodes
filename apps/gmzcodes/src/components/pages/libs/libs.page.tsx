import { libs } from './libs.constants';

import { Link } from '@/components/common/link/link.component';
import { PageHeader } from '@/components/common/page-header/page-header.component';
import libsIndex from '@/styles/libs-index.module.scss';
import styles from '@/styles/site-page.module.scss';

export function LibsPage() {
  return (
    <main className={styles.main}>
      <PageHeader
        variant="page"
        title="Libs"
        description="Open-source packages from the GMZcodes monorepo."
        hasBottomSeparator
        hasBottomMargin
      />
      <div className={styles.body}>
        <ul className={libsIndex.cards}>
          {libs.map((lib) => (
            <li key={lib.name} className={libsIndex.card}>
              <h2 className={libsIndex.cardTitle}>{lib.name}</h2>
              <p>{lib.description}</p>
              <p className={libsIndex.cardMeta}>
                <code>{lib.npmName}</code>
                {' · '}
                {lib.status}
              </p>
              {lib.docsPath
                ? <Link href={lib.docsPath}>Documentation →</Link>
                : <span>See package README on npm/GitHub</span>}
            </li>
          ))}
        </ul>
        <p className={styles.nav}><Link href="/">← Home</Link></p>
      </div>
    </main>
  );
}
