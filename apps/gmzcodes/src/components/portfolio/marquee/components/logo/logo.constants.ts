import type { MarqueeLogoId } from '../../marquee.types';

import type { LogoMark } from './logo.types';

export const logoMarks: Record<MarqueeLogoId, LogoMark> = {
  'cow-swap': { src: '/logos/cow-swap.svg', width: 321, height: 62, offsetY: -12 },
  wander: { src: '/logos/wander.svg', width: 260, height: 39, offsetY: -2 },
  sothebys: { src: '/logos/sothebys.svg', width: 182, height: 42, offsetY: 0 },
  mojito: { src: '/logos/mojito.svg', width: 126, height: 43, offsetY: 1 },
  nfme: { src: '/logos/nfme.svg', width: 121, height: 33, offsetY: 2 },
  swyg: { src: '/logos/swyg.svg', width: 179, height: 48, offsetY: -5 },
  spotted: { src: '/logos/spotted.svg', width: 47, height: 46, offsetY: -7 },
  medanswers: { src: '/logos/medanswers.svg', width: 168, height: 54, offsetY: -9 },
  ubs: { src: '/logos/ubs.svg', width: 133, height: 47, offsetY: -5 },
  raiffeisen: { src: '/logos/raiffeisen.svg', width: 228, height: 34, offsetY: 1 },
};
