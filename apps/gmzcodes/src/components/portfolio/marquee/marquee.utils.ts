import { logoMarks } from './components/logo/logo.constants';
import type { LogoSize, LogoSizes } from './components/logo/logo.types';
import type { MarqueeLogoId } from './marquee.types';

export function initialLogoSizes(): LogoSizes {
  const sizes = {} as LogoSizes;

  for (const id of Object.keys(logoMarks) as MarqueeLogoId[]) {
    const mark = logoMarks[id];

    sizes[id] = { width: mark.width, height: mark.height, offsetY: mark.offsetY ?? 0 };
  }

  return sizes;
}

export function resizedLogo(size: LogoSize, delta: number): LogoSize {
  const height = Math.max(1, size.height + delta);

  if (height === size.height) return size;

  return {
    width: Math.max(1, Math.round((size.width * height) / size.height)),
    height,
    offsetY: size.offsetY,
  };
}

export function itemCenterX(root: HTMLElement, node: HTMLElement) {
  const rootRect = root.getBoundingClientRect();
  const logo = node.querySelector('[data-marquee-logo]');
  const target = logo instanceof HTMLElement ? logo : node;
  const targetRect = target.getBoundingClientRect();

  return targetRect.left + (targetRect.width / 2) - rootRect.left;
}

export function logoSizeLog(sizes: LogoSizes): LogoSizes {
  const logged = {} as LogoSizes;

  for (const id of Object.keys(sizes) as MarqueeLogoId[]) {
    const size = sizes[id];

    logged[id] = { width: size.width, height: size.height, offsetY: size.offsetY };
  }

  return logged;
}
