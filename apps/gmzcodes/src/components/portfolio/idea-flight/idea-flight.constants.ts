import type { IdeaFlightBeat } from './idea-flight.types';

export const IDEA_FLIGHT_SECTION_ID = 'idea-flight';
export const IDEA_FLIGHT_TITLE_ID = 'idea-flight-title';
export const ABOUT_SECTION_ID = 'about';
export const TRUSTED_SECTION_ID = 'trusted';

export const ideaFlightAssets = {
  pixelLogo: '/idea-flight/logos/pixel-64.png',
} as const;

export const ideaFlightStoryTitle = 'From idea to delivery';

/** Each step starts where its part of the animation does, so copy and scene change together. */
export const ideaFlightBeats = [
  {
    id: 'idea',
    start: 0,
    length: 36,
    title: 'The idea.',
    body: 'I take products from a first sharp version to something people can use. This mark did the same.',
  },
  {
    id: 'first-version',
    start: 0.04,
    length: 40,
    title: 'First version.',
    body: 'The pixel plane is the first cut. I start products the same way: a lean version in front of users, then tighten what earned the extra work.',
  },
  {
    id: 'constraints',
    start: 0.1,
    length: 50,
    title: 'Constraints.',
    body: 'Before polish, decide what cannot fail. Custody, payments, and the path a user actually takes get the slower path on day one.',
  },
  {
    id: 'craft',
    start: 0.22,
    length: 56,
    still: '/idea-flight/stills/mark.webp',
    title: 'Craft.',
    body: 'The high-res mark is the last 10 percent. Performance, accessibility, and the states nobody screenshots.',
  },
  {
    id: 'assembly',
    start: 0.35,
    length: 80,
    still: '/idea-flight/stills/glider.webp',
    title: 'Assembly.',
    body: 'Real products are parts that have to fit: UI, contracts, data, recovery. The card comes apart, then flies.',
  },
  {
    id: 'delivery',
    start: 0.555,
    length: 56,
    still: '/idea-flight/stills/glide.webp',
    title: 'Delivery.',
    body: 'Shipping is the point. The paper version goes up first, because real air says more than the drawing did.',
  },
  {
    id: 'iteration',
    start: 0.695,
    length: 60,
    still: '/idea-flight/stills/flight.webp',
    title: 'Iteration.',
    body: 'Measure how it flies, then rebuild what needs it. Same plane, now with an engine. Take the controls if you want.',
  },
  {
    id: 'landing',
    start: 0.875,
    length: 56,
    still: '/idea-flight/stills/landed.webp',
    title: 'Landing.',
    body: 'Bring it down in one piece and hand it over. Keep scrolling for the person behind the work.',
  },
] as const satisfies readonly IdeaFlightBeat[];

/** The step with the Fly it button. */
export const GAME_STEP_ID = 'iteration';
/** Where the page goes on for somebody who is done with the game. */
export const AFTER_GAME_STEP_ID = 'landing';
/** The game always runs in this part of the timeline: open sea, finished plane. */
export const PLAY_PROGRESS = 0.8;
/** How far a finger moves from where it landed for full steering, in px. */
export const TOUCH_STEER_RANGE = 80;

export const MAX_DPR = 2;
export const MAX_FRAME_SECONDS = 0.05;
