import type { Profile } from './profile.types';

/**
 * Keep name and headline aligned with LinkedIn. Sync stays manual.
 * 
 * LinkedIn:
 *   Dani Gámez Franco
 *   Staff Software Engineer · Web3, DeFi & Wallet Infra Systems · Top 1.5% at Stack Overflow ·
 *   JS, TS, React, Next.js, Node.js, tRPC, Clean Software Architecture
 */
export const profile = {
  name: 'Dani Gámez Franco',
  headline: 'Staff Software Engineer · Web3, DeFi & Wallet Infra Systems',
  bio: 'Software engineer & architect with 10+ years shipping web products. I build secure Web3 and finance products, agentic systems that maintain control and data privacy, and rich interactive interfaces that convert.',
  // Keep the CV file and headline aligned with the PDF. Sync stays manual.
  cvPath: '/dani-gamez-franco-cv-2026.12.28.pdf',
  siteUrl: 'https://gmzcodes.com',
  urls: {
    linkedIn: 'https://www.linkedin.com/in/danigamezfranco/',
    stackOverflow: 'https://stackoverflow.com/users/3723993/danziger',
    gitHub: 'https://github.com/danziger',
    npm: 'https://www.npmjs.com/~danziger',
    twitter: 'https://twitter.com/gmzcodes',
  },
} as const satisfies Profile;

export const profileDescription = `${ profile.name } - ${ profile.headline }. ${ profile.bio }`;
