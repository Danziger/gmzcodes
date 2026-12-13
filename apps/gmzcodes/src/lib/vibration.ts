const STORAGE_KEY = 'LS_VIBRATION_SERVICE_ENABLED';

export const vibrate = typeof navigator !== 'undefined' && navigator.vibrate
  ? navigator.vibrate.bind(navigator)
  : () => false;

type Listener = () => void;

class VibrationController {

  listeners = new Set<Listener>();

  enabled = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY) === 'true';

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  notify() {
    this.listeners.forEach((listener) => listener());
  }

  vibrate(pattern: VibratePattern) {
    if (this.enabled) vibrate(pattern);
  }

  enable() {
    localStorage.setItem(STORAGE_KEY, 'true');
    this.enabled = true;
    this.notify();
  }

  disable() {
    localStorage.setItem(STORAGE_KEY, 'false');
    this.enabled = false;
    vibrate(0);
    this.notify();
  }

}

export const VibrationService = new VibrationController();
