import { addMetadata } from 'meta-png';

import { COLOR_TO_FREQ, FILENAMES, FILENAME_ADJECTIVES } from './js-paint.constants';
import type {
  ArtistCredit,
  JsPaintOptions,
  PaintAttribution,
  PaintContext,
  PaintCursor,
  PaintPoint,
} from './js-paint.types';

import { IS_DESKTOP, HAS_TOUCH, HAS_CURSOR } from '@/lib/browser.constants';
import { rgbToHex } from '@/lib/color';
import { AudioService } from '@/lib/audio';
import { VibrationService } from '@/lib/vibration';
import { clamp, randomInt, roundStep } from '@/lib/math';
import { waitOneFrame } from '@/lib/frame';
import { loadImage } from '@/lib/image-loader';
import { ImageUploadFields } from '@/lib/image-upload.constants';


function eventElement(target: EventTarget | null): Element | null {
  return target instanceof Element ? target : null;
}

function isPaintControl(element: Element | null) {
  return !element
    || element.tagName === 'BUTTON'
    || element.tagName === 'A'
    || element.parentElement?.tagName === 'A';
}

function playFill(style: string | CanvasGradient | CanvasPattern) {
  const color = typeof style === 'string' ? style.toUpperCase() : '';
  const frequency = COLOR_TO_FREQ[color];

  if (frequency == null) return;

  AudioService.playFreq(frequency);
  AudioService.resume();
}

function eventPoint(event: MouseEvent | TouchEvent): PaintPoint | null {
  if ('touches' in event) {
    const touch = event.touches[0] ?? event.changedTouches[0];

    if (!touch) return null;

    return { clientX: touch.clientX, clientY: touch.clientY };
  }

  return { clientX: event.clientX, clientY: event.clientY };
}

export class JsPaint {

  static BACKGROUND_COLOR = '#FFFFFF';

  static KEY_RATE = 50;

  // TODO: Decimal devicePixelRatio values can leave the canvas looking blurry.
  // See https://stackoverflow.com/questions/15661339/how-do-i-fix-blurry-text-in-my-html5-canvas
  scale = window.devicePixelRatio || 1;

  unit = 8;

  scaledUnit = this.unit * this.scale;

  color = '#000000';

  drawing = false;

  lastX: number | null = null;

  lastY: number | null = null;

  offsetLeft = 0;

  offsetTop = 0;

  pressedKeys: Record<string, boolean> = {};

  isSpacePressed = false;

  isMousePressed = false;

  disabled = false;

  pristine = true;

  lastDrawingIndex: number | null = null;

  pointerInside = false;

  canvas: HTMLCanvasElement;

  ctx: PaintContext;

  paintRoot: HTMLElement;

  cursor: PaintCursor;

  attribution: PaintAttribution;

  keysIntervalID: number | null = null;

  resizeObserver: ResizeObserver | null = null;

  resetHybridModeImplementation = () => undefined;

  constructor(options: JsPaintOptions) {
    const context = options.canvas.getContext('2d');

    if (!context) throw new Error('Canvas 2D context is unavailable.');

    this.canvas = options.canvas;
    this.ctx = context as PaintContext;
    this.paintRoot = options.paintRoot;
    this.cursor = options.cursor;
    this.attribution = options.attribution;

    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleContextMenu = this.handleContextMenu.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.handleMove = this.handleMove.bind(this);
    this.handleStop = this.handleStop.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.keysUpdate = this.keysUpdate.bind(this);

    this.reset({ vibrate: false });
    this.addEventListeners();
  }

