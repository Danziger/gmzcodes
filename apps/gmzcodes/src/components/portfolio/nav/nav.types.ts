export type NavCurrent = 'home' | 'libs' | 'blog' | 'cv';

export interface NavProps {
  onMagic?: () => void;
  onClear?: () => void;
  onDownload?: () => void;
  onUpload?: (file: File) => void;
  onMenu?: (open: boolean) => void;
}

export interface NavNotchState {
  x: number;
  width: number;
  lean: number;
  instant: boolean;
}

export interface NavNotchBox {
  x: number;
  width: number;
}
