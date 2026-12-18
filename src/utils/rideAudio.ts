import type { ExperienceRideId } from '../components/RideExperienceModal';

export interface RideAudioHandle {
  stop: () => void;
}

/**
 * Lightweight zero-asset Web Audio API synthesizer for optional ride ambience.
 * Always started explicitly by user gesture (muted by default).
 */
export function startRideAmbience(rideId: ExperienceRideId): RideAudioHandle {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return { stop: () => {} };
  }

  let ctx: AudioContext;
  try {
    ctx = new AudioCtx();
  } catch {
    return { stop: () => {} };
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.4);
  master.connect(ctx.destination);

  const timers: number[] = [];

  // Filtered pink/white noise generator for breeze / coaster rush / snow wind
  const bufferSize = ctx.sampleRate * 2;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = rideId === 'snow-world' ? 3.2 : 1.4;
  filter.frequency.value =
    rideId === 'coaster' || rideId === 'spin-racer'
      ? 420
      : rideId === 'snow-world'
        ? 900
        : rideId === 'drop-tower' || rideId === 'pirate-ship'
          ? 340
          : 260;

  const noiseGain = ctx.createGain();
  noiseGain.gain.value =
    rideId === 'grand-carousel' || rideId === 'space-bumpers' ? 0.12 : 0.42;

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start();

  // Ride-specific melodic / mechanical accents
  if (rideId === 'grand-carousel' || rideId === 'ferris-wheel') {
    // Gentle twilight waltz chime notes
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25];
    let step = 0;
    const chimeId = window.setInterval(() => {
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[step % notes.length];
      step += 1;
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 0.7);
    }, 850);
    timers.push(chimeId);
  } else if (rideId === 'byb-express' || rideId === 'loop-express') {
    // Rhythmic soft track chug
    const chugId = window.setInterval(() => {
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.14);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }, 420);
    timers.push(chugId);
  } else if (rideId === 'space-bumpers') {
    // Subtle retro neon synth pulse
    const pulseId = window.setInterval(() => {
      if (ctx.state !== 'running') return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 + Math.random() * 140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.15);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    }, 900);
    timers.push(pulseId);
  }

  return {
    stop: () => {
      timers.forEach((id) => window.clearInterval(id));
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
        window.setTimeout(() => {
          try {
            noise.stop();
            ctx.close();
          } catch {
            // Ignore already-closed audio context
          }
        }, 120);
      } catch {
        // Ignore cleanup errors
      }
    },
  };
}
