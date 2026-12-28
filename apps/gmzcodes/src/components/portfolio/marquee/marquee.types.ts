export type MarqueeLogoId =
  | 'cow-swap'
  | 'wander'
  | 'sothebys'
  | 'mojito'
  | 'nfme'
  | 'swyg'
  | 'spotted'
  | 'medanswers'
  | 'ubs'
  | 'raiffeisen';

export interface MarqueeItem {
  id: MarqueeLogoId;
  name: string;
  caption: string;
}
