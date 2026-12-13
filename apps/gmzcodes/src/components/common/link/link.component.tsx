import NextLink from 'next/link';
import { forwardRef, type ComponentProps } from 'react';

import type { HttpsStringOrInternalPath } from './link.types';
import { isExternalHref, withExternalSource } from './link.utils';

type LinkProps = Omit<ComponentProps<'a'>, 'href' | 'ref'> & {
  href: HttpsStringOrInternalPath;
  replace?: ComponentProps<typeof NextLink>['replace'];
  scroll?: ComponentProps<typeof NextLink>['scroll'];
  shallow?: ComponentProps<typeof NextLink>['shallow'];
  prefetch?: ComponentProps<typeof NextLink>['prefetch'];
  locale?: ComponentProps<typeof NextLink>['locale'];
  onNavigate?: ComponentProps<typeof NextLink>['onNavigate'];
  transitionTypes?: ComponentProps<typeof NextLink>['transitionTypes'];
};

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
