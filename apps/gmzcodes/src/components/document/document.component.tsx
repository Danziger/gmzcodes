import { Cardo, Josefin_Sans } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';

import { person, viewportHeightScript } from './document.constants';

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
      <head>
        <script dangerouslySetInnerHTML={{ __html: viewportHeightScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </head>
      <body className={bodyClassName} suppressHydrationWarning>
        {bodyScript ? <script dangerouslySetInnerHTML={{ __html: bodyScript }} /> : null}
        {children}
        <SiteEffects />
        <Script strategy="afterInteractive" data-domain="gmzcodes.com" src="https://plausible.io/js/plausible.js" />
      </body>
    </html>
  );
}
