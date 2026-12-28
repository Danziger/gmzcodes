import type { GenericListItemKey, GenericListItemProps } from '@gmzcodes/ui';
import type { ComponentPropsWithoutRef, ComponentType } from 'react';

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
  description: string;
}

export interface MarqueeItemAdditionalProps {
  clone: boolean;
}

export interface MarqueeOwnProps<T> {
  data: readonly T[];
  itemComponent: ComponentType<GenericListItemProps<T, MarqueeItemAdditionalProps>>;
  itemKey: GenericListItemKey<T>;
}

export type MarqueeProps<T> = MarqueeOwnProps<T>
  & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;
