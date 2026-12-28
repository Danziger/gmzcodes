import type { FormattedTextMdxElementProps } from '../../formatted-text.types';
import { headingSlug, plainText } from '../../formatted-text.utils';

export function Heading3({ children, id, ...rest }: FormattedTextMdxElementProps) {
  const slug = id ?? headingSlug(plainText(children));

  return (
    <h3 id={slug} {...rest}>
      {children}
    </h3>
  );
}
