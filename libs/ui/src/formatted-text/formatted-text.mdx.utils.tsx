import { Heading2 } from './components/heading-2/heading-2.component';
import { Heading3 } from './components/heading-3/heading-3.component';
import { Heading4 } from './components/heading-4/heading-4.component';
import type { FormattedTextMdxComponents } from './formatted-text.types';

export const formattedTextMdxComponents: FormattedTextMdxComponents = {
  h2: Heading2,
  h3: Heading3,
  h4: Heading4,
};
