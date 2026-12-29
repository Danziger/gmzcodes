import type { MarqueeLogoId } from '../../marquee.types';

export interface LogoMark {
  src: string;
  width: number;
  height: number;
  offsetY?: number;
}

export interface LogoSize {
  width: number;
  height: number;
  offsetY: number;
}

export type LogoSizes = Record<MarqueeLogoId, LogoSize>;

export interface LogoProps {
  id: MarqueeLogoId;
}
