import {
  BoxGeometry,
  Color,
  ConeGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  TorusGeometry,
  Vector3,
} from 'three';

import type { IdeaFlightGameStatus, IdeaFlightPointer } from '../../idea-flight.types';
import { clamp, damp, mix, ramp } from '../../idea-flight.utils';

import {
  ALTITUDE_MARGIN,
  BLOCKED_CHANCE,
  BONUS_DROP,
  FIRST_BLOCKED_RING,
  FIRST_BONUS,
  FIRST_RING_DISTANCE,
  LAST_BONUS,
  MAX_ALTITUDE,
  MAX_COURSE_HEADING,
  MAX_COURSE_TURN,
  MAX_MOUNTAINS,
  MAX_PITCH,
  MAX_RING_ALTITUDE,
  MAX_SECONDS,
  MAX_SPEED,
  MIN_ALTITUDE,
  MIN_RING_ALTITUDE,
  MOUNTAIN_ROOT,
  PLANE_RADIUS,
  READY_SECONDS,
  RINGS_AHEAD,
  RINGS_KEPT,
  RING_RADIUS,
  RING_SPACING,
  SHARD_COUNT,
  SHARD_GRAVITY,
  SNOW_LINE,
  SPEED_PER_RING,
  START_ALTITUDE,
  START_SECONDS,
  START_SPEED,
  TURN_RATE,
} from './flight-game.constants';
import type { FlightGameOptions, Mountain, Ring, Shard } from './flight-game.types';

function between(min: number, max: number) {
  return mix(min, max, Math.random());
}

/**
 * Fly through the rings before the clock runs out. A missed ring stays the
 * target, so the only cost is the time it takes to circle back. Mountains end
 * the run.
 *
 * The plane never leaves the origin of the scene. The course moves under it.
 */
export class FlightGame {

  /** Everything that belongs to the course: rings, mountains, and crash debris. */
  readonly object = new Group();
  /** Floats over the plane and points at the next ring. */
  readonly arrow: Mesh;
  readonly position = new Vector3();

  yaw = 0;
  pitch = 0;
  /** -1..1, how hard the plane is turning. */
  turn = 0;

  private readonly onChange: FlightGameOptions['onChange'];
  private readonly rings: Ring[] = [];
  private readonly ringGeometry = new TorusGeometry(RING_RADIUS, 2, 6, 18);
  private readonly nextMaterial: MeshLambertMaterial;
  private readonly laterMaterial: MeshLambertMaterial;
  private mountains: Mountain[] = [];
  private readonly slopes: InstancedMesh;
  private readonly snow: InstancedMesh;
  private readonly shards: Shard[] = [];
  private readonly debris: InstancedMesh;
  private readonly dummy = new Object3D();
  private readonly step = new Vector3();

  private status: IdeaFlightGameStatus = { phase: 'ready', score: 0, best: 0, secondsLeft: START_SECONDS };
  private clock = START_SECONDS;
  private readyFor = 0;
  private pace = 1;
  private spawned = 0;
  private courseHeading = 0;
  private side = 0;

