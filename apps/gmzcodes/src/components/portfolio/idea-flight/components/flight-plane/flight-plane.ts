import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Plane,
  PlaneGeometry,
  Quaternion,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { BufferGeometry, Material } from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';

import { ease, mix, pop, ramp } from '../../idea-flight.utils';

import {
  CARD_DEPTH,
  CARD_FUSELAGE_Z,
  CARD_OFFCUTS,
  CARD_STABILIZER_X,
  CARD_STABILIZER_Z,
  CARD_WIDTH,
  CARD_WING_Z,
  FUSELAGE_CARD_WIDTH,
  FUSELAGE_MARK_WIDTH,
  FUSELAGE_OUTLINE,
  FUSELAGE_PLANE_WIDTH,
  STABILIZER_OUTLINE,
  STABILIZER_PANELS,
  STABILIZER_Z,
  WHEEL_BOTTOM,
  WING,
  WING_PANELS,
} from './flight-plane.constants';
import type { BoxOptions, FlightPlaneOptions, PlanePoint, PlaneRect, PopPart } from './flight-plane.types';

import { profile } from '@/data/profile.constants';

const UPRIGHT = new Quaternion();

/** Lays the fuselage profile flat on the card: nose left, fin towards the top. */
const FLAT = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(
  new Vector3(0, -1, 0),
  new Vector3(0, 0, -1),
  new Vector3(1, 0, 0),
));

function rectPoints({ x, z, width, depth }: PlaneRect): PlanePoint[] {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;

  return [
    [x - halfWidth, z - halfDepth],
    [x + halfWidth, z - halfDepth],
    [x + halfWidth, z + halfDepth],
    [x - halfWidth, z + halfDepth],
  ];
}

function toVectors(points: readonly PlanePoint[]) {
  return points.map(([a, b]) => new Vector2(a, b));
}

/** Extrudes `[x, z]` points into a plate one unit thick, centred on y = 0. */
function plateGeometry(points: readonly PlanePoint[]) {
  return new ExtrudeGeometry(new Shape(toVectors(points)), { depth: 1, bevelEnabled: false })
    .translate(0, 0, -0.5)
    .rotateX(Math.PI / 2);
}

/** Narrow at the nose, the tail and the fin, so the top view matches the logo. */
function fuselageTaper(z: number, y: number) {
  if (y > 4.2) return 0.24;
  if (z < -16) return mix(0.62, 1, ramp(z, -32, -16));

  return mix(1, 0.34, ramp(z, 0, 32));
}

function fuselageGeometry() {
  const geometry = new ExtrudeGeometry(new Shape(toVectors(FUSELAGE_OUTLINE)), { depth: 1, bevelEnabled: false })
    .translate(0, 0, -0.5)
    // Shape x is the length, so turn it onto z.
    .rotateY(-Math.PI / 2);
  const { position } = geometry.attributes;

  for (let i = 0; i < position.count; i += 1) {
    position.setX(i, position.getX(i) * fuselageTaper(position.getZ(i), position.getY(i)));
  }

  geometry.computeVertexNormals();

  return geometry;
}

function clipGeometry() {
  const points: Vector3[] = [];
  const arc = (z: number, y: number, radius: number, from: number, x: number) => {
    for (let i = 0; i <= 6; i += 1) {
      const angle = from - (Math.PI * i) / 6;

      points.push(new Vector3(x, y + Math.sin(angle) * radius, z + Math.cos(angle) * radius));
    }
  };

  points.push(new Vector3(0.75, 1.9, -29));
  arc(-20, 0, 1.9, Math.PI / 2, 0.75);
  arc(-31.5, 0.35, 2.25, -Math.PI / 2, 0);
  arc(-18.6, 0, 2.6, Math.PI / 2, -0.75);
  points.push(new Vector3(-0.75, -2.6, -28));

  return new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.1), 120, 0.3, 6);
}

/**
 * One model for the high-res mark, the business card, the clipped paper plane
 * and the low-poly plane. Each stage is a pose or a thickness of the same parts,
 * so the timeline can run in either direction.
 */
export class FlightPlane {

  readonly object = new Group();
  readonly model = new Group();

  private readonly wing = new Group();
  private readonly fuselage = new Group();
  private readonly stabilizer = new Group();
  private readonly card = new Group();
  private readonly clip: Mesh;
  private readonly propeller = new Group();
  private readonly hair: Mesh[] = [];
  private readonly popParts: PopPart[] = [];
  private readonly reveal = new Plane(new Vector3(0, 0, -1), 1000);

