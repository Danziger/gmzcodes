import Script from 'next/script';
import type { ReactNode } from 'react';

import { Document } from '@/components/document/document.component';
import { metadata, viewport, viewportHeightScript } from '@/components/document/document.constants';

export { metadata, viewport };

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <Document>
      <Script id="viewport-height" strategy="beforeInteractive">
        {viewportHeightScript}
      </Script>
      {children}
    </Document>
  );
}
