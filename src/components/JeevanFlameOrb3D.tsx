import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectDeviceProfile } from '../lib/devicePerf';

export type FlameOrbState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'executing'
  | 'success'
  | 'error';

interface JeevanFlameOrb3DProps {
  state: FlameOrbState;
  audioLevel?: number;
  size?: number;
}

const FLAME_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform float uEnergy;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec3 displaced = position;
    float wave = sin(position.y * 5.0 - uTime * 3.0 + position.x * 3.5) * 0.045
               + cos(position.z * 4.5 + uTime * 2.4) * 0.032;
    displaced += normal * wave * (0.55 + uEnergy * 1.15);
    vPos = displaced;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FLAME_FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  uniform float uTime;
  uniform float uEnergy;
  uniform vec3 uColorCore;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec3(0.0, -uTime * 0.55, 0.0);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 flow = vPos * 2.2 + vec3(sin(uTime * 0.7) * 0.35, -uTime * (0.95 + uEnergy * 0.7), cos(uTime * 0.5) * 0.35);
    float n = fbm(flow);
    float heightFactor = smoothstep(-0.85, 0.75, vPos.y);
    float flame = clamp(n * 1.18 + (1.0 - heightFactor) * 0.25 + uEnergy * 0.18, 0.0, 1.0);

    float ndv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.4);

    vec3 col = mix(uColorOuter, uColorMid, smoothstep(0.22, 0.62, flame));
    col = mix(col, uColorCore, smoothstep(0.58, 0.92, flame * (0.65 + ndv * 0.5)));
    // Pearl-white rim reflection
    col += vec3(1.0, 0.96, 0.95) * fresnel * (0.55 + uEnergy * 0.3);

    float alpha = 0.88 + fresnel * 0.12;
    gl_FragColor = vec4(col, alpha);
  }
`;

function getStateColors(state: FlameOrbState): { core: string; mid: string; outer: string; speed: number; energy: number } {
  switch (state) {
    case 'listening':
      return { core: '#fff5f5', mid: '#ef4444', outer: '#7f1220', speed: 1.85, energy: 0.92 };
    case 'thinking':
      return { core: '#ffffff', mid: '#dc2626', outer: '#580a16', speed: 2.3, energy: 0.65 };
    case 'speaking':
      return { core: '#fff9f5', mid: '#e11d48', outer: '#881337', speed: 2.0, energy: 0.95 };
    case 'executing':
      return { core: '#ffffff', mid: '#b91c1c', outer: '#4a0b15', speed: 2.6, energy: 0.78 };
    case 'success':
      return { core: '#ffffff', mid: '#fca5a5', outer: '#991b1b', speed: 1.35, energy: 0.55 };
    case 'error':
      return { core: '#fde8e8', mid: '#9f1239', outer: '#450a0a', speed: 0.75, energy: 0.3 };
    default:
      return { core: '#fff3f1', mid: '#dc2626', outer: '#6b0f1a', speed: 0.9, energy: 0.25 };
  }
}

/**
 * Lightweight SVG/CSS living flame orb fallback for low-memory Android devices,
 * software WebGL, or prefers-reduced-motion.
 */
function LiteFlameOrb({ state, size }: { state: FlameOrbState; size: number }) {
  return (
    <span
      className={`flame-orb-lite flame-state-${state}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className="flame-orb-lite-ring" />
      <span className="flame-orb-lite-ring-outer" />
      <svg viewBox="0 0 64 64" className="w-[58%] h-[58%] relative z-10 drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]">
        <defs>
          <linearGradient id="liteFlameGrad" x1="32" y1="10" x2="32" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#fee2e2" />
            <stop offset="100%" stopColor="#f87171" />
          </linearGradient>
        </defs>
        <path
          d="M32 9C32 9 48 24 48 39C48 48.5 41 55 32 55C23 55 16 48.5 16 39C16 31.5 20.2 25.5 24.8 21.2C24.2 26 27 29.2 29.6 29.2C28.4 21.5 32 9 32 9Z"
          fill="url(#liteFlameGrad)"
        />
        <path
          d="M32 27C32 27 39 34 39 41C39 45.2 35.9 48 32 48C28.1 48 25 45.2 25 41C25 36.8 28.5 32 32 27Z"
          fill="#ffffff"
          fillOpacity="0.92"
        />
      </svg>
    </span>
  );
}

