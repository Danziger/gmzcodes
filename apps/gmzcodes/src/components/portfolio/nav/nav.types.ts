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
  setItemRef: NavItemRefSetter;
}

export interface NavNotchState {
  x: number;
  width: number;
  lean: number;
  instant: boolean;
}

export interface NavNotchBox {
  x: number;
  width: number;
}
