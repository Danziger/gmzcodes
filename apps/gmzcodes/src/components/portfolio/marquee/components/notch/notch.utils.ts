import {
  MARQUEE_NOTCH_BORDER,
  MARQUEE_NOTCH_DEPTH,
  MARQUEE_NOTCH_EDGE_HANDLE,
  MARQUEE_NOTCH_SPAN,
  MARQUEE_NOTCH_TIP_HANDLE,
} from './notch.constants';

const NOTCH_LEFT = 2;

export function notchCurve() {
  const outer = MARQUEE_NOTCH_DEPTH;
  const tip = 0;
  const left = NOTCH_LEFT;
  const right = left + MARQUEE_NOTCH_SPAN;
  const mid = left + MARQUEE_NOTCH_SPAN / 2;
  const edge = MARQUEE_NOTCH_EDGE_HANDLE;
  const tipHandle = MARQUEE_NOTCH_TIP_HANDLE;

  return `M${ left } ${ outer }C${ left + edge } ${ outer } ${ mid - tipHandle } ${ tip } ${ mid } ${ tip }`
    + `C${ mid + tipHandle } ${ tip } ${ right - edge } ${ outer } ${ right } ${ outer }`;
}

export function notchPath() {
  const left = NOTCH_LEFT;
  const right = left + MARQUEE_NOTCH_SPAN;
  const bottom = MARQUEE_NOTCH_DEPTH + MARQUEE_NOTCH_BORDER;

  return `${ notchCurve() }L${ right } ${ bottom }L${ left } ${ bottom }Z`;
}