export function JeevanFlameOrb3D({ state, audioLevel = 0, size = 68 }: JeevanFlameOrb3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<FlameOrbState>(state);
  const audioRef = useRef<number>(audioLevel);
  const [useLite, setUseLite] = useState(false);

  const profile = useMemo(() => detectDeviceProfile(), []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    audioRef.current = audioLevel;
  }, [audioLevel]);

  useEffect(() => {
    if (profile.tier === 'lite') {
      setUseLite(true);
      return;
    }

    const host = containerRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setUseLite(true);
      return;
    }

    renderer.setPixelRatio(profile.dpr);
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      setUseLite(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
    camera.position.set(0, 0, 3.6);

    // Core fluid plasma / flame sphere
    const uniforms = {
      uTime: { value: 0 },
      uEnergy: { value: 0.25 },
      uColorCore: { value: new THREE.Color('#fff3f1') },
      uColorMid: { value: new THREE.Color('#dc2626') },
      uColorOuter: { value: new THREE.Color('#6b0f1a') },
    };

    const flameGeo = new THREE.SphereGeometry(0.84, 36, 36);
    const flameMat = new THREE.ShaderMaterial({
      vertexShader: FLAME_VERTEX,
      fragmentShader: FLAME_FRAGMENT,
      uniforms,
      transparent: true,
    });
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    scene.add(flameMesh);

    // Inner bright teardrop flame core
    const innerGeo = new THREE.OctahedronGeometry(0.42, 3);
    innerGeo.scale(0.85, 1.25, 0.85);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xfff8f6,
      transparent: true,
      opacity: 0.72,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerCore);

    // Outer translucent spherical glass shell
    const glassGeo = new THREE.SphereGeometry(1.06, 32, 32);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false,
    });
    const glassShell = new THREE.Mesh(glassGeo, glassMat);
    scene.add(glassShell);

    // Rotating translucent energy rings
    const ringGeo1 = new THREE.TorusGeometry(1.18, 0.025, 10, 48);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xfecaca,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    scene.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(1.24, 0.018, 10, 48);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.28;
    ring2.rotation.x = -Math.PI * 0.24;
    scene.add(ring2);

    // Soft floating flame particles
    let particles: THREE.Points | null = null;
    let pGeo: THREE.BufferGeometry | null = null;
    let pMat: THREE.PointsMaterial | null = null;
    if (profile.particleCount > 0) {
      const positions = new Float32Array(profile.particleCount * 3);
      for (let i = 0; i < profile.particleCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 1.16 + Math.random() * 0.32;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      pMat = new THREE.PointsMaterial({
        color: 0xffe4e6,
        size: 0.065,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);
    }

    // Studio key & rim lights for glass clearcoat
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(2.5, 3, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff4d6d, 1.8, 8);
    rimLight.position.set(-2.5, -1.5, 2);
    scene.add(rimLight);

    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    let rafId = 0;
    let lastTime = performance.now();
    let simTime = 0;
    let smoothEnergy = 0.25;
    let paused = document.hidden;

    const targetCore = new THREE.Color();
    const targetMid = new THREE.Color();
    const targetOuter = new THREE.Color();

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (paused) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = stateRef.current;
      const cfg = getStateColors(st);
      const reactive = st === 'listening' || st === 'speaking' ? Math.min(1, audioRef.current * 1.4) : 0;
      const desiredEnergy = Math.min(1.2, cfg.energy + reactive * 0.45);
      smoothEnergy += (desiredEnergy - smoothEnergy) * Math.min(1, dt * 8);

      simTime += dt * (cfg.speed + reactive * 0.9);
      uniforms.uTime.value = simTime;
      uniforms.uEnergy.value = smoothEnergy;

      targetCore.set(cfg.core);
      targetMid.set(cfg.mid);
      targetOuter.set(cfg.outer);
      uniforms.uColorCore.value.lerp(targetCore, dt * 5);
      uniforms.uColorMid.value.lerp(targetMid, dt * 5);
      uniforms.uColorOuter.value.lerp(targetOuter, dt * 5);

      const breathe = 1 + Math.sin(simTime * 1.8) * 0.045 + reactive * 0.1;
      flameMesh.scale.setScalar(breathe);
      flameMesh.rotation.y += dt * (0.45 + smoothEnergy * 0.65);

      innerCore.scale.set(0.85 * breathe, 1.25 * (breathe + reactive * 0.08), 0.85 * breathe);
      innerCore.rotation.y -= dt * 0.9;
      innerMat.opacity = 0.52 + Math.sin(simTime * 3.1) * 0.18 + reactive * 0.2;

      const ringSpeed = st === 'executing' || st === 'thinking' ? 2.4 : st === 'listening' ? 1.5 : 0.6;
      ring1.rotation.z += dt * ringSpeed;
      ring1.rotation.x = Math.PI * 0.36 + Math.sin(simTime * 0.8) * 0.14;
      ring2.rotation.y -= dt * (ringSpeed * 0.85);
      ring2.rotation.z += dt * 0.35;

      const ringExpand = 1 + (st === 'listening' || st === 'speaking' ? reactive * 0.12 + 0.05 : st === 'success' ? 0.08 : 0);
      ring1.scale.setScalar(ringExpand);
      ring2.scale.setScalar(ringExpand);

      if (particles) {
        particles.rotation.y += dt * (0.35 + smoothEnergy * 0.7);
        particles.rotation.x = Math.sin(simTime * 0.5) * 0.2;
      }

      glassShell.rotation.y -= dt * 0.18;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      flameGeo.dispose();
      flameMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      pGeo?.dispose();
      pMat?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [profile, size]);

  if (useLite) {
    return <LiteFlameOrb state={state} size={size} />;
  }

  return (
    <span
      ref={containerRef}
      className="block rounded-full overflow-hidden pointer-events-none select-none"
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}
