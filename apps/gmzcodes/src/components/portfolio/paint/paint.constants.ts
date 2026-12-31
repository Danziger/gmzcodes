import type { PaintColor } from './paint.types';

export const PAINT_COLORS: PaintColor[] = [
  { hex: '#FFFFFF', shadow: 'rgba(0, 0, 0, .125)', label: 'White (#FFF)' },
  { hex: '#FFFF00', shadow: 'rgba(255, 200, 0, .75)', label: 'Yellow (#FF0)' },
  { hex: '#FF00FF', shadow: 'rgba(255, 0, 255, .5)', label: 'Magenta (#F0F)' },
  { hex: '#0000FF', shadow: 'rgba(0, 0, 255, .5)', label: 'Blue (#00F)' },
  { hex: '#000000', shadow: 'rgba(0, 0, 0, .5)', label: 'Black (#000)' },
];

export const COLOR_TO_FREQ: Record<string, number> = {
  '#FFFFFF': 130,
  '#FFF': 130,
  '#FFFF00': 140,
  '#FF00FF': 150,
  '#0000FF': 160,
  '#000000': 170,
  '#000': 170,
};

export const FILENAMES = [
  'masterpiece',
  'art',
  'professional-painting',
  'artwork',
];

export const FILENAME_ADJECTIVES = [
  '-such-wow',
  '-much-wow',
  '-so-great',
  '-so-good',
  '-tis-great',
  '-tis-good',
  '-very-want',
  '',
];

export const PAINT_KEY_RATE = 50;

export const PAINT_CLEAR_CONFIRM = 'You will lose your current progress. Are you sure you want to proceed?';
