import type NextLink from 'next/link';
import type { ComponentProps } from 'react';

export type HttpsUrlString = `https://${ string }`;
export type InternalPath = `/${ string }`;
export type HttpsStringOrInternalPath = HttpsUrlString | InternalPath;

export interface LinkProps extends Omit<ComponentProps<'a'>, 'href' | 'ref'> {
  href: HttpsStringOrInternalPath;
  replace?: ComponentProps<typeof NextLink>['replace'];
  scroll?: ComponentProps<typeof NextLink>['scroll'];
  shallow?: ComponentProps<typeof NextLink>['shallow'];
  prefetch?: ComponentProps<typeof NextLink>['prefetch'];
  locale?: ComponentProps<typeof NextLink>['locale'];
  onNavigate?: ComponentProps<typeof NextLink>['onNavigate'];
  transitionTypes?: ComponentProps<typeof NextLink>['transitionTypes'];
}
