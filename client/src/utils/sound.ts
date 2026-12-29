// Sintetizador leve via Web Audio API (100% offline, sem arquivos MP3 externos)

let soundEnabled = true;

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(value: boolean): void {
  soundEnabled = value;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delaySec = 0,
): void {
  if (!soundEnabled || typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delaySec);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delaySec);
    gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + delaySec + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delaySec + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delaySec);
    osc.stop(ctx.currentTime + delaySec + durationSec + 0.02);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, (delaySec + durationSec + 0.1) * 1000);
  } catch {
    // Ignora caso autoplay esteja bloqueado antes da interação
  }
}

export const hudSound = {
  click() {
    playTone(720, 0.055, 'sine', 0.035);
  },
  success() {
    playTone(523.25, 0.09, 'triangle', 0.05, 0);
    playTone(659.25, 0.09, 'triangle', 0.05, 0.08);
    playTone(783.99, 0.14, 'triangle', 0.055, 0.16);
  },
  emergency() {
    playTone(580, 0.14, 'sawtooth', 0.045, 0);
    playTone(420, 0.16, 'sawtooth', 0.045, 0.16);
    playTone(580, 0.14, 'sawtooth', 0.045, 0.34);
  },
  codeGreen() {
    playTone(145, 0.25, 'sawtooth', 0.075, 0);
    playTone(110, 0.35, 'sawtooth', 0.08, 0.22);
    playTone(92, 0.4, 'square', 0.06, 0.48);
  },
  bugle() {
    playTone(440, 0.08, 'square', 0.04, 0);
    playTone(440, 0.08, 'square', 0.04, 0.1);
    playTone(587.33, 0.22, 'square', 0.05, 0.2);
  },
  calm() {
    playTone(392, 0.18, 'sine', 0.04, 0);
    playTone(329.63, 0.26, 'sine', 0.035, 0.15);
  },
};