  private readonly primary: Color;
  private readonly accent: Color;
  private readonly white = new Color('#fff');

  private readonly paperMaterial = new MeshLambertMaterial({ color: '#fff', flatShading: true });
  private readonly fuselageMaterial = new MeshLambertMaterial({ color: '#fff', flatShading: true });
  private readonly panelMaterial: MeshLambertMaterial;
  private readonly inkMaterial: MeshLambertMaterial;
  private readonly edgeMaterial: LineMaterial;
  private readonly textMaterial: MeshBasicMaterial;
  private readonly textTexture: CanvasTexture;

  constructor({ palette, fontFamily }: FlightPlaneOptions) {
    this.primary = new Color(palette.primary);
    this.accent = new Color(palette.accent);
    this.panelMaterial = new MeshLambertMaterial({ color: '#fff', flatShading: true });
    this.inkMaterial = new MeshLambertMaterial({ color: '#16161d', flatShading: true });
    this.edgeMaterial = new LineMaterial({ color: palette.ink, linewidth: 2, transparent: true });
    this.textTexture = this.drawCardText(palette, fontFamily);
    this.textMaterial = new MeshBasicMaterial({ map: this.textTexture, transparent: true, depthWrite: false });

    for (const material of [this.paperMaterial, this.fuselageMaterial, this.panelMaterial, this.edgeMaterial]) {
      material.clippingPlanes = [this.reveal];
    }

    // Panels sit a touch deeper than their outlines, or half of each line flickers.
    for (const material of [this.paperMaterial, this.fuselageMaterial, this.panelMaterial]) {
      material.polygonOffset = true;
      material.polygonOffsetFactor = 1;
      material.polygonOffsetUnits = 8;
    }

    this.buildWing();
    this.buildStabilizer();
    this.addPart(this.fuselage, fuselageGeometry(), this.fuselageMaterial);
    this.buildCard();

    this.clip = new Mesh(clipGeometry(), new MeshLambertMaterial({ color: '#8b90a8' }));
    this.model.add(this.wing, this.fuselage, this.stabilizer, this.clip);
    this.buildToyParts();
    this.object.add(this.model, this.card);
  }

  /** Shows the high-res parts up to this z. Everything behind the line is still pixels. */
  setReveal(z: number) {
    this.reveal.constant = z;
  }

  update(progress: number) {
    const toCard = ease(progress, 0.352, 0.405);
    const popped = pop(progress, 0.7, 0.765);
    const painted = ease(progress, 0.695, 0.74);
    const thin = ease(progress, 0.345, 0.385);

    this.poseWing(progress, toCard, popped);
    this.poseFuselage(progress, toCard, thin, popped);
    this.poseStabilizer(progress, toCard, popped);
    this.poseCard(progress);
    this.poseClip(progress);

    for (const { object, start } of this.popParts) {
      const scale = pop(progress, start, start + 0.05);

      object.visible = progress > start;
      object.scale.setScalar(Math.max(scale, 0.001));
    }

    this.panelMaterial.visible = painted > 0;
    this.panelMaterial.color.copy(this.white).lerp(this.primary, painted);
    this.fuselageMaterial.color.copy(this.white).lerp(this.accent, painted);
    this.edgeMaterial.opacity = 1 - ease(progress, 0.7, 0.75);
    this.edgeMaterial.visible = this.edgeMaterial.opacity > 0.01;
  }

  /** Parts that move with time instead of scroll. */
  animate(elapsedSeconds: number, propellerAngle: number) {
    this.propeller.rotation.z = propellerAngle;

    this.hair.forEach((lock, index) => {
      lock.scale.y = 0.75 + Math.cos(elapsedSeconds * 9 + index / 3) * 0.25;
    });
  }

  dispose() {
    this.textTexture.dispose();
  }

  private poseWing(progress: number, toCard: number, popped: number) {
    const back = ease(progress, 0.475, 0.525);
    const flat = toCard * (1 - back);
    const lift = Math.sin(Math.PI * ramp(progress, 0.452, 0.525)) * 20;

    this.wing.position.set(0, lift + this.hop(progress, 0), mix(WING.z, CARD_WING_Z, flat));
    this.wing.rotation.set(0, 0, Math.sin(Math.PI * ramp(progress, 0.46, 0.525)) * 0.35);
    this.wing.scale.set(1, mix(0.7, 3.2, popped), 1);
  }

