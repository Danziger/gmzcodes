import type { ReactNode } from 'react';

import type { LinkProps } from '@/components/common/link/link.types';

export interface CyberLinkProps extends Omit<LinkProps, 'style' | 'onMouseEnter' | 'onMouseLeave'> {
  children: ReactNode;
}
