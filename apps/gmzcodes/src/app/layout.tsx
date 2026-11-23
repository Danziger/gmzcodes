import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';

import { SiteEffects } from '@/components/site/site-effects.component';

import '@/styles/portfolio-global.scss';

const title = 'GMZcodes - Dani Gámez Franco';
const description = 'Dani Gámez Franco - Staff Web3 Software Engineer / Architect - Summa Cum Laude Computer Science Engineer - Top 1.5% at StackOverflow - JS, TS, React, Next.js, Node.js, tRPC, Clean Software Architecture';

const person = {
  '@context': 'http://schema.org',
  '@type': 'Person',
  name: 'Dani Gámez Franco',
  url: 'https://gmzcodes.com',
  jobTitle: 'Staff Web3 Software Engineer / Architect',
  alumniOf: 'Autonomous University of Barcelona',
  gender: 'male',
  image: 'https://s.gravatar.com/avatar/ff1de7f1a325c8005379a310949f7f23?s=512',
  sameAs: [
    'https://www.linkedin.com/in/danigamezfranco',
    'https://stackoverflow.com/users/3723993/danziger',
    'https://github.com/danziger',
    'https://twitter.com/gmzcodes',
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://gmzcodes.com'),
  title,
  description,
  authors: [{ name: 'Dani Gámez Franco', url: 'https://gmzcodes.com' }],
  alternates: { canonical: '/' },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    title,
    description,
    url: 'https://gmzcodes.com/',
    images: [{ url: 'https://gmzcodes.com/og.png', width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['https://gmzcodes.com/og.png'],
    creator: '@gmzcodes',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/logo/gmzcodes-t-e-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/logo/gmzcodes-s-e-180.png', sizes: '180x180' }],
  },
  verification: {
    google: 'UylIr5AFjfxJObGXbDFnAg_2BC7U0Cz1ymt42TCuYKY',
    other: { 'msvalidate.01': '4ADB0FF9E47FA748DC6A9CAE54DA4302' },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: 'white',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" href="https://fonts.googleapis.com/css?family=Cardo:700|Josefin+Sans&display=swap" as="style" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css?family=Cardo:700|Josefin+Sans&display=swap"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </head>
      <body>
        {children}
        <SiteEffects />
        <Script strategy="afterInteractive" data-domain="gmzcodes.com" src="https://plausible.io/js/plausible.js" />
      </body>
    </html>
  );
}
