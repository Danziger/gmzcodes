import {
  EXTERNAL_MEDIUM_PARAM,
  EXTERNAL_SOURCE_PARAM,
  HTTP_SCHEME_PATTERN,
  SCHEME_PATTERN,
} from './link.constants';
import type { LinkExternalSourceOptions } from './link.types';

/** `mailto:`, `https:`, protocol-relative, and any other absolute scheme. Paths and hashes stay internal. */
export function isExternalHref(href: string): boolean {
  const value = href.trim();
  return value.startsWith('//') || SCHEME_PATTERN.test(value);
}

function isSameSiteHost(hostname: string, siteHost: string): boolean {
  const host = hostname.toLowerCase();
  const apex = siteHost.toLowerCase();
  return host === apex || host.endsWith(`.${ apex }`);
}

function externalSourceBase(options: LinkExternalSourceOptions): string {
  if (options.siteUrl) return options.siteUrl;
  if (options.siteHost) return `https://${ options.siteHost }`;
  return 'https://localhost';
}

/** Tag outbound http(s) links. Same-site URLs stay unchanged when `siteHost` is set. */
export function withExternalSource(href: string, options: LinkExternalSourceOptions): string {
  const { utmSource, utmMedium, siteHost } = options;
  if (!utmSource && !utmMedium) return href;

  const value = href.trim();
  if (!value.startsWith('//') && !HTTP_SCHEME_PATTERN.test(value)) return href;

  try {
    const url = new URL(value, externalSourceBase(options));
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return href;
    if (siteHost && isSameSiteHost(url.hostname, siteHost)) return href;

    if (utmSource && !url.searchParams.has(EXTERNAL_SOURCE_PARAM)) {
      url.searchParams.set(EXTERNAL_SOURCE_PARAM, utmSource);
    }

    if (utmMedium && !url.searchParams.has(EXTERNAL_MEDIUM_PARAM)) {
      url.searchParams.set(EXTERNAL_MEDIUM_PARAM, utmMedium);
    }

    return url.toString();
  } catch {
    return href;
  }
}

/** Keep caller tokens and always include the pair that makes `target="_blank"` safe. */
export function externalRel(rel?: string): string {
  const extra = (rel ?? '')
    .split(/\s+/)
    .filter((token) => token && token !== 'noopener' && token !== 'noreferrer');

  return ['noopener', 'noreferrer', ...extra].join(' ');
}