  addEventListeners() {
    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(this.paintRoot);
    window.addEventListener('resize', this.handleResize);

    if (HAS_CURSOR) {
      document.addEventListener('mousedown', this.handleMouseDown);
      document.addEventListener('mousemove', this.handleMove);
      document.addEventListener('mouseup', this.handleStop);
      document.addEventListener('mouseleave', this.handleStop);
    } else if (HAS_TOUCH) {
      document.addEventListener('touchstart', this.handleTouchStart);
      document.addEventListener('touchmove', this.handleMove);
      document.addEventListener('touchend', this.handleStop);
      document.addEventListener('touchcancel', this.handleStop);
    }

    if (HAS_CURSOR && HAS_TOUCH) {
      document.addEventListener('touchstart', this.handleTouchStart);
    }

    // Disable context menu:
    document.addEventListener('contextmenu', this.handleContextMenu);

    if (IS_DESKTOP) {
      document.addEventListener('keydown', this.handleKeyDown);
      document.addEventListener('keyup', this.handleKeyUp);
    }
  }

  // EVENT BINDING / UNBINDING:

  setMouseMode() {
    if (!HAS_CURSOR || !HAS_TOUCH) return;

    document.removeEventListener('touchstart', this.handleTouchStart);

    this.resetHybridModeImplementation = () => {
      document.addEventListener('touchstart', this.handleTouchStart);
    };
  }

  setTouchMode() {
    if (!HAS_CURSOR || !HAS_TOUCH) return;

    const { cursor } = this;

    if (cursor) cursor.hide();

    document.addEventListener('touchmove', this.handleMove);
    document.addEventListener('touchend', this.handleStop);
    document.addEventListener('touchcancel', this.handleStop);

    document.removeEventListener('mousedown', this.handleMouseDown);
    document.removeEventListener('mousemove', this.handleMove);
    document.removeEventListener('mouseup', this.handleStop);
    document.removeEventListener('mouseleave', this.handleStop);

    this.resetHybridModeImplementation = () => {
      document.removeEventListener('touchmove', this.handleMove);
      document.removeEventListener('touchend', this.handleStop);
      document.removeEventListener('touchcancel', this.handleStop);

      document.addEventListener('mousedown', this.handleMouseDown);
      document.addEventListener('mousemove', this.handleMove);
      document.addEventListener('mouseup', this.handleStop);
      document.addEventListener('mouseleave', this.handleStop);
    };
  }

  resetHybridMode() {
    if (!HAS_CURSOR || !HAS_TOUCH) return;

    this.resetHybridModeImplementation();

    const { cursor } = this;

    if (cursor && this.pointerInside) cursor.show();
  }

  containsTarget(target: EventTarget | null) {
    const element = eventElement(target);

    return Boolean(element && this.paintRoot.contains(element));
  }

  containsPoint(clientX: number, clientY: number) {
    const rect = this.paintRoot.getBoundingClientRect();

    return clientX >= rect.left
      && clientX <= rect.right
      && clientY >= rect.top
      && clientY <= rect.bottom;
  }

