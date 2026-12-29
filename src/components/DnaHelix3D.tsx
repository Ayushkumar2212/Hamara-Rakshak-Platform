import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface DnaHelix3DProps {
  className?: string;
  compact?: boolean;
}

export function DnaHelix3D({ className = '', compact = false }: DnaHelix3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, compact ? 11.4 : 10.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Luxury multi-point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8dadc, 1.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.75);
    keyLight.position.set(6, 8, 9);
    scene.add(keyLight);

    const burgundyRim = new THREE.DirectionalLight(0x8f1622, 1.8);
    burgundyRim.position.set(-7, -2, -5);
    scene.add(burgundyRim);

    const topAccent = new THREE.DirectionalLight(0xfee2e2, 1.15);
    topAccent.position.set(-4, 7, 5);
    scene.add(topAccent);

    const crimsonBounce = new THREE.PointLight(0xdc2626, 2.2, 14, 2);
    crimsonBounce.position.set(2.5, -2.5, 4);
    scene.add(crimsonBounce);

    // Optical glass & ceramic PBR materials
    const rubyGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      metalness: 0.06,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.42,
      thickness: 0.9,
      ior: 1.54,
      attenuationColor: new THREE.Color(0x6b0f1a),
      attenuationDistance: 1.2,
      reflectivity: 1.0,
    });

    const pearlGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfcfbfa,
      metalness: 0.04,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      transmission: isSoftwareGl ? 0 : 0.22,
      thickness: 0.6,
      ior: 1.48,
      reflectivity: 0.95,
    });

    const burgundyCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x6b0f1a,
      emissive: 0x3f060e,
      emissiveIntensity: 0.4,
      metalness: 0.35,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const brushedTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0xe2dfdd,
      metalness: 0.94,
      roughness: 0.22,
    });

    const crimsonCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      metalness: 0.08,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    const dnaGroup = new THREE.Group();
    dnaGroup.rotation.z = 0.28;
    dnaGroup.rotation.x = 0.08;
    scene.add(dnaGroup);

    const radius = 1.48;
    const totalHeight = 8.0;
    const turns = 1.95;
    const curveSamples = 160;

    const strandAPoints: THREE.Vector3[] = [];
    const strandBPoints: THREE.Vector3[] = [];

    for (let i = 0; i <= curveSamples; i++) {
      const t = i / curveSamples;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * totalHeight;
      strandAPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
      strandBPoints.push(
        new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius),
      );
    }

    const curveA = new THREE.CatmullRomCurve3(strandAPoints);
    const curveB = new THREE.CatmullRomCurve3(strandBPoints);

    const tubeAGeo = new THREE.TubeGeometry(curveA, 140, 0.132, 18, false);
    const tubeBGeo = new THREE.TubeGeometry(curveB, 140, 0.132, 18, false);

    // Inner gleaming filament inside each optical strand
    const innerAGeo = new THREE.TubeGeometry(curveA, 120, 0.042, 10, false);
    const innerBGeo = new THREE.TubeGeometry(curveB, 120, 0.042, 10, false);

    dnaGroup.add(
      new THREE.Mesh(tubeAGeo, rubyGlassMat),
      new THREE.Mesh(tubeBGeo, pearlGlassMat),
      new THREE.Mesh(innerAGeo, burgundyCoreMat),
      new THREE.Mesh(innerBGeo, brushedTitaniumMat),
    );

    // Composite base-pair rungs with titanium collars & crystal joints
    const rungCount = 26;
    const sphereGeo = new THREE.SphereGeometry(0.185, 20, 20);
    const halfRodGeo = new THREE.CylinderGeometry(0.056, 0.056, 1, 14);
    const collarGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.15, 16);
    const jointGeo = new THREE.SphereGeometry(0.1, 16, 16);

    const upVec = new THREE.Vector3(0, 1, 0);
    const _dir = new THREE.Vector3();
    const _mid = new THREE.Vector3();
    const _q = new THREE.Quaternion();

    for (let i = 1; i < rungCount; i++) {
      const t = i / rungCount;
      const pA = curveA.getPointAt(t);
      const pB = curveB.getPointAt(t);

      const nodeA = new THREE.Mesh(sphereGeo, i % 2 === 0 ? burgundyCoreMat : brushedTitaniumMat);
      nodeA.position.copy(pA);
      dnaGroup.add(nodeA);

      const nodeB = new THREE.Mesh(sphereGeo, i % 2 === 0 ? pearlGlassMat : crimsonCrystalMat);
      nodeB.position.copy(pB);
      dnaGroup.add(nodeB);

      _dir.subVectors(pB, pA);
      const len = _dir.length();
      _dir.normalize();
      _q.setFromUnitVectors(upVec, _dir);

      const halfLen = len * 0.45;
      const partA = new THREE.Mesh(halfRodGeo, i % 3 === 0 ? rubyGlassMat : crimsonCrystalMat);
      partA.scale.set(1, halfLen, 1);
      partA.quaternion.copy(_q);
      partA.position.copy(pA).addScaledVector(_dir, len * 0.25);
      dnaGroup.add(partA);

      const partB = new THREE.Mesh(halfRodGeo, pearlGlassMat);
      partB.scale.set(1, halfLen, 1);
      partB.quaternion.copy(_q);
      partB.position.copy(pA).addScaledVector(_dir, len * 0.75);
      dnaGroup.add(partB);

      _mid.copy(pA).addScaledVector(_dir, len * 0.5);
      const collar = new THREE.Mesh(collarGeo, brushedTitaniumMat);
      collar.quaternion.copy(_q);
      collar.position.copy(_mid);
      dnaGroup.add(collar);

      const joint = new THREE.Mesh(jointGeo, burgundyCoreMat);
      joint.position.copy(_mid);
      dnaGroup.add(joint);
    }

    // Floating medical micro-particles (instanced)
    const particleCount = 60;
    const pGeo = new THREE.SphereGeometry(0.052, 10, 10);
    const pMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.15,
      clearcoat: 1.0,
    });
    const instancedParticles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    const _mat = new THREE.Matrix4();
    const _pos = new THREE.Vector3();
    const _scale = new THREE.Vector3();
    const _rot = new THREE.Quaternion();
    const _tint = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      const ang = (i / particleCount) * Math.PI * 2 * 3.7;
      const dist = 2.35 + ((i * 73) % 100) / 48;
      const y = (i / particleCount - 0.5) * 9.4;
      const s = 0.5 + ((i * 41) % 100) / 110;
      _pos.set(Math.cos(ang) * dist, y, Math.sin(ang) * dist);
      _scale.set(s, s, s);
      _mat.compose(_pos, _rot, _scale);
      instancedParticles.setMatrixAt(i, _mat);
      _tint.setHex(i % 4 === 0 ? 0xb91c1c : i % 4 === 1 ? 0x6b0f1a : i % 4 === 2 ? 0xe5e0df : 0xdc2626);
      instancedParticles.setColorAt(i, _tint);
    }
    instancedParticles.computeBoundingSphere();
    scene.add(instancedParticles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Drag + subtle cursor parallax
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0;
    let targetRotX = 0.08;
    let currentRotY = 0;
    let currentRotX = 0.08;
    let parallaxX = 0;
    let parallaxY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        parallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.45;
        parallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
      }
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.009;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -0.48, 0.58);
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const canvas = renderer.domElement;
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    let hidden = document.hidden;
    const onVisibility = () => {
      hidden = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = () => {
      if (disposed) return;
      if (hidden) {
        frameId = window.setTimeout(tick, 350);
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!dragging && !prefersReduced) {
        targetRotY += dt * 0.38;
      }
      currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 5.2, dt);
      currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 5.2, dt);

      dnaGroup.rotation.y = currentRotY;
      dnaGroup.rotation.x = currentRotX;
      dnaGroup.position.y = prefersReduced ? 0 : Math.sin(elapsed * 0.85) * 0.16;

      if (!prefersReduced) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, parallaxX, 3.0, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.25 - parallaxY, 3.0, dt);
        camera.lookAt(0, 0, 0);
      }

      instancedParticles.rotation.y = -elapsed * 0.07;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      tubeAGeo.dispose();
      tubeBGeo.dispose();
      innerAGeo.dispose();
      innerBGeo.dispose();
      sphereGeo.dispose();
      halfRodGeo.dispose();
      collarGeo.dispose();
      jointGeo.dispose();
      pGeo.dispose();
      rubyGlassMat.dispose();
      pearlGlassMat.dispose();
      burgundyCoreMat.dispose();
      brushedTitaniumMat.dispose();
      crimsonCrystalMat.dispose();
      pMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [compact]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${className}`}
      aria-label="Photorealistic animated 3D DNA double helix — drag to rotate"
    />
  );
}
