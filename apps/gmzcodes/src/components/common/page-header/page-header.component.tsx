import { SimpleFormattedText } from '@gmzcodes/ui';
import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';

import styles from './page-header.module.scss';
import type { PageHeaderProps } from './page-header.types';

const pageHeader = cva(styles.root, {
  variants: {
    variant: {
      hero: styles.hero,
      page: styles.page,
    },
    bottomSeparator: {
      true: styles.bottomSeparator,
    },
    bottomMargin: {
      true: styles.bottomMargin,
    },
  },
});

export function PageHeader({
  variant,
  title,
  subtitle,
  description,
  titleTag = 'h1',
  hasBottomSeparator = false,
  hasBottomMargin = false,
  className,
}: PageHeaderProps) {
  const Heading = titleTag;

  return (
    <header className={clsx(pageHeader({
      variant,
      bottomSeparator: hasBottomSeparator,
      bottomMargin: hasBottomMargin,
    }), className)}>
      <Heading className={styles.heading}>
        <strong className={styles.title}>{title}</strong>
        {subtitle ? <span className={styles.subtitle}>{subtitle}</span> : null}
      </Heading>
      {description ? (
        <SimpleFormattedText className={styles.description}>
          {typeof description === 'string' ? <p>{description}</p> : description}
        </SimpleFormattedText>
      ) : null}
    </header>
  );
}
