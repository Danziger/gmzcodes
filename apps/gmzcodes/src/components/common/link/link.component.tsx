import { Link as UiLink } from '@gmzcodes/ui';
import NextLink from 'next/link';

import {
  EXTERNAL_SITE_HOST,
  EXTERNAL_SITE_URL,
  EXTERNAL_SOURCE_VALUE,
} from './link.constants';
import type { LinkProps } from './link.types';

export function Link(props: LinkProps) {
  return (
    <UiLink
      {...props}
      component={NextLink}
      utmSource={EXTERNAL_SOURCE_VALUE}
      siteHost={EXTERNAL_SITE_HOST}
      siteUrl={EXTERNAL_SITE_URL}
    />
  );
}
