/**
 * GLSL for the living portrait stage.
 * The character is a painted 2D illustration — the vertex warp is a carefully
 * masked shader illusion (breath / hair / cloth) driven by per-character idle
 * parameters, never a pretend rig.
 */

export const STAGE_VERT = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const FIGURE_VERT = /* glsl */ `
  uniform sampler2D uPrevMap;
  uniform sampler2D uCurMap;
  uniform float uTime;
  uniform float uBreath;
  uniform float uSway;
  uniform float uHair;
  uniform float uTilt;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uMotion;

  varying vec2 vUv;

  void main() {
    vUv = uv;

    float aPrev = texture2D(uPrevMap, uv).a;
    float aCur = texture2D(uCurMap, uv).a;
    float mask = smoothstep(0.04, 0.5, max(aPrev, aCur));

    float t = uTime;
    float ph = uPhase;
    float sp = uSpeed;
    float m = uMotion;

    float head = smoothstep(0.6, 0.96, uv.y);
    float chest = smoothstep(0.36, 0.66, uv.y) * (1.0 - smoothstep(0.76, 0.94, uv.y));
    float lower = (1.0 - smoothstep(0.2, 0.56, uv.y));
    float side = uv.x - 0.5;

    vec3 p = position;

    // Hair / ribbons: slow travelling waves concentrated in the upper silhouette
    float hairWave =
      sin(t * 0.68 * sp + ph * 1.6 + uv.y * 5.2) * 0.62 +
      sin(t * 1.17 * sp + ph + uv.x * 7.5) * 0.38;
    p.x += hairWave * head * uHair * 0.036 * mask * m;

    // Cloth: weighted toward the hem, with a tiny depth ripple
    float hem = 0.22 + 0.78 * lower;
    float clothWave = sin(t * 0.86 * sp + ph * 2.1 + uv.x * 5.4 + uv.y * 2.4);
    float clothWave2 = sin(t * 1.4 * sp + ph + uv.x * 7.4);
    p.x += (clothWave * 0.038 + clothWave2 * 0.012) * hem * uSway * mask * m;
    p.z += clothWave * lower * uSway * 0.022 * mask * m;
    p.y += clothWave2 * lower * uSway * 0.006 * mask * m;

    // Breathing: chest rises and shoulders settle, no visible pumping
    float breath = sin(t * 1.08 * sp + ph);
    p.y += breath * chest * uBreath * 0.026 * mask * m;
    p.x += side * breath * chest * uBreath * 0.012 * mask * m;

    // Head / weight shift: a slow, small tilt of the upper body
    float tiltWave = sin(t * 0.4 * sp + ph) * uTilt;
    p.x += tiltWave * head * 0.029 * mask * m;
    p.y += tiltWave * head * side * 0.016 * mask * m;
    p.z += tiltWave * head * 0.018 * mask * m;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const FIGURE_FRAG = /* glsl */ `
  uniform sampler2D uPrevMap;
  uniform sampler2D uCurMap;
  uniform float uMix;
  uniform float uTime;
  uniform float uMotion;
  uniform float uPulse;
  uniform vec3 uAccent;
  uniform vec3 uAccent2;

  varying vec2 vUv;

  vec4 stageSample(vec2 uv) {
    vec4 a = texture2D(uPrevMap, uv);
    vec4 b = texture2D(uCurMap, uv);
    return mix(a, b, uMix);
  }

  void main() {
    vec4 base = stageSample(vUv);
    if (base.a < 0.012) discard;

    vec3 col = base.rgb;

    // Soft silhouette rim from alpha falloff in four directions
    vec2 px = vec2(0.0065, 0.0045);
    vec4 n = stageSample(vUv + vec2(px.x, 0.0));
    vec4 s = stageSample(vUv - vec2(px.x, 0.0));
    vec4 e = stageSample(vUv + vec2(0.0, px.y));
    vec4 w = stageSample(vUv - vec2(0.0, px.y));
    float inside = (n.a + s.a + e.a + w.a) * 0.25;
    float rim = clamp((1.0 - inside) * 2.1, 0.0, 1.0) * smoothstep(0.02, 0.6, base.a);

    // Light from upper-left: rim picks up character palette and a touch of white
    float lightBias = smoothstep(0.15, 0.95, vUv.y) * 0.55 + smoothstep(0.55, 0.05, vUv.x) * 0.45;
    vec3 rimTint = mix(uAccent, mix(uAccent2, vec3(1.0), 0.5), 0.42);
    col += rimTint * rim * (0.26 + 0.34 * lightBias + uPulse * 0.28 * uMotion);

    // Slow diagonal sheen that makes fabric feel lit, never glossy plastic
    float sweep = fract(uTime * 0.054 + 0.16) * 1.9 - 0.45;
    float band = smoothstep(0.14, 0.0, abs(vUv.x * 0.78 + (1.0 - vUv.y) * 0.46 - sweep));
    col += vec3(1.0, 0.97, 0.985) * band * 0.1 * uMotion * smoothstep(0.35, 1.0, base.a);

    // Tiny breathing luminance so the portrait feels warmly alive
    float breathe = 0.5 + 0.5 * sin(uTime * 0.8);
    col *= 1.0 + breathe * 0.018 * uMotion;

    gl_FragColor = vec4(col, base.a);
    #include <colorspace_fragment>
  }
