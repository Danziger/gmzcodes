import type { PaintPoint } from './paint.types';

export function eventElement(target: EventTarget | null): Element | null {
  return target instanceof Element ? target : null;
}

export function isPaintControl(element: Element | null) {
  return !element
    || element.tagName === 'BUTTON'
    || element.tagName === 'A'
    || element.parentElement?.tagName === 'A';
}

export function eventPoint(event: MouseEvent | TouchEvent): PaintPoint | null {
  if ('touches' in event) {
    const touch = event.touches[0] ?? event.changedTouches[0];

    if (!touch) return null;

    return { clientX: touch.clientX, clientY: touch.clientY };
  }

  return { clientX: event.clientX, clientY: event.clientY };
}
