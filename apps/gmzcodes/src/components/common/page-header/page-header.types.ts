import type { ReactNode } from 'react';

export type PageHeaderVariant = 'hero' | 'page';

export type PageHeaderTitleTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface PageHeaderProps {
  variant: PageHeaderVariant;
  title: string;
  subtitle?: string;
  description?: string | ReactNode;
  titleTag?: PageHeaderTitleTag;
  hasBottomSeparator?: boolean;
  hasBottomMargin?: boolean;
  className?: string;
}
