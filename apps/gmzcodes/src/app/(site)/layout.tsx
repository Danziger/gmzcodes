import type { ReactNode } from 'react';

import { Document } from '@/components/document/document.component';
import { metadata, viewport } from '@/components/document/document.constants';

export { metadata, viewport };

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <Document>{children}</Document>;
}
