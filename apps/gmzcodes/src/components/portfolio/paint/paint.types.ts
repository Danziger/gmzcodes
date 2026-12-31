import type { RefObject } from 'react';

import type { CursorHandle, CursorMode } from '@/components/portfolio/cursor/cursor.types';
import type { JsPaint } from '@/components/portfolio/js-paint/js-paint';

export interface PaintProps {
  isActive: boolean;
  isBlurred: boolean;
  isSession: boolean;
  hasDrawn: boolean;
  onPristineChange?: (pristine: boolean) => void;
  onEngageSession?: () => void;
  onExitSession?: () => void;
}

export interface PaintHandle {
  magic: () => void;
  clear: () => void;
  download: () => void;
  upload: (file: File | undefined) => void;
  pause: (mode: CursorMode) => void;
  resume: () => void;
}

export interface PaintColor {
  hex: string;
  shadow: string;
  label: string;
}

export interface PaintPoint {
  clientX: number;
  clientY: number;
}

export interface PaintInputArgs {
  paintRoot: RefObject<HTMLElement | null>;
  canvas: JsPaint | null;
  cursorRef: RefObject<CursorHandle | null>;
  isActive: boolean;
  isSession: boolean;
}
