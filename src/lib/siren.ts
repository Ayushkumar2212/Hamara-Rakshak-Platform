// Continuous Web Audio API Emergency Siren (1-minute alternating high/low danger tone)

let sirenCtx: AudioContext | null = null;
let sirenOsc: OscillatorNode | null = null;
let sirenOsc2: OscillatorNode | null = null;
let sirenGain: GainNode | null = null;
let sirenSweepTimer: number | null = null;
let sirenVibrateTimer: number | null = null;
let sirenActive = false;

export function startEmergencySiren(): boolean {
  stopEmergencySiren();
  if (typeof window === 'undefined') return false;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.12);
    gain.connect(ctx.destination);

    // Primary piercing siren oscillator
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(840, ctx.currentTime);

    // Secondary harmonic layer for fuller emergency horn sound
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1680, ctx.currentTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.22, ctx.currentTime);

    osc.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);

    osc.start();
    osc2.start();

    sirenCtx = ctx;
    sirenOsc = osc;
    sirenOsc2 = osc2;
    sirenGain = gain;
    sirenActive = true;

    let goingHigh = true;
    const sweep = () => {
      if (!sirenActive || !sirenCtx || !sirenOsc || !sirenOsc2) return;
      const now = sirenCtx.currentTime;
      const target1 = goingHigh ? 1560 : 780;
      const target2 = goingHigh ? 2340 : 1170;
      sirenOsc.frequency.cancelScheduledValues(now);
      sirenOsc.frequency.setValueAtTime(sirenOsc.frequency.value, now);
      sirenOsc.frequency.linearRampToValueAtTime(target1, now + 0.58);

      sirenOsc2.frequency.cancelScheduledValues(now);
      sirenOsc2.frequency.setValueAtTime(sirenOsc2.frequency.value, now);
      sirenOsc2.frequency.linearRampToValueAtTime(target2, now + 0.58);
      goingHigh = !goingHigh;
    };

    sweep();
    sirenSweepTimer = window.setInterval(sweep, 620);

    // Optional tactile vibration pulse on supported Android phones
    if ('vibrate' in navigator) {
      const buzz = () => {
        try {
          navigator.vibrate([450, 200, 450, 200]);
        } catch {
          // ignore
        }
      };
      buzz();
      sirenVibrateTimer = window.setInterval(buzz, 1500);
    }

    return true;
  } catch {
    return false;
  }
}

export function stopEmergencySiren(): void {
  sirenActive = false;

  if (sirenSweepTimer !== null) {
    window.clearInterval(sirenSweepTimer);
    sirenSweepTimer = null;
  }
  if (sirenVibrateTimer !== null) {
    window.clearInterval(sirenVibrateTimer);
    sirenVibrateTimer = null;
  }

  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  } catch {
    // ignore
  }

  try {
    if (sirenGain && sirenCtx) {
      const now = sirenCtx.currentTime;
      sirenGain.gain.cancelScheduledValues(now);
      sirenGain.gain.setValueAtTime(Math.max(0.001, sirenGain.gain.value), now);
      sirenGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
    }
  } catch {
    // ignore
  }

  const osc1 = sirenOsc;
  const osc2 = sirenOsc2;
  const ctx = sirenCtx;
  sirenOsc = null;
  sirenOsc2 = null;
  sirenGain = null;
  sirenCtx = null;

  window.setTimeout(() => {
    try {
      osc1?.stop();
    } catch {
      // ignore
    }
    try {
      osc2?.stop();
    } catch {
      // ignore
    }
    try {
      void ctx?.close();
    } catch {
      // ignore
    }
  }, 120);
}
