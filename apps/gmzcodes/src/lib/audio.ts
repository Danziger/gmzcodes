const STORAGE_KEY = 'LS_AUDIO_SERVICE_ENABLED';

function storedEnabled() {
  if (typeof window === 'undefined') return false;

  return localStorage.getItem(STORAGE_KEY) === 'true';
}

class AudioController {
  context: AudioContext | null = null;

  currentOscillator: OscillatorNode | null = null;

  currentFrequency: number | null = null;

  enabled = storedEnabled();

  resetOscillator = true;

  createCurrentOscillator(frequency = 100) {
    const context = this.context ?? new window.AudioContext();

    this.context = context;

    if (this.currentOscillator) this.currentOscillator.disconnect();

    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = 'triangle';
    this.currentFrequency = frequency;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.025 * 3;
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(0);
    this.currentOscillator = oscillator;

    return oscillator;
  }

  playFreq(frequency: number) {
    if (!this.enabled) return;

    if (this.resetOscillator || !this.currentOscillator) {
      this.createCurrentOscillator(frequency);
    } else if (this.currentFrequency !== frequency) {
      this.currentFrequency = frequency;
      this.currentOscillator.frequency.value = frequency;
    }
  }

  resume() {
    if (!this.enabled || !this.context) return;

    void this.context.resume();
  }

  stop() {
    if (this.currentOscillator) this.currentOscillator.disconnect();
  }

  enable() {
    localStorage.setItem(STORAGE_KEY, 'true');
    this.enabled = true;
  }

  disable() {
    localStorage.setItem(STORAGE_KEY, 'false');
    this.enabled = false;

    if (this.currentOscillator) this.currentOscillator.disconnect();
  }
}

export const AudioService = new AudioController();