  constructor({ palette, onChange }: FlightGameOptions) {
    const paper = new Color(palette.background);
    const primary = new Color(palette.primary);
    const slope = new ConeGeometry(1, 1, 7).translate(0, 0.5, 0);

    this.onChange = onChange;
    this.nextMaterial = new MeshLambertMaterial({
      color: palette.accent,
      emissive: palette.accent,
      emissiveIntensity: 0.4,
      flatShading: true,
    });
    this.laterMaterial = new MeshLambertMaterial({ color: paper.clone().lerp(primary, 0.3), flatShading: true });
    this.slopes = new InstancedMesh(
      slope,
      new MeshLambertMaterial({ color: paper.clone().lerp(primary, 0.42), flatShading: true }),
      MAX_MOUNTAINS,
    );
    this.snow = new InstancedMesh(
      slope,
      new MeshLambertMaterial({ color: palette.background, flatShading: true }),
      MAX_MOUNTAINS,
    );
    this.debris = new InstancedMesh(new BoxGeometry(3, 3, 3), new MeshLambertMaterial(), SHARD_COUNT);
    this.arrow = new Mesh(
      new ConeGeometry(2.4, 8, 4).rotateX(Math.PI / 2),
      new MeshBasicMaterial({ color: palette.accent, fog: false }),
    );

    const colors = [palette.accent, palette.accent, palette.primary, palette.background, palette.ink];

    for (let i = 0; i < SHARD_COUNT; i += 1) {
      this.shards.push({ position: new Vector3(), velocity: new Vector3() });
      this.debris.setColorAt(i, new Color(colors[i % colors.length]));
    }

    for (const mesh of [this.slopes, this.snow, this.debris]) mesh.frustumCulled = false;

    this.debris.visible = false;
    this.object.visible = false;
    this.arrow.visible = false;
    this.object.add(this.slopes, this.snow, this.debris);
  }

  get isCrashed() {
    return this.status.ending === 'crash';
  }

  get nextRing(): Ring | undefined {
    return this.rings.find(({ takenFor }) => takenFor < 0);
  }

  start() {
    for (const { mesh } of this.rings) this.object.remove(mesh);

    this.rings.length = 0;
    this.mountains = [];
    this.position.set(0, START_ALTITUDE, 0);
    this.yaw = 0;
    this.pitch = 0;
    this.turn = 0;
    this.clock = START_SECONDS;
    this.readyFor = 0;
    this.pace = 1;
    this.spawned = 0;
    this.courseHeading = 0;
    this.side = 0;
    this.debris.visible = false;

    for (let i = 0; i < RINGS_AHEAD; i += 1) this.addRing();

    this.placeMountains();
    this.status = { phase: 'ready', score: 0, best: this.status.best, secondsLeft: START_SECONDS };
    // Always announced, even when nothing differs from the state before the first run.
    this.onChange(this.status);
  }

  update(dtSeconds: number, steering: IdeaFlightPointer) {
    const isOver = this.status.phase === 'over';

    // Running out of time eases into a freeze frame. A crash stops at once.
    if (isOver) this.pace = this.isCrashed ? 0 : damp(this.pace, 0, 2.5, dtSeconds);

    const seconds = dtSeconds * this.pace;

    this.fly(seconds, isOver ? { x: 0, y: 0 } : steering);
    this.moveRings(dtSeconds);
    this.moveDebris(dtSeconds);

    if (isOver) return;

    this.readyFor += dtSeconds;

    if (this.readyFor < READY_SECONDS) return;

    this.clock = Math.max(0, this.clock - dtSeconds);
    this.checkRing();

    if (this.hasHitMountain()) this.crash();
    else if (this.clock === 0) this.end('time');
    else this.report({ ...this.status, phase: 'flying', secondsLeft: Math.ceil(this.clock) });
  }

  /** `presence` is 0..1. The course rises out of the water with it. */
  show(presence: number) {
    const target = this.nextRing;

    this.object.visible = presence > 0.01;
    this.object.scale.y = Math.max(presence, 0.001);
    this.object.position.set(-this.position.x, -this.position.y * this.object.scale.y, -this.position.z);
    this.arrow.visible = presence > 0.5 && this.status.phase !== 'over';

    if (!target || !this.arrow.visible) return;

    this.arrow.position.set(0, 17, 0);
    this.arrow.scale.setScalar(ramp(presence, 0.5, 1));
    this.arrow.lookAt(this.step.copy(target.center).sub(this.position));
  }

