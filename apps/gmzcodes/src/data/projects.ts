import type { Project } from './projects.types';

export const projects = [
  {
    id: 'cow-swap',
    title: 'CoW Swap',
    role: 'Senior Web3 Software Engineer',
    org: 'CoW DAO',
    period: '2026–present',
    summary: 'CoW Swap is the trading interface for CoW Protocol. I am moving legacy Redux business '
      + 'logic to Jotai, fixing performance and hooks issues that had lingered for years, and shipping '
      + 'flows such as TWAP orders for EOAs.',
    stack: ['TypeScript', 'React', 'Jotai', 'Viem', 'Wagmi'],
    href: 'https://swap.cow.fi',
    featured: true,
  },
  {
    id: 'wander-connect',
    title: 'Wander Connect',
    role: 'Staff Web3 Software Engineer / Architect',
    org: 'Community Labs',
    period: '2024–2025',
    summary: 'Wander Connect is an embedded self-custodial wallet for Arweave and AO. I architected '
      + 'activation and recovery around Shamir Secret Sharing, passkeys, and familiar login, so custody '
      + 'stayed strict without making onboarding feel like a ceremony. I also worked on Wander, the main '
      + 'wallet, and related extension and kit work.',
    stack: ['TypeScript', 'React', 'Plasmo', 'Web Crypto', 'Supabase'],
    href: 'https://www.wander.app/connect',
    featured: true,
  },
  {
    id: 'spotted',
    title: 'Spotted',
    role: 'Fractional CTO / Lead Software Engineer',
    org: 'Spotted',
    period: '2023–2024',
    summary: 'Spotted is an HR talent platform. I stabilized an offshore-built product: security fixes, '
      + 'performance, reliability, and a 30–40% cut in infrastructure and API cost. I also prototyped '
      + 'vector search and AI candidate matching, and helped shape the technical roadmap for fundraising.',
    stack: ['TypeScript', 'Next.js', 'tRPC', 'PostgreSQL', 'Python'],
    featured: true,
  },
  {
    id: 'nfme',
    title: 'NFMe Galaxy',
    role: 'Founding Web3 Full-Stack Engineer',
    org: 'NFMe Galaxy',
    period: '2022–2023',
    summary: 'NFMe Galaxy was an NFT identity product built around a customizable avatar. I designed and '
      + 'built the React SVG editor from scratch, set up the monorepo and CI, and laid the serverless '
      + 'foundations on AWS.',
    stack: ['TypeScript', 'React', 'Next.js', 'AWS', 'SVG.js'],
    href: 'https://nfmegalaxy.com',
  },
  {
    id: 'mojito',
    title: 'Mojito Checkout',
    role: 'Senior Web3 Frontend Engineer, Payments',
    org: 'Mojito',
    period: '2021–2022',
    summary: 'Mojito needed an embeddable checkout for high-value NFT drops, with fiat and crypto in one '
      + 'flow. I led the payment SDK and UI library: card, wire, ACH, Coinbase, and wallet pay, plus '
      + 'reservation, tax, 3DS, and address checks. The same work fed Sotheby\'s Metaverse and white-label '
      + 'marketplaces.',
    stack: ['TypeScript', 'React', 'Next.js', 'GraphQL', 'ethers.js'],
    featured: true,
  },
  {
    id: 'swyg',
    title: 'Swyg',
    role: 'Lead Frontend Engineer / Architect',
    org: 'Swyg',
    period: '2020–2021',
    summary: 'Swyg was a peer-to-peer video interviewing product, with AI moderation meant to make hiring '
      + 'faster and fairer. I architected the frontend and built the live interview flows, including the '
      + 'browser media path those sessions depended on.',
    stack: ['TypeScript', 'React', 'Next.js', 'WebRTC', 'GraphQL'],
  },
  {
    id: 'medanswers',
    title: 'MedAnswers',
    role: 'Staff Frontend Software Engineer / Architect',
    org: 'Brava Lab',
    period: '2018–2020',
    summary: 'MedAnswers was a multilingual fertility platform: specialist access, same-day answers, and a '
      + 'report built from at-home test results. I led a remote frontend and QA team and shipped the '
      + 'patient product, clinic onboarding, and an SEO Q&A site.',
    stack: ['TypeScript', 'React', 'Next.js', 'Redux', 'PWA'],
  },
  {
    id: 'ubs',
    title: 'UBS',
    role: 'Software Engineer',
    org: 'Netcentric',
    period: '2015–2018',
    summary: 'At Netcentric I shipped web products for UBS, one of two Swiss banks in that period. The work '
      + 'sat in complex banking UI: shared components, accessibility, performance, and application flows '
      + 'that had to hold up across browsers and devices.',
    stack: ['TypeScript', 'JavaScript', 'Angular', 'React', 'SCSS'],
  },
  {
    id: 'raiffeisen',
    title: 'Raiffeisen',
    role: 'Software Engineer',
    org: 'Netcentric',
    period: '2015–2018',
    summary: 'The same Netcentric years included Raiffeisen work. Shared components, accessibility, '
      + 'performance, and application flows that had to hold up across browsers and devices.',
    stack: ['TypeScript', 'JavaScript', 'Angular', 'React', 'SCSS'],
  },
] as const satisfies readonly Project[];
