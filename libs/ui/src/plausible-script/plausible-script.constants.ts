/** Origin for the site-specific Plausible tracker (`pa-….js`). */
export const PLAUSIBLE_SCRIPT_ORIGIN = 'https://plausible.io/js';

/** Queue stub plus `plausible.init()` from the current Plausible snippet. */
export const PLAUSIBLE_INIT_SCRIPT = 'window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()';
