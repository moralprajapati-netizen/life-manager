export function playTempleBellChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const partials = [
      { freq: 528, gain: 0.25, decay: 1.8 },
      { freq: 1056, gain: 0.14, decay: 1.4 },
      { freq: 1584, gain: 0.08, decay: 1.0 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      gainNode.gain.setValueAtTime(p.gain, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay);
    });
  } catch {
    // AudioContext blocked or unsupported
  }
}
