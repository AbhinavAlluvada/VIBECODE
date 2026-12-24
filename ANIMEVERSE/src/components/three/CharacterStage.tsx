import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { characters, type Character } from '../../data/characters';
import { useMediaQuery } from '../../lib/utils';
import {
  FIGURE_FRAG,
  FIGURE_VERT,
  GLOW_FRAG,
  PARTICLES_FRAG,
  PARTICLES_VERT,
  RAYS_FRAG,
  REFLECT_FRAG,
  SHADOW_FRAG,
  STAGE_VERT,
} from './stageShaders';

const FEET_Y = -1.12;
const PLANE_W = 2.0;
const PLANE_H = 3.0;
const FEET_GAP = 0.042;
const ASSET_URLS = characters.map((c) => c.image);

ASSET_URLS.forEach((url) => useLoader.preload(THREE.TextureLoader, url));

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function makeParticles(count: number, seed: number) {
  const rand = (() => {
    let state = seed % 2147483647;
    if (state <= 0) state += 2147483646;
    return () => {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
  })();
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 5.2;
    positions[i * 3 + 1] = -2.0 + rand() * 4.8;
    positions[i * 3 + 2] = -1.8 + rand() * 3.2;
    seeds[i] = rand();
    sizes[i] = 3.2 + rand() * 7.8;
  }
  return { positions, seeds, sizes };
}

type SceneContentProps = {
  character: Character;
  variant: 'hero' | 'world';
  reduced: boolean;
  onReady: () => void;
};

