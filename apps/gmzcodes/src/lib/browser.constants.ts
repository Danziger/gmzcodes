const isBrowser = typeof window !== 'undefined';

const DocumentTouch = isBrowser
  ? (window as Window & { DocumentTouch?: new () => unknown }).DocumentTouch
  : undefined;

export const HAS_TOUCH = isBrowser && (
  navigator.maxTouchPoints > 0
  || 'ontouchstart' in window
  || (typeof DocumentTouch === 'function' && document instanceof DocumentTouch)
);

export const IS_DESKTOP = isBrowser && !navigator.userAgentData?.mobile;

export const HAS_CURSOR = (() => {
  if (!isBrowser) return false;

  try {
    return Boolean(IS_DESKTOP) && !window.matchMedia('(hover: none)').matches;
  } catch {
    return !HAS_TOUCH;
  }
})();