  canvasOffset(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  viewportPoint(gridX: number, gridY: number) {
    const rect = this.canvas.getBoundingClientRect();

    return {
      x: rect.left + gridX * this.unit + this.offsetLeft,
      y: rect.top + gridY * this.unit + this.offsetTop,
    };
  }

  hideCursorOutside() {
    this.pointerInside = false;
    this.cursor.hide();
  }

  // TOUCH EVENT HANDLING:

  handleTouchStart(event: TouchEvent) {
    this.setTouchMode();

    if (this.keysIntervalID || this.disabled) return;

    const target = eventElement(event.target);

    if (!this.containsTarget(target) || isPaintControl(target)) return;

    const touch = event.changedTouches[0] ?? event.touches[0];

    if (!touch) return;

    this.isMousePressed = true;
    this.touch(touch.clientX, touch.clientY, true);
  }

  // MOUSE EVENT HANDLING:

  handleMouseDown(event: MouseEvent) {
    this.setMouseMode();

    if (this.keysIntervalID || this.disabled) return;

    const { which, target } = event;
    const element = eventElement(target);

    if (!this.containsTarget(element) || isPaintControl(element)) return;

    // PRIMARY = 1, WHEEL = 2, SECONDARY = 3
    if (which !== 2) {
      this.isMousePressed = true;
      this.touch(event.clientX, event.clientY, which === 1);
    }
  }

  handleContextMenu(event: MouseEvent) {
    if (this.disabled) return;

    const target = eventElement(event.target);

    if (!this.containsTarget(target)) return;

    if (!target || (target.tagName !== 'A'
      && target.parentElement?.tagName !== 'A' && window.getSelection()?.toString() === '')) {
      event.preventDefault();
    }
  }

  // SHARED EVENT HANDLING:

  handleResize() {
    this.reset({ vibrate: false });
  }

  handleMove(event: MouseEvent | TouchEvent) {
    if (this.keysIntervalID/* || this.disabled */) return;

    const point = eventPoint(event);

    if (!point) return;

    const inside = this.containsPoint(point.clientX, point.clientY);

    this.pointerInside = inside;

    if (!inside && !this.drawing) {
      this.hideCursorOutside();

      return;
    }

    // Just trying to make it fast. See https://stackoverflow.com/questions/63848298/touch-move-is-really-slow
    // e.preventDefault();
    event.stopPropagation();

    if (inside) this.cursor.show();

    this.drag(point.clientX, point.clientY, event.target);
  }

  handleStop() {
    if (!this.isSpacePressed && !this.isMousePressed) return;

    this.isMousePressed = false;

    this.stopDrawing();

    this.resetHybridMode();
  }

  // KEYBOARD EVENT HANDLING:

  handleKeyDown({ key, repeat, shiftKey }: KeyboardEvent) {
    if (repeat || this.disabled || !this.pointerInside) return;

    if (key === ' ' || (key === 'Shift' && this.isSpacePressed)) {
      this.isSpacePressed = true;

      this.touch(this.lastX, this.lastY, !shiftKey, true);

      return;
    }

    if (!key.startsWith('Arrow')) return;

    const { cursor } = this;

    if (cursor) {
      cursor.disableNative();
      cursor.show();
    }

    this.pressedKeys[key] = true;

    window.clearInterval(this.keysIntervalID ?? undefined);

    this.keysUpdate();

    this.keysIntervalID = window.setTimeout(() => {
      this.keysIntervalID = window.setInterval(this.keysUpdate, JsPaint.KEY_RATE);
    }, JsPaint.KEY_RATE * 2);
  }

  handleKeyUp({ key, repeat }: KeyboardEvent) {
    if (repeat || this.disabled) return;

    if (key === ' ') {
      this.isSpacePressed = false;

      this.stopDrawing();
    } else if (key === 'Shift') {
      this.ctx.fillStyle = this.color;
    }

    /*
    const colorNumber = parseInt(key, 10);

    if (isNaN(colorNumber) || colorNumber <= 0 || colorNumber > colors.children.length - 1) return;

    colors.children[colorNumber - 1].children[0].click();
    */

    if (!key.startsWith('Arrow')) return;

    delete this.pressedKeys[key];

    if (Object.keys(this.pressedKeys).length === 0) {
      const { cursor } = this;

      if (cursor) cursor.enableNative();

      window.clearInterval(this.keysIntervalID ?? undefined);

      this.keysIntervalID = null;
    }
  }

  keysUpdate() {
    const { pressedKeys } = this;

    let x = this.lastX ?? 0;
    let y = this.lastY ?? 0;

    x += pressedKeys.ArrowRight ? 1 : 0;
    x -= pressedKeys.ArrowLeft ? 1 : 0;
    y -= pressedKeys.ArrowUp ? 1 : 0;
    y += pressedKeys.ArrowDown ? 1 : 0;

    this.drag(
      clamp(0, x, (this.paintRoot.clientWidth - 1) / this.unit | 0),
      clamp(0, y, (this.paintRoot.clientHeight - 1) / this.unit | 0),
    );
  }

  // DRAWING / CANVAS:

  reset({
    vibrate = true,
  } = {}) {
    const { canvas, ctx, scale, paintRoot } = this;
    const width = paintRoot.clientWidth;
    const height = paintRoot.clientHeight;

    // TODO: Size the canvas as a multiple of `unit` (after scale) so downloads
    // don't crop partial edge pixels.
    canvas.setAttribute('width', `${ width * scale }`);
    canvas.setAttribute('height', `${ height * scale }`);

    ctx.fillStyle = JsPaint.BACKGROUND_COLOR;

    ctx.mozImageSmoothingEnabled = false;
    ctx.webkitImageSmoothingEnabled = false;
    ctx.imageSmoothingEnabled = false;

    ctx.fillRect(0, 0, width * scale, height * scale);

    this.pristine = true;
    // this.lastDrawingIndex = null;

    this.attribution.hide();

    if (vibrate) VibrationService.vibrate(200);
  }

  stopDrawing() {
    if (this.isSpacePressed || this.isMousePressed) return;

    this.drawing = false;
  }

  // Color needs to be in hex format (e.g. #ff0000, not #f00):
  setColor(color: string) {
    this.ctx.fillStyle = this.color = color;

    VibrationService.vibrate(100);
  }

  touch(clientX: number | null, clientY: number | null, isPrimary: boolean, skipConversion = false) {
    this.drawing = true;

    const { offsetLeft, offsetTop, unit } = this;
    const { cursor } = this;
    const point = skipConversion
      ? { x: clientX ?? 0, y: clientY ?? 0 }
      : this.canvasOffset(clientX ?? 0, clientY ?? 0);
    const lastX = this.lastX = skipConversion ? point.x : Math.floor((point.x - offsetLeft) / unit);
    const lastY = this.lastY = skipConversion ? point.y : Math.floor((point.y - offsetTop) / unit);
    const viewport = this.viewportPoint(lastX, lastY);

    this.ctx.fillStyle = isPrimary ? this.color : JsPaint.BACKGROUND_COLOR;

    try {
      playFill(this.ctx.fillStyle);
    } catch { /* Continue updating the cursor as normal. */ }

    requestAnimationFrame(() => {
      if (cursor) cursor.update(viewport.x, viewport.y, `${ lastX + 1 } , ${ lastY + 1 }`);

      this.paintPixel(lastX, lastY);
    });
  }

  drag(clientX: number, clientY: number, target?: EventTarget | null) {
    requestAnimationFrame(() => {
      const { offsetLeft, offsetTop, unit, scaledUnit, lastX, lastY, drawing } = this;
      const previousX = lastX ?? 0;
      const previousY = lastY ?? 0;
      const offset = target ? this.canvasOffset(clientX, clientY) : { x: clientX, y: clientY };
      const x = target ? Math.floor((offset.x - offsetLeft) / unit) : clientX;
      const y = target ? Math.floor((offset.y - offsetTop) / unit) : clientY;
      const w = Math.abs(x - previousX);
      const h = Math.abs(y - previousY);
      const hasPositionChanged = this.lastX !== x || this.lastY !== y;
      const viewport = this.viewportPoint(x, y);

      this.lastX = x;
      this.lastY = y;

      const { cursor } = this;

      if (!cursor) return;

      // TODO: Consider updating the cursor position continuously if in interactive mode:
      if (hasPositionChanged) cursor.update(viewport.x, viewport.y, `${ x + 1 } , ${ y + 1 }`);

      if (!drawing) cursor.setModeForElement(eventElement(target ?? null));

      if (this.disabled) return;

      if (drawing) {
        if (w === 0 && h === 0) {
          this.paintPixel(x, y);
        } else if (w > h) {
          this.lineLandscape(previousX, previousY, x, y);
        } else {
          this.linePortrait(previousX, previousY, x, y);
        }
      }

      if (AudioService.enabled) {
        const pixel = this.ctx.getImageData(x * scaledUnit + offsetLeft, y * scaledUnit + offsetTop, 1, 1).data;
        const currentColor = drawing
          ? this.ctx.fillStyle
          : rgbToHex(pixel[0] ?? 0, pixel[1] ?? 0, pixel[2] ?? 0);

        try {
          playFill(currentColor);
        } catch { /* Continue updating the cursor as normal. */ }
      }
    });
  }

  paintPixel(x: number, y: number) {
    const { ctx, scaledUnit, offsetLeft, offsetTop, canvas } = this;
    const maxX = Math.ceil(canvas.width / scaledUnit);
    const maxY = Math.ceil(canvas.height / scaledUnit);

    if (x < 0 || y < 0 || x >= maxX || y >= maxY) return;

    this.pristine = false;

    ctx.fillRect(x * scaledUnit + offsetLeft, y * scaledUnit + offsetTop, scaledUnit, scaledUnit);
  }

  lineLandscape(x0: number, y0: number, x1: number, y1: number) {
    if (x0 > x1) {
      // eslint-disable-next-line no-param-reassign
      [x0, x1] = [x1, x0];
      // eslint-disable-next-line no-param-reassign
      [y0, y1] = [y1, y0];
    }

    const dx = x1 - x0;
    const dy = Math.abs(y1 - y0);
    const yi = y0 > y1 ? -1 : 1;

    let D = 2 * dy - dx;
    let y = y0;

    for (let x = x0; x <= x1; ++x) {
      this.paintPixel(x, y);

      if (D > 0) {
        y += yi;
        D -= 2 * dx;
      }

      D += 2 * dy;
    }
  }

  linePortrait(x0: number, y0: number, x1: number, y1: number) {
    if (y0 > y1) {
      // eslint-disable-next-line no-param-reassign
      [x0, x1] = [x1, x0];
      // eslint-disable-next-line no-param-reassign
      [y0, y1] = [y1, y0];
    }

    const dx = Math.abs(x1 - x0);
    const dy = y1 - y0;
    const xi = x0 > x1 ? -1 : 1;

    let D = 2 * dx - dy;
    let x = x0;

    for (let y = y0; y <= y1; ++y) {
      this.paintPixel(x, y);

      if (D > 0) {
        x += xi;
        D -= 2 * dy;
      }

      D += 2 * dx;
    }
  }

  enable() {
    this.disabled = false;
  }

  disable() {
    this.disabled = true;

    AudioService.stop();
  }

  clear() {
    if (this.pristine) {
      this.reset({ vibrate: true });

      return true;
    }

    // TODO: Replace with a custom HTML modal:

    const continueAndReplace = confirm(
      'You will lose your current progress. Are you sure you want to proceed?',
    );

    if (continueAndReplace) this.reset({ vibrate: true });

    return continueAndReplace;
  }

  download() {
    this.canvas.toBlob(async (blob) => {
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
    }, 'image/png');

    // TODO: Use this as fallback in case the code above throws an error:

    // const link = document.createElement('A');

    // eslint-disable-next-line max-len
    // link.download = `${ FILENAMES[Math.floor(Math.random() * FILENAMES.length)] }${ FILENAME_ADJECTIVES[Math.floor(Math.random() * FILENAME_ADJECTIVES.length)] }.png`;
    // link.href = this.canvas.toDataURL();
    // link.target = '_blank';
    // link.click();
  }

  // DRAW (UPLOAD) IMAGE:

  drawImage(canvas: HTMLCanvasElement) {
    const { ctx, unit, paintRoot } = this;

    const roundedWidth = roundStep(canvas.width, unit);
    const roundedHeight = roundStep(canvas.height, unit);

    if (roundedWidth === 0 || roundedHeight === 0) return;

    const isClear = this.clear();

    if (!isClear) return;

    const dx = roundStep((paintRoot.clientWidth - roundedWidth) / 2, unit);
    const dy = roundStep((paintRoot.clientHeight - roundedHeight) / 2, unit);

    // TODO: Consider setting `scale` globally in JsPaint:
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.drawImage(canvas, dx, dy);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // DRAW (MAGIC) IMAGE:

  async magicDrawing() {
    const isClear = this.clear();

    if (!isClear) return;

    this.disable();
    // TODO: Change or disable the custom cursor while Magic Paint is running.

    const preMadeImages = [
      'drawings/monkey-by-daniel-sheldon-compressed.png',
      'drawings/superhero-by-daniel-sheldon-compressed.png',
    ];

    let randomIndex: number;

    do {
      randomIndex = randomInt(0, preMadeImages.length - 1);
    } while (randomIndex === this.lastDrawingIndex);

    this.lastDrawingIndex = randomIndex;

    const imageURL = preMadeImages[randomIndex] ?? preMadeImages[0] ?? '';
    const artistSlug = (imageURL.split('-by-').pop() ?? '').replace('-compressed.png', '');
    const artistMetadataURL = `drawings/artists/${ artistSlug }/${ artistSlug }.json`;
    // TODO: Show the artist profile picture alongside attribution.
    // const artistProfilePictureURL = `drawings/artists/${ artistSlug }/${ artistSlug }-profile-picture.jpeg`;

    const imagePromise = loadImage(imageURL);

    const authorMetadataPromise = fetch(artistMetadataURL).then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error = ${ response.status }`);
      }

      return response.json();
    });

    const [{
      imageWidth,
      imageHeight,
      getPixelColor,
    }, artistInfo] = await Promise.all([
      imagePromise,
      authorMetadataPromise,
    ]);

    const availableWidth = this.paintRoot.clientWidth / this.unit;
    const availableHeight = this.paintRoot.clientHeight / this.unit;
    const initialX = Math.round(availableWidth / 2 - imageWidth / 2);
    const initialY = Math.round(availableHeight / 2 - imageHeight / 2);

    let prevColor: string | null = null;
    let prevX: number | null = null;
    let prevY: number | null = null;
    let paintedPixels = 0;

    // TODO: Add modem-like sound while this runs?

    try {

      // TODO: Use a new instance for this:
      // AudioService.enable();

      for (let y = 0; y < imageHeight; ++y) {
        const translatedY = initialY + y;

        for (let x = 0; x < imageWidth; ++x) {
          const translatedX = initialX + x;

          if (prevColor != null && prevX != null && prevY != null) {
            this.setColor(prevColor);
            this.paintPixel(prevX, prevY);
          }

          this.setColor('#FF00FF');
          this.paintPixel(translatedX, translatedY);

          prevX = translatedX;
          prevY = translatedY;
          prevColor = getPixelColor(x, y);

          if (prevColor !== '#FFFFFF') {
            ++paintedPixels;

            if (paintedPixels % 8 === 0) {
              // AudioService.playFreq(50);
              // AudioService.resume();

              await waitOneFrame();

              // AudioService.stop();
            }
          }

          if (this.lastDrawingIndex !== randomIndex) {
            // TODO: Replace lastDrawingIndex checks with AbortController / signals.
            throw new DOMException('Magic drawing aborted', 'AbortError');
          }
        }
      }

      // AudioService.disable();

      // Paint last pixel in the right color:

      if (prevColor != null && prevX != null && prevY != null) {
        this.setColor(prevColor);
        this.paintPixel(prevX, prevY);
      }

      // Show attribution:

      this.attribution.show(artistInfo as ArtistCredit);

    } catch (error: unknown) {
      if (!(error instanceof DOMException) || error.name !== 'AbortError') {
        console.error(error);
      }

      // Drawing aborted, either because the the magic drawing button has been clicked again,
      // or because the magic drawing was aborted for any other reason (e.g. resize):
    } finally {
      // Leave everything as it was:

      if (this.lastDrawingIndex === randomIndex) {
        this.enable();
        // TODO: Sync Footer / `--c-current` when Magic Paint resets the brush color
        // (this.setColor does not notify React state in home.page).
        this.setColor('#000000');
      }
    }
  }

  destroy() {
    this.resizeObserver?.disconnect();
    window.clearInterval(this.keysIntervalID ?? undefined);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('mousedown', this.handleMouseDown);
    document.removeEventListener('mousemove', this.handleMove);
    document.removeEventListener('mouseup', this.handleStop);
    document.removeEventListener('mouseleave', this.handleStop);
    document.removeEventListener('touchstart', this.handleTouchStart);
    document.removeEventListener('touchmove', this.handleMove);
    document.removeEventListener('touchend', this.handleStop);
    document.removeEventListener('touchcancel', this.handleStop);
    document.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('keyup', this.handleKeyUp);
  }

}
