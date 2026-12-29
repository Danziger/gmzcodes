import {
  NOTCH_DEPTH,
  NOTCH_EDGE_HANDLE,
  NOTCH_SPAN,
  NOTCH_TIP_HANDLE,
} from './notch.constants';

/** Whether the user asked the browser to reduce motion. */
export function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lean direction for a horizontal move.
 * Positive means the notch is travelling right, so the curve pulls left.
 */
export function notchLean(from: number, to: number) {
  if (prefersReducedMotion() || Math.abs(to - from) < 1) return 0;

  return to > from ? 1 : -1;
}

function notchLeft(lean: number) {
  if (lean > 0) return 0;
  if (lean < 0) return 4;

  return 2;
}

/** Horizontal bite. Positive lean pulls the curve left, against travel to the right. */
export function notchCurve(lean: number, raised = true) {
  const outer = NOTCH_DEPTH;
  const tip = raised ? 0 : outer;
  const left = notchLeft(lean);
  const right = left + NOTCH_SPAN;
  const mid = left + NOTCH_SPAN / 2;
  const edge = NOTCH_EDGE_HANDLE;
  const tipHandle = NOTCH_TIP_HANDLE;

  return `M${ left } ${ outer }C${ left + edge } ${ outer } ${ mid - tipHandle } ${ tip } ${ mid } ${ tip }`
    + `C${ mid + tipHandle } ${ tip } ${ right - edge } ${ outer } ${ right } ${ outer }`;
}

/** Closed path for the notch fill, including the baseline under the bite. */
export function notchPath(lean: number, raised = true) {
  const left = notchLeft(lean);
  const right = left + NOTCH_SPAN;
  const bottom = NOTCH_DEPTH;

  return `${ notchCurve(lean, raised) }L${ right } ${ bottom }L${ left } ${ bottom }Z`;
}
