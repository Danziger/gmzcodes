export function clamp(min: number, value: number, max: number) {
  if (value < min) return min;
  if (value > max) return max;

  return value;
}

export function randomInt(min: number, max: number) {
  const intMin = Math.ceil(min);
  const intMax = Math.floor(max);

  return Math.floor(Math.random() * (intMax - intMin + 1)) + intMin;
}

export function roundStep(value: number, step: number) {
  return Math.round(value / step) * step;
}
