import type { RefObject } from 'react';

export type IdeaFlightBeatId =
  | 'first-version'
  | 'constraints'
  | 'craft'
  | 'assembly'
  | 'delivery'
  | 'iteration'
  | 'landing';

export interface IdeaFlightBeat {
  id: IdeaFlightBeatId;
  title: string;
  body: string;
  /** Gives the scene more scroll distance during this beat. */
  isLong?: boolean;
  /** Frame of the scene shown when the live one cannot run. */
  still?: string;
}

export interface IdeaFlightPalette {
  background: string;
  primary: string;
  accent: string;
  ink: string;
}

export interface IdeaFlightPointer {
  x: number;
  y: number;
}

export interface IdeaFlightKeyboardInput {
  x: number;
  y: number;
}

/** Centre and size of the HTML pixel logo, in CSS px from the stage centre. */
export interface IdeaFlightAnchor {
  x: number;
  y: number;
  size: number;
}

export interface IdeaFlightFrameState {
  progress: number;
  isPlaying: boolean;
  pointer: IdeaFlightPointer;
  keyboardInput: IdeaFlightKeyboardInput;
}

export interface IdeaFlightMountOptions {
  palette: IdeaFlightPalette;
  onFirstFrame: () => void;
  onContextLost: () => void;
}

export interface IdeaFlightSceneController {
  mount(canvas: HTMLCanvasElement, options: IdeaFlightMountOptions): Promise<void>;
  resize(width: number, height: number, dpr: number, anchor: IdeaFlightAnchor): void;
  tick(dtSeconds: number, state: IdeaFlightFrameState): void;
  dispose(): void;
}

/** `html` is first paint, `webgl` is the live scene, `stills` is every fallback. */
export type IdeaFlightMode = 'html' | 'webgl' | 'stills';

/** A `[progress, value]` pair. */
export type TimelineStop = readonly [number, number];

export interface IdeaFlightApi {
  mode: IdeaFlightMode;
  isPlaying: boolean;
  rootRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  logoRef: RefObject<HTMLImageElement | null>;
  togglePlay: () => void;
  releaseControls: () => void;
  steer: (pointer: IdeaFlightPointer) => void;
}
