import type { JsPaint } from './js-paint';

import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface ArtistCredit {
  name: string;
  surname: string;
  websiteURL: HttpsUrlString;
  instagramURL?: HttpsUrlString;
}

export interface JsPaintContext extends CanvasRenderingContext2D {
  mozImageSmoothingEnabled: boolean;
  webkitImageSmoothingEnabled: boolean;
}

export interface JsPaintGridPoint {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
}

export interface JsPaintChangeEvent {
  pristine: boolean;
}

export interface JsPaintColorEvent {
  color: string;
}

export interface JsPaintStrokeEvent {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  drawing: boolean;
}

export interface JsPaintDisabledEvent {
  disabled: boolean;
}

export interface JsPaintEventMap {
  change: JsPaintChangeEvent;
  color: JsPaintColorEvent;
  stroke: JsPaintStrokeEvent;
  disabled: JsPaintDisabledEvent;
}

export type JsPaintEventName = keyof JsPaintEventMap;

export type JsPaintListener<K extends JsPaintEventName> = (
  payload: JsPaintEventMap[K],
) => void;

export type JsPaintReady = (paint: JsPaint) => void;

export interface JsPaintBindings {
  onReady: JsPaintReady;
}
