const STORAGE_KEY = 'LS_VIBRATION_SERVICE_ENABLED';

export const vibrate = typeof navigator !== 'undefined' && navigator.vibrate
  ? navigator.vibrate.bind(navigator)
  : () => false;

class VibrationController {
  enabled = typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY) === 'true';

  vibrate(pattern: VibratePattern) {
    if (this.enabled) vibrate(pattern);
  }

  enable() {
    localStorage.setItem(STORAGE_KEY, 'true');
    this.enabled = true;
  }

  disable() {
    localStorage.setItem(STORAGE_KEY, 'false');
    this.enabled = false;
    vibrate(0);
  }
}

export const VibrationService = new VibrationController();
