import type { RefObject } from 'react';

import type { JsPaint } from './js-paint';

export interface ArtistCredit {
  name: string;
  surname: string;
  websiteURL: `https://${ string }`;
  instagramURL?: `https://${ string }`;
}

export interface PaintCursor {
  update: (x: number, y: number, label: string) => void;
  setModeForElement: (target: Element | null) => void;
  hide: () => void;
  show: () => void;
  disableNative: () => void;
  enableNative: () => void;
}

export interface PaintAttribution {
  show: (artist: ArtistCredit) => void;
  hide: () => void;
}

export interface PaintBindings extends Omit<JsPaintOptions, 'canvas' | 'contentRoot' | 'footerRoot'> {
  contentRoot: RefObject<HTMLElement | null>;
  footerRoot: RefObject<HTMLElement | null>;
  onReady: (paint: JsPaint) => void;
}

export interface PaintContext extends CanvasRenderingContext2D {
  mozImageSmoothingEnabled: boolean;
  webkitImageSmoothingEnabled: boolean;
}

export interface JsPaintOptions {
  canvas: HTMLCanvasElement;
  contentRoot: HTMLElement;
  footerRoot: HTMLElement;
  cursor: PaintCursor;
  attribution: PaintAttribution;
  isRulerActive: () => boolean;
}
