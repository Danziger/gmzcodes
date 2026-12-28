import type { MarqueeItem } from './marquee.types';

export const marqueeItems = [
  { id: 'cow-swap', name: 'CoW Swap', caption: 'DeFi trading via CoW DAO' },
  { id: 'wander', name: 'Wander', caption: 'Self-custodial wallet & Connect SDK' },
  { id: 'sothebys', name: 'Sotheby\'s', caption: 'Metaverse marketplace via Mojito' },
  { id: 'mojito', name: 'Mojito', caption: 'NFT payments SDK' },
  { id: 'nfme', name: 'NFMe', caption: 'Avatar identity editor' },
  { id: 'swyg', name: 'Swyg', caption: 'Video interviewing' },
  { id: 'spotted', name: 'Spotted', caption: 'HR talent platform' },
  { id: 'medanswers', name: 'MedAnswers', caption: 'Fertility platform' },
  { id: 'ubs', name: 'UBS', caption: 'Banking UI via Netcentric' },
  { id: 'raiffeisen', name: 'Raiffeisen', caption: 'Banking UI via Netcentric' },
] as const satisfies readonly MarqueeItem[];
