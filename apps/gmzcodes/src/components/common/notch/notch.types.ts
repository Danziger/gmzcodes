export interface NotchState {
  x: number;
  width: number;
  lean: number;
  instant: boolean;
  raised: boolean;
}

export interface NotchProps {
  notch: NotchState;
  border?: number;
  borderColor?: string;
}
