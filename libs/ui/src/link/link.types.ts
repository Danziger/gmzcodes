import type { ComponentPropsWithRef, ElementType } from 'react';

export type HttpsUrlString = `https://${ string }`;
export type InternalPath = `/${ string }`;
export type HttpsStringOrInternalPath = HttpsUrlString | InternalPath;

export type LinkComponent = ElementType;

export interface LinkExternalSourceOptions {
  utmSource?: string;
  utmMedium?: string;
  siteHost?: string;
  siteUrl?: string;
}

export interface LinkOwnProps<Component extends LinkComponent = 'a'> {
  href: string;
  component?: Component;
  utmSource?: string;
  utmMedium?: string;
  siteHost?: string;
  siteUrl?: string;
}

export type LinkComponentProps<Component extends LinkComponent> = ComponentPropsWithRef<Component>;

export type LinkProps<Component extends LinkComponent = 'a'> = LinkOwnProps<Component>
  & Omit<
    LinkComponentProps<Component>,
    keyof LinkOwnProps<Component> | 'href'
  >;
