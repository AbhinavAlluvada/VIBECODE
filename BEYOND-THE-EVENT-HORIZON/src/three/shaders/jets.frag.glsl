precision highp float;

uniform float uTime;
uniform float uOpacity;

varying float vAlong;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vAngle;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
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

float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 3; i++) {
    s += a * vnoise(p);
    p = p * 2.11 + vec2(9.7, 3.1);
    a *= 0.5;
  }
  return s;
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewDir);
  float facing = abs(dot(n, v));
  // fake volumetric body: brightest looking through the core
  float body = smoothstep(0.02, 0.55, facing);

  float streak = fbm(vec2(vAngle * 3.4, vAlong * 4.2 - uTime * 1.3));
  float fine = fbm(vec2(vAngle * 8.1 + 17.0, vAlong * 11.0 - uTime * 2.7));

  float base = smoothstep(0.0, 0.24, vAlong); // keep the base dark over the shadow
  float tip = pow(1.0 - vAlong, 1.5);

  float a = base * tip * body * (0.30 + 0.85 * streak + 0.30 * fine) * uOpacity;
  vec3 col = mix(vec3(0.60, 0.79, 1.0), vec3(1.0, 0.97, 0.93), pow(1.0 - vAlong, 2.0));
  gl_FragColor = vec4(col * a * 1.7, a);
}
