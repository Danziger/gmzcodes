import { BoxGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';

import type { IdeaFlightPalette } from '../../idea-flight.types';
import { clamp, pop, ramp } from '../../idea-flight.utils';

import type { Cloud } from './flight-sky.types';

const CLOUD_COUNT = 16;
const CLOUD_SPAN = 720;

/** Repeatable 0..1 noise, so the sky is the same on every visit. */
function noise(seed: number) {
  const value = Math.sin(seed * 91.7 + 13.1) * 43758.5453;

  return value - Math.floor(value);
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

    this.sun = new Mesh(new CircleGeometry(62, 48), new MeshBasicMaterial({ color: accent }));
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

  update(progress: number, travel: number) {
    const sunrise = pop(progress, 0.7, 0.785);

    this.object.visible = progress > 0.56;
    this.sun.position.set(-330, -110 + sunrise * 126, -92);

    this.clouds.forEach((cloud, index) => {
      const { x, y, z, scale } = this.layout[index];
      const wrapped = (z + travel) % CLOUD_SPAN - CLOUD_SPAN / 2;
      const arrive = pop(progress, 0.57 + index * 0.003, 0.625 + index * 0.003);
      // Shrink at both ends of the loop, so nothing appears at full size.
      const visible = clamp(ramp(CLOUD_SPAN / 2 - Math.abs(wrapped), 0, 60));

      cloud.position.set(x, y, wrapped);
      cloud.scale.setScalar(Math.max(scale * arrive * visible, 0.001));
    });
  }

}
