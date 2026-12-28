import { clsx } from 'clsx';

import { SimpleFormattedText } from '../simple-formatted-text/simple-formatted-text.component';

import { formattedTextMdxComponents } from './formatted-text.mdx.utils';
import styles from './formatted-text.module.scss';
import type { FormattedTextProps } from './formatted-text.types';
import { asArray, isMdxContent, isPlainContent } from './formatted-text.utils';

export function FormattedText({
  children,
  content,
  components,
  spacing = 'wide',
  className,
  ...rootProps
}: FormattedTextProps) {
  let body = children;

  if (body === undefined && isMdxContent(content)) {
    const Content = content;
    body = <Content components={{ ...formattedTextMdxComponents, ...components }} />;
  } else if (body === undefined && isPlainContent(content)) {
    body = asArray(content).map((paragraph, index) => {
      return <p key={index}>{paragraph}</p>;
    });
  }

  return (
    <SimpleFormattedText
      spacing={spacing}
      className={clsx(styles.root, className)}
      {...rootProps}
    >
      {body}
    </SimpleFormattedText>
  );
}
