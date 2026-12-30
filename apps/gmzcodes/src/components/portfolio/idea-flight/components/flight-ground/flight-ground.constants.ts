export const GROUND_SIZE = 1200;
export const GROUND_CELL = 12;
export const GRID_STEP = 8;
/** A multiple of both steps above, so wrapping the travel is not visible. */
export const TRAVEL_WRAP = 9600;

export const groundVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uTravel;
  uniform float uSea;
  uniform float uBend;
  uniform float uShoreZ;

  varying vec3 vPosition;
  varying float vSea;

  float hash(vec2 cell) {
    return fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 p = position;
    float cell = ${ GROUND_CELL.toFixed(1) };

    p.xz += mod(uTravel, cell);

    // Waves belong to the water, not to the mesh, so they are keyed by cell.
    vec2 id = floor(vec2(position.x, position.z) / cell + 0.5) - floor(uTravel / cell);
    float angle = hash(id) * 6.2831 + uTime * (0.7 + hash(id + 17.0) * 1.3);
    float amplitude = 1.2 + hash(id + 31.0) * 2.6;

    vSea = uSea * smoothstep(-10.0, 6.0, p.z - uShoreZ);
    p.x += cos(angle) * amplitude * vSea;
    p.y += sin(angle) * amplitude * vSea;
    p.y -= uBend * dot(p.xz, p.xz) / 2400.0;

    vPosition = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const groundFragmentShader = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uPrimary;
  uniform vec3 uAccent;
  uniform vec3 uInk;
  uniform vec2 uTravel;
  uniform float uSea;
  uniform float uShoreZ;
  uniform float uGrid;
  uniform float uPlaneShadow;
  uniform float uCardShadow;
  uniform float uShadowBlur;
  uniform float uShadowYaw;
  uniform float uShadowScale;
  uniform vec2 uShadowPosition;

  varying vec3 vPosition;
  varying float vSea;

  float box(vec2 p, vec2 halfSize) {
    vec2 d = abs(p) - halfSize;

    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  }

  float gridLine(vec2 p, float size) {
    vec2 cell = p / size;
    vec2 width = fwidth(cell);
    vec2 line = abs(fract(cell - 0.5) - 0.5) / width;
    // Fades out where lines would be closer than a few pixels.
    float fade = 1.0 - smoothstep(0.15, 0.45, max(width.x, width.y));

    return (1.0 - min(min(line.x, line.y), 1.0)) * fade;
  }

  void main() {
    vec2 surface = vPosition.xz - uTravel;
    float distance = length(vPosition.xz);

    float lines = gridLine(surface, ${ GRID_STEP.toFixed(1) }) * 0.16 + gridLine(surface, ${ (GRID_STEP * 5).toFixed(1) }) * 0.2;
    vec3 paper = mix(uPaper, uPrimary, lines * uGrid);

    // Landing strip, printed on the paper past the coast.
    float edge = fwidth(vPosition.x);
    float side = abs(vPosition.x);
    float strip = smoothstep(edge, -edge, side - 17.0) * smoothstep(0.5, -0.5, vPosition.z - uShoreZ + 26.0) * uSea;
    float dash = smoothstep(edge, -edge, side - 0.7) * step(0.5, fract((vPosition.z - uTravel.y) / 20.0));
    float border = smoothstep(edge, -edge, abs(side - 15.2) - 0.45);
    float start = step(abs(vPosition.z - uShoreZ + 40.0), 7.0) * step(0.45, fract(side / 4.4)) * step(side, 13.2);

    paper = mix(paper, mix(uInk, uPaper, clamp(dash + border + start, 0.0, 1.0)), strip);

    // Flat facets, lit from the upper left like the rest of the scene.
    vec3 normal = normalize(cross(dFdx(vPosition), dFdy(vPosition)));

    normal *= sign(normal.y);

    float light = dot(normal, normalize(vec3(0.45, 0.8, -0.4)));
    vec3 water = mix(uPrimary * 0.72, mix(uPrimary, uPaper, 0.42), smoothstep(0.45, 1.0, light));
    float foam = smoothstep(0.45, 0.7, vSea) * (1.0 - smoothstep(0.8, 0.98, vSea)) * step(0.5, uSea) * step(-900.0, uShoreZ);

    // The drawn grid survives on the water for a while.
    water = mix(water, uPaper, gridLine(surface, ${ (GRID_STEP * 5).toFixed(1) }) * 0.5 * (1.0 - smoothstep(0.6, 1.0, uSea)));
    water = mix(water, uPaper, foam);

    vec3 color = mix(paper, water, smoothstep(0.0, 1.0, uShoreZ < -900.0 ? vSea : smoothstep(0.3, 0.6, vSea)));

    float turnSin = sin(uShadowYaw);
    float turnCos = cos(uShadowYaw);
    vec2 p = vPosition.xz - uShadowPosition;

    p = vec2(p.x * turnCos - p.y * turnSin, p.x * turnSin + p.y * turnCos) / uShadowScale;

    float plane = min(box(p - vec2(0.0, -7.75), vec2(32.0, 8.2)), min(box(p, vec2(2.4, 32.0)), box(p - vec2(0.0, 26.0), vec2(12.0, 5.5))));
    float card = box(vPosition.xz - vec2(2.0, 2.0), vec2(32.0, 20.7));
    float shade = (1.0 - smoothstep(-uShadowBlur, uShadowBlur, plane)) * uPlaneShadow;

    shade = max(shade, (1.0 - smoothstep(-2.5, 2.5, card)) * uCardShadow);
    color = mix(color, mix(uPrimary, uInk, 0.6), shade);

    // Dissolve the far edge into the page background.
    color = mix(color, uPaper, smoothstep(300.0, 560.0, distance));

    gl_FragColor = vec4(color, 1.0);
  }
`;
