import { logoMarks } from './components/logo/logo.constants';
import type { LogoSize, LogoSizes } from './components/logo/logo.types';
import { marqueeRevealPad } from './marquee.constants';
import type { MarqueeBox, MarqueeLogoId } from './marquee.types';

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

function horizontalBox(node: Element): MarqueeBox {
  const rect = node.getBoundingClientRect();

  return { left: rect.left, right: rect.right };
}

function logoBox(node: HTMLElement): MarqueeBox {
  const logo = node.querySelector('[data-marquee-logo]');

  return horizontalBox(logo instanceof HTMLElement ? logo : node);
}

function captionBox(node: HTMLElement, fallback: MarqueeBox): MarqueeBox {
  const caption = node.querySelector('[data-marquee-caption]');

  return caption instanceof HTMLElement ? horizontalBox(caption) : fallback;
}

export function marqueeUsesNativeScroll(viewport: HTMLElement) {
  const overflowX = getComputedStyle(viewport).overflowX;

  return overflowX === 'auto' || overflowX === 'scroll';
}

export function marqueeTranslateX(node: HTMLElement) {
  const { transform } = getComputedStyle(node);

  if (!transform || transform === 'none') return 0;

  return new DOMMatrixReadOnly(transform).m41;
}

export function marqueeLoopWidth(track: HTMLElement) {
  return track.getBoundingClientRect().width / 2;
}

export function marqueeCounterpart(node: HTMLElement): HTMLElement | null {
  const list = node.parentElement;
  const track = list?.parentElement;

  if (!list || !track) return null;

  const lists = [...track.children];
  const listIndex = lists.indexOf(list);
  const itemIndex = [...list.children].indexOf(node);

  if (listIndex < 0 || itemIndex < 0 || lists.length < 2) return null;

  const otherList = lists[listIndex === 0 ? 1 : 0];
  const match = otherList?.children.item(itemIndex);

  return match instanceof HTMLElement ? match : null;
}

export function marqueeJumpShift(shiftNode: HTMLElement, value: number) {
  shiftNode.style.transition = 'none';
  shiftNode.style.transform = `translateX(${ value }px)`;
  void shiftNode.getBoundingClientRect();
  shiftNode.style.removeProperty('transition');
}

/**
 * Horizontal shift that brings a mark and its caption into the marquee viewport.
 * Positive values move the track to the right. Zero means both already fit.
 */
export function marqueeRevealDelta(viewport: HTMLElement, node: HTMLElement) {
  const view = viewport.getBoundingClientRect();
  const logo = logoBox(node);
  const caption = captionBox(node, logo);
  const viewLeft = view.left + marqueeRevealPad;
  const viewRight = view.right - marqueeRevealPad;
  const needLeft = Math.min(logo.left, caption.left);
  const needRight = Math.max(logo.right, caption.right);
  const logoOutside = logo.left < view.left || logo.right > view.right;
  const captionOutside = caption.left < viewLeft || caption.right > viewRight;

  if (!logoOutside && !captionOutside) return 0;

  let delta = 0;

  if (needRight - needLeft <= viewRight - viewLeft) {
    if (needLeft < viewLeft) {
      delta = viewLeft - needLeft;
    } else if (needRight > viewRight) {
      delta = viewRight - needRight;
    }
  } else if (logo.right - logo.left <= viewRight - viewLeft) {
    if (logo.left < viewLeft) {
      delta = viewLeft - logo.left;
    } else if (logo.right > viewRight) {
      delta = viewRight - logo.right;
    } else if (caption.left < viewLeft) {
      delta = Math.min(viewLeft - caption.left, viewRight - logo.right);
    } else if (caption.right > viewRight) {
      delta = Math.max(viewRight - caption.right, viewLeft - logo.left);
    }
  } else if (caption.left < viewLeft) {
    delta = viewLeft - caption.left;
  } else if (caption.right > viewRight) {
    delta = viewRight - caption.right;
  }

  return delta;
}

export function logoSizeLog(sizes: LogoSizes): LogoSizes {
  const logged = {} as LogoSizes;

  for (const id of Object.keys(sizes) as MarqueeLogoId[]) {
    const size = sizes[id];

    logged[id] = { width: size.width, height: size.height, offsetY: size.offsetY };
  }

  return logged;
}
