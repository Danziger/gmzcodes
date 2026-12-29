import type { MarqueeItem } from './marquee.types';


// export const marqueeDevMode = process.env.NODE_ENV !== 'production';
export const marqueeDevMode = false;

export const marqueeRevealPad = 16;
export const marqueeRevealMs = 480;

export const marqueeItems = [
  {
    id: 'cow-swap',
    name: 'CoW Swap',
    description: 'Trading interface for CoW Protocol, including TWAP orders and a move from Redux to Jotai.',
  },
  {
    id: 'wander',
    name: 'Wander',
    description: 'Self-custodial Arweave wallet and Connect SDK, with passkeys and Shamir recovery.',
  },
  {
    id: 'sothebys',
    name: 'Sotheby\'s',
    description: 'Metaverse marketplace checkout built with Mojito for high-value NFT drops.',
  },
  {
    id: 'mojito',
    name: 'Mojito',
    description: 'Embeddable NFT checkout with card, wire, ACH, Coinbase, and wallet pay.',
  },
  {
    id: 'nfme',
    name: 'NFMe',
    description: 'Avatar identity editor, React SVG tooling, and serverless foundations on AWS.',
  },
  {
    id: 'swyg',
    name: 'Swyg',
    description: 'Peer-to-peer video interviewing, including the live browser media path.',
  },
  {
    id: 'spotted',
    name: 'Spotted',
    description: 'HR talent platform: security, performance, cost cuts, and AI candidate matching.',
  },
  {
    id: 'medanswers',
    name: 'MedAnswers',
    description: 'Multilingual fertility platform with clinic onboarding and an SEO Q&A site.',
  },
  {
    id: 'ubs',
    name: 'UBS',
    description: 'Banking UI at Netcentric: shared components, accessibility, and resilient flows.',
  },
  {
    id: 'raiffeisen',
    name: 'Raiffeisen',
    description: 'Banking UI at Netcentric: shared components, accessibility, and resilient flows.',
  },
] as const satisfies readonly MarqueeItem[];
