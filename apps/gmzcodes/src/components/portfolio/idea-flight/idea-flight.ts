import {
  DirectionalLight,
  Euler,
  Fog,
  HemisphereLight,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';

import { FlightBlueprint } from './components/flight-blueprint/flight-blueprint';
import { FlightGame } from './components/flight-game/flight-game';
import { GAME_PLANE_SCALE } from './components/flight-game/flight-game.constants';
import { FlightGround } from './components/flight-ground/flight-ground';
import { FlightPlane } from './components/flight-plane/flight-plane';
import { PARKED_PITCH, WHEEL_BOTTOM } from './components/flight-plane/flight-plane.constants';
import { FlightSky } from './components/flight-sky/flight-sky';
import { PLAY_PROGRESS } from './idea-flight.constants';
import type {
  IdeaFlightAnchor,
  IdeaFlightFrameState,
  IdeaFlightMountOptions,
  IdeaFlightPointer,
  IdeaFlightSceneController,
  TimelineStop,
} from './idea-flight.types';
import { damp, ease, mix, ramp, sampleStops } from './idea-flight.utils';

/** The logo is 64 units wide. Sizes on screen are measured against it. */
const MARK_SIZE = 64;
/** The paper glider is slower than the plane with an engine. */
const GLIDE_SPEED = 52;
const CRUISE_SPEED = 95;
/** How far the plane rolls and glides during the landing beat. */
const LANDING_DISTANCE = 460;
const TOUCHDOWN = 0.945;

const PAPER_HEIGHT = -10;
const CRUISE_HEIGHT = -36;
/** Ground level once the nose is up and the plane rests on all three wheels. */
const PARKED_HEIGHT = WHEEL_BOTTOM * Math.cos(PARKED_PITCH) + 10 * Math.sin(PARKED_PITCH);

const GROUND_STOPS: readonly TimelineStop[] = [
  [0.56, PAPER_HEIGHT],
  [0.64, CRUISE_HEIGHT],
  [0.88, CRUISE_HEIGHT],
  [TOUCHDOWN, WHEEL_BOTTOM],
  [0.98, PARKED_HEIGHT],
];

const FOV_STOPS: readonly TimelineStop[] = [
  [0.42, 5],
  [0.54, 18],
  [0.64, 38],
];

/** Game camera: how far behind the plane, how wide, and how much it looks down. */
const CHASE_DISTANCE = 96;
const CHASE_FOV = 58;
const CHASE_TILT = -0.2;

function viewFrom(x: number, y: number, z: number, up = new Vector3(0, 1, 0)) {
  return new Quaternion().setFromRotationMatrix(
    new Matrix4().lookAt(new Vector3(x, y, z), new Vector3(), up),
  );
}

/** Camera directions. The first one looks straight down, with the nose up the screen. */
const VIEWS = [
  { at: 0.44, view: viewFrom(0, 1, 0, new Vector3(0, 0, -1)) },
  { at: 0.52, view: viewFrom(0.55, 0.78, 0.5) },
  { at: 0.565, view: viewFrom(0.7, 0.5, 0.45) },
  { at: 0.65, view: viewFrom(0.86, 0.34, 0.36) },
  { at: 0.7, view: viewFrom(0.86, 0.34, 0.36) },
  { at: 0.77, view: viewFrom(0.9, 0.24, 0.3) },
  { at: 0.88, view: viewFrom(0.9, 0.24, 0.3) },
  { at: 0.98, view: viewFrom(0.84, 0.26, -0.46) },
] as const;

export class IdeaFlightScene implements IdeaFlightSceneController {

  private renderer: WebGLRenderer | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private options: IdeaFlightMountOptions | null = null;
  private plane: FlightPlane | null = null;
  private ground: FlightGround | null = null;
  private sky: FlightSky | null = null;
  private blueprint: FlightBlueprint | null = null;

  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera();
  private readonly forward = new Vector3();
  private readonly chaseTurn = new Euler(CHASE_TILT, 0, 0, 'YXZ');
  private readonly chaseView = new Quaternion();
  private readonly fog = new Fog('#fff');
  private game: FlightGame | null = null;

  private width = 1;
  private height = 1;
  private anchor: IdeaFlightAnchor = { x: 0, y: 0, size: 128 };

  private progress = -1;
  private elapsed = 0;
  private cruised = 0;
  private propellerAngle = 0;
  private drift = 0;
  private wasPlaying = false;
  /** 0 is the story, 1 is the game. Everything in between is the camera moving over. */
  private chase = 0;
  private readonly offset: IdeaFlightPointer = { x: 0, y: 0 };

  async mount(canvas: HTMLCanvasElement, options: IdeaFlightMountOptions) {
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });

    renderer.localClippingEnabled = true;
    canvas.addEventListener('webglcontextlost', this.handleContextLost);

    this.renderer = renderer;
    this.canvas = canvas;
    this.options = options;
    this.plane = new FlightPlane({
      palette: options.palette,
      fontFamily: getComputedStyle(canvas).fontFamily,
    });
    this.ground = new FlightGround(options.palette);
    this.sky = new FlightSky(options.palette);
    this.blueprint = new FlightBlueprint(options.palette);
    this.game = new FlightGame({ palette: options.palette, onChange: options.onGameChange });
    this.fog.color.set(options.palette.background);
    this.scene.fog = this.fog;
    this.plane.model.rotation.order = 'YXZ';

    // Together these light an upward white face to exactly white, like the page.
    const sun = new DirectionalLight('#fff', Math.PI * 0.56);

    sun.position.set(0.55, 0.8, -0.25);
    this.scene.add(
      new HemisphereLight('#fff', '#a9b1ff', Math.PI * 0.56),
      sun,
      this.ground.object,
      this.sky.object,
      this.blueprint.object,
      this.plane.object,
      this.game.object,
      this.game.arrow,
    );

    // Compile up front, so the first scroll does not stall on it.
    await renderer.compileAsync(this.scene, this.camera);
  }

  resize(width: number, height: number, dpr: number, anchor: IdeaFlightAnchor) {
    this.width = Math.max(width, 1);
    this.height = Math.max(height, 1);
    this.anchor = anchor;
    this.renderer?.setPixelRatio(dpr);
    this.renderer?.setSize(this.width, this.height, false);
  }

  tick(dtSeconds: number, state: IdeaFlightFrameState) {
    const { renderer, plane, ground, sky, blueprint, game } = this;

    if (!renderer || !plane || !ground || !sky || !blueprint || !game) return;

    const isFirstFrame = this.progress < 0;
    const goal = state.isPlaying ? PLAY_PROGRESS : state.progress;

    // Wheel scrolling comes in steps. Follow it closely, but not exactly.
    this.progress = isFirstFrame ? goal : damp(this.progress, goal, 11, dtSeconds);
    this.chase = damp(this.chase, state.isPlaying ? 1 : 0, 2.8, dtSeconds);

    if (state.isPlaying && !this.wasPlaying) this.restartGame();

    this.wasPlaying = state.isPlaying;
    this.elapsed += dtSeconds;

    const { progress } = this;
    const chase = ease(this.chase, 0.005, 0.985);
    const flying = ease(progress, 0.56, 0.63) * (1 - ease(progress, 0.9, TOUCHDOWN));
    const landing = Math.sin((Math.PI / 2) * ramp(progress, 0.875, 0.985)) * LANDING_DISTANCE;
    const touchdown = Math.sin((Math.PI / 2) * ramp(TOUCHDOWN, 0.875, 0.985)) * LANDING_DISTANCE;
    const spin = ease(progress, 0.72, 0.76) * (1 - ease(progress, 0.95, 0.99));
    const groundHeight = sampleStops(GROUND_STOPS, progress);

    this.cruised += dtSeconds * mix(GLIDE_SPEED, CRUISE_SPEED, ease(progress, 0.7, 0.77)) * flying * (1 - chase);
    this.propellerAngle += dtSeconds * 26 * spin;

    if (state.isPlaying) {
      const { x, z } = game.position;

      game.update(dtSeconds, state.steering);
      this.drift -= game.position.x - x;
      this.cruised -= game.position.z - z;
    }

    const travel = this.cruised + landing;
    const yaw = MathUtils.euclideanModulo(game.yaw + Math.PI, Math.PI * 2) - Math.PI;

    this.fly(dtSeconds, flying);
    plane.model.position.multiplyScalar(1 - chase);
    plane.model.rotation.x = mix(plane.model.rotation.x, game.pitch, chase);
    plane.model.rotation.y = yaw * chase;
    plane.model.rotation.z = mix(plane.model.rotation.z, game.turn * -0.8, chase);
    plane.model.scale.setScalar(mix(1, GAME_PLANE_SCALE, chase));
    plane.model.visible = !(state.isPlaying && game.isCrashed);
    game.show(chase);
    plane.setReveal(blueprint.update(progress));
    blueprint.object.visible = progress < 0.36;
    plane.update(progress);
    plane.animate(this.elapsed, this.propellerAngle);
    sky.update({ progress, travel, drift: this.drift, chase });
    ground.update({
      elapsedSeconds: this.elapsed,
      travel,
      drift: this.drift,
      height: mix(groundHeight, -game.position.y, chase),
      gridOpacity: ease(progress, 0.1, 0.2),
      sea: ease(progress, 0.565, 0.645),
      bend: ease(progress, 0.555, 0.65) * (1 - ease(progress, 0.88, 0.95) * 0.6) * mix(1, 0.1, chase),
      // The coast passes under the wheels a moment before they touch.
      shoreZ: progress > 0.875 ? landing - touchdown + 90 : -1000,
      planeX: plane.model.position.x,
      planeY: plane.model.position.y,
      planeZ: plane.model.position.z,
      planeYaw: plane.model.rotation.y,
      planeScale: plane.model.scale.x,
      planeShadow: plane.model.visible ? ease(progress, 0.46, 0.53) * 0.5 : 0,
      cardShadow: ease(progress, 0.375, 0.41) * (1 - ease(progress, 0.455, 0.49)) * 0.16,
    });
    // Out of reach in the story, where the camera can be thousands of units away.
    this.fog.near = 320 / Math.max(chase, 0.001);
    this.fog.far = this.fog.near * 2;
    this.chaseTurn.y = damp(this.chaseTurn.y, game.yaw, 4, dtSeconds);
    this.frameCamera(progress, chase);
    renderer.render(this.scene, this.camera);

    if (isFirstFrame) this.options?.onFirstFrame();
  }

  restartGame() {
    this.game?.start();
    this.chaseTurn.y = 0;
  }

  dispose() {
    this.canvas?.removeEventListener('webglcontextlost', this.handleContextLost);
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;

      object.geometry.dispose();

      for (const material of [object.material].flat()) {
        if (material instanceof Material) material.dispose();
      }
    });
    this.scene.clear();
    this.plane?.dispose();
    this.renderer?.dispose();
    this.renderer = null;
    this.canvas = null;
    this.options = null;
  }

  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.options?.onContextLost();
  };

  /** Autopilot: a slow drift, plus the flare and the parked attitude of the landing. */
  private fly(dtSeconds: number, flying: number) {
    const model = this.plane?.model;

    if (!model) return;

    const goalX = Math.sin(this.elapsed * 0.43) * 0.12 * flying;
    const goalY = (Math.sin(this.elapsed * 0.8) * 0.16 + Math.sin(this.elapsed * 0.37) * 0.1) * flying;

    this.offset.x = damp(this.offset.x, goalX, 4.5, dtSeconds);
    this.offset.y = damp(this.offset.y, goalY, 4.5, dtSeconds);

    const climb = goalY - this.offset.y;
    const flare = ease(this.progress, 0.9, 0.935) * (1 - ease(this.progress, 0.935, TOUCHDOWN)) * 0.13;
    const parked = ease(this.progress, TOUCHDOWN + 0.005, 0.98) * PARKED_PITCH;

    // The nose points to -z, which is screen right once the camera is at the side.
    model.position.set(0, this.offset.y * 24, -this.offset.x * 34);
    model.rotation.set(
      climb * 0.75 + flare + parked,
      0,
      (climb * 0.45 + Math.sin(this.elapsed * 0.9) * 0.05 + (goalX - this.offset.x) * 0.3) * flying,
    );
  }

  private frameCamera(progress: number, chase: number) {
    const { camera, width, height, anchor } = this;
    // The logo sits in the middle of the space the copy leaves, so its offset gives the size of that space.
    const freeWidth = width - Math.abs(anchor.x) * 2;
    const freeHeight = height - Math.abs(anchor.y) * 2;
    const markSize = Math.min(freeWidth * 0.84, freeHeight * 0.6);
    const cruiseSize = Math.min(freeWidth * 0.66, freeHeight * 0.5);
    const size = sampleStops([
      [0.004, anchor.size],
      [0.045, markSize],
      [0.54, markSize],
      [0.65, cruiseSize],
      [0.88, cruiseSize],
      [0.98, cruiseSize * 1.2],
    ], progress);
    const offsetX = anchor.x * (1 - chase);
    const restingY = anchor.y + ease(progress, 0.88, 0.98) * height * 0.06;
    // A little below the centre in the game, so the plane does not cover the next ring.
    const offsetY = mix(restingY, height * 0.12, chase);
    const storyFov = sampleStops(FOV_STOPS, progress);
    const visibleHeight = (MARK_SIZE * height) / size;
    const storyDistance = visibleHeight / 2 / Math.tan((storyFov * Math.PI) / 360);
    // Further back on a tall screen, where the same angle shows less to the sides.
    const distance = mix(storyDistance, CHASE_DISTANCE * Math.max(1, (0.85 * height) / width), chase);
    const fov = mix(storyFov, CHASE_FOV, chase);
    const next = VIEWS.findIndex(({ at }) => at > progress);

    if (next === -1) {
      camera.quaternion.copy(VIEWS[VIEWS.length - 1].view);
    } else if (next === 0) {
      camera.quaternion.copy(VIEWS[0].view);
    } else {
      const from = VIEWS[next - 1];
      const to = VIEWS[next];

      camera.quaternion.slerpQuaternions(from.view, to.view, ease(progress, from.at, to.at));
    }

    camera.quaternion.slerp(this.chaseView.setFromEuler(this.chaseTurn), chase);
    this.forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    camera.position.copy(this.forward).multiplyScalar(-distance);
    camera.fov = fov;
    camera.aspect = width / height;
    camera.near = Math.max(1, distance - 400);
    camera.far = distance + 1200;
    // Moves the subject off-centre without changing its perspective.
    camera.setViewOffset(width, height, -offsetX, -offsetY, width, height);
  }

}
