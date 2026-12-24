import { getMetadata } from 'meta-png';

import { ImageUploadFields } from './image-upload.constants';

import type { JsPaint } from '@/components/portfolio/js-paint/js-paint';

interface UploadMetadata {
  devicePixelRatio: number | null;
  lastModified: number;
}

export async function drawUploadedImage(imageFile: File, jsPaint: JsPaint) {
  function eightBit(img: HTMLImageElement, metadata: UploadMetadata, pixelSize: number) {
    const { devicePixelRatio = 1 } = window;
    const paintWidth = jsPaint.canvas.clientWidth;
    const paintHeight = jsPaint.canvas.clientHeight;

    if (
      metadata.devicePixelRatio === devicePixelRatio
      && img.width === paintWidth * devicePixelRatio
      && img.height === paintHeight * devicePixelRatio
      && imageFile.lastModified - metadata.lastModified < 4000
    ) {
      jsPaint.ctx.drawImage(img, 0, 0);

      return;
    }

    const scale = metadata.devicePixelRatio || 1;
    const imageWidth = img.width;
    const imageHeight = img.height;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const canvasWidth = imageWidth / scale;
    const canvasHeight = imageHeight / scale;
    const scaledImageWidth = canvasWidth / pixelSize;
    const scaledImageHeight = canvasHeight / pixelSize;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, imageWidth, imageHeight, 0, 0, scaledImageWidth, scaledImageHeight);
    ctx.drawImage(canvas, 0, 0, scaledImageWidth, scaledImageHeight, 0, 0, canvasWidth, canvasHeight);
    jsPaint.drawImage(canvas);
  }

  function loadImage(src: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image failed to load'));
      img.src = src;
    });
  }

  const imageSrc = URL.createObjectURL(imageFile);
  const imagePromise = loadImage(imageSrc);
  const metadataPromise = fetch(imageSrc).then(async (response) => {
    if (!response.ok) throw new Error(`HTTP error, status = ${ response.status }`);

    const bytes = new Uint8Array(await response.arrayBuffer());

    return {
      devicePixelRatio: parseFloat(getMetadata(bytes, ImageUploadFields.devicePixelRatio) ?? '') || null,
      lastModified: parseInt(getMetadata(bytes, ImageUploadFields.lastModified) ?? '', 10) || 0,
    };
  }).catch(() => ({ devicePixelRatio: null, lastModified: 0 }));

  const [metadata, image] = await Promise.allSettled([metadataPromise, imagePromise]);

  URL.revokeObjectURL(imageSrc);

  if (image.status !== 'fulfilled' || metadata.status !== 'fulfilled') return;

  eightBit(image.value, metadata.value, jsPaint.unit);
}