`;

export const REFLECT_FRAG = /* glsl */ `
  uniform sampler2D uPrevMap;
  uniform sampler2D uCurMap;
  uniform float uMix;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uMotion;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    uv.x += sin(uv.y * 11.0 + uTime * 0.55) * 0.0022 * uMotion;
    vec4 a = texture2D(uPrevMap, uv);
    vec4 b = texture2D(uCurMap, uv);
    vec4 col = mix(a, b, smoothstep(0.0, 1.0, uMix));
    float fade = 1.0 - smoothstep(0.0, 0.4, vUv.y);
    float alpha = col.a * fade * uOpacity;
    if (alpha < 0.006) discard;
    gl_FragColor = vec4(col.rgb * 0.94, alpha);
    #include <colorspace_fragment>
  }
`;

export const GLOW_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform vec3 uColorB;
  uniform float uOpacity;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float t = clamp(1.0 - d, 0.0, 1.0);
    float a = pow(t, 2.2);
    vec3 col = mix(uColor, uColorB, smoothstep(0.0, 0.9, d) * 0.55);
    col = mix(col, vec3(1.0), 0.18 * pow(t, 4.0));
    gl_FragColor = vec4(col, a * uOpacity * smoothstep(0.0, 0.16, t));
    #include <colorspace_fragment>
  }
`;

export const SHADOW_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uOpacity;

  void main() {
    float d = length((vUv - 0.5) * vec2(1.0, 1.15) * 2.0);
    float a = pow(clamp(1.0 - d, 0.0, 1.0), 1.8);
    gl_FragColor = vec4(0.09, 0.06, 0.14, a * uOpacity);
  }
`;

export const RAYS_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uMotion;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    p.x *= 0.92;
    float r = length(p * vec2(1.0, 0.86));
    float ang = atan(p.y, p.x);
    float t = uTime * uMotion;

    float rays =
      pow(max(0.0, sin(ang * 7.0 + t * 0.085) * 0.5 + 0.5), 3.2) * 0.6 +
      pow(max(0.0, sin(ang * 13.0 - t * 0.055 + 1.35) * 0.5 + 0.5), 5.5) * 0.4 +
      pow(max(0.0, sin(ang * 4.0 + t * 0.03 + 2.4) * 0.5 + 0.5), 2.2) * 0.3;

    float falloff = smoothstep(0.92, 0.06, r);
    float core = smoothstep(0.62, 0.0, r);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.08, 0.78, r));
    float alpha = (rays * falloff * 0.42 + core * 0.18 * falloff) * uIntensity;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export const PARTICLES_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aSize;

  uniform float uTime;
  uniform float uMotion;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float t = uTime * uMotion;
    float s = aSeed;
    vec3 p = position;

    // Motes rise slowly and wrap through a 4.8-unit column
    float span = 4.8;
    float yBase = position.y + 2.0;
    float rise = mod(yBase + t * (0.045 + s * 0.08), span);
    p.y = rise - 2.0;

    p.x += sin(t * (0.18 + s * 0.22) + s * 22.0) * 0.32;
    p.z += cos(t * (0.14 + s * 0.12) + s * 11.0) * 0.22;

    float edgeFade = smoothstep(0.0, 0.7, rise) * smoothstep(span, span - 0.8, rise);
    float twinkle = 0.55 + 0.45 * sin(t * (0.65 + s * 0.8) + s * 37.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float sizePulse = 0.78 + 0.32 * sin(t * (0.5 + s * 0.6) + s * 13.0);
    gl_PointSize = aSize * uPixelRatio * sizePulse * (6.0 / max(0.8, -mv.z));

    vAlpha = edgeFade * twinkle;
    vSeed = s;
  }
`;

export const PARTICLES_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vSeed;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.06, d);
    float halo = smoothstep(0.5, 0.2, d) * 0.35;
    float shape = max(disc, halo);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.88, vSeed));
    col = mix(col, vec3(1.0), 0.42 * smoothstep(0.28, 0.02, d));
    float alpha = shape * vAlpha * uOpacity;
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;