  private fly(seconds: number, { x, y }: IdeaFlightPointer) {
    const altitude = this.position.y;
    const speed = Math.min(MAX_SPEED, START_SPEED + this.status.score * SPEED_PER_RING);
    const room = y < 0
      ? ramp(altitude, MIN_ALTITUDE, MIN_ALTITUDE + ALTITUDE_MARGIN)
      : ramp(altitude, MAX_ALTITUDE, MAX_ALTITUDE - ALTITUDE_MARGIN);

    this.turn = damp(this.turn, x, 5, seconds);
    this.pitch = damp(this.pitch, y * MAX_PITCH * room, 5, seconds);
    this.yaw -= this.turn * TURN_RATE * seconds;
    this.position.addScaledVector(this.heading(this.yaw), Math.cos(this.pitch) * speed * seconds);
    this.position.y = clamp(altitude + Math.sin(this.pitch) * speed * seconds, MIN_ALTITUDE, MAX_ALTITUDE);
  }

  /** Forward on the map. The nose points to -z when the yaw is 0. */
  private heading(yaw: number) {
    return this.step.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  }

  private checkRing() {
    const ring = this.nextRing;

    if (!ring) return;

    const x = this.position.x - ring.center.x;
    const z = this.position.z - ring.center.z;
    const sin = Math.sin(ring.heading);
    const cos = Math.cos(ring.heading);
    const across = x * cos - z * sin;
    const along = x * sin + z * cos;
    const side = Math.sign(along) || 1;
    // Either direction counts, so circling back can end in a pass from behind.
    const hasCrossed = this.side !== 0 && side !== this.side;

    this.side = side;

    if (!hasCrossed || Math.hypot(across, this.position.y - ring.center.y) > RING_RADIUS) return;

    const { score, best } = this.status;

    ring.takenFor = 0;
    this.side = 0;
    this.clock = Math.min(MAX_SECONDS, this.clock + Math.max(LAST_BONUS, FIRST_BONUS - score * BONUS_DROP));
    this.report({ ...this.status, score: score + 1, best: Math.max(best, score + 1) });
    this.addRing();
    this.placeMountains();
  }

  private hasHitMountain() {
    return this.mountains.some(({ x, z, radius, height }) => {
      const slope = radius * (1 - (this.position.y + MOUNTAIN_ROOT) / (height + MOUNTAIN_ROOT));

      return slope > 0 && Math.hypot(this.position.x - x, this.position.z - z) < slope + PLANE_RADIUS;
    });
  }

  private crash() {
    const forward = this.heading(this.yaw).clone();

    for (const { position, velocity } of this.shards) {
      position.copy(this.position).add(new Vector3(between(-8, 8), between(-3, 5), between(-8, 8)));
      // Mostly back towards the camera, off the slope that was hit.
      velocity.copy(forward).multiplyScalar(between(-60, 10));
      velocity.add(new Vector3(between(-45, 45), between(15, 75), between(-45, 45)));
    }

    this.debris.visible = true;
    this.end('crash');
  }

  private end(ending: IdeaFlightGameStatus['ending']) {
    this.report({ ...this.status, phase: 'over', ending, secondsLeft: Math.ceil(this.clock) });
  }

  private report(next: IdeaFlightGameStatus) {
    const { phase, score, secondsLeft, ending } = this.status;
    const hasChanged = phase !== next.phase
      || score !== next.score
      || secondsLeft !== next.secondsLeft
      || ending !== next.ending;

    this.status = next;

    if (hasChanged) this.onChange(next);
  }

  private addRing() {
    const last = this.rings.at(-1);
    const turn = last ? between(-MAX_COURSE_TURN, MAX_COURSE_TURN) : 0;
    const heading = clamp(this.courseHeading + turn, -MAX_COURSE_HEADING, MAX_COURSE_HEADING);
    const from = last?.center ?? this.position;
    const center = from.clone().addScaledVector(this.heading(heading), last ? RING_SPACING : FIRST_RING_DISTANCE);

    if (last) center.y = clamp(from.y + between(-34, 34), MIN_RING_ALTITUDE, MAX_RING_ALTITUDE);

    const ring: Ring = {
      mesh: new Mesh(this.ringGeometry, this.laterMaterial),
      center,
      heading: (this.courseHeading + heading) / 2,
      takenFor: -1,
    };

    ring.mesh.position.copy(center);
    ring.mesh.rotation.y = ring.heading;
    this.object.add(ring.mesh);
    this.rings.push(ring);
    this.spawned += 1;
    this.courseHeading = heading;

    // Runs before new ones are added. These are still hidden in the distance.
    this.mountains = this.mountains.filter(({ x, z, radius, ring: placedWith }) => (
      placedWith > this.spawned - RINGS_AHEAD - RINGS_KEPT
      && Math.hypot(x - center.x, z - center.z) > radius + RING_RADIUS * 2
    ));

    if (last) this.addMountains(last.center, center, heading);
  }

