// WebAudio sounds: a whiff, a hit thud, a block clink and the KO bell.
// Each is a short oscillator or noise burst, distinct by pitch and shape.
// Audio starts only after a key press (browsers need a gesture); when it
// cannot start, the game plays on silently.
export function createAudio() {
  const audio = { ctx: null, muted: false, unlocked: false };

  function ensure() {
    if (audio.ctx) return audio.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audio.ctx = new AC();
    } catch {
      return null;
    }
    return audio.ctx;
  }

  function unlock() {
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    audio.unlocked = true;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (audio.muted) return;
    const ctx = ensure();
    if (!ctx || !audio.unlocked) return;
    try {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      g.gain.setValueAtTime(gain, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {
      // Sound is garnish: a failed blip never stops the fight.
    }
  }

  function noise(dur, gain, freq) {
    if (audio.muted) return;
    const ctx = ensure();
    if (!ctx || !audio.unlocked) return;
    try {
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start();
    } catch {
      // Sound is garnish: a failed blip never stops the fight.
    }
  }

  return {
    unlock,
    toggleMute() {
      audio.muted = !audio.muted;
      return audio.muted;
    },
    whiff() { noise(0.08, 0.25, 900); },
    hit(heavy) {
      tone(heavy ? 110 : 160, 0.12, 'square', 0.3, 55);
      noise(0.06, 0.3, 500);
    },
    block() {
      tone(1240, 0.09, 'triangle', 0.25, 880);
      tone(1860, 0.06, 'sine', 0.15);
    },
    throwSound() { tone(320, 0.15, 'sawtooth', 0.25, 90); },
    ko() {
      tone(660, 0.5, 'sine', 0.3);
      tone(990, 0.5, 'sine', 0.2);
      setTimeout(() => tone(660, 0.6, 'sine', 0.3), 180);
    },
    round() { tone(520, 0.1, 'square', 0.2); tone(780, 0.14, 'square', 0.2); },
  };
}
