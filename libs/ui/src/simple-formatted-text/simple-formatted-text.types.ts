import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type SimpleFormattedTextSpacing = 'tight' | 'wide';

export interface SimpleFormattedTextOwnProps {
  children: ReactNode;
  spacing?: SimpleFormattedTextSpacing;
}

export type SimpleFormattedTextProps = SimpleFormattedTextOwnProps
  & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;
