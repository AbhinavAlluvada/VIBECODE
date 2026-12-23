varying vec2 vUv;

void main() {
  vUv = uv;
  // full-screen triangle-strip quad in clip space; ignores camera
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
