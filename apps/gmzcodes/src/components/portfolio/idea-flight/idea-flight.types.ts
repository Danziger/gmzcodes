import type { RefObject } from 'react';

export type IdeaFlightBeatId =
  | 'idea'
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
  /** Timeline progress at which this step takes over from the one before. */
  start: number;
  /** Scroll distance until the next step, in vh. */
  length: number;
  /** Frame of the scene shown when the live one cannot run. */
  still?: string;
}

export interface IdeaFlightPalette {
  background: string;
  primary: string;
  accent: string;
  ink: string;
}

/** Both axes run from -1 to 1. Up and right are positive. */
export interface IdeaFlightPointer {
  x: number;
  y: number;
}

export interface IdeaFlightGameStatus {
  /** `ready` is the short run-up before the clock starts. */
  phase: 'ready' | 'flying' | 'over';
  score: number;
  /** Best score since the page was opened. */
  best: number;
  secondsLeft: number;
  /** Only set once the run is over. */
  ending?: 'crash' | 'time';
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
  steering: IdeaFlightPointer;
}

export interface IdeaFlightMountOptions {
  palette: IdeaFlightPalette;
  onFirstFrame: () => void;
  onContextLost: () => void;
  onGameChange: (status: IdeaFlightGameStatus) => void;
}

export interface IdeaFlightSceneController {
  mount(canvas: HTMLCanvasElement, options: IdeaFlightMountOptions): Promise<void>;
  resize(width: number, height: number, dpr: number, anchor: IdeaFlightAnchor): void;
  tick(dtSeconds: number, state: IdeaFlightFrameState): void;
  restartGame(): void;
  dispose(): void;
}

/** `html` is first paint, `webgl` is the live scene, `stills` is every fallback. */
export type IdeaFlightMode = 'html' | 'webgl' | 'stills';

/** A `[progress, value]` pair. */
export type TimelineStop = readonly [number, number];

export interface IdeaFlightApi {
  mode: IdeaFlightMode;
  /** Index of the step being read. */
  step: number;
  isPlaying: boolean;
  /** Null until the first run starts. */
  game: IdeaFlightGameStatus | null;
  rootRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  logoRef: RefObject<HTMLImageElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  playRef: RefObject<HTMLButtonElement | null>;
  play: () => void;
  restart: () => void;
  exit: () => void;
  /** Leaves the game and scrolls on to the next step. */
  keepReading: () => void;
}
