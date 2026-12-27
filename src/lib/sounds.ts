let ctx: AudioContext | null = null;

/** المتصفحات تمنع الصوت قبل أول لمسة من المستخدم */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* لا يوجد دعم للصوت */ }
}

function tone(freq: number, start: number, length: number, type: OscillatorType = 'sine', volume = 0.25) {
  if (!ctx || ctx.state !== 'running') return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

export const sounds = {
  buzz() { tone(880, 0, 0.5, 'square'); tone(1318, 0, 0.5, 'sawtooth', 0.18); },
  correct() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.4, 'triangle', 0.35)); },
  wrong() { tone(220, 0, 0.35, 'sawtooth'); tone(147, 0.3, 0.6, 'sawtooth'); },
  tick() { tone(1200, 0, 0.07, 'square', 0.2); },
};
