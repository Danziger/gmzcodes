/**
 * Toggle `focusActive` on `<body>` so CSS can show rings for keyboard focus
 * and hide them after a pointer click.
 *
 * Tab adds the class. Escape, mousedown, and touchstart remove it.
 * The reset hides `:focus` outlines, so call this on every page that loads it.
 *
 * @example
 *   const uninstall = installFocusActive();
 *   uninstall();
 *
 * @returns {() => void} Removes the listeners and the `focusActive` class.
 */
export function installFocusActive() {
  let focusActive = false;

  function disableFocus() {
    focusActive = false;
    document.body.classList.remove('focusActive');
  }

  function onKeyDown(event) {
    if (event.key === 'Tab' && !focusActive) {
      focusActive = true;
      document.body.classList.add('focusActive');
    } else if (event.key === 'Escape' && focusActive) {
      disableFocus();
    }
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('mousedown', disableFocus);
  document.addEventListener('touchstart', disableFocus);

  return function uninstallFocusActive() {
    disableFocus();
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('mousedown', disableFocus);
    document.removeEventListener('touchstart', disableFocus);
  };
}
