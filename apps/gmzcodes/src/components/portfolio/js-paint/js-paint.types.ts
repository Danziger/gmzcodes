export interface ArtistCredit {
  name: string;
  surname: string;
  websiteURL: string;
  instagramURL?: string;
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

export interface JsPaintOptions {
  canvas: HTMLCanvasElement;
  contentRoot: HTMLElement;
  footerRoot: HTMLElement;
  cursor: PaintCursor;
  attribution: PaintAttribution;
  isRulerActive: () => boolean;
}
