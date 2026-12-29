import type { ElementType } from 'react';

import type { LinkComponent, LinkProps } from './link.types';
import { externalRel, isExternalHref, withExternalSource } from './link.utils';

export function Link<Component extends LinkComponent = 'a'>({
  href,
  component,
  utmSource,
  utmMedium,
  siteHost,
  siteUrl,
  target,
  rel,
  ...linkProps
}: LinkProps<Component>) {
  const external = isExternalHref(href);
  const resolvedHref = external
    ? withExternalSource(href, { utmSource, utmMedium, siteHost, siteUrl })
    : href;
  const resolvedTarget = target ?? (external ? '_blank' : undefined);
  const resolvedRel = resolvedTarget === '_blank'
    ? externalRel(typeof rel === 'string' ? rel : undefined)
    : rel;
  const Internal: ElementType = external ? 'a' : (component ?? 'a');

  return (
    <Internal
      {...linkProps}
      href={resolvedHref}
      target={resolvedTarget}
      rel={resolvedRel}
    />
  );
}
