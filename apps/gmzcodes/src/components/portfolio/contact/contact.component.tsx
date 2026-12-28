'use client';

import { useEffect, useState } from 'react';

import { CONTACT_EMAIL } from './contact.constants';
import styles from './contact.module.scss';
import { copyText } from './contact.utils';

export function Contact() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copyState === 'idle') return undefined;

    const timer = window.setTimeout(() => setCopyState('idle'), 2000);

    return () => window.clearTimeout(timer);
  }, [copyState]);

  const copyEmail = async () => {
    try {
      await copyText(CONTACT_EMAIL);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <p id="contact" className={styles.root}>
      B2B remote from Andorra (CET/CEST)
      {' · '}
      <button type="button" className={styles.copyButton} onClick={() => void copyEmail()}>
        {CONTACT_EMAIL}
      </button>
      <span className={styles.status} aria-live="polite">
        {copyState === 'copied' ? ' Copied.' : ''}
        {copyState === 'failed' ? ' Copy failed.' : ''}
      </span>
    </p>
  );
}
