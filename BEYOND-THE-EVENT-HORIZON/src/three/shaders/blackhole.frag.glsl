precision highp float;

// ---------------------------------------------------------------
// BEYOND THE EVENT HORIZON — black hole raymarcher
//
// Photons are integrated backward from the camera along approximate
// null geodesics in the Schwarzschild metric (units: rs = 1).
//   d^2x/dl^2 = -3/2 * h^2 * x / r^5      (h = |x x v|)
// which reproduces the exact light-bending equation
//   u'' + u = 3M u^2   (u = 1/r)
// photon sphere at r = 1.5 rs, shadow (critical impact parameter)
// at b = 3*sqrt(3)/2 rs.
//
// The accretion disk is a geometrically thin, optically thick
// Keplerian disk with T ~ r^-3/4 radial structure, relativistic
// Doppler beaming and gravitational redshift. Illustrative model.
// ---------------------------------------------------------------

#ifndef STEPS
#define STEPS 220
#endif

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uCamPos;
uniform float uTanHalfFov;
uniform vec2 uScreenOffset;
uniform float uDiskInner;
uniform float uDiskOuter;
uniform float uDiskIntensity;
uniform float uStarIntensity;
uniform float uGlow;
uniform float uExposure;
uniform float uIntro;
uniform float uTempShift;
uniform float uSeed;

varying vec2 vUv;

const float PI = 3.14159265359;
const float M = 0.5; // gravitational mass in rs units (rs = 2M = 1)

// ------------------------- hash / noise -------------------------
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm2(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.07 + vec2(17.13, 9.37);
    a *= 0.5;
  }
  return s;
}

float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i);
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
    mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
    u.z
  );
}

float fbm3(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 3; i++) {
    s += a * vnoise3(p);
    p = p * 2.11 + vec3(11.7, 5.3, 23.1);
    a *= 0.5;
  }
  return s;
}

// ------------------------- star field ----------------------------
vec3 starLayer(vec3 d, float scale, float density, float bright, float seedOff) {
  vec3 q = d * scale + seedOff;
  vec3 id = floor(q);
  float h = hash13(id + seedOff);
  if (h > density) return vec3(0.0);
  vec3 rnd = hash33(id + seedOff * 1.71);
  vec3 starPos = id + 0.18 + 0.64 * rnd;
  float dist = length(q - starPos);
  float mag = rnd.x * rnd.x;
  float core = exp(-dist * dist * 300.0);
  float halo = exp(-dist * dist * 22.0) * 0.10;
  vec3 tint = mix(vec3(1.0, 0.80, 0.58), vec3(0.70, 0.83, 1.0), rnd.y);
  tint = mix(tint, vec3(1.0, 0.96, 0.90), rnd.z * rnd.z);
  return tint * bright * (core * (0.35 + mag * 2.4) + halo * mag);
}

vec3 background(vec3 d) {
  // galactic plane: soft band with dust structure
  vec3 pole = normalize(vec3(0.32, 0.76, 0.56));
  float lat = dot(d, pole);
  float band = exp(-lat * lat * 6.5);

  float neb = fbm3(d * 2.6 + uSeed);
  float fine = fbm3(d * 6.5 - uSeed);
  float dust = fbm3(d * 4.2 + 31.7);

  vec3 col = vec3(0.0);
  col += mix(vec3(0.016, 0.024, 0.052), vec3(0.082, 0.043, 0.105), neb) * band * (0.45 + fine);
  col += vec3(0.028, 0.036, 0.066) * pow(max(neb - 0.42, 0.0) * 1.9, 2.0) * 0.55;
  // dark dust lanes cutting the band
  col *= 1.0 - 0.75 * band * pow(max(dust - 0.52, 0.0) * 2.2, 1.6);

  col += starLayer(d, 44.0, 0.055, 1.55, 3.1);
  col += starLayer(d, 97.0, 0.105, 0.62, 11.7);
  col += starLayer(d, 181.0, 0.160, 0.30, 27.3);

  return col * uStarIntensity;
}

