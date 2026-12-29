import {
  JS_PAINT_BACKGROUND,
  JS_PAINT_DEFAULT_COLOR,
  JS_PAINT_UNIT,
  MAGIC_DRAWINGS,
} from './js-paint.constants';
import type {
  ArtistCredit,
  JsPaintContext,
  JsPaintEventMap,
  JsPaintEventName,
  JsPaintGridPoint,
  JsPaintListener,
} from './js-paint.types';

import { rgbToHex } from '@/lib/color';
import { waitOneFrame } from '@/lib/frame';
import { loadImage } from '@/lib/image-loader';
import { randomInt, roundStep } from '@/lib/math';

export class JsPaint {

  private canvasEl: HTMLCanvasElement;

  private ctx: JsPaintContext;

  private listeners = new Map<JsPaintEventName, Set<JsPaintListener<JsPaintEventName>>>();

  private currentColor = JS_PAINT_DEFAULT_COLOR;

  private isPristine = true;

  private isDisabled = false;

  private isDrawing = false;

  private lastX: number | null = null;

  private lastY: number | null = null;

  private cssWidth = 0;

  private cssHeight = 0;

  private lastDrawingIndex: number | null = null;

  private magicToken = 0;

  readonly unit = JS_PAINT_UNIT;

  readonly scale = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;

  readonly scaledUnit = this.unit * this.scale;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');

    if (!context) throw new Error('Canvas 2D context is unavailable.');

