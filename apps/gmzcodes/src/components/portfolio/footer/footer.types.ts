import type { CursorMode } from '@/components/portfolio/cursor/cursor.types';

export interface FooterHandle {
  magic: () => void;
  clear: () => void;
  download: () => void;
  upload: (file: File | undefined) => void;
  pause: (mode: CursorMode) => void;
  resume: () => void;
}