// ------------------------- accretion disk ------------------------
vec4 sampleDisk(vec3 hit, vec3 photonDirBack) {
  float r = length(hit.xz);
  if (r < uDiskInner || r > uDiskOuter) return vec4(0.0);

  float phi = atan(hit.z, hit.x);
  float omega = sqrt(M / (r * r * r)); // Keplerian angular speed
  float ang = phi + uTime * omega * 7.0;

  // turbulence: azimuthally stretched filaments
  float n1 = fbm2(vec2(r * 1.7, ang * 2.3));
  float n2 = fbm2(vec2(r * 5.3, ang * 5.9 + n1 * 1.7));
  float turb = 0.52 + 0.78 * n1 + 0.34 * n2;

  float tnorm = (r - uDiskInner) / (uDiskOuter - uDiskInner);
  float edge = smoothstep(0.0, 0.05, tnorm) * (1.0 - smoothstep(0.52, 1.0, tnorm));
  float radial = pow(uDiskInner / r, 2.05);

  // --- relativistic beaming ---
  float beta = sqrt(M / r) / sqrt(max(1.0 - 1.0 / r, 0.10));
  beta = min(beta, 0.92);
  vec3 orbital = normalize(cross(vec3(0.0, 1.0, 0.0), vec3(hit.x, 0.0, hit.z))) * beta;
  float g = 1.0 / sqrt(max(1.0 - beta * beta, 0.05));
  vec3 nObs = -normalize(photonDirBack); // emitter -> observer
  float dop = clamp(1.0 / (g * (1.0 - dot(orbital, nObs))), 0.22, 3.2);
  float grav = sqrt(max(1.0 - 1.0 / r, 0.08));
  float shift = dop * grav;

  // effective temperature: T ~ r^-3/4, shifted by observed g-factor
  float temp = pow(uDiskInner / r, 0.75) * pow(shift, 0.65) * uTempShift;

  vec3 c = mix(vec3(0.62, 0.13, 0.03), vec3(1.0, 0.46, 0.13), smoothstep(0.18, 0.85, temp));
  c = mix(c, vec3(1.0, 0.79, 0.50), smoothstep(0.85, 1.55, temp));
  c = mix(c, vec3(0.94, 0.95, 1.0), smoothstep(1.55, 2.60, temp));

  float I = radial * edge * turb * pow(shift, 3.0) * uDiskIntensity;

  // transient accretion flare: a hot clump shearing around the inner disk,
  // brightening for a few seconds every ~20 s (Doppler beaming applies on top)
  float flareDrive = pow(max(sin(uTime * 0.31 + 1.7), 0.0), 6.0);
  if (flareDrive > 0.002) {
    float spot =
      exp(-pow(ang - 0.9, 2.0) * 24.0) * exp(-pow((r - 4.6) * 0.5, 2.0));
    I *= 1.0 + 9.0 * flareDrive * spot;
  }
  float alpha = edge * clamp(0.34 + 0.62 * turb, 0.0, 1.0) * smoothstep(0.0, 0.035, tnorm);

  return vec4(c * I * 3.4, clamp(alpha, 0.0, 1.0) * 0.92);
}

// ------------------------- interior view -------------------------
// Illustrative: for an observer already inside the event horizon the
// external universe is compressed toward the outward radial direction
// and blueshifts as the singularity is approached.
vec3 interior(vec3 dir) {
  float camR = length(uCamPos);
  // 0 at the horizon (continuous with the exterior view) -> 1 deep inside
  float k = 1.0 - smoothstep(0.06, 1.0, camR);
  vec3 outDir = normalize(uCamPos);
  float align = dot(dir, outDir);

  float radius = mix(1.45, 0.42, k);
  float cosR = cos(radius);
  float window = smoothstep(cosR, cosR + 0.42, align);

  // the external universe compresses toward the outward direction
  vec3 compressed = normalize(mix(dir, outDir, k * 0.85));
  vec3 uni = background(compressed) * (1.0 + 1.9 * k);

  vec3 col = uni * window;
  // residual disk light wrapping the interior
  float equator = pow(max(1.0 - abs(dir.y), 0.0), 4.0);
  col += vec3(1.0, 0.44, 0.14) * equator * 0.14 * (1.0 - 0.7 * k) * uDiskIntensity;
  col *= mix(1.0, 0.05, k * k);
  return col;
}

