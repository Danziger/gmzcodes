import styles from './styling.module.scss';

export function StylingDocs() {
  return (
    <div className={styles.root}>
      <section className={styles.section}>
        <h2 className={styles.title}>Install</h2>
        <pre className={styles.codeBlock}><code>pnpm add @gmzcodes/styling</code></pre>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>Usage</h2>
        <pre className={styles.codeBlock}>
          <code>{`@use '@gmzcodes/styling/reset';
@use '@gmzcodes/styling/utilities';
@use '@gmzcodes/styling/mixins/media-queries' as mq;
@use '@gmzcodes/styling/mixins/hover' as hover;`}</code>
        </pre>
        <pre className={styles.codeBlock}>
          <code>{`import { installFocusActive } from '@gmzcodes/styling/focus-active';

const uninstall = installFocusActive();`}</code>
        </pre>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>Utilities</h2>
        <ul className={styles.apiList}>
          <li>
            <code>noBreak</code> keeps the last word of a sentence with the icon that follows it,
            so the icon does not wrap onto the next line alone
          </li>
          <li><code>visuallyHidden</code> hides content visually and keeps it available to assistive tech</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.title}>Focus</h2>
        <p>
          The reset hides <code>:focus</code> outlines.
          Call <code>installFocusActive()</code>, then draw rings in the app under <code>.focusActive :focus</code>.
        </p>
      </section>
    </div>
  );
}
