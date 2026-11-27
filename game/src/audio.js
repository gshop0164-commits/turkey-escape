// All sound is synthesized with the Web Audio API: short oscillator blips and
// noise bursts, no audio files, nothing fetched. Muted until the first input,
// because browsers only let sound start after a gesture.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function noise(dur, vol) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.buffer = buf;
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  return {
    unlock() { const ctx = ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(280, 0.16, 'square', 0.06, 620); },
    slide() { noise(0.14, 0.05); },
    corn() { tone(880, 0.09, 'sine', 0.09, 1320); },
    pumpkin() { tone(523, 0.12, 'sine', 0.1, 784); tone(784, 0.16, 'sine', 0.08, 1046); },
    feather() { tone(659, 0.1, 'triangle', 0.1, 988); tone(988, 0.14, 'triangle', 0.09, 1318); },
    hit() { noise(0.25, 0.16); tone(160, 0.3, 'sawtooth', 0.1, 70); },
    bark() { tone(220, 0.08, 'sawtooth', 0.09, 140); tone(180, 0.1, 'sawtooth', 0.08, 110); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.1), i * 130)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sawtooth', 0.08), i * 160)); },
    click() { tone(660, 0.06, 'sine', 0.07); },
  };
}
