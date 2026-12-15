export interface LoadedImage {
  imageWidth: number;
  imageHeight: number;
  getPixelColor: (x: number, y: number) => string;
}

export function loadImage(src: string) {
  return new Promise<LoadedImage>((resolve) => {
    const img = new Image();

    img.src = src;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      const imageWidth = canvas.width = img.width;
      const imageHeight = canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, imageWidth, imageHeight).data;
      const getPixelColor = (x: number, y: number) => {
        const pixel = imageWidth * y + x;
        const position = pixel * 4;
        const red = imgData[position] ?? 0;
        const green = imgData[position + 1] ?? 0;
        const blue = imgData[position + 2] ?? 0;

        return `#${ (1 << 24 | red << 16 | green << 8 | blue).toString(16).slice(1) }`.toUpperCase();
      };

      resolve({ imageWidth, imageHeight, getPixelColor });
    };
  });
}
