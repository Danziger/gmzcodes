import { CvStack } from './components/cv-stack/cv-stack.component';
import { ReferenceCard } from './components/reference-card/reference-card.component';
import { TrustCue } from './components/trust-cue/trust-cue.component';
import {
  ABOUT_SECTION_ID,
  CV_THUMB_PIXEL_SRC,
  aboutQuietLinks,
  aboutWritingLinks,
  linkedInRecommendationsUrl,
} from './about-paths.constants';
import styles from './about-paths.module.scss';

import { Link } from '@/components/common/link/link.component';
import { profile } from '@/data/profile.constants';
import { profileReferences } from '@/data/references';

export function AboutPaths() {
  return (
    <section className={styles.root} id={ABOUT_SECTION_ID} aria-labelledby="about-title">
      <h2 className={styles.title} id="about-title">About</h2>
      <p className={styles.bio}>{profile.bio}</p>

      <div className={styles.paths}>
        <article className={styles.path}>
          <h3 className={styles.pathTitle}>CV</h3>
          <CvStack href={profile.cvPath} thumbSrc={CV_THUMB_PIXEL_SRC} />
        </article>

        <article className={styles.path}>
          <h3 className={styles.pathTitle}>References</h3>
          <div className={styles.quotes}>
            {profileReferences.map((reference) => (
              <ReferenceCard key={reference.id} reference={reference} />
            ))}
          </div>
          <p className={styles.more}>
            <Link href={linkedInRecommendationsUrl}>More on LinkedIn</Link>
          </p>
        </article>

        <article className={styles.path}>
          <h3 className={styles.pathTitle}>Writing and libs</h3>
          <p className={styles.pathBody}>
            Notes on shipping, and the packages that came out of the work.
          </p>
          <ul className={styles.writeLinks}>
            {aboutWritingLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </article>

        <article className={styles.path}>
          <h3 className={styles.pathTitle}>Trust</h3>
          <TrustCue href="#trusted" />
        </article>
      </div>

      <p className={styles.quiet}>
        {aboutQuietLinks.map((item, index) => (
          <span key={item.id}>
            {index > 0 ? ' · ' : null}
            <Link href={item.href}>{item.label}</Link>
          </span>
        ))}
      </p>
    </section>
  );
}
