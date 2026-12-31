/** Distances are in the units of the logo, which is 64 wide. The plane flies at half size. */
export const GAME_PLANE_SCALE = 0.5;

export const START_ALTITUDE = 36;
export const MIN_ALTITUDE = 9;
export const MAX_ALTITUDE = 125;
/** The nose levels out over this distance before either limit. */
export const ALTITUDE_MARGIN = 16;

export const START_SPEED = 112;
export const MAX_SPEED = 185;
export const SPEED_PER_RING = 2.5;
export const TURN_RATE = 1.3;
export const MAX_PITCH = 0.6;

/** The clock waits this long, while the camera moves behind the plane. */
export const READY_SECONDS = 2;
export const START_SECONDS = 25;
export const MAX_SECONDS = 25;
/** Each ring pays a little less than the one before. */
export const FIRST_BONUS = 3.2;
export const LAST_BONUS = 1.2;
export const BONUS_DROP = 0.08;

export const RING_RADIUS = 32;
export const RING_SPACING = 300;
export const FIRST_RING_DISTANCE = 460;
export const RINGS_AHEAD = 4;
export const MIN_RING_ALTITUDE = 30;
export const MAX_RING_ALTITUDE = 88;
/** The course bends, but never turns back over itself. */
export const MAX_COURSE_TURN = 0.65;
export const MAX_COURSE_HEADING = 1;

export const MAX_MOUNTAINS = 48;
/** From this ring on, a mountain sometimes stands between two rings. */
export const FIRST_BLOCKED_RING = 9;
export const BLOCKED_CHANCE = 0.4;
/** Mountains stay this many rings after being passed, for whoever circles back. */
export const RINGS_KEPT = 3;
/** How far mountains reach below the water, so the bent horizon never shows a gap. */
export const MOUNTAIN_ROOT = 24;
export const SNOW_LINE = 0.36;
/** Smaller than the wings, so a near miss is a miss. */
export const PLANE_RADIUS = 6;

export const SHARD_COUNT = 54;
export const SHARD_GRAVITY = 95;
