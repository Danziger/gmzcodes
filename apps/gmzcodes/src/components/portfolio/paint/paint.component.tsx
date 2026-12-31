'use client';

import { clsx } from 'clsx';
import { addMetadata } from 'meta-png';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { FILENAME_ADJECTIVES, FILENAMES, PAINT_CLEAR_CONFIRM, PAINT_COLORS } from './paint.constants';
import { usePaintInput } from './paint.hooks';
import styles from './paint.module.scss';
import type { PaintHandle, PaintProps } from './paint.types';

import { HAS_CURSOR } from '@/lib/browser.constants';
import { ImageUploadFields } from '@/lib/image-upload.constants';
import { drawUploadedImage } from '@/lib/upload-image';
import { Link } from '@/components/common/link/link.component';
import { Cursor, type CursorHandle, type CursorMode } from '@/components/portfolio/cursor/cursor.component';
import { DropZone, type DropZoneHandle } from '@/components/portfolio/drop-zone/drop-zone.component';
import type { JsPaint } from '@/components/portfolio/js-paint/js-paint';
import { JsPaintCanvas } from '@/components/portfolio/js-paint/js-paint.component';
import type { ArtistCredit } from '@/components/portfolio/js-paint/js-paint.types';
import { Ruler } from '@/components/portfolio/ruler/ruler.component';

function subscribeToNothing() {
  return () => {};
}

export const Paint = forwardRef<PaintHandle, PaintProps>(function Paint({
  isActive,
  isBlurred,
  isSession,
  hasDrawn,
  onPristineChange,
  onEngageSession,
  onExitSession,
}, ref) {
  const paintRootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<CursorHandle>(null);
  const dropRef = useRef<DropZoneHandle>(null);
  const canvasRef = useRef<JsPaint | null>(null);
  const [canvas, setCanvas] = useState<JsPaint | null>(null);
  const [artist, setArtist] = useState<ArtistCredit | null>(null);
  const [color, setColor] = useState('#000000');
  const cursorEnabled = useSyncExternalStore(subscribeToNothing, () => HAS_CURSOR, () => false);

  const onReady = useCallback((next: JsPaint) => {
    canvasRef.current = next;
    setCanvas(next);
  }, []);

  usePaintInput({
    paintRoot: paintRootRef,
    canvas,
    cursorRef,
    isActive,
    isSession,
  });

  useEffect(() => {
    if (!canvas) return undefined;

    const stopColor = canvas.on('color', ({ color: next }) => {
      setColor(next);
      document.body.style.setProperty('--cCurrent', next);
    });
    const stopChange = canvas.on('change', ({ pristine }) => {
      if (pristine) setArtist(null);
      onPristineChange?.(pristine);
    });
    const stopStroke = canvas.on('stroke', ({ drawing }) => {
      if (drawing && isActive) onEngageSession?.();
    });

    return () => {
      stopColor();
      stopChange();
      stopStroke();
    };
  }, [canvas, isActive, onEngageSession, onPristineChange]);

  useEffect(() => {
    if (!canvas) return;

    if (isActive) canvas.enable();
    else {
      canvas.disable();
      cursorRef.current?.hide();
    }
  }, [canvas, isActive]);

  const pause = (mode: CursorMode) => {
    canvasRef.current?.disable();
    cursorRef.current?.setMode(mode);
  };

  const resume = () => {
    if (isActive) canvasRef.current?.enable();
    cursorRef.current?.setMode('hidden');
  };

  const confirmClear = () => {
    const next = canvasRef.current;

    if (!next) return false;
    if (next.pristine) {
      next.clear();

      return true;
    }

    return confirm(PAINT_CLEAR_CONFIRM);
  };

  const upload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      dropRef.current?.showError();
      pause('interact');

      return;
    }

    const next = canvasRef.current;

    if (next) void drawUploadedImage(file, next);
  };

  const changeColor = (hex: string) => {
    canvasRef.current?.setColor(hex);
  };

  useImperativeHandle(ref, () => ({
    magic() {
      const next = canvasRef.current;

      if (!next || !confirmClear()) return;

      void next.magic().then((credit) => {
        if (credit) setArtist(credit);
      });
    },
    clear() {
      const next = canvasRef.current;

      if (!next || !confirmClear()) return;

      next.clear();
    },
    download() {
      const next = canvasRef.current;

      if (!next) return;

      void next.toBlob().then(async (blob) => {
        if (!blob) return;

        const bytes = new Uint8Array(await blob.arrayBuffer());
        const withRatio = addMetadata(bytes, ImageUploadFields.devicePixelRatio, String(window.devicePixelRatio));
        const withTime = addMetadata(withRatio, ImageUploadFields.lastModified, String(Date.now()));
        const png = new Uint8Array(withTime.byteLength);

        png.set(withTime);

        const blobWithMetadata = new Blob([png], { type: 'image/png' });
        const link = document.createElement('a');
        const filename = FILENAMES[Math.floor(Math.random() * FILENAMES.length)];
        const adjective = FILENAME_ADJECTIVES[Math.floor(Math.random() * FILENAME_ADJECTIVES.length)];

        link.download = `${ filename }${ adjective }.png`;
        link.href = URL.createObjectURL(blobWithMetadata);
        link.target = '_blank';
        link.click();
      });
    },
    upload,
    pause,
    resume,
  }));

  return (
    <div
      ref={paintRootRef}
      className={clsx(styles.root, {
        [styles.blurred]: isBlurred,
        [styles.inactive]: !isActive,
        [styles.locked]: isSession && isActive,
      })}
    >
      <JsPaintCanvas onReady={onReady} />
      {hasDrawn ? <Ruler isExpanded={isSession} /> : null}
      {hasDrawn ? (
        <div
          className={clsx(styles.toolbar, { [styles.toolbarVisible]: isSession })}
          inert={!isSession}
        >
          <ul className={styles.colors}>
            {PAINT_COLORS.map((sample) => (
              <li key={sample.hex} className={styles.item}>
                <button
                  type="button"
                  className={clsx(styles.sample, { [styles.sampleCurrent]: sample.hex === color })}
                  style={{ ['--bg' as string]: sample.hex, ['--shadow' as string]: sample.shadow }}
                  title={sample.label}
                  aria-label={sample.label}
                  onClick={() => changeColor(sample.hex)}
                />
              </li>
            ))}
          </ul>
          {artist ? (
            <Link href={artist.websiteURL} className={clsx(styles.note, styles.attribution)}>
              <span className={styles.attributionByName}>By {artist.name}</span>
              <span className={styles.attributionSurname}>{artist.surname}</span>
            </Link>
          ) : null}
          <button
            type="button"
            className={clsx(styles.note, styles.escape)}
            onClick={onExitSession}
          >
            Esc
          </button>
        </div>
      ) : null}
      <Cursor ref={cursorRef} isEnabled={cursorEnabled && isActive} />
      <DropZone
        ref={dropRef}
        onUpload={upload}
        onEngage={() => pause('hidden')}
        onResume={resume}
      />
    </div>
  );
});
