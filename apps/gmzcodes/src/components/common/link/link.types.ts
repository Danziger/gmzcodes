import type {
  HttpsStringOrInternalPath,
  LinkProps as UiLinkProps,
} from '@gmzcodes/ui';
import type NextLink from 'next/link';

export type {
  HttpsStringOrInternalPath,
  HttpsUrlString,
  InternalPath,
} from '@gmzcodes/ui';

export interface LinkOwnProps {
  href: HttpsStringOrInternalPath;
}

export type LinkProps = Omit<
  UiLinkProps<typeof NextLink>,
  'component' | 'href' | 'siteHost' | 'siteUrl' | 'utmMedium' | 'utmSource'
> & LinkOwnProps;