function SceneContent({ character, variant, reduced, onReady }: SceneContentProps) {
  const textures = useLoader(THREE.TextureLoader, ASSET_URLS) as THREE.Texture[];
  const charIndex = Math.max(
    0,
    characters.findIndex((c) => c.id === character.id),
  );

  const [layers, setLayers] = useState({ prev: charIndex, cur: charIndex });
  const progress = useRef(1);
  const pulse = useRef(0);
  const elapsed = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    textures.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [textures]);

  useEffect(() => {
    if (charIndex === layers.cur) return;
    if (reduced) {
      progress.current = 1;
      pulse.current = 0;
      setLayers({ prev: charIndex, cur: charIndex });
    } else {
      progress.current = 0;
      pulse.current = 1;
      setLayers((l) => ({ prev: l.cur, cur: charIndex }));
    }
  }, [charIndex, reduced, layers.cur]);

  useEffect(() => {
    invalidate();
  }, [character.id, invalidate]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  const accentCur = useRef(new THREE.Color(character.palette.accent));
  const accent2Cur = useRef(new THREE.Color(character.palette.accent2));
  const accentTarget = useMemo(() => new THREE.Color(character.palette.accent), [character.palette.accent]);
  const accent2Target = useMemo(() => new THREE.Color(character.palette.accent2), [character.palette.accent2]);

  const firstIdle = character.idle;
  const figureUniforms = useMemo(
    () => ({
      uPrevMap: { value: null as THREE.Texture | null },
      uCurMap: { value: null as THREE.Texture | null },
      uMix: { value: 1 },
      uTime: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uPulse: { value: 0 },
      uBreath: { value: firstIdle.breath },
      uSway: { value: firstIdle.sway },
      uHair: { value: firstIdle.hair },
      uTilt: { value: firstIdle.tilt },
      uSpeed: { value: firstIdle.speed },
      uPhase: { value: firstIdle.phase },
      uAccent: { value: accentCur.current },
      uAccent2: { value: accent2Cur.current },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const reflectUniforms = useMemo(
    () => ({
      uPrevMap: { value: null as THREE.Texture | null },
      uCurMap: { value: null as THREE.Texture | null },
      uMix: { value: 1 },
      uOpacity: { value: 0.19 },
      uTime: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const glowUniforms = useMemo(
    () => ({
      uColor: { value: accentCur.current },
      uColorB: { value: accent2Cur.current },
      uOpacity: { value: variant === 'hero' ? 0.42 : 0.36 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const floorGlowUniforms = useMemo(
    () => ({
      uColor: { value: accentCur.current },
      uColorB: { value: accent2Cur.current },
      uOpacity: { value: 0.31 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const raysUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uIntensity: { value: variant === 'hero' ? 0.68 : 0.56 },
      uColorA: { value: accentCur.current },
      uColorB: { value: accent2Cur.current },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uPixelRatio: { value: 1 },
      uOpacity: { value: 0.72 },
      uColorA: { value: accentCur.current },
      uColorB: { value: accent2Cur.current },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const shadowUniforms = useMemo(() => ({ uOpacity: { value: 0.19 } }), []);

  useEffect(() => {
    const prevTex = textures[layers.prev] ?? textures[0];
    const curTex = textures[layers.cur] ?? textures[0];
    figureUniforms.uPrevMap.value = prevTex;
    figureUniforms.uCurMap.value = curTex;
    reflectUniforms.uPrevMap.value = prevTex;
    reflectUniforms.uCurMap.value = curTex;
  }, [layers, textures, figureUniforms, reflectUniforms]);

  const particles = useMemo(() => makeParticles(64, 7319), []);

  const charPivot = useRef<THREE.Group>(null);
  const ringGroup = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const arcA = useRef<THREE.Mesh>(null);
  const arcB = useRef<THREE.Mesh>(null);
  const ringMatA = useRef<THREE.MeshBasicMaterial>(null);
  const ringMatB = useRef<THREE.MeshBasicMaterial>(null);
  const arcMatA = useRef<THREE.MeshBasicMaterial>(null);
  const arcMatB = useRef<THREE.MeshBasicMaterial>(null);
  const orbMat = useRef<THREE.MeshBasicMaterial>(null);
  const orbMatB = useRef<THREE.MeshBasicMaterial>(null);
  const floorMatA = useRef<THREE.MeshBasicMaterial>(null);
  const floorMatB = useRef<THREE.MeshBasicMaterial>(null);
  const cameraTarget = useRef(new THREE.Vector3(0.04, 0.14, 0));

  const pointer = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  useEffect(() => {
    if (reduced) {
      pointer.current.tx = 0;
      pointer.current.ty = 0;
      return;
    }
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reduced) elapsed.current += dt;
    const t = elapsed.current;

    if (reduced) {
      accentCur.current.copy(accentTarget);
      accent2Cur.current.copy(accent2Target);
    } else {
      const colorDamp = 1 - Math.exp(-dt * 4.2);
      accentCur.current.lerp(accentTarget, colorDamp);
      accent2Cur.current.lerp(accent2Target, colorDamp);
    }

    const p = pointer.current;
    if (!reduced) {
      const damp = 1 - Math.exp(-dt * 3.2);
      p.x += (p.tx - p.x) * damp;
      p.y += (p.ty - p.y) * damp;
    } else {
      p.x = 0;
      p.y = 0;
    }
    const px = reduced ? 0 : p.x;
    const py = reduced ? 0 : p.y;

    // Crossfade + subtle camera push between characters
    if (!reduced) progress.current = Math.min(1, progress.current + dt / 0.9);
    const raw = progress.current;
    const eased = raw * raw * (3 - 2 * raw);
    figureUniforms.uMix.value = eased;
    reflectUniforms.uMix.value = eased;

    if (!reduced) pulse.current = Math.max(0, pulse.current - dt * 0.82);
    figureUniforms.uPulse.value = pulse.current;

    // Ease idle parameters toward the active character's temperament
    const idle = character.idle;
    const idleDamp = reduced ? 1 : 1 - Math.exp(-dt * 2.4);
    figureUniforms.uBreath.value += (idle.breath - figureUniforms.uBreath.value) * idleDamp;
    figureUniforms.uSway.value += (idle.sway - figureUniforms.uSway.value) * idleDamp;
    figureUniforms.uHair.value += (idle.hair - figureUniforms.uHair.value) * idleDamp;
    figureUniforms.uTilt.value += (idle.tilt - figureUniforms.uTilt.value) * idleDamp;
    figureUniforms.uSpeed.value += (idle.speed - figureUniforms.uSpeed.value) * idleDamp;
    figureUniforms.uPhase.value += (idle.phase - figureUniforms.uPhase.value) * idleDamp;
    figureUniforms.uTime.value = t;
    figureUniforms.uMotion.value = reduced ? 0 : 1;

    reflectUniforms.uTime.value = t;
    reflectUniforms.uMotion.value = reduced ? 0 : 1;
    raysUniforms.uTime.value = t;
    raysUniforms.uMotion.value = reduced ? 0 : 1;
    particleUniforms.uTime.value = t;
    particleUniforms.uMotion.value = reduced ? 0 : 1;
    particleUniforms.uPixelRatio.value = state.gl.getPixelRatio();

    if (glowUniforms.uOpacity) glowUniforms.uOpacity.value = 0.4 + Math.sin(t * 0.8) * 0.03 * (reduced ? 0 : 1);
    floorGlowUniforms.uOpacity.value = 0.3 + Math.sin(t * 1.1) * 0.035 * (reduced ? 0 : 1);

    // Cinematic camera drift + pointer parallax + push during a switch
    const cam = state.camera;
    const switchPush = Math.sin(raw * Math.PI) * 0.14;
    cam.position.x = Math.sin(t * 0.22) * 0.09 + px * 0.34;
    cam.position.y = 0.34 + Math.sin(t * 0.3) * 0.026 - py * 0.13;
    cam.position.z = 6.25 - switchPush;
    cameraTarget.current.set(0.04 + px * 0.06, 0.14, 0);
    cam.lookAt(cameraTarget.current);

    if (charPivot.current) {
      charPivot.current.position.y = FEET_Y + Math.sin(t * 1.14 + idle.phase * 0.15) * 0.022;
      charPivot.current.rotation.y = px * 0.13 + Math.sin(t * 0.42) * 0.016 + Math.sin(raw * Math.PI) * 0.012;
      charPivot.current.rotation.x = -py * 0.03;
      charPivot.current.rotation.z = Math.sin(t * 0.68) * 0.0055;
    }

    if (ringGroup.current) {
      ringGroup.current.rotation.x = py * 0.06 + Math.sin(t * 0.21) * 0.018;
      ringGroup.current.rotation.y = px * 0.1;
    }
    if (!reduced) {
      if (ringA.current) ringA.current.rotation.z += dt * 0.05;
      if (ringB.current) ringB.current.rotation.z -= dt * 0.07;
      if (arcA.current) arcA.current.rotation.z -= dt * 0.12;
      if (arcB.current) arcB.current.rotation.z += dt * 0.09;
    }

    if (ringMatA.current) ringMatA.current.color.copy(accentCur.current);
    if (ringMatB.current) ringMatB.current.color.copy(accent2Cur.current);
    if (arcMatA.current) arcMatA.current.color.copy(accentCur.current);
    if (arcMatB.current) arcMatB.current.color.copy(accent2Cur.current);
    if (orbMat.current) orbMat.current.color.copy(accentCur.current);
    if (orbMatB.current) orbMatB.current.color.copy(accent2Cur.current);
    if (floorMatA.current) floorMatA.current.color.copy(accentCur.current);
    if (floorMatB.current) floorMatB.current.color.copy(accent2Cur.current);
  });

  const mirrorY = FEET_Y + FEET_GAP;

  return (
    <>
      {/* Volumetric light rays behind the aura */}
      <mesh position={[0, 0.55, -3.4]} renderOrder={-4}>
        <planeGeometry args={[7.2, 7.0]} />
        <shaderMaterial
          uniforms={raysUniforms}
          vertexShader={STAGE_VERT}
          fragmentShader={RAYS_FRAG}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Character-tinted aura */}
      <mesh position={[0, 0.42, -2.55]} renderOrder={-3}>
        <planeGeometry args={[4.8, 4.8]} />
        <shaderMaterial
          uniforms={glowUniforms}
          vertexShader={STAGE_VERT}
          fragmentShader={GLOW_FRAG}
          transparent
          depthWrite={false}
          depthTest={false}
        />
      </mesh>

      {/* Floor shadow, pastel pool and fine orbit lines */}
      <group position={[0, FEET_Y + 0.004, 0.02]}>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.05]} renderOrder={0}>
          <planeGeometry args={[2.15, 1.15]} />
          <shaderMaterial
            uniforms={shadowUniforms}
            vertexShader={STAGE_VERT}
            fragmentShader={SHADOW_FRAG}
            transparent
            depthWrite={false}
          />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0.08]} renderOrder={0}>
          <planeGeometry args={[4.8, 2.4]} />
          <shaderMaterial
            uniforms={floorGlowUniforms}
            vertexShader={STAGE_VERT}
            fragmentShader={GLOW_FRAG}
            transparent
            depthWrite={false}
          />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} renderOrder={1}>
          <ringGeometry args={[0.7, 0.712, 96]} />
          <meshBasicMaterial ref={floorMatA} transparent opacity={0.42} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} renderOrder={1}>
          <ringGeometry args={[0.98, 0.988, 96]} />
          <meshBasicMaterial ref={floorMatB} transparent opacity={0.28} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} renderOrder={1}>
          <ringGeometry args={[1.28, 1.285, 96]} />
          <meshBasicMaterial color="#b7a8c6" transparent opacity={0.24} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* Halo rings framing the figure */}
      <group ref={ringGroup} position={[0, 0.44, -1.25]}>
        <mesh ref={ringA} renderOrder={1}>
          <torusGeometry args={[1.62, 0.0055, 8, 180]} />
          <meshBasicMaterial ref={ringMatA} transparent opacity={0.42} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={ringB} rotation={[0, 0, 0.7]} renderOrder={1}>
          <torusGeometry args={[1.88, 0.0036, 8, 180]} />
          <meshBasicMaterial ref={ringMatB} transparent opacity={0.28} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={arcA} rotation={[0, 0, 0.45]} renderOrder={1}>
          <torusGeometry args={[2.14, 0.009, 8, 120, Math.PI * 0.46]} />
          <meshBasicMaterial ref={arcMatA} transparent opacity={0.5} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh ref={arcB} rotation={[0, 0, 3.25]} renderOrder={1}>
          <torusGeometry args={[2.14, 0.005, 8, 80, Math.PI * 0.2]} />
          <meshBasicMaterial ref={arcMatB} transparent opacity={0.34} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[1.62, 0, 0]} renderOrder={1}>
          <sphereGeometry args={[0.034, 16, 16]} />
          <meshBasicMaterial ref={orbMat} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[-1.88, 0, 0]} renderOrder={1}>
          <sphereGeometry args={[0.024, 16, 16]} />
          <meshBasicMaterial ref={orbMatB} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* Mirrored reflection fading into the floor */}
      <group position={[0, 2 * mirrorY, 0]} scale={[1, -1, 1]}>
        <mesh position={[0, FEET_Y + PLANE_H / 2, 0]} renderOrder={3}>
          <planeGeometry args={[PLANE_W, PLANE_H]} />
          <shaderMaterial
            uniforms={reflectUniforms}
            vertexShader={STAGE_VERT}
            fragmentShader={REFLECT_FRAG}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* The living portrait */}
      <group ref={charPivot} position={[0, FEET_Y, 0]}>
        <mesh position={[0, PLANE_H / 2, 0]} renderOrder={4}>
          <planeGeometry args={[PLANE_W, PLANE_H, 72, 108]} />
          <shaderMaterial
            uniforms={figureUniforms}
            vertexShader={FIGURE_VERT}
            fragmentShader={FIGURE_FRAG}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Drifting motes and bokeh */}
      <points renderOrder={6} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[particles.seeds, 1]} />
          <bufferAttribute attach="attributes-aSize" args={[particles.sizes, 1]} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={particleUniforms}
          vertexShader={PARTICLES_VERT}
          fragmentShader={PARTICLES_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>
    </>
  );
}

