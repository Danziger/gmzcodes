import type { IdeaFlightBeat, IdeaFlightBeatId } from './idea-flight.types';

export const IDEA_FLIGHT_SECTION_ID = 'idea-flight';
export const ABOUT_SECTION_ID = 'about';
export const TRUSTED_SECTION_ID = 'trusted';

export const ideaFlightAssets = {
  pixelLogo: '/idea-flight/logos/pixel-64.png',
} as const;

export const ideaFlightStoryTitle = 'From idea to delivery';

export const ideaFlightIntro
  = 'I take products from a first sharp version to something people can use. This mark did the same.';

export const ideaFlightBeats = [
  {
    id: 'first-version',
    title: 'First version.',
    body: 'The pixel plane is the first cut. I start products the same way: a lean version in front of users, then tighten what earned the extra work.',
  },
  {
    id: 'constraints',
    title: 'Constraints.',
    body: 'Before polish, decide what cannot fail. Custody, payments, and the path a user actually takes get the slower path on day one.',
  },
  {
    id: 'craft',
    still: '/idea-flight/stills/mark.webp',
    title: 'Craft.',
    body: 'The high-res mark is the last 10 percent. Performance, accessibility, and the states nobody screenshots.',
  },
  {
    id: 'assembly',
    still: '/idea-flight/stills/glider.webp',
    isLong: true,
    title: 'Assembly.',
    body: 'Real products are parts that have to fit: UI, contracts, data, recovery. The card comes apart, then flies.',
  },
  {
    id: 'delivery',
    still: '/idea-flight/stills/glide.webp',
    title: 'Delivery.',
    body: 'Shipping is the point. The paper version goes up first, because real air says more than the drawing did.',
  },
  {
    id: 'iteration',
    still: '/idea-flight/stills/flight.webp',
    isLong: true,
    title: 'Iteration.',
    body: 'Measure how it flies, then rebuild what needs it. Same plane, now with an engine. Take the controls if you want.',
  },
  {
    id: 'landing',
    still: '/idea-flight/stills/landed.webp',
    title: 'Landing.',
    body: 'Bring it down in one piece and hand it over. Keep scrolling for the person behind the work.',
  },
] as const satisfies readonly IdeaFlightBeat[];

/**
 * Where each beat sits on the 0..1 timeline when its heading is at reading
 * height. Scroll is mapped through these, so copy and scene stay in step on
 * any viewport.
 */
export const ideaFlightBeatProgress: Record<IdeaFlightBeatId, number> = {
  'first-version': 0.09,
  constraints: 0.2,
  craft: 0.335,
  assembly: 0.44,
  delivery: 0.63,
  iteration: 0.775,
  landing: 0.95,
};

/** Fraction of the viewport height where a beat heading counts as being read. */
export const READING_LINE = 0.42;

/** Play mode survives scroll jitter. It ends past this rewind, or outside this window. */
export const PLAY_REWIND_LIMIT = 0.03;
export const PLAY_WINDOW_START = 0.74;
export const PLAY_WINDOW_END = 0.9;

export const MAX_DPR = 2;
export const MAX_FRAME_SECONDS = 0.05;
