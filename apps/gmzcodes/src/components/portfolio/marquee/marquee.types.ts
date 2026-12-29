import type { GenericListItemKey, GenericListItemProps } from '@gmzcodes/ui';
import type { ComponentPropsWithoutRef, ComponentType } from 'react';

import type { LogoSizes } from './components/logo/logo.types';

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
  isClone: boolean;
}

export interface MarqueeOwnProps<T> {
  data: readonly T[];
  itemComponent: ComponentType<GenericListItemProps<T, MarqueeItemAdditionalProps>>;
  itemKey: GenericListItemKey<T>;
}

export type MarqueeProps<T> = MarqueeOwnProps<T>
  & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

export interface MarqueeSizer {
  sizes: LogoSizes;
  resize: (id: MarqueeLogoId, delta: number) => void;
  nudge: (id: MarqueeLogoId, delta: number) => void;
}

export interface MarqueeActive {
  item: MarqueeItem;
  node: HTMLElement;
  x: number;
  pinned: boolean;
}

export interface MarqueeHover {
  activeNode: HTMLElement | null;
  activate: (item: MarqueeItem, node: HTMLElement) => void;
  deactivate: (node: HTMLElement) => void;
  pin: (item: MarqueeItem, node: HTMLElement) => void;
  reveal: (node: HTMLElement) => void;
}

export interface MarqueeBox {
  left: number;
  right: number;
}
