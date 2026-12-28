import { cva } from 'class-variance-authority';
import { clsx } from 'clsx';

import styles from './simple-formatted-text.module.scss';
import type { SimpleFormattedTextProps } from './simple-formatted-text.types';

const simpleFormattedText = cva(styles.root, {
  variants: {
    spacing: {
      tight: styles.tight,
      wide: styles.wide,
    },
  },
  defaultVariants: {
    spacing: 'wide',
  },
});

export function SimpleFormattedText({
  children,
  spacing = 'wide',
  className,
  ...rootProps
}: SimpleFormattedTextProps) {
  return (
    <div className={clsx(simpleFormattedText({ spacing }), className)} {...rootProps}>
      {children}
    </div>
  );
}