// ----------------------------- main ------------------------------
void main() {
  vec2 frag = vUv * 2.0 - 1.0;
  frag.x *= uResolution.x / uResolution.y;
  frag -= uScreenOffset;

  vec3 toTarget = -uCamPos; // camera always looks at the origin
  float camR = length(uCamPos);
  vec3 fwd = camR > 0.0001 ? normalize(toTarget) : vec3(0.0, 0.0, -1.0);
  vec3 upRef = abs(fwd.y) > 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
  vec3 right = normalize(cross(fwd, upRef));
  vec3 up = cross(right, fwd);
  vec3 dir = normalize(fwd + (right * frag.x + up * frag.y) * uTanHalfFov);

  vec3 col = vec3(0.0);

  if (camR < 1.0) {
    col = interior(dir) * smoothstep(0.0, 0.45, uIntro);
  } else {
    vec3 pos = uCamPos;
    vec3 vel = dir;
    vec3 hv = cross(pos, vel);
    float h2 = dot(hv, hv);

    vec3 diskPart = vec3(0.0);
    vec3 bgPart = vec3(0.0);
    float trans = 1.0;
    float glowAcc = 0.0;
    bool captured = false;
    bool escaped = false;

    for (int i = 0; i < STEPS; i++) {
      float r = length(pos);
      if (r < 1.0) { captured = true; break; }
      if (r > 46.0 && dot(pos, vel) > 0.0 && i > 3) { escaped = true; break; }

      float dt = clamp(r * 0.055, 0.016, 0.55);

      float r2 = r * r;
      float r5 = r2 * r2 * r;
      vec3 acc = -1.5 * h2 * pos / r5;

      // midpoint (RK2) integration
      vec3 midV = vel + acc * (dt * 0.5);
      vec3 midP = pos + vel * (dt * 0.5);
      float rm2 = dot(midP, midP);
      float rm = sqrt(rm2);
      vec3 acc2 = -1.5 * h2 * midP / (rm2 * rm2 * rm);
      vec3 newV = vel + acc2 * dt;
      vec3 newPos = pos + midV * dt;

      // thin disk plane crossing
      if (pos.y * newPos.y < 0.0 && trans > 0.02) {
        float t = pos.y / (pos.y - newPos.y);
        vec3 hit = mix(pos, newPos, t);
        vec4 d = sampleDisk(hit, vel);
        if (d.a > 0.001) {
          diskPart += trans * d.rgb * d.a;
          trans *= (1.0 - d.a);
        }
      }

      // volumetric glow hugging the photon sphere
      float dr = r - 1.46;
      glowAcc += exp(-dr * dr * 7.0) * dt;

      pos = newPos;
      vel = newV;
    }

    // Only rays that actually reach the observer escape; anything else
    // (captured, or still winding when the step budget runs out) sees
    // nothing. Sampling the background with a winding ray's meaningless
    // heading painted stars inside the shadow.
    if (escaped && trans > 0.02) {
      bgPart = trans * background(normalize(vel));
    }

    // Photon-ring glow: only escaping rays emit. Accumulating it along
    // captured rays painted a hard-edged disc across the shadow.
    if (escaped) {
      diskPart +=
        min(glowAcc, 4.0) * vec3(1.0, 0.58, 0.26) * 0.045 * uGlow * uDiskIntensity;
    }

    // cinematic intro: stars ignite first, then the disk
    float starRamp = smoothstep(0.0, 0.45, uIntro);
    float diskRamp = smoothstep(0.28, 1.0, uIntro);
    col = diskPart * diskRamp + bgPart * starRamp;
  }

  col *= uExposure;
  gl_FragColor = vec4(col, 1.0);
}
