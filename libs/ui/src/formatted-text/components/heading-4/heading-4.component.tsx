import type { FormattedTextMdxElementProps } from '../../formatted-text.types';
import { headingSlug, plainText } from '../../formatted-text.utils';

export function Heading4({ children, id, ...rest }: FormattedTextMdxElementProps) {
  const slug = id ?? headingSlug(plainText(children));

  return (
    <h4 id={slug} {...rest}>
      {children}
    </h4>
  );
}
