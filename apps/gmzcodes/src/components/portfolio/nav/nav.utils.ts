import type { NavCurrent } from './nav.types';

export function currentNav(pathname: string): NavCurrent | null {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (path === '/' || path === '') return 'home';
  if (path === '/libs' || path.startsWith('/libs/')) return 'libs';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';

  return null;
}

/**
 * Left offset that centres the notch under `item`.
 *
 * Measure against the nav, not `item.offsetLeft`. Nav links sit in transformed
 * list items, so `offsetLeft` is relative to the `li` and collapses toward 0.
 */
export function navNotchX(nav: HTMLElement, item: HTMLElement, width: number) {
  const navBox = nav.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();

  return itemBox.left - navBox.left + (itemBox.width - width) / 2;
}

export function navFits(root: HTMLElement, sentinel: HTMLElement) {
  const rootBox = root.getBoundingClientRect();
  const sentinelBox = sentinel.getBoundingClientRect();

  return sentinelBox.left >= rootBox.left - 0.5 && sentinelBox.right <= rootBox.right + 0.5;
}
