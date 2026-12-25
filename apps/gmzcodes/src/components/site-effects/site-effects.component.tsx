'use client';

import { installFocusActive } from '@gmzcodes/styling/focus-active';
import { useEffect } from 'react';

export function SiteEffects() {
  useEffect(() => {
    window.v = () => {
      const buildDate = new Date(process.env.NEXT_PUBLIC_BUILD_DATE ?? '');

      return `${ buildDate.toDateString() } at ${ buildDate.toLocaleTimeString() } | ${ process.env.NEXT_PUBLIC_COMMIT_HASH }`;
    };

    return installFocusActive();
  }, []);

  return null;
}
