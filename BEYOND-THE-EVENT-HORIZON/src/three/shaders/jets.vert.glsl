uniform float uTime;
uniform float uHeight;

varying float vAlong;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vAngle;

void main() {
  vAlong = clamp(position.y / uHeight + 0.5, 0.0, 1.0);
  vAngle = atan(position.x, position.z);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalMatrix * normal;
  vViewDir = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
