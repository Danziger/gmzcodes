import { PLAUSIBLE_INIT_SCRIPT, PLAUSIBLE_SCRIPT_ORIGIN } from './plausible-script.constants';
import type { PlausibleScriptProps } from './plausible-script.types';

export function PlausibleScript({ scriptId }: PlausibleScriptProps) {
  return (
    <>
      <script async src={`${ PLAUSIBLE_SCRIPT_ORIGIN }/${ scriptId }.js`} />
      <script dangerouslySetInnerHTML={{ __html: PLAUSIBLE_INIT_SCRIPT }} />
    </>
  );
}
