import Script from 'next/script';

import type { SiteLayoutProps } from './layout.types';

import { Document } from '@/components/document/document.component';
import { metadata, viewport, viewportHeightScript } from '@/components/document/document.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';
import { Nav } from '@/components/portfolio/nav/nav.component';

export { metadata, viewport };

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <Document>
      <Script id="viewport-height" strategy="beforeInteractive">
        {viewportHeightScript}
      </Script>
      <div className={appStyles.container}>
        <Nav />
        {children}
      </div>
    </Document>
  );
}
