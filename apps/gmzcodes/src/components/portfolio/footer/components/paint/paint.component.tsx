'use client';

import { clsx } from 'clsx';
import { forwardRef, useCallback, useImperativeHandle, useRef, useState, useSyncExternalStore } from 'react';

import styles from './paint.module.scss';
import type { PaintHandle } from './paint.types';

import { HAS_CURSOR } from '@/lib/browser.constants';
import { drawUploadedImage } from '@/lib/upload-image';
import { Link } from '@/components/common/link/link.component';
import { Cursor, type CursorHandle, type CursorMode } from '@/components/portfolio/cursor/cursor.component';
import { DropZone, type DropZoneHandle } from '@/components/portfolio/drop-zone/drop-zone.component';
import type { JsPaint } from '@/components/portfolio/js-paint/js-paint';
import { JsPaintCanvas } from '@/components/portfolio/js-paint/js-paint.component';
import type { ArtistCredit, PaintCursor } from '@/components/portfolio/js-paint/js-paint.types';
import { Ruler } from '@/components/portfolio/ruler/ruler.component';

const COLORS = [
  { hex: '#FFFFFF', shadow: 'rgba(0, 0, 0, .125)', label: 'White (#FFF)' },
  { hex: '#FFFF00', shadow: 'rgba(255, 200, 0, .75)', label: 'Yellow (#FF0)' },
  { hex: '#FF00FF', shadow: 'rgba(255, 0, 255, .5)', label: 'Magenta (#F0F)' },
  { hex: '#0000FF', shadow: 'rgba(0, 0, 255, .5)', label: 'Blue (#00F)' },
  { hex: '#000000', shadow: 'rgba(0, 0, 0, .5)', label: 'Black (#000)' },
];

function subscribeToNothing() {
  return () => {};
}

export const Paint = forwardRef<PaintHandle>(function Paint(_, ref) {
  const paintRootRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<CursorHandle>(null);
  const dropRef = useRef<DropZoneHandle>(null);
  const paintRef = useRef<JsPaint | null>(null);
  const [artist, setArtist] = useState<ArtistCredit | null>(null);
  const [color, setColor] = useState('#000000');
  const cursorEnabled = useSyncExternalStore(subscribeToNothing, () => HAS_CURSOR, () => false);

  const cursor: PaintCursor = {
    update: (x, y, label) => cursorRef.current?.update(x, y, label),
    setModeForElement: (target) => cursorRef.current?.setModeForElement(target),
    hide: () => cursorRef.current?.hide(),
    show: () => cursorRef.current?.show(),
    disableNative: () => cursorRef.current?.disableNative(),
    enableNative: () => cursorRef.current?.enableNative(),
  };

  const attribution = {
    show: (next: ArtistCredit) => setArtist(next),
    hide: () => setArtist(null),
  };

  const onReady = useCallback((paint: JsPaint) => {
    paintRef.current = paint;
  }, []);

  const pause = (mode: CursorMode) => {
    paintRef.current?.disable();
    cursorRef.current?.setMode(mode);
  };

  const resume = () => {
    paintRef.current?.enable();
    cursorRef.current?.setMode('hidden');
  };

  const upload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      dropRef.current?.showError();
      pause('interact');

      return;
    }

    const paint = paintRef.current;

    if (paint) void drawUploadedImage(file, paint);
  };

  const changeColor = (hex: string) => {
    setColor(hex);
    document.body.style.setProperty('--cCurrent', hex);
    paintRef.current?.setColor(hex);
  };

  useImperativeHandle(ref, () => ({
    magic() {
      paintRef.current?.magicDrawing();
    },
    clear() {
      paintRef.current?.clear();
    },
    download() {
      paintRef.current?.download();
    },
    upload,
    pause,
    resume,
  }));

  return (
    <div ref={paintRootRef} className={styles.root}>
      <JsPaintCanvas
        paintRoot={paintRootRef}
        cursor={cursor}
        attribution={attribution}
        onReady={onReady}
      />
      <Ruler />
      <div className={styles.toolbar}>
        <ul className={styles.colors}>
          {COLORS.map((sample) => (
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
        ) : (
          <Link href="https://www.linkedin.com/in/danigamezfranco/" className={clsx(styles.note, styles.hiring)}>
            Hiring?
          </Link>
        )}
      </div>
      <Cursor ref={cursorRef} isEnabled={cursorEnabled} />
      <DropZone
        ref={dropRef}
        onUpload={upload}
        onEngage={() => pause('hidden')}
        onResume={resume}
      />
    </div>
  );
});
