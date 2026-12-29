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
 * @returns Removes the listeners and the `focusActive` class.
 */
export function installFocusActive(): () => void;
