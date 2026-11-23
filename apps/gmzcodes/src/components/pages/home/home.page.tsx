'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { HAS_CURSOR, IS_DESKTOP } from '@/lib/browser.constants';
import { drawUploadedImage } from '@/lib/upload-image';

import appStyles from '@/components/portfolio/app/app.module.scss';
import { Content } from '@/components/portfolio/content/content.component';
import { Cursor, type CursorHandle } from '@/components/portfolio/cursor/cursor.component';
import { DropZone, type DropZoneHandle } from '@/components/portfolio/drop-zone/drop-zone.component';
import { Footer } from '@/components/portfolio/footer/footer.component';
import type { JsPaint } from '@/components/portfolio/js-paint/js-paint';
import { JsPaintCanvas } from '@/components/portfolio/js-paint/js-paint.component';
import type { ArtistCredit, PaintCursor } from '@/components/portfolio/js-paint/js-paint.types';
import { Nav } from '@/components/portfolio/nav/nav.component';
import { Ruler } from '@/components/portfolio/ruler/ruler.component';

export function HomePage() {
  const contentRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<CursorHandle>(null);
  const dropRef = useRef<DropZoneHandle>(null);
  const paintRef = useRef<JsPaint | null>(null);
  const rulerRef = useRef(false);
  const [rulerOpen, setRulerOpen] = useState(false);
  const [artist, setArtist] = useState<ArtistCredit | null>(null);
  const [color, setColor] = useState('#000000');
  const [cursorEnabled, setCursorEnabled] = useState(false);

  rulerRef.current = rulerOpen;

  useEffect(() => {
    document.body.classList.add(appStyles.root);
    document.body.style.setProperty('--c-current', '#000000');

    setCursorEnabled(HAS_CURSOR);

    if (HAS_CURSOR) document.body.setAttribute('data-app-hover', '');

    return () => {
      document.body.classList.remove(appStyles.root);
      document.body.removeAttribute('data-app-hover');
      document.body.removeAttribute('data-app-focus');
      document.body.removeAttribute('data-app-ruler');
    };
  }, []);

  useEffect(() => {
    if (!IS_DESKTOP) return undefined;

    let focusActive = false;
    const disableFocus = () => {
      focusActive = false;
      document.body.removeAttribute('data-app-focus');
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !focusActive) {
        focusActive = true;
        document.body.setAttribute('data-app-focus', '');
      } else if (event.key === 'Escape' && focusActive) {
        disableFocus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', disableFocus);
    document.addEventListener('touchstart', disableFocus);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', disableFocus);
      document.removeEventListener('touchstart', disableFocus);
    };
  }, []);

  const cursor = useRef<PaintCursor>({
    update: (x, y, label) => cursorRef.current?.update(x, y, label),
    setModeForElement: (target) => cursorRef.current?.setModeForElement(target),
    hide: () => cursorRef.current?.hide(),
    show: () => cursorRef.current?.show(),
    disableNative: () => cursorRef.current?.disableNative(),
    enableNative: () => cursorRef.current?.enableNative(),
  }).current;

  const attribution = useRef({
    show: (next: ArtistCredit) => setArtist(next),
    hide: () => setArtist(null),
  }).current;

  const onReady = useCallback((paint: JsPaint) => {
    paintRef.current = paint;
  }, []);

  const pause = (mode: 'interact' | 'hidden') => {
    paintRef.current?.disable();
    cursorRef.current?.setMode(mode);
  };

  const resume = () => {
    paintRef.current?.enable();
    cursorRef.current?.setMode(HAS_CURSOR ? 'paint' : 'hidden');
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
    document.body.style.setProperty('--c-current', hex);
    paintRef.current?.setColor(hex);
  };

  return (
    <>
      <div className={appStyles.container}>
        <Nav
          onMagic={() => paintRef.current?.magicDrawing()}
          onClear={() => paintRef.current?.clear()}
          onDownload={() => paintRef.current?.download()}
          onUpload={upload}
          onRuler={setRulerOpen}
          onMenu={(open) => (open ? pause('interact') : resume())}
        />
        <Content ref={contentRef} />
        <Footer ref={footerRef} color={color} artist={artist} onColor={changeColor} />
      </div>
      <JsPaintCanvas
        contentRoot={contentRef}
        footerRoot={footerRef}
        cursor={cursor}
        attribution={attribution}
        isRulerActive={() => rulerRef.current}
        onReady={onReady}
      />
      <Ruler open={rulerOpen} />
      <Cursor ref={cursorRef} enabled={cursorEnabled} />
      <DropZone
        ref={dropRef}
        onUpload={upload}
        onEngage={() => pause('hidden')}
        onResume={resume}
      />
    </>
  );
}
