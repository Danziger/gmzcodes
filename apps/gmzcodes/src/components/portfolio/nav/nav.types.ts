import type { RefObject } from 'react';

import type { HttpsStringOrInternalPath } from '@/components/common/link/link.types';

export type NavCurrent = 'home' | 'libs' | 'blog' | 'cv';

export type NavItemId = Exclude<NavCurrent, 'home'>;

export interface NavItem {
  id: NavItemId;
  href: HttpsStringOrInternalPath;
  label: string;
}

export type NavItemRefs = Partial<Record<NavItemId, HTMLAnchorElement | null>>;

export type NavItemRefSetter = (id: NavItemId, node: HTMLAnchorElement | null) => void;

export interface NavItemAdditionalProps {
  current: NavCurrent | null;
  setItemRef?: NavItemRefSetter;
  onClick?: () => void;
  menu?: boolean;
}

export interface NavNotchBox {
  x: number;
  width: number;
}

export interface NavCollapseState {
  collapsed: boolean;
  measured: boolean;
  measureRef: RefObject<HTMLDivElement | null>;
  sentinelRef: RefObject<HTMLSpanElement | null>;
}
