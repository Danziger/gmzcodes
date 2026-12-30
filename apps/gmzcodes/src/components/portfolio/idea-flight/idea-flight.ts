import {
  BoxGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Material,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';

import { FlightBlueprint } from './components/flight-blueprint/flight-blueprint';
import { FlightGround } from './components/flight-ground/flight-ground';
import { FlightPlane } from './components/flight-plane/flight-plane';
import { PARKED_PITCH, WHEEL_BOTTOM } from './components/flight-plane/flight-plane.constants';
import { FlightSky } from './components/flight-sky/flight-sky';
import type {
  IdeaFlightAnchor,
  IdeaFlightFrameState,
  IdeaFlightMountOptions,
  IdeaFlightPointer,
  IdeaFlightSceneController,
  TimelineStop,
} from './idea-flight.types';
import { clamp, damp, ease, mix, ramp, sampleStops } from './idea-flight.utils';

/** The logo is 64 units wide. Sizes on screen are measured against it. */
const MARK_SIZE = 64;
/** Width of the copy column, and how far its text reaches into it. */
const COPY_COLUMN = 800;
const COPY_WIDTH = 552;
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

const PIXEL_COUNT = 9;
const PIXEL_SPAN = 260;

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
  private readonly pixels = new Group();

  private width = 1;
  private height = 1;
  private anchor: IdeaFlightAnchor = { x: 0, y: 0, size: 128 };

  private progress = -1;
  private elapsed = 0;
  private cruised = 0;
  private propellerAngle = 0;
  private control = 0;
  private readonly target: IdeaFlightPointer = { x: 0, y: 0 };
  private readonly lastPointer: IdeaFlightPointer = { x: 0, y: 0 };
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
    this.buildPickups(options.palette.accent);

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
      this.pixels,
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
    const { renderer, plane, ground, sky, blueprint } = this;

    if (!renderer || !plane || !ground || !sky || !blueprint) return;

    const isFirstFrame = this.progress < 0;

    // Wheel scrolling comes in steps. Follow it closely, but not exactly.
    this.progress = isFirstFrame ? state.progress : damp(this.progress, state.progress, 11, dtSeconds);
    this.elapsed += dtSeconds;

    const { progress } = this;
    const flying = ease(progress, 0.56, 0.63) * (1 - ease(progress, 0.9, TOUCHDOWN));
    const landing = Math.sin((Math.PI / 2) * ramp(progress, 0.875, 0.985)) * LANDING_DISTANCE;
    const touchdown = Math.sin((Math.PI / 2) * ramp(TOUCHDOWN, 0.875, 0.985)) * LANDING_DISTANCE;
    const spin = ease(progress, 0.72, 0.76) * (1 - ease(progress, 0.95, 0.99));
    const groundHeight = sampleStops(GROUND_STOPS, progress);

    this.cruised += dtSeconds * mix(GLIDE_SPEED, CRUISE_SPEED, ease(progress, 0.7, 0.77)) * flying;
    this.propellerAngle += dtSeconds * 26 * spin;

    const travel = this.cruised + landing;

    this.fly(dtSeconds, state, flying);
    plane.setReveal(blueprint.update(progress));
    blueprint.object.visible = progress < 0.36;
    plane.update(progress);
    plane.animate(this.elapsed, this.propellerAngle);
    sky.update(progress, travel);
    ground.update({
      elapsedSeconds: this.elapsed,
      travel,
      height: groundHeight,
      gridOpacity: ease(progress, 0.1, 0.2),
      sea: ease(progress, 0.565, 0.645),
      bend: ease(progress, 0.555, 0.65) * (1 - ease(progress, 0.88, 0.95) * 0.6),
      // The coast passes under the wheels a moment before they touch.
      shoreZ: progress > 0.875 ? landing - touchdown + 90 : -1000,
      planeX: plane.model.position.x,
      planeY: plane.model.position.y,
      planeZ: plane.model.position.z,
      planeShadow: ease(progress, 0.46, 0.53) * 0.5,
      cardShadow: ease(progress, 0.375, 0.41) * (1 - ease(progress, 0.455, 0.49)) * 0.16,
    });
    this.movePickups(travel);
    this.frameCamera(progress);
    renderer.render(this.scene, this.camera);

    if (isFirstFrame) this.options?.onFirstFrame();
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

  /** Autopilot and manual steering write to the same offset, so handing over is never a jump. */
  private fly(dtSeconds: number, { isPlaying, pointer, keyboardInput }: IdeaFlightFrameState, flying: number) {
    const model = this.plane?.model;

    if (!model) return;

    if (pointer.x !== this.lastPointer.x || pointer.y !== this.lastPointer.y) {
      Object.assign(this.lastPointer, pointer);
      Object.assign(this.target, pointer);
    }

    this.target.x = clamp(this.target.x + keyboardInput.x * dtSeconds * 1.7, -1, 1);
    this.target.y = clamp(this.target.y + keyboardInput.y * dtSeconds * 1.7, -1, 1);
    this.control = damp(this.control, isPlaying ? 1 : 0, 4, dtSeconds);

    const autoX = Math.sin(this.elapsed * 0.43) * 0.12;
    const autoY = Math.sin(this.elapsed * 0.8) * 0.16 + Math.sin(this.elapsed * 0.37) * 0.1;
    const goalX = mix(autoX, this.target.x, this.control) * flying;
    const goalY = mix(autoY, this.target.y, this.control) * flying;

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

  private frameCamera(progress: number) {
    const { camera, width, height, anchor } = this;
    // Beside the copy when there is room. Otherwise below the line being read.
    const copyRight = Math.max(0, (width - COPY_COLUMN) / 2) + COPY_WIDTH;
    const free = width - copyRight;
    const isWide = free > 300;
    const x = isWide ? Math.min(copyRight + free / 2 - width / 2, width * 0.3) : 0;
    const y = isWide ? height * 0.04 : height * 0.24;
    const markSize = isWide ? Math.min(free * 0.88, height * 0.56) : Math.min(width * 0.72, height * 0.36);
    const cruiseSize = isWide ? Math.min(free * 0.74, height * 0.42) : Math.min(width * 0.56, height * 0.28);
    const size = sampleStops([
      [0.004, anchor.size],
      [0.045, markSize],
      [0.54, markSize],
      [0.65, cruiseSize],
      [0.88, cruiseSize],
      [0.98, cruiseSize * 1.2],
    ], progress);
    const offsetX = sampleStops([[0.004, anchor.x], [0.045, x]], progress);
    const restingY = sampleStops([[0.004, anchor.y], [0.045, y], [0.88, y], [0.98, y + height * 0.06]], progress);
    // On a phone the steering pad takes the bottom, so the plane moves above the copy.
    const offsetY = isWide ? restingY : mix(restingY, height * -0.2, this.control);
    const fov = sampleStops(FOV_STOPS, progress);
    const visibleHeight = (MARK_SIZE * height) / size;
    const distance = visibleHeight / 2 / Math.tan((fov * Math.PI) / 360);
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

    this.forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    camera.position.copy(this.forward).multiplyScalar(-distance);
    camera.fov = fov;
    camera.aspect = width / height;
    camera.near = Math.max(1, distance - 400);
    camera.far = distance + 1200;
    // Moves the subject off-centre without changing its perspective.
    camera.setViewOffset(width, height, -offsetX, -offsetY, width, height);
  }

  /** Loose pixels to fly through while playing. They only exist in play mode. */
  private buildPickups(accent: string) {
    const geometry = new BoxGeometry(3.4, 3.4, 3.4);
    const material = new MeshLambertMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.35 });

    for (let i = 0; i < PIXEL_COUNT; i += 1) {
      const pixel = new Mesh(geometry, material);

      pixel.userData.lap = -1;
      pixel.userData.takenAt = -1;
      this.pixels.add(pixel);
    }
  }

  private movePickups(travel: number) {
    const model = this.plane?.model;

    this.pixels.visible = this.control > 0.02;

    if (!model || !this.pixels.visible) return;

    this.pixels.children.forEach((pixel, index) => {
      const along = travel * 0.8 + (index * PIXEL_SPAN) / PIXEL_COUNT;
      const lap = Math.floor(along / PIXEL_SPAN);

      if (pixel.userData.lap !== lap) {
        pixel.userData.lap = lap;
        pixel.userData.takenAt = -1;
        pixel.position.y = Math.sin((lap * PIXEL_COUNT + index) * 1.9) * 21;
      }

      pixel.position.z = along - lap * PIXEL_SPAN - PIXEL_SPAN * 0.65;

      const isNear = Math.abs(pixel.position.z - model.position.z) < 26
        && Math.abs(pixel.position.y - model.position.y) < 9;

      if (isNear && pixel.userData.takenAt < 0 && this.control > 0.5) pixel.userData.takenAt = this.elapsed;

      const taken = pixel.userData.takenAt < 0 ? 0 : clamp((this.elapsed - pixel.userData.takenAt) / 0.35);
      const burst = 1 + Math.sin(Math.PI * taken) * 1.4;

      pixel.rotation.set(this.elapsed * 1.4 + index, this.elapsed * 1.1 + taken * 5, 0);
      pixel.scale.setScalar(Math.max(this.control * burst * (1 - taken), 0.001));
    });
  }

}
