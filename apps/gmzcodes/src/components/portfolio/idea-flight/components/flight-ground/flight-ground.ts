import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

import type { IdeaFlightPalette } from '../../idea-flight.types';
import { clamp } from '../../idea-flight.utils';

import {
  GROUND_CELL,
  GROUND_SIZE,
  TRAVEL_WRAP,
  groundFragmentShader,
  groundVertexShader,
} from './flight-ground.constants';
import type { FlightGroundState } from './flight-ground.types';

/** The shader writes display values directly, so it needs sRGB, not linear. */
function displayColor(value: string) {
  return new Color(value).convertLinearToSRGB();
}

/** One sheet that is blueprint paper, then the sea, then paper with a runway. */
export class FlightGround {

  readonly object: Mesh<PlaneGeometry, ShaderMaterial>;

  constructor(palette: IdeaFlightPalette) {
    const segments = GROUND_SIZE / GROUND_CELL;
    const geometry = new PlaneGeometry(GROUND_SIZE, GROUND_SIZE, segments, segments).rotateX(-Math.PI / 2);
    const material = new ShaderMaterial({
      vertexShader: groundVertexShader,
      fragmentShader: groundFragmentShader,
      uniforms: {
        uPaper: { value: displayColor(palette.background) },
        uPrimary: { value: displayColor(palette.primary) },
        uAccent: { value: displayColor(palette.accent) },
        uInk: { value: displayColor(palette.ink) },
        uTime: { value: 0 },
        uTravel: { value: new Vector2() },
        uSea: { value: 0 },
        uBend: { value: 0 },
        uShoreZ: { value: -1000 },
        uGrid: { value: 0 },
        uPlaneShadow: { value: 0 },
        uCardShadow: { value: 0 },
        uShadowBlur: { value: 1 },
        uShadowYaw: { value: 0 },
        uShadowScale: { value: 1 },
        uShadowPosition: { value: new Vector2() },
      },
    });

    this.object = new Mesh(geometry, material);
    this.object.frustumCulled = false;
  }

  update(state: FlightGroundState) {
    const { uniforms } = this.object.material;
    const altitude = Math.max(0, state.planeY - state.height);

    this.object.position.y = state.height;
    uniforms.uTime.value = state.elapsedSeconds;
    uniforms.uTravel.value.set(state.drift % TRAVEL_WRAP, state.travel % TRAVEL_WRAP);
    uniforms.uSea.value = state.sea;
    uniforms.uBend.value = state.bend;
    uniforms.uShoreZ.value = state.shoreZ;
    uniforms.uGrid.value = state.gridOpacity;
    uniforms.uPlaneShadow.value = state.planeShadow * clamp(1.15 - altitude / 70, 0.25, 1);
    uniforms.uCardShadow.value = state.cardShadow;
    uniforms.uShadowBlur.value = 0.8 + altitude * 0.09;
    uniforms.uShadowYaw.value = state.planeYaw;
    uniforms.uShadowScale.value = state.planeScale;
    uniforms.uShadowPosition.value.set(state.planeX + altitude * 0.14, state.planeZ + altitude * 0.14);
  }

}
