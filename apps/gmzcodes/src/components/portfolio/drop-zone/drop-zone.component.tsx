'use client';

import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

import styles from './drop-zone.module.scss';

export interface DropZoneHandle {
  showError: () => void;
}

interface DropZoneProps {
  onUpload: (file: File | undefined) => void;
  onEngage: () => void;
  onResume: () => void;
}

export const DropZone = forwardRef<DropZoneHandle, DropZoneProps>(function DropZone({
  onUpload,
  onEngage,
  onResume,
}, ref) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState(false);

  useImperativeHandle(ref, () => ({
    showError() {
      setError(true);
    },
  }), []);

  useEffect(() => {
    const show = (event: DragEvent) => {
      event.preventDefault();
      setVisible(true);
      setError(false);
      onEngage();
    };
    const allow = (event: DragEvent) => event.preventDefault();

    window.addEventListener('dragenter', show);
    window.addEventListener('dragover', allow);

    return () => {
      window.removeEventListener('dragenter', show);
      window.removeEventListener('dragover', allow);
    };
  }, [onEngage]);

  const hide = (resume: boolean) => {
    setVisible(false);

    if (resume) onResume();
  };

  return (
    <>
      <div
        className={styles.root}
        hidden={!visible}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => hide(true)}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];

          onUpload(file);
          hide(Boolean(file && file.type.startsWith('image/')));
        }}
      >
        <p><strong>Drop an image to upload.</strong></p>
      </div>
      <div className={clsx(styles.root, styles.hasError)} hidden={!error}>
        <p><strong>Invalid file.</strong></p>
        <p>Try again with a different image or image type (e.g. PNG, JPG...).</p>
        <button type="button" className={styles.closeErrorButton} onClick={() => { setError(false); onResume(); }}>
          Close
        </button>
      </div>
    </>
  );
});
