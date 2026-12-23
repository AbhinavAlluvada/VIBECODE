// Orbiting accretion-disk particles.
// Positions are computed on the GPU from orbital elements; particles
// whose line of sight passes inside the critical impact parameter of
// the black hole (and which lie beyond it) are culled so the shadow
// stays clean.

uniform float uTime;
uniform float uDiskInner;
uniform float uDiskOuter;
uniform float uDensity; // 0..1 fraction of particles drawn
uniform float uIntensity;
uniform float uPixelRatio;
uniform vec3 uCamPos;

attribute vec3 aOrbit; // x: radius, y: initial angle, z: size seed
attribute vec3 aMisc; // x: y-offset factor, z: brightness seed

varying vec3 vColor;
varying float vAlpha;

const float M = 0.5;

void main() {
  float radius = aOrbit.x;
  float seed = aOrbit.z;

  // density gate: hide a stable subset of particles
  if (seed > uDensity) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = vec3(0.0);
    return;
  }

  float omega = sqrt(M / (radius * radius * radius));
  float ang = aOrbit.y + uTime * omega * 7.0;

  // slight vertical thickness + epicyclic wobble
  float thick = (0.018 + 0.055 * (radius - uDiskInner) / max(uDiskOuter - uDiskInner, 0.001));
  float y = aMisc.x * thick * (0.6 + 0.4 * sin(uTime * 0.7 + aOrbit.y * 3.0));

  vec3 pos = vec3(cos(ang) * radius, y, sin(ang) * radius);

  // --- occlusion by the black hole shadow (straight-line approx.) ---
  vec3 toP = pos - uCamPos;
  float s_p = length(toP);
  vec3 rd = toP / max(s_p, 0.0001);
  float s_star = -dot(uCamPos, rd); // closest approach distance ahead
  vec3 closest = uCamPos + rd * max(s_star, 0.0);
  float b = length(closest); // impact parameter
  const float B_CRIT = 2.5980762; // 3*sqrt(3)/2 in rs units
  if (s_star > 0.0 && s_star < s_p && b < B_CRIT) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    vColor = vec3(0.0);
    return;
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float dist = max(length(mv.xyz), 0.6);
  float size = aMisc.y;
  gl_PointSize = size * uPixelRatio * 34.0 / dist;

  // thermal-ish coloring by radius: blue-white inner, ember outer
  float t = clamp((radius - uDiskInner) / max(uDiskOuter - uDiskInner, 0.001), 0.0, 1.0);
  vec3 inner = vec3(1.0, 0.92, 0.80);
  vec3 mid = vec3(1.0, 0.62, 0.28);
  vec3 outer = vec3(0.95, 0.32, 0.10);
  vec3 c = t < 0.5 ? mix(inner, mid, t * 2.0) : mix(mid, outer, (t - 0.5) * 2.0);

  // beaming: particles on the approaching side shine harder
  vec3 orbitalDir = normalize(vec3(-sin(ang), 0.0, cos(ang)));
  float approach = dot(orbitalDir, -rd);
  float beam = pow(clamp(0.72 + 0.62 * approach, 0.18, 2.1), 2.4);

  vColor = c * beam * uIntensity;
  vAlpha = (0.25 + 0.75 * fract(seed * 7.31)) * smoothstep(0.0, 0.06, uDensity);
}
