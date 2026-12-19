'use client';

import { useState } from 'react';
import { useInterval } from '@gmzcodes/corre';

export function IntervalDemo() {
  const [count, setCount] = useState(0);
  useInterval(() => setCount((c) => c + 1), 500);
  return <p>useInterval (500ms): {count}</p>;
}
