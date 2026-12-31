import { useState } from 'react';
import { useScramble } from 'use-scramble';

import type { ScrambleTextProps } from './scramble-text.types';

/** Lower case only. It is closest in width to the copy, so lines barely rewrap. */
const LETTERS: [number, number] = [97, 122];

/** Text that scrambles into its next value. Hide it from assistive tech, and give them the plain copy. */
export function ScrambleText({ className, text, charactersPerFrame }: ScrambleTextProps) {
  // The hook owns the node after mount. React only renders the first text, for the static page.
  const [initialText] = useState(text);
  const { ref } = useScramble({
    text,
    playOnMount: false,
    step: charactersPerFrame,
    scramble: 5,
    seed: 2,
    range: LETTERS,
    overdrive: false,
  });

  return <p ref={ref} className={className}>{initialText}</p>;
}
