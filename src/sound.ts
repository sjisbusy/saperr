let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  return audioCtx;
}

export function isMuted(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem('minesweeper_muted') === 'true';
}

export function toggleMute(): boolean {
  const muted = !isMuted();
  localStorage.setItem('minesweeper_muted', String(muted));
  return muted;
}

export function setMuted(muted: boolean): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem('minesweeper_muted', String(muted));
}

function playTone(
  frequency: number,
  type: OscillatorType,
  duration: number,
  volume: number = 0.1,
) {
  if (isMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (error) {
    console.warn('Не удалось воспроизвести звук:', error);
  }
}

export function playClickSound() {
  playTone(545, 'sine', 0.075, 0.1);
}

export function playFlagSound() {
  playTone(711, 'triangle', 0.095, 0.09);
}

export function playExplosionSound() {
  playTone(66, 'sawtooth', 0.75, 0.15);
}

export function playWinSound() {
  playTone(523, 'sine', 0.12, 0.15);
  setTimeout(() => playTone(659, 'sine', 0.12, 0.15), 90);
  setTimeout(() => playTone(784, 'sine', 0.12, 0.15), 180);
  setTimeout(() => playTone(1046.5, 'sine', 0.35, 0.16), 270);
}

export function playRevealAreaSound() {
  if (isMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(333, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(777, ctx.currentTime + 0.65);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch (error) {
    console.warn('Не удалось воспроизвести звук:', error);
  }
}

export function playButtonSound() {
  playTone(620, 'triangle', 0.055, 0.175);
}

export function playConfirmLossSound() {
  playTone(220, 'triangle', 0.08, 0.2);
  setTimeout(() => playTone(165, 'triangle', 0.14, 0.2), 70);
}
