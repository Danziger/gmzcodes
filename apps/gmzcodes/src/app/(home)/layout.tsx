import Script from 'next/script';

import type { HomeLayoutProps } from './layout.types';

import { Document } from '@/components/document/document.component';
import { metadata, viewport, viewportHeightScript } from '@/components/document/document.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';

export { metadata, viewport };

// body exists once this runs. Same cursor check as HAS_CURSOR in browser.constants.ts.
const activeHoverScript = `
(() => {
  let hasCursor = false;
  const hasTouch = navigator.maxTouchPoints > 0
    || 'ontouchstart' in window
    || (typeof DocumentTouch === 'function' && document instanceof DocumentTouch);

  try {
    hasCursor = !navigator.userAgentData?.mobile && !window.matchMedia('(hover: none)').matches;
  } catch (err) {
    hasCursor = !hasTouch;
  }

  if (hasCursor) document.body.setAttribute('data-app-hover', '');
})();
`.trim();

export default function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <Document bodyClassName={appStyles.root} bodyScript={activeHoverScript}>
      <Script id="viewport-height" strategy="beforeInteractive">
        {viewportHeightScript}
      </Script>
      {children}
    </Document>
  );
}
