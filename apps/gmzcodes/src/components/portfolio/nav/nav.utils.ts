import type { NavCurrent } from './nav.types';

export const NAV_NOTCH_DEPTH = 7;
export const NAV_NOTCH_SPAN = 32;
export const NAV_NOTCH_EDGE_HANDLE = 15;
export const NAV_NOTCH_TIP_HANDLE = 7;
export const NAV_NOTCH_BORDER = 2;
export const NAV_NOTCH_BORDER_COLOR = 'rgb(223, 223, 223)';
export const NAV_NOTCH_VIEWBOX_WIDTH = 36;

export function currentNav(pathname: string): NavCurrent | null {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (path === '/' || path === '') return 'home';
  if (path === '/libs' || path.startsWith('/libs/')) return 'libs';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';
  if (path === '/stack' || path.startsWith('/stack/')) return 'stack';

  return null;
}

export function notchLean(from: number, to: number) {
  if (prefersReducedMotion() || Math.abs(to - from) < 1) return 0;

  return to > from ? 1 : -1;
}

export function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function notchLeft(lean: number) {
  if (lean > 0) return 0;
  if (lean < 0) return 4;

  return 2;
}

/** Horizontal bite. Positive lean pulls the curve left, against travel to the right. */
export function notchCurve(lean: number, _border = 0) {
  const outer = NAV_NOTCH_DEPTH;
  const tip = 0;
  const left = notchLeft(lean);
  const right = left + NAV_NOTCH_SPAN;
  const mid = left + NAV_NOTCH_SPAN / 2;
  const edge = NAV_NOTCH_EDGE_HANDLE;
  const tipHandle = NAV_NOTCH_TIP_HANDLE;

  return `M${ left } ${ outer }C${ left + edge } ${ outer } ${ mid - tipHandle } ${ tip } ${ mid } ${ tip }`
    + `C${ mid + tipHandle } ${ tip } ${ right - edge } ${ outer } ${ right } ${ outer }`;
}

export function notchPath(lean: number, border = 0) {
  const left = notchLeft(lean);
  const right = left + NAV_NOTCH_SPAN;
  const bottom = NAV_NOTCH_DEPTH + border;

  return `${ notchCurve(lean, border) }L${ right } ${ bottom }L${ left } ${ bottom }Z`;
}
