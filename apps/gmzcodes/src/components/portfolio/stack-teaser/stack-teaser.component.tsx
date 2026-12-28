import { Pillar } from './components/pillar/pillar.component';
import { STACK_CARD_KICKER, stackPillars } from './stack-teaser.constants';
import styles from './stack-teaser.module.scss';

import { Link } from '@/components/common/link/link.component';

export function StackTeaser() {
  return (
    <section className={styles.root} aria-labelledby="stack-teaser-title">
      <h2 id="stack-teaser-title" className={styles.hiddenTitle}>Favourite stack</h2>
      <Link href="/stack" className={styles.card}>
        <div className={styles.pillars}>
          {stackPillars.map((pillar) => (
            <Pillar key={pillar.title} pillar={pillar} />
          ))}
        </div>
        <p className={styles.kicker}>
          {STACK_CARD_KICKER}
          {' → Explore /stack'}
        </p>
      </Link>
    </section>
  );
}
