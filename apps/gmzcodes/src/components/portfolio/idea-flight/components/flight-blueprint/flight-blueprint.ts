import {
  BoxGeometry,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from 'three';

import type { IdeaFlightPalette } from '../../idea-flight.types';
import { ease, ramp } from '../../idea-flight.utils';

import {
  BLUEPRINT_STROKES,
  PIXEL_FILLS,
  STROKE_DURATION,
  VOXEL_SIZE,
  strokeFragmentShader,
  strokeVertexShader,
} from './flight-blueprint.constants';
import type { Voxel } from './flight-blueprint.types';

const SCAN_START = 0.22;
const SCAN_END = 0.315;
const SCAN_REACH = 38;
const VOXEL_FALLOFF = 9;
const UP = new Vector3(0, 1, 0);

/** The pixel logo, the construction lines over it, and the scan that swaps it for the real parts. */
export class FlightBlueprint {

  readonly object = new Group();

  private readonly voxels: Voxel[] = [];
  private readonly pixels: InstancedMesh;
  private readonly strokes: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly scanLine: Mesh;
  private readonly matrix = new Matrix4();
  private readonly position = new Vector3();
  private readonly rotation = new Quaternion();
  private readonly scale = new Vector3();

  constructor(palette: IdeaFlightPalette) {
    this.pixels = this.buildPixels();
    this.strokes = this.buildStrokes(palette);
    this.scanLine = new Mesh(
      new PlaneGeometry(84, 0.7).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: palette.accent }),
    );
    this.scanLine.position.y = 9;
    this.object.add(this.pixels, this.strokes, this.scanLine);
  }

  /** Returns the z of the scan. High-res parts exist behind it, pixels ahead of it. */
  update(progress: number) {
    const scan = ramp(progress, SCAN_START, SCAN_END);
    const scanZ = -SCAN_REACH + scan * SCAN_REACH * 2.35;
    const { uniforms } = this.strokes.material;

    uniforms.uDrawn.value = ease(progress, 0.1, 0.22) * 1.01;
    uniforms.uErased.value = ramp(progress, 0.29, 0.35) * 1.01;
    this.strokes.visible = progress > 0.1 && progress < 0.35;
    this.scanLine.visible = scan > 0 && scanZ < SCAN_REACH;
    this.scanLine.position.z = scanZ;
    this.pixels.visible = scan < 1;

    if (this.pixels.visible) this.poseVoxels(scanZ);

    return scan === 1 ? 1000 : scanZ;
  }

  private poseVoxels(scanZ: number) {
    this.voxels.forEach(({ x, z, jitter }, index) => {
      const gone = ramp(scanZ - z + jitter * 5 - 5, 0, VOXEL_FALLOFF);

      this.position.set(x, 5 + gone * 6 * jitter, z);
      this.rotation.setFromAxisAngle(UP, gone * 1.6 * (jitter - 0.5));
      // A hair over full size, so neighbours leave no seam.
      this.scale.setScalar(Math.max(1.01 * (1 - gone), 0.0001));
      this.pixels.setMatrixAt(index, this.matrix.compose(this.position, this.rotation, this.scale));
    });
    this.pixels.instanceMatrix.needsUpdate = true;
  }

  private buildPixels() {
    const cells = new Map<string, string>();

    for (const { rect: [left, top, width, height], color } of PIXEL_FILLS) {
      for (let x = left; x < left + width; x += VOXEL_SIZE) {
        for (let y = top; y < top + height; y += VOXEL_SIZE) cells.set(`${ x },${ y }`, color);
      }
    }

    const mesh = new InstancedMesh(
      new BoxGeometry(VOXEL_SIZE, VOXEL_SIZE, VOXEL_SIZE),
      new MeshBasicMaterial(),
      cells.size,
    );
    const half = VOXEL_SIZE / 2;

    [...cells].forEach(([key, color], index) => {
      const [x, y] = key.split(',').map(Number);
      const seed = Math.sin(x * 12.9 + y * 78.2) * 43758.5;

      this.voxels.push({ x: x - 32 + half, z: y - 32 + half, jitter: seed - Math.floor(seed) });
      mesh.setColorAt(index, new Color(color));
    });
    mesh.frustumCulled = false;

    return mesh;
  }

  /** Strokes are flat ribbons, because WebGL lines are always one device pixel wide. */
  private buildStrokes({ primary, accent }: IdeaFlightPalette) {
    const position: number[] = [];
    const order: number[] = [];
    const accents: number[] = [];

    for (const { points, width, delay, isAccent } of BLUEPRINT_STROKES) {
      const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]));
      const total = lengths.reduce((sum, length) => sum + length, 0);
      const start = delay * (1 - STROKE_DURATION) / 0.62;
      let walked = 0;

      lengths.forEach((length, i) => {
        const [ax, az] = points[i];
        const [bx, bz] = points[i + 1];
        const nx = (-(bz - az) / length) * (width / 2);
        const nz = ((bx - ax) / length) * (width / 2);
        const from = start + (walked / total) * STROKE_DURATION;

        walked += length;

        const to = start + (walked / total) * STROKE_DURATION;

        position.push(
          ax + nx, 8, az + nz, bx + nx, 8, bz + nz, bx - nx, 8, bz - nz,
          ax + nx, 8, az + nz, bx - nx, 8, bz - nz, ax - nx, 8, az - nz,
        );
        order.push(from, to, to, from, to, from);
        accents.push(...Array.from({ length: 6 }, () => (isAccent ? 1 : 0)));
      });
    }

    const geometry = new BufferGeometry();

    geometry.setAttribute('position', new Float32BufferAttribute(position, 3));
    geometry.setAttribute('aOrder', new Float32BufferAttribute(order, 1));
    geometry.setAttribute('aAccent', new Float32BufferAttribute(accents, 1));

    const material = new ShaderMaterial({
      vertexShader: strokeVertexShader,
      fragmentShader: strokeFragmentShader,
      side: 2,
      uniforms: {
        uPrimary: { value: new Color(primary).convertLinearToSRGB() },
        uAccent: { value: new Color(accent).convertLinearToSRGB() },
        uDrawn: { value: 0 },
        uErased: { value: 0 },
      },
    });

    return new Mesh(geometry, material);
  }

}
