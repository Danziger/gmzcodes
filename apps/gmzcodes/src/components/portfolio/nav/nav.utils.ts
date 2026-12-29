import type { NavCurrent } from './nav.types';

import { prefersReducedMotion } from '@/components/common/notch/notch.utils';

export function currentNav(pathname: string): NavCurrent | null {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (path === '/' || path === '') return 'home';
  if (path === '/libs' || path.startsWith('/libs/')) return 'libs';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';

  return null;
}

export function notchLean(from: number, to: number) {
  if (prefersReducedMotion() || Math.abs(to - from) < 1) return 0;

  return to > from ? 1 : -1;
}

export function navFits(root: HTMLElement, sentinel: HTMLElement) {
  const rootBox = root.getBoundingClientRect();
  const sentinelBox = sentinel.getBoundingClientRect();

  return sentinelBox.left >= rootBox.left - 0.5 && sentinelBox.right <= rootBox.right + 0.5;
}
