import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import vert from "./shaders/fullscreen.vert.glsl?raw";
import frag from "./shaders/blackhole.frag.glsl?raw";
import pVert from "./shaders/particles.vert.glsl?raw";
import pFrag from "./shaders/particles.frag.glsl?raw";
import jVert from "./shaders/jets.vert.glsl?raw";
import jFrag from "./shaders/jets.frag.glsl?raw";
import { cameraDrift, cameraPosition, currentView, damp, orbit } from "./viewState";

const STEPS_BY_LEVEL = [130, 190, 260];
const PARTICLES_BY_LEVEL = [4000, 8000, 14000];

/** Live shader uniforms, exposed for the visual test harness. */
export const debugUniforms: Record<string, { value: unknown }> = {};

/** Quality-level controls, exposed for the visual test harness. */
export const debugScene: {
  level: number;
  steps: number;
  setLevel: (n: number) => void;
  gl: WebGL2RenderingContext | null;
  renderer: THREE.WebGLRenderer | null;
  quad: THREE.ShaderMaterial | null;
  ourUniforms: Record<string, { value: unknown }> | null;
} = { level: 2, steps: 260, setLevel: () => {}, gl: null, renderer: null, quad: null, ourUniforms: null };

function initialLevel(): number {
  if (typeof window === "undefined") return 1;
  const w = window.innerWidth;
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  const mobile =
    w < 820 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  if (mobile) return 0;
  if (mem <= 4) return 1;
  return 2;
}

function basePixelRatio() {
  return Math.min(window.devicePixelRatio || 1, 1.6);
}

/* Test-harness overrides: `?steps=130&dpr=0.65` pin shader quality
   independently of the PerformanceMonitor-driven level. */
const urlParams = new URLSearchParams(window.location.search);
const forcedSteps = Number(urlParams.get("steps")) || null;
const forcedDpr = Number(urlParams.get("dpr")) || null;
const pinnedLevel = urlParams.has("level")
  ? Math.max(0, Math.min(2, Number(urlParams.get("level")) || 0))
  : null;