type StaticPortraitProps = {
  character: Character;
  still?: boolean;
};

/** CSS-only living portrait: graceful fallback without WebGL, and poster while loading. */
export function StaticPortrait({ character, still = false }: StaticPortraitProps) {
  return (
    <div className={`portrait ${still ? 'portrait--still' : ''}`}>
      <span className="portrait__aura" />
      <span className="portrait__rays" />
      <span className="portrait__floor" />
      <AnimatePresence initial={false} mode="sync">
        <motion.img
          key={`${character.id}-reflection`}
          className="portrait__img portrait__img--reflection"
          src={character.image}
          alt=""
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
      </AnimatePresence>
      <AnimatePresence initial={false} mode="sync">
        <motion.img
          key={character.id}
          className="portrait__img portrait__img--main"
          src={character.image}
          alt=""
          draggable={false}
          initial={{ opacity: 0, y: 12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.985 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
      </AnimatePresence>
      <span className="portrait__shade" />
    </div>
  );
}

type BoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
  onError: () => void;
};

class StageBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type CharacterStageProps = {
  character: Character;
  variant?: 'hero' | 'world';
  suspended?: boolean;
};

export function CharacterStage({ character, variant = 'hero', suspended = false }: CharacterStageProps) {
  const reduced = Boolean(useReducedMotion());
  const isCompact = useMediaQuery('(max-width: 767px), (pointer: coarse)');
  const [supported] = useState(detectWebGL);
  const [failed, setFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [ready, setReady] = useState(false);

  const handleReady = useCallback(() => setReady(true), []);
  const handleError = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setReady(false);
  }, []);

  const useFallback = !supported || failed || contextLost;
  const dpr: [number, number] = isCompact ? [1, 1.3] : [1, 1.75];
  const frameloop = suspended ? 'never' : reduced ? 'demand' : 'always';
  const glOptions = useMemo(
    () => ({ alpha: true, antialias: true, powerPreference: 'high-performance' as const }),
    [],
  );
  const camera = useMemo(() => ({ position: [0, 0.34, 6.25] as [number, number, number], fov: 34, near: 0.1, far: 40 }), []);

  return (
    <div className={`stage stage--${variant} ${ready && !useFallback ? 'is-ready' : ''}`} aria-hidden="true">
      {useFallback ? (
        <StaticPortrait character={character} still={reduced} />
      ) : (
        <StageBoundary fallback={<StaticPortrait character={character} still={reduced} />} onError={handleError}>
          <Canvas
            className="stage__canvas"
            dpr={dpr}
            frameloop={frameloop}
            gl={glOptions}
            camera={camera}
            style={{ pointerEvents: 'none' }}
            onCreated={({ gl }) => {
              const el = gl.domElement;
              el.addEventListener(
                'webglcontextlost',
                (event) => {
                  event.preventDefault();
                  handleContextLost();
                },
                false,
              );
            }}
          >
            <Suspense fallback={null}>
              <SceneContent character={character} variant={variant} reduced={reduced} onReady={handleReady} />
            </Suspense>
          </Canvas>
        </StageBoundary>
      )}

      {!useFallback && !ready && (
        <div className="stage__poster">
          <StaticPortrait character={character} still={reduced} />
        </div>
      )}
    </div>
  );
}
