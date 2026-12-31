import { BoxGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';

import type { IdeaFlightPalette } from '../../idea-flight.types';
import { clamp, mix, pop, ramp } from '../../idea-flight.utils';

import type { Cloud, FlightSkyState } from './flight-sky.types';

const CLOUD_COUNT = 16;
const CLOUD_SPAN = 720;

/** Repeatable 0..1 noise, so the sky is the same on every visit. */
function noise(seed: number) {
  const value = Math.sin(seed * 91.7 + 13.1) * 43758.5453;

  return value - Math.floor(value);
}

/** Keeps a looping coordinate centred on the plane. */
function wrap(value: number) {
  const looped = ((value % CLOUD_SPAN) + CLOUD_SPAN) % CLOUD_SPAN;

  return looped - CLOUD_SPAN / 2;
}

/** Low-poly clouds made of boxes, after the Codrops "Aviator" tutorial, and a flat sun. */
export class FlightSky {

  readonly object = new Group();

  private readonly sun: Mesh;
  private readonly clouds: Group[] = [];
  private readonly layout: Cloud[] = [];

  constructor({ accent, background, primary }: IdeaFlightPalette) {
    const material = new MeshLambertMaterial({
      // Off-white, or the brightest faces would vanish into the page background.
      color: new Color(background).lerp(new Color(primary), 0.16),
      flatShading: true,
    });
    const puff = new BoxGeometry(12, 12, 12);

    this.sun = new Mesh(new CircleGeometry(62, 48), new MeshBasicMaterial({ color: accent, fog: false }));
    this.sun.rotation.y = Math.PI / 2;
    this.object.add(this.sun);

    for (let i = 0; i < CLOUD_COUNT; i += 1) {
      const cloud = new Group();
      const puffs = 4 + Math.floor(noise(i) * 4);

      for (let j = 0; j < puffs; j += 1) {
        const seed = i * 10 + j;
        const box = new Mesh(puff, material);

        box.position.set(noise(seed + 1) * 7, noise(seed + 2) * 5, (j - puffs / 2) * 6.5);
        box.rotation.set(noise(seed + 3) * 3, noise(seed + 4) * 3, noise(seed + 5) * 3);
        box.scale.setScalar(0.6 + noise(seed + 6) * 0.7);
        cloud.add(box);
      }

      this.layout.push({
        x: -70 - noise(i + 40) * 210,
        y: 6 + noise(i + 60) * 74,
        z: (i / CLOUD_COUNT) * CLOUD_SPAN,
        scale: 0.8 + noise(i + 80) * 0.9,
      });
      this.clouds.push(cloud);
      this.object.add(cloud);
    }
  }

  update({ progress, travel, drift, chase }: FlightSkyState) {
    const sunrise = pop(progress, 0.7, 0.785);
    const isAhead = chase > 0.5;

    this.object.visible = progress > 0.56;
    // Behind the plane in the side view. Off to the left in the game, where it cannot pass for a ring.
    this.sun.position.set(mix(-330, -420, chase), mix(-110 + sunrise * 126, 110, chase), mix(-92, -560, chase));
    this.sun.rotation.y = mix(Math.PI / 2, 0.64, chase);

    this.clouds.forEach((cloud, index) => {
      const { x, y, z, scale } = this.layout[index];
      const wrapped = wrap(z + travel);
      const arrive = pop(progress, 0.57 + index * 0.003, 0.625 + index * 0.003);
      // The game needs clouds all around and out of the way. They swap while too small to see.
      const across = isAhead ? wrap(x * 3.4 + drift) : x;
      const reach = isAhead ? Math.max(Math.abs(wrapped), Math.abs(across)) : Math.abs(wrapped);
      // Shrink at both ends of the loop, so nothing appears at full size.
      const visible = clamp(ramp(CLOUD_SPAN / 2 - reach, 0, 60)) * Math.abs(1 - 2 * chase);

      cloud.position.set(across, isAhead ? 95 + y : y, wrapped);
      cloud.scale.setScalar(Math.max(scale * arrive * visible, 0.001));
    });
  }

}
