import type { RootLayoutProps } from './layout.types';

import { Document } from '@/components/document/document.component';
import { metadata, viewport } from '@/components/document/document.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';
import { Footer } from '@/components/portfolio/footer/footer.component';
import { Nav } from '@/components/portfolio/nav/nav.component';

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

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <Document bodyClassName={appStyles.root} bodyScript={activeHoverScript}>
      <Nav />
      {children}
      <Footer />
    </Document>
  );
}