    this.canvasEl = canvas;
    this.ctx = context as JsPaintContext;
  }

  get canvas() {
    return this.canvasEl;
  }

  get color() {
    return this.currentColor;
  }

  get pristine() {
    return this.isPristine;
  }

  get disabled() {
    return this.isDisabled;
  }

  get drawing() {
    return this.isDrawing;
  }

  get width() {
    return this.cssWidth;
  }

  get height() {
    return this.cssHeight;
  }

  get cursorX() {
    return this.lastX;
  }

  get cursorY() {
    return this.lastY;
  }

  on<K extends JsPaintEventName>(type: K, listener: JsPaintListener<K>) {
    const bucket = this.listeners.get(type) ?? new Set();

    bucket.add(listener as JsPaintListener<JsPaintEventName>);
    this.listeners.set(type, bucket);

    return () => {
      bucket.delete(listener as JsPaintListener<JsPaintEventName>);
    };
  }

  resize(width: number, height: number) {
    if (
      width === this.cssWidth
      && height === this.cssHeight
      && this.canvasEl.width === Math.round(width * this.scale)
      && this.canvasEl.height === Math.round(height * this.scale)
    ) {
      return;
    }

    const snapshot = this.cssWidth > 0 && this.cssHeight > 0 ? this.copyCanvas() : null;
    const wasPristine = this.isPristine;

    this.cssWidth = width;
    this.cssHeight = height;
    this.canvasEl.setAttribute('width', `${ width * this.scale }`);
    this.canvasEl.setAttribute('height', `${ height * this.scale }`);
    this.canvasEl.style.width = `${ width }px`;
    this.canvasEl.style.height = `${ height }px`;
    this.prepareContext();
    this.fillBackground();

    if (snapshot) {
      this.ctx.drawImage(snapshot, 0, 0);
      this.isPristine = wasPristine;
    } else {
      this.setPristine(true);
    }

    this.isDrawing = false;
  }

  setColor(color: string) {
    this.currentColor = color;
    this.ctx.fillStyle = color;
    this.emit('color', { color });
  }

  enable() {
    if (!this.isDisabled) return;

    this.isDisabled = false;
    this.emit('disabled', { disabled: false });
  }

  disable() {
    if (this.isDisabled) return;

    this.isDisabled = true;
    this.isDrawing = false;
    this.emit('disabled', { disabled: true });
  }

  toGrid(clientX: number, clientY: number): JsPaintGridPoint {
    const rect = this.canvasEl.getBoundingClientRect();
    const x = Math.floor((clientX - rect.left) / this.unit);
    const y = Math.floor((clientY - rect.top) / this.unit);

    return {
      x,
      y,
      clientX: rect.left + x * this.unit,
      clientY: rect.top + y * this.unit,
    };
  }

  containsClient(clientX: number, clientY: number) {
    const rect = this.canvasEl.getBoundingClientRect();

    return clientX >= rect.left
      && clientX <= rect.right
      && clientY >= rect.top
      && clientY <= rect.bottom;
  }

  beginStroke(x: number, y: number, isPrimary: boolean) {
    if (this.isDisabled) return;

    this.isDrawing = true;
    this.lastX = x;
    this.lastY = y;
    this.ctx.fillStyle = isPrimary ? this.currentColor : JS_PAINT_BACKGROUND;
    this.paintPixel(x, y);
    this.emitStroke(x, y, true);
  }

  continueStroke(x: number, y: number) {
    const previousX = this.lastX ?? x;
    const previousY = this.lastY ?? y;
    const width = Math.abs(x - previousX);
    const height = Math.abs(y - previousY);

    this.lastX = x;
    this.lastY = y;

    if (this.isDisabled || !this.isDrawing) {
      this.emitStroke(x, y, false);

      return;
    }

    if (width === 0 && height === 0) {
      this.paintPixel(x, y);
    } else if (width > height) {
      this.lineLandscape(previousX, previousY, x, y);
    } else {
      this.linePortrait(previousX, previousY, x, y);
    }

    this.emitStroke(x, y, true);
  }

  endStroke() {
    this.isDrawing = false;
  }

  moveCursor(x: number, y: number) {
    this.lastX = x;
    this.lastY = y;
    this.emitStroke(x, y, false);
  }

  pixelColor(x: number, y: number) {
    if (x < 0 || y < 0) return JS_PAINT_BACKGROUND;

    const pixel = this.ctx.getImageData(
      x * this.scaledUnit,
      y * this.scaledUnit,
      1,
      1,
    ).data;

    return rgbToHex(pixel[0] ?? 0, pixel[1] ?? 0, pixel[2] ?? 0);
  }

  clear() {
    this.fillBackground();
    this.setPristine(true);
    this.isDrawing = false;
  }

  drawImage(source: HTMLCanvasElement) {
    const roundedWidth = roundStep(source.width, this.unit);
    const roundedHeight = roundStep(source.height, this.unit);

    if (roundedWidth === 0 || roundedHeight === 0) return;

    const dx = roundStep((this.cssWidth - roundedWidth) / 2, this.unit);
    const dy = roundStep((this.cssHeight - roundedHeight) / 2, this.unit);

    this.ctx.scale(this.scale, this.scale);
    this.ctx.drawImage(source, dx, dy);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.setPristine(false);
  }

  stampBitmap(source: CanvasImageSource) {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(source, 0, 0);
    this.setPristine(false);
  }

  toBlob() {
    return new Promise<Blob | null>((resolve) => {
      this.canvasEl.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  async magic() {
    const token = this.magicToken + 1;

    this.magicToken = token;
    this.disable();

    const drawings = MAGIC_DRAWINGS;
    let randomIndex: number;

    do {
      randomIndex = randomInt(0, drawings.length - 1);
    } while (randomIndex === this.lastDrawingIndex && drawings.length > 1);

    this.lastDrawingIndex = randomIndex;

    const imageURL = drawings[randomIndex] ?? drawings[0] ?? '';
    const artistSlug = (imageURL.split('-by-').pop() ?? '').replace('-compressed.png', '');
    const artistMetadataURL = `drawings/artists/${ artistSlug }/${ artistSlug }.json`;
    const imagePromise = loadImage(imageURL);
    const authorMetadataPromise = fetch(artistMetadataURL).then(async (response) => {
      if (!response.ok) {
        throw new Error(`HTTP error = ${ response.status }`);
      }

      const artistInfo: ArtistCredit = await response.json();

      return artistInfo;
    });

    try {
      const [{
        imageWidth,
        imageHeight,
        getPixelColor,
      }, artistInfo] = await Promise.all([
        imagePromise,
        authorMetadataPromise,
      ]);

      if (this.magicToken !== token) return null;

      this.clear();

      const availableWidth = this.cssWidth / this.unit;
      const availableHeight = this.cssHeight / this.unit;
      const initialX = Math.round(availableWidth / 2 - imageWidth / 2);
      const initialY = Math.round(availableHeight / 2 - imageHeight / 2);

      let prevColor: string | null = null;
      let prevX: number | null = null;
      let prevY: number | null = null;
      let paintedPixels = 0;

      for (let y = 0; y < imageHeight; ++y) {
        const translatedY = initialY + y;

        for (let x = 0; x < imageWidth; ++x) {
          const translatedX = initialX + x;

          if (this.magicToken !== token) {
            throw new DOMException('Magic drawing aborted', 'AbortError');
          }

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

            if (paintedPixels % 8 === 0) await waitOneFrame();
          }
        }
      }

      if (prevColor != null && prevX != null && prevY != null) {
        this.setColor(prevColor);
        this.paintPixel(prevX, prevY);
      }

      return artistInfo;
    } catch (error: unknown) {
      if (!(error instanceof DOMException) || error.name !== 'AbortError') {
        console.error(error);
      }

      return null;
    } finally {
      if (this.magicToken === token) {
        this.enable();
        this.setColor(JS_PAINT_DEFAULT_COLOR);
      }
    }
  }

  abortMagic() {
    this.magicToken += 1;
  }

  destroy() {
    this.abortMagic();
    this.listeners.clear();
  }

  private copyCanvas() {
    const copy = document.createElement('canvas');
    const context = copy.getContext('2d');

    copy.width = this.canvasEl.width;
    copy.height = this.canvasEl.height;

    if (!context) return null;

    context.drawImage(this.canvasEl, 0, 0);

    return copy;
  }

  private prepareContext() {
    this.ctx.mozImageSmoothingEnabled = false;
    this.ctx.webkitImageSmoothingEnabled = false;
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.fillStyle = this.currentColor;
  }

  private fillBackground() {
    this.ctx.fillStyle = JS_PAINT_BACKGROUND;
    this.ctx.fillRect(0, 0, this.cssWidth * this.scale, this.cssHeight * this.scale);
    this.ctx.fillStyle = this.currentColor;
  }

  private paintPixel(x: number, y: number) {
    const maxX = Math.ceil(this.canvasEl.width / this.scaledUnit);
    const maxY = Math.ceil(this.canvasEl.height / this.scaledUnit);

    if (x < 0 || y < 0 || x >= maxX || y >= maxY) return;

    this.ctx.fillRect(x * this.scaledUnit, y * this.scaledUnit, this.scaledUnit, this.scaledUnit);
    this.setPristine(false);
  }

  private lineLandscape(startX: number, startY: number, endX: number, endY: number) {
    let x0 = startX;
    let y0 = startY;
    let x1 = endX;
    let y1 = endY;

    if (x0 > x1) {
      [x0, x1] = [x1, x0];
      [y0, y1] = [y1, y0];
    }

    const dx = x1 - x0;
    const dy = Math.abs(y1 - y0);
    const yi = y0 > y1 ? -1 : 1;

    let decision = 2 * dy - dx;
    let y = y0;

    for (let x = x0; x <= x1; ++x) {
      this.paintPixel(x, y);

      if (decision > 0) {
        y += yi;
        decision -= 2 * dx;
      }

      decision += 2 * dy;
    }
  }

  private linePortrait(startX: number, startY: number, endX: number, endY: number) {
    let x0 = startX;
    let y0 = startY;
    let x1 = endX;
    let y1 = endY;

    if (y0 > y1) {
      [x0, x1] = [x1, x0];
      [y0, y1] = [y1, y0];
    }

    const dx = Math.abs(x1 - x0);
    const dy = y1 - y0;
    const xi = x0 > x1 ? -1 : 1;

    let decision = 2 * dx - dy;
    let x = x0;

    for (let y = y0; y <= y1; ++y) {
      this.paintPixel(x, y);

      if (decision > 0) {
        x += xi;
        decision -= 2 * dy;
      }

      decision += 2 * dx;
    }
  }

  private emitStroke(x: number, y: number, drawing: boolean) {
    const point = this.toGrid(
      this.canvasEl.getBoundingClientRect().left + x * this.unit,
      this.canvasEl.getBoundingClientRect().top + y * this.unit,
    );

    this.emit('stroke', {
      x,
      y,
      clientX: point.clientX,
      clientY: point.clientY,
      drawing,
    });
  }

  private setPristine(pristine: boolean) {
    if (this.isPristine === pristine) return;

    this.isPristine = pristine;
    this.emit('change', { pristine });
  }

  private emit<K extends JsPaintEventName>(type: K, payload: JsPaintEventMap[K]) {
    const bucket = this.listeners.get(type);

    if (!bucket) return;

    bucket.forEach((listener) => {
      (listener as JsPaintListener<K>)(payload);
    });
  }

}
