'use client';

import { useState } from 'react';
import { useTimeout } from '@gmzcodes/corre';

export function TimeoutDemo() {
  const [message, setMessage] = useState('Waiting…');
  useTimeout(() => setMessage('Timeout fired!'), 2000);
  return <p>useTimeout (2s): {message}</p>;
}
