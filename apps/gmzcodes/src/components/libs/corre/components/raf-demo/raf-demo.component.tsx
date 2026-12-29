'use client';

import { useState } from 'react';
import { useRAF } from '@gmzcodes/corre';

export function RafDemo() {
  const [frame, setFrame] = useState(0);
  useRAF(() => setFrame((f) => f + 1));
  return <p>useRAF: frame {frame}</p>;
}
