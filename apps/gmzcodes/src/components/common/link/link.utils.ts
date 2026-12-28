import { EXTERNAL_SOURCE_PARAM, EXTERNAL_SOURCE_VALUE } from './link.constants';
import type { HttpsStringOrInternalPath, HttpsUrlString } from './link.types';

export function isExternalHref(href: HttpsStringOrInternalPath): href is HttpsUrlString {
  return href.startsWith('https://');
}

/** Appends `utm_source` when the https URL does not already have one. */
export function withExternalSource(href: HttpsUrlString): string {
  try {
    const url = new URL(href);

    if (!url.searchParams.has(EXTERNAL_SOURCE_PARAM)) {
      url.searchParams.set(EXTERNAL_SOURCE_PARAM, EXTERNAL_SOURCE_VALUE);
    }

    return url.href;
  } catch {
    return href;
  }
}