  private poseFuselage(progress: number, toCard: number, thin: number, popped: number) {
    const back = ease(progress, 0.455, 0.5);
    const flat = toCard * (1 - back);
    const lift = Math.sin(Math.PI * ramp(progress, 0.45, 0.5)) * 12;
    const width = mix(FUSELAGE_MARK_WIDTH, FUSELAGE_CARD_WIDTH, thin);

    this.fuselage.position.set(0, lift + this.hop(progress, 0.008), CARD_FUSELAGE_Z * flat);
    this.fuselage.quaternion.slerpQuaternions(UPRIGHT, FLAT, flat);
    this.fuselage.scale.set(mix(width, FUSELAGE_PLANE_WIDTH, popped), mix(1, 1.18, popped), 1);
  }

  private poseStabilizer(progress: number, toCard: number, popped: number) {
    const back = ease(progress, 0.49, 0.54);
    const flat = toCard * (1 - back);
    const lift = Math.sin(Math.PI * ramp(progress, 0.465, 0.54)) * 16;

    this.stabilizer.position.set(
      CARD_STABILIZER_X * flat,
      lift + this.hop(progress, 0.016),
      mix(STABILIZER_Z, CARD_STABILIZER_Z, flat),
    );
    this.stabilizer.rotation.y = Math.sin(Math.PI * ramp(progress, 0.47, 0.54)) * 0.6;
    this.stabilizer.scale.set(1, mix(0.7, 2.2, popped), 1);
  }

  private poseCard(progress: number) {
    const arrived = ease(progress, 0.375, 0.41);
    const left = ease(progress, 0.455, 0.5);

    this.card.visible = arrived > 0 && left < 1;
    this.card.position.y = mix(-9, 0, arrived) - left * 9.4;
    this.card.scale.setScalar(Math.max(arrived * (1 - left), 0.001));
    // Printed across every part, so it has to go before they separate.
    this.textMaterial.opacity = ease(progress, 0.4, 0.415) * (1 - ease(progress, 0.44, 0.455));
  }

  private poseClip(progress: number) {
    const slide = ease(progress, 0.525, 0.56);
    const gone = ease(progress, 0.7, 0.72);

    this.clip.visible = slide > 0 && gone < 1;
    this.clip.position.set(0, mix(5, 0, slide), mix(-46, 0, slide));
    this.clip.rotation.z = mix(1.6, 0, slide);
    this.clip.scale.setScalar(Math.max(1 - gone, 0.001));
  }

  /** Lift between the assembled mark and the flat card. */
  private hop(progress: number, delay: number) {
    return Math.sin(Math.PI * ramp(progress, 0.352 + delay, 0.397 + delay)) * 9;
  }

  private addPart(parent: Group, geometry: BufferGeometry, material: Material) {
    const lines = new LineSegmentsGeometry().fromEdgesGeometry(new EdgesGeometry(geometry, 25));

    parent.add(new Mesh(geometry, material), new LineSegments2(lines, this.edgeMaterial));
  }

  private addPanels(parent: Group, panels: readonly PlaneRect[]) {
    for (const { x, z, width, depth } of panels) {
      // Slightly thicker than the plate, so the print shows on both faces.
      const panel = new Mesh(new BoxGeometry(width, 1.12, depth), this.panelMaterial);

      panel.position.set(x, 0, z);
      parent.add(panel);
    }
  }

  private buildWing() {
    this.addPart(this.wing, plateGeometry(rectPoints({ ...WING, z: 0 })), this.paperMaterial);
    this.addPanels(this.wing, WING_PANELS);
  }

  private buildStabilizer() {
    this.addPart(this.stabilizer, plateGeometry(STABILIZER_OUTLINE), this.paperMaterial);
    this.addPanels(this.stabilizer, STABILIZER_PANELS);
  }

  /** What is left of the card once the parts are cut, and the print over all of it. */
  private buildCard() {
    const offcuts = new Group();
    const text = new Mesh(new PlaneGeometry(CARD_WIDTH, CARD_DEPTH), this.textMaterial);

    for (const points of CARD_OFFCUTS) this.addPart(offcuts, plateGeometry(points), this.paperMaterial);

    offcuts.scale.y = 0.7;
    text.rotation.x = -Math.PI / 2;
    text.position.y = 0.7;
    this.card.add(offcuts, text);
  }

  private box({ size, position = [0, 0, 0], material }: BoxOptions) {
    const mesh = new Mesh(new BoxGeometry(...size), material);

    mesh.position.set(...position);

    return mesh;
  }

  private addPopPart(object: Group, start: number) {
    this.popParts.push({ object, start });
    this.model.add(object);
  }

