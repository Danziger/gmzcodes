'use client';

import { useLayoutEffect, useRef, useState } from 'react';

import type { NavCollapseState } from './nav.types';
import { navFits } from './nav.utils';

/**
 * Collapse the nav when the inline links no longer fit on one line.
 *
 * A hidden measure row mirrors the logo and labels at full width. The last
 * label is the sentinel. When that sentinel sits fully inside the measure
 * row, the links fit and the nav stays expanded. When it overflows, the nav
 * switches to the hamburger menu.
 *
 * `ready` stays false until the client has mounted, because the measure row
 * is not in the document during the server render.
 *
 * @param ready - Whether the measure row is mounted and can be observed.
 * @returns `collapsed`, `measured`, plus the refs to attach to the measure row and the last label.
 */
export function useNavCollapse(ready: boolean): NavCollapseState {
  const measureRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [measured, setMeasured] = useState(false);

  useLayoutEffect(() => {
    // 1. Wait until the client mount. The portal and measure row are missing before that.
    if (!ready) return undefined;

    const root = measureRef.current;
    const sentinel = sentinelRef.current;

    // 2. Both nodes must exist before any measurement.
    if (!root || !sentinel) return undefined;

    const update = (fits: boolean) => {
      setCollapsed(!fits);
      setMeasured(true);
    };

    // 3. Measure once up front so the first paint already matches the current width.
    update(navFits(root, sentinel));

    // 4. Watch the sentinel against the measure row. Thresholds 0 and 1 fire when
    //    the last label starts leaving or becomes fully visible again.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        // Treat the row as fitting only when the sentinel is essentially fully inside.
        update(entry.isIntersecting && entry.intersectionRatio >= 0.99);
      },
      { root, threshold: [0, 1] },
    );

    observer.observe(sentinel);

    // 5. Remeasure after webfonts load. Label widths can change once Josefin arrives.
    const fonts = document.fonts;
    let cancelled = false;

    if (fonts) {
      void fonts.ready.then(() => {
        if (cancelled || !measureRef.current || !sentinelRef.current) return;

        update(navFits(measureRef.current, sentinelRef.current));
      });
    }

    // 6. Drop the observer and ignore a late font callback if the effect re-runs.
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [ready]);

  return { collapsed, measured, measureRef, sentinelRef };
}
