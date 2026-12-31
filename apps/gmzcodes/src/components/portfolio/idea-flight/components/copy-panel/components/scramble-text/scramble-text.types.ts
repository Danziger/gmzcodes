export interface ScrambleTextProps {
  className?: string;
  text: string;
  /** Characters settled per frame. Higher is faster. */
  charactersPerFrame: number;
}