  /** What the card does not have: engine, propeller, wheels and a pilot. */
  private buildToyParts() {
    const { paperMaterial: white, inkMaterial: dark } = this;
    const engine = new Group();
    const blades = new Group();

    engine.position.set(0, -0.8, -31);
    engine.add(this.box({ size: [10, 9.4, 6], material: white }));

    blades.position.z = -5;
    blades.add(
      this.box({ size: [2.4, 27, 0.8], material: dark }),
      this.box({ size: [27, 2.4, 0.8], material: dark }),
    );
    this.propeller.add(
      blades,
      this.box({ size: [3.4, 3.4, 4.4], position: [0, 0, -4.6], material: this.panelMaterial }),
    );
    engine.add(this.propeller);
    this.addPopPart(engine, 0.71);

    this.buildWheels(white, dark);
    this.buildPilot(dark);
  }

  private buildWheels(white: Material, dark: Material) {
    const gear = new Group();

    for (const side of [-1, 1]) {
      const wheel = new Mesh(new CylinderGeometry(3, 3, 2, 10).rotateZ(Math.PI / 2), dark);
      const hub = new Mesh(new CylinderGeometry(1.3, 1.3, 2.4, 8).rotateZ(Math.PI / 2), white);
      const strut = this.box({ size: [1, 7, 1.6], position: [side * 5, -7, -10], material: this.fuselageMaterial });

      strut.rotation.z = side * 0.5;
      wheel.position.set(side * 7.4, WHEEL_BOTTOM + 3, -10);
      hub.position.copy(wheel.position);
      gear.add(wheel, hub, strut);
    }

    const tailWheel = new Mesh(new CylinderGeometry(1.4, 1.4, 1.2, 8).rotateZ(Math.PI / 2), dark);

    tailWheel.position.set(0, -5.6, 26);
    gear.add(tailWheel, this.box({ size: [0.7, 4, 0.9], position: [0, -3.6, 25.6], material: this.fuselageMaterial }));
    this.addPopPart(gear, 0.725);
  }

  private buildPilot(dark: Material) {
    const pilot = new Group();
    const skin = new MeshLambertMaterial({ color: '#f0b08c', flatShading: true });
    const hair = new MeshLambertMaterial({ color: '#3b2418', flatShading: true });
    const glass = new MeshLambertMaterial({ color: '#cfd6ff', flatShading: true });
    const windshield = this.box({ size: [7, 4, 0.6], position: [0, 0.4, -5.4], material: glass });

    pilot.position.set(0, 6, 6);
    windshield.rotation.x = 0.45;
    pilot.add(
      windshield,
      this.box({ size: [5.6, 4, 4.6], position: [0, -1.4, 0.4], material: this.panelMaterial }),
      this.box({ size: [4.2, 4.2, 4.2], position: [0, 2.7, 0], material: skin }),
      this.box({ size: [4.8, 1.3, 1], position: [0, 3.2, -2], material: dark }),
      this.box({ size: [4.6, 3, 1.2], position: [0, 3.3, 2.2], material: hair }),
    );

    for (let i = 0; i < 9; i += 1) {
      const lock = new Mesh(new BoxGeometry(1.5, 1.7, 1.5).translate(0, 0.85, 0), hair);

      lock.position.set(((i % 3) - 1) * 1.5, 4.5, (Math.floor(i / 3) - 1) * 1.5);
      this.hair.push(lock);
      pilot.add(lock);
    }

    this.addPopPart(pilot, 0.74);
  }

  private drawCardText({ primary, accent }: FlightPlaneOptions['palette'], fontFamily: string) {
    const canvas = document.createElement('canvas');

    canvas.width = 1280;
    canvas.height = Math.round((canvas.width * CARD_DEPTH) / CARD_WIDTH);

    const context = canvas.getContext('2d');

    if (context) {
      const [role] = profile.headline.split(' · ');

      context.textBaseline = 'alphabetic';
      context.fillStyle = primary;
      context.font = `700 100px ${ fontFamily }`;

      const nameSize = Math.floor((100 * (canvas.width - 144)) / context.measureText(profile.name).width);

      context.font = `700 ${ nameSize }px ${ fontFamily }`;
      context.fillText(profile.name, 72, 200);
      context.font = `400 64px ${ fontFamily }`;
      context.fillText(role, 76, 288);
      context.fillStyle = accent;
      context.fillText('gmzcodes.com', 76, canvas.height - 84);
    }

    const texture = new CanvasTexture(canvas);

    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;

    return texture;
  }

}