/* ------------------------------------------------------------------ */
/* Camera rig — reads the damped shared view state                    */
/* ------------------------------------------------------------------ */
function Rig({ reduced }: { reduced: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  useFrame((state, dt) => {
    const v = currentView;
    const t = state.clock.elapsedTime;

    // damped drag-to-orbit (user input) — clamped so the disk never flips
    orbit.az = damp(orbit.az, orbit.targetAz, 6, dt);
    orbit.el = damp(orbit.el, orbit.targetEl, 6, dt);

    const yaw = reduced
      ? 0
      : cameraDrift.mouse.x * 2.4 + Math.sin(t * 0.055) * 2.0 + orbit.az;
    const pitch = reduced
      ? 0
      : -cameraDrift.mouse.y * 1.6 + Math.cos(t * 0.041) * 1.0 + orbit.el;

    const [x, y, z] = cameraPosition({
      ...v,
      azimuth: v.azimuth + yaw,
      elevation: v.elevation + pitch,
    });

    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
    if (Math.abs(camera.fov - v.fov) > 0.01) {
      camera.fov = v.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Fullscreen geodesic raymarcher                                      */
/* ------------------------------------------------------------------ */
function BlackHoleQuad({
  steps,
  reduced,
}: {
  steps: number;
  reduced: boolean;
}) {
  const gl = useThree((s) => s.gl);
  const intro = useRef(reduced ? 1 : 0);
  // Per-frame values must be written into the MATERIAL's uniforms object:
  // R3F merges the JSX `uniforms` prop into material.uniforms as cloned
  // wrappers, so a separate memo object would never reach the GPU (scalars
  // would freeze at their mount-time snapshot).
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const uniforms = useMemo(
    () => ({
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3(0, 3, 16) },
      uTanHalfFov: { value: Math.tan((42 * Math.PI) / 360) },
      uScreenOffset: { value: new THREE.Vector2(0, 0) },
      uDiskInner: { value: 3.0 },
      uDiskOuter: { value: 13.0 },
      uDiskIntensity: { value: 1 },
      uStarIntensity: { value: 1 },
      uGlow: { value: 1 },
      uExposure: { value: 1 },
      uIntro: { value: reduced ? 1 : 0 },
      uTempShift: { value: 1 },
      uSeed: { value: 17.31 },
    }),
    [reduced],
  );
  debugScene.ourUniforms = uniforms;

  useFrame((state, dt) => {
    const target = matRef.current?.uniforms;
    if (!target) return;
    const u = target as Record<string, { value: unknown }>;
    const v = currentView;
    if (!reduced) {
      intro.current = Math.min(1, intro.current + dt / 4.6);
    }
    u.uTime.value = reduced
      ? state.clock.elapsedTime * 0.15
      : state.clock.elapsedTime;
    (u.uCamPos.value as THREE.Vector3).copy(state.camera.position);
    u.uTanHalfFov.value = Math.tan(
      ((state.camera as THREE.PerspectiveCamera).fov * Math.PI) / 360,
    );
    (u.uScreenOffset.value as THREE.Vector2).set(v.offsetX, v.offsetY);
    u.uDiskIntensity.value = v.diskIntensity;
    u.uStarIntensity.value = v.stars;
    u.uGlow.value = v.glow;
    u.uExposure.value = v.exposure;
    u.uTempShift.value = v.tempShift;
    u.uIntro.value = intro.current;
    gl.getDrawingBufferSize(u.uResolution.value as THREE.Vector2);

    for (const k of Object.keys(u)) {
      const val = u[k].value;
      debugUniforms[k] = {
        value:
          val && typeof val === "object" && "x" in (val as object)
            ? { ...(val as Record<string, number>) }
            : val,
      };
    }
  });

  return (
    <mesh frustumCulled={false} renderOrder={0}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        key={steps}
        ref={(m) => {
          matRef.current = m;
          debugScene.quad = m;
        }}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        defines={{ STEPS: steps }}
        depthTest
        depthWrite
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Orbiting disk particles                                             */
/* ------------------------------------------------------------------ */
function buildParticleGeometry(count: number) {
  const inner = 3.2;
  const outer = 12.6;
  const position = new Float32Array(count * 3);
  const orbit = new Float32Array(count * 3);
  const misc = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = Math.pow(Math.random(), 1.35);
    orbit[i * 3] = inner + (outer - inner) * t;
    orbit[i * 3 + 1] = Math.random() * Math.PI * 2;
    orbit[i * 3 + 2] = Math.random(); // density gate
    misc[i * 3] = Math.random() * 2 - 1; // vertical factor
    misc[i * 3 + 1] = 0.5 + Math.random() * 1.7; // size
    misc[i * 3 + 2] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("aOrbit", new THREE.BufferAttribute(orbit, 3));
  geo.setAttribute("aMisc", new THREE.BufferAttribute(misc, 3));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
  return geo;
}

function DiskParticles({
  count,
  reduced,
}: {
  count: number;
  reduced: boolean;
}) {
  const geometry = useMemo(() => buildParticleGeometry(count), [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  // seed values only — per-frame writes go to material.uniforms (see BlackHoleQuad)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDiskInner: { value: 3.2 },
      uDiskOuter: { value: 12.6 },
      uDensity: { value: 0.75 },
      uIntensity: { value: 1 },
      uPixelRatio: { value: 1 },
      uCamPos: { value: new THREE.Vector3() },
    }),
    [],
  );

  useFrame((state) => {
    const target = matRef.current?.uniforms;
    if (!target) return;
    const u = target as Record<string, { value: unknown }>;
    const v = currentView;
    const t = reduced
      ? state.clock.elapsedTime * 0.15
      : state.clock.elapsedTime;
    u.uTime.value = t;
    u.uDensity.value = v.particleDensity;
    u.uIntensity.value = v.particleIntensity * v.diskIntensity;
    u.uPixelRatio.value = state.gl.getPixelRatio();
    (u.uCamPos.value as THREE.Vector3).copy(state.camera.position);
  });

  return (
    <points
      geometry={geometry}
      frustumCulled={false}
      renderOrder={1}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={pVert}
        fragmentShader={pFrag}
        uniforms={uniforms}
        transparent
        depthTest
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* Relativistic jets (anatomy exploration)                             */
/* ------------------------------------------------------------------ */
const JET_HEIGHT = 9;

function Jets() {
  const matRefs = useRef<(THREE.ShaderMaterial | null)[]>([null, null]);
  const opacity = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uHeight: { value: JET_HEIGHT },
    }),
    [],
  );

  useFrame((state, dt) => {
    opacity.current = damp(opacity.current, currentView.jets, 3.5, dt);
    for (const m of matRefs.current) {
      if (!m) continue;
      const u = m.uniforms as Record<string, { value: unknown }>;
      u.uTime.value = state.clock.elapsedTime;
      u.uOpacity.value = opacity.current;
      u.uHeight.value = JET_HEIGHT;
    }
  });

  return (
    <group>
      <mesh position={[0, JET_HEIGHT / 2, 0]} renderOrder={2}>
        <coneGeometry args={[0.6, JET_HEIGHT, 44, 1, true]} />
        <shaderMaterial
          ref={(m) => {
            matRefs.current[0] = m;
          }}
          vertexShader={jVert}
          fragmentShader={jFrag}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          depthTest
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[0, -JET_HEIGHT / 2, 0]}
        scale={[1, -1, 1]}
        renderOrder={2}
      >
        <coneGeometry args={[0.6, JET_HEIGHT, 44, 1, true]} />
        <shaderMaterial
          ref={(m) => {
            matRefs.current[1] = m;
          }}
          vertexShader={jVert}
          fragmentShader={jFrag}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          depthTest
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene root                                                          */
/* ------------------------------------------------------------------ */
function Scene({
  level,
  reduced,
  bloom,
}: {
  level: number;
  reduced: boolean;
  bloom: boolean;
}) {
  const steps = forcedSteps ?? STEPS_BY_LEVEL[level];
  debugScene.level = level;
  debugScene.steps = steps;
  return (
    <>
      <Rig reduced={reduced} />
      <BlackHoleQuad steps={steps} reduced={reduced} />
      <DiskParticles count={PARTICLES_BY_LEVEL[level]} reduced={reduced} />
      <Jets />
      {bloom && level > 0 && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.55}
            luminanceThreshold={0.93}
            luminanceSmoothing={0.1}
            radius={0.25}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  );
}

export default function BlackHoleScene({ reduced }: { reduced: boolean }) {
  const [level, setLevel] = useState(pinnedLevel ?? initialLevel);
  // Escape hatch / capability probe: `?nobloom` disables the postprocessing
  // chain (also used by the visual test to isolate rendering issues).
  const [bloom, setBloom] = useState(
    () => !new URLSearchParams(window.location.search).has("nobloom"),
  );
  debugScene.setLevel = setLevel;

  useEffect(() => {
    if (!bloom) return;
    // Probe the GPU's ability to render to float/half-float targets — the
    // bloom chain needs it. If unavailable, fall back to the in-shader glow.
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return;
    const ok =
      !!gl.getExtension("EXT_color_buffer_float") ||
      !!gl.getExtension("EXT_color_buffer_half_float");
    if (!ok) setBloom(false);
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
  }, [bloom]);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={basePixelRatio() * (forcedDpr ?? [0.65, 0.85, 1][level])}
        gl={{
          antialias: false,
          alpha: false,
          stencil: false,
          depth: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: urlParams.has("pdb"),
        }}
        camera={{ fov: 42, near: 0.05, far: 2000, position: [0, 3, 16] }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 1);
          debugScene.gl = gl.getContext() as WebGL2RenderingContext;
          debugScene.renderer = gl;
        }}
      >
        <PerformanceMonitor
          bounds={() => [45, 85]}
          flipflops={3}
          onDecline={() =>
            pinnedLevel === null && setLevel((l) => Math.max(0, l - 1))
          }
          onIncline={() =>
            pinnedLevel === null && setLevel((l) => Math.min(2, l + 1))
          }
          onFallback={() => pinnedLevel === null && setLevel(0)}
        >
          <Scene level={level} reduced={reduced} bloom={bloom} />
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