  private addMountains(from: Vector3, to: Vector3, heading: number) {
    const add = (along: number, across: number, radius: number, height: number) => {
      const x = mix(from.x, to.x, along) + Math.cos(heading) * across;
      const z = mix(from.z, to.z, along) - Math.sin(heading) * across;
      const isClear = this.rings.every(({ center }) => (
        Math.hypot(x - center.x, z - center.z) > radius + RING_RADIUS * 1.5
      ));

      if (!isClear || this.mountains.length >= MAX_MOUNTAINS) return;

      this.mountains.push({ x, z, radius, height, turn: between(0, Math.PI), ring: this.spawned });
    };

    for (const side of [-1, 1]) {
      add(between(0.2, 0.8), side * between(135, 200), between(44, 72), between(70, 150));
      add(between(0, 1), side * between(250, 380), between(70, 120), between(110, 210));
    }

    if (this.spawned >= FIRST_BLOCKED_RING && Math.random() < BLOCKED_CHANCE) {
      add(0.5, between(-30, 30), between(30, 44), between(48, 92));
    }
  }

  private placeMountains() {
    const { dummy } = this;

    this.mountains.forEach(({ x, z, radius, height, turn }, index) => {
      const total = height + MOUNTAIN_ROOT;

      dummy.rotation.set(0, turn, 0);
      dummy.position.set(x, -MOUNTAIN_ROOT, z);
      dummy.scale.set(radius, total, radius);
      dummy.updateMatrix();
      this.slopes.setMatrixAt(index, dummy.matrix);

      dummy.position.y = height - total * SNOW_LINE + 0.8;
      dummy.scale.set(radius * SNOW_LINE * 1.05, total * SNOW_LINE, radius * SNOW_LINE * 1.05);
      dummy.updateMatrix();
      this.snow.setMatrixAt(index, dummy.matrix);
    });

    for (const mesh of [this.slopes, this.snow]) {
      mesh.count = this.mountains.length;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  private moveRings(dtSeconds: number) {
    const target = this.nextRing;

    for (const ring of [...this.rings]) {
      ring.mesh.material = ring === target || ring.takenFor >= 0 ? this.nextMaterial : this.laterMaterial;

      if (ring.takenFor < 0) continue;

      ring.takenFor += dtSeconds;
      ring.mesh.scale.setScalar(Math.max(0.001, 1 + ring.takenFor * 2.5) * (1 - ramp(ring.takenFor, 0.1, 0.4)));

      if (ring.takenFor < 0.4) continue;

      this.object.remove(ring.mesh);
      this.rings.splice(this.rings.indexOf(ring), 1);
    }
  }

  private moveDebris(dtSeconds: number) {
    if (!this.debris.visible) return;

    const { dummy } = this;

    this.shards.forEach(({ position, velocity }, index) => {
      // They stop once they are under water.
      if (position.y > -8) {
        velocity.y -= SHARD_GRAVITY * dtSeconds;
        position.addScaledVector(velocity, dtSeconds);
      }

      dummy.position.copy(position);
      dummy.rotation.set(position.y * 0.09 + index, position.x * 0.07, position.z * 0.07);
      dummy.scale.setScalar(0.5 + (index % 4) * 0.25);
      dummy.updateMatrix();
      this.debris.setMatrixAt(index, dummy.matrix);
    });
    this.debris.instanceMatrix.needsUpdate = true;
  }

}
