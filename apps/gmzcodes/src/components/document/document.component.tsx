import { ChunkLoadRecovery, PlausibleScript } from '@gmzcodes/ui';
import { Cardo, Josefin_Sans } from 'next/font/google';
import type { ReactNode } from 'react';

import {
  CHUNK_LOAD_RECOVERY_STORAGE_KEY,
  person,
  PLAUSIBLE_SCRIPT_ID,
} from './document.constants';

import { OverlayProvider } from '@/components/common/overlay/overlay.component';
import { SiteEffects } from '@/components/site-effects/site-effects.component';

import '@/styles/portfolio-global.scss';

const josefin = Josefin_Sans({
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
  variable: '--font-josefin',
});

const cardo = Cardo({
  subsets: ['latin'],
  weight: '700',
  display: 'swap',
  variable: '--font-cardo',
});

interface DocumentProps {
  children: ReactNode;
  bodyClassName?: string;
  bodyScript?: string;
}

export function Document({ children, bodyClassName, bodyScript }: DocumentProps) {
  return (
    <html lang="en" className={`${ josefin.variable } ${ cardo.variable }`} suppressHydrationWarning>
      <body className={bodyClassName} suppressHydrationWarning>
        <ChunkLoadRecovery storageKey={CHUNK_LOAD_RECOVERY_STORAGE_KEY} />
        {bodyScript ? <script dangerouslySetInnerHTML={{ __html: bodyScript }} /> : null}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <OverlayProvider>
          {children}
        </OverlayProvider>
        <SiteEffects />
        <PlausibleScript scriptId={PLAUSIBLE_SCRIPT_ID} />
      </body>
    </html>
  );
}
