import NextLink from 'next/link';
import { forwardRef } from 'react';

import type { LinkProps } from './link.types';
import { isExternalHref, withExternalSource } from './link.utils';

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({
  href,
  target,
  rel,
  replace,
  scroll,
  shallow,
  prefetch,
  locale,
  onNavigate,
  transitionTypes,
  ...anchorProps
}, ref) {
  const external = isExternalHref(href);
  const resolvedHref = external ? withExternalSource(href) : href;
  const resolvedTarget = target ?? (external ? '_blank' : undefined);
  const resolvedRel = rel ?? (resolvedTarget === '_blank' ? 'noopener' : undefined);

  if (external) {
    return (
      <a
        {...anchorProps}
        ref={ref}
        href={resolvedHref}
        target={resolvedTarget}
        rel={resolvedRel}
      />
    );
  }

  return (
    <NextLink
      {...anchorProps}
      ref={ref}
      href={resolvedHref}
      target={resolvedTarget}
      rel={resolvedRel}
      replace={replace}
      scroll={scroll}
      shallow={shallow}
      prefetch={prefetch}
      locale={locale}
      onNavigate={onNavigate}
      transitionTypes={transitionTypes}
    />
  );
});
