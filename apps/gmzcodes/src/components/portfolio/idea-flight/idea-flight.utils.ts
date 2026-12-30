import type { TimelineStop } from './idea-flight.types';

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

/** Linear 0..1 position of `value` between `start` and `end`. */
export function ramp(value: number, start: number, end: number) {
  return clamp((value - start) / (end - start));
}

/** Eased 0..1 position of `value` between `start` and `end`. */
export function ease(value: number, start: number, end: number) {
  const t = ramp(value, start, end);

  return t * t * (3 - 2 * t);
}

/** Like `ease`, but overshoots before settling. This is the "pop". */
export function pop(value: number, start: number, end: number) {
  const t = ramp(value, start, end) - 1;

  return 1 + 2.9 * t * t * t + 1.9 * t * t;
}

/** Frame-rate independent smoothing towards `target`. */
export function damp(current: number, target: number, rate: number, dtSeconds: number) {
  return mix(target, current, Math.exp(-rate * dtSeconds));
}

/** Reads a keyframed value. Stops are in ascending order. */
export function sampleStops(
  stops: readonly TimelineStop[],
  value: number,
  easing: typeof ramp = ease,
) {
  const next = stops.findIndex(([at]) => at > value);

  if (next === -1) return stops[stops.length - 1][1];
  if (next === 0) return stops[0][1];

  const [start, from] = stops[next - 1];
  const [end, to] = stops[next];

  return mix(from, to, easing(value, start, end));
}
