'use client';

import { useEffect } from 'react';

export function SiteEffects() {
  useEffect(() => {
    console.log('Hello there 👋. Wanna play a game? 👉 https://danziger.github.io/slotjs/');

    window.v = () => {
      const buildDate = new Date(process.env.NEXT_PUBLIC_BUILD_DATE ?? '');

      return `${buildDate.toDateString()} at ${buildDate.toLocaleTimeString()} | ${process.env.NEXT_PUBLIC_COMMIT_HASH}`;
    };

    const updateViewport = () => {
      if (!visualViewport) return;

      document.documentElement.style.setProperty('--viewportHeight', `${visualViewport.height}px`);
    };

    updateViewport();
    visualViewport?.addEventListener('resize', updateViewport);

    return () => visualViewport?.removeEventListener('resize', updateViewport);
  }, []);

  return null;
}
