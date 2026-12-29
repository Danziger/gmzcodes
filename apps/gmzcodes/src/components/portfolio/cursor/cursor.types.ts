export type CursorMode = 'hidden' | 'interact' | 'paint';

export interface CursorHandle {
  update: (x: number, y: number, label: string) => void;
  setModeForElement: (target: Element | null) => void;
  hide: () => void;
  show: () => void;
  disableNative: () => void;
  enableNative: () => void;
  setMode: (mode: CursorMode) => void;
}

export interface CursorProps {
  isEnabled: boolean;
}
