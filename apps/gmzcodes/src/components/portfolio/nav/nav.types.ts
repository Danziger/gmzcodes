import type { HttpsStringOrInternalPath } from '@/components/common/link/link.types';

export type NavCurrent = 'home' | 'libs' | 'blog' | 'stack' | 'cv';

export type NavItemId = Exclude<NavCurrent, 'home'>;

export interface NavItem {
  id: NavItemId;
  href: HttpsStringOrInternalPath;
  label: string;
}

export type NavItemRefs = Partial<Record<NavItemId, HTMLAnchorElement | null>>;

export interface NavProps {
  onMagic?: () => void;
  onClear?: () => void;
  onDownload?: () => void;
  onUpload?: (file: File) => void;
  onMenu?: (open: boolean) => void;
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
