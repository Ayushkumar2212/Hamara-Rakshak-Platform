export type PerfTier = 'high' | 'balanced' | 'lite';

export interface DeviceProfile {
  tier: PerfTier;
  dpr: number;
  particleCount: number;
  prefersReducedMotion: boolean;
  isSoftwareWebGL: boolean;
  saveData: boolean;
  isMobile: boolean;
}

export function detectDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'balanced',
      dpr: 1,
      particleCount: 24,
      prefersReducedMotion: false,
      isSoftwareWebGL: false,
      saveData: false,
      isMobile: false,
    };
  }

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 4;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet = nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g';
  const isMobile = /android|iphone|ipad|ipod/i.test(navigator.userAgent);

  let isSoftwareWebGL = false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      isSoftwareWebGL = true;
    } else {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
        if (/swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer)) {
          isSoftwareWebGL = true;
        }
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    isSoftwareWebGL = true;
  }

  let tier: PerfTier = 'high';
  if (prefersReducedMotion || isSoftwareWebGL || saveData || slowNet || memory <= 2 || cores <= 2) {
    tier = 'lite';
  } else if (isMobile || memory <= 4 || cores <= 4) {
    tier = 'balanced';
  }

  const rawDpr = window.devicePixelRatio || 1;
  const dpr = tier === 'lite' ? 1 : tier === 'balanced' ? Math.min(rawDpr, 1.5) : Math.min(rawDpr, 2);
  const particleCount = tier === 'lite' ? 0 : tier === 'balanced' ? 18 : 34;

  return {
    tier,
    dpr,
    particleCount,
    prefersReducedMotion,
    isSoftwareWebGL,
    saveData,
    isMobile,
  };
}
