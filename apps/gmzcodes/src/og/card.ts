import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createElement as h, type ReactNode } from 'react';
import satori from 'satori';
import sharp from 'sharp';

const WIDTH = 1200;
const HEIGHT = 630;

// Resolved from the app root. `next build` runs with that cwd,
// and the prerender bundle rewrites import.meta.url to dist/, so source-relative URLs miss.
const fontsDir = join(process.cwd(), 'src/assets/fonts');
const logoPath = join(process.cwd(), 'public/logo/gmzcodes-t-e-64.png');

const font = (name: string) => readFileSync(join(fontsDir, name));

const COLORS = ['#ffffff', '#ffff00', '#ff00ff', '#0000ff', '#000000'] as const;
const LINKS = ['LinkedIn', 'Stack Overflow', 'GitHub', 'NPM', 'CV'] as const;

function card(): ReactNode {
  const logo = `data:image/png;base64,${ readFileSync(logoPath).toString('base64') }`;

  return h(
    'div',
    {
      style: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: 1040,
        height: 518,
        background: '#ffffff',
        padding: '56px 80px',
        fontFamily: 'Josefin Sans',
        color: '#0000ff',
      },
    },
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center' } },
      h('img', { src: logo, width: 48, height: 48 }),
      h('div', {
        style: {
          marginLeft: 16,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 1.5,
          color: '#000000',
        },
      }, 'GMZCODES'),
    ),
    h('div', {
      style: {
        display: 'flex',
        marginTop: 28,
        fontFamily: 'Cardo',
        fontSize: 84,
        fontWeight: 700,
        lineHeight: 1,
        color: '#0000ff',
      },
    }, 'Dani Gámez Franco'),
    h('div', {
      style: {
        display: 'flex',
        marginTop: 20,
        fontSize: 26,
        lineHeight: 1.3,
        maxWidth: 980,
      },
    }, 'Staff Web3 Software Engineer / Architect, Summa Cum Laude Computer Science Engineer, '
      + 'Top 1.5% at StackOverflow'),
    h('div', {
      style: { display: 'flex', marginTop: 14, fontSize: 26, lineHeight: 1.3 },
    }, 'JS, TS, React, Next.js, Node.js, tRPC, Clean Software Architecture'),
    h(
      'div',
      { style: { display: 'flex', marginTop: 18, fontSize: 26 } },
      ...LINKS.map((label, index) => h('div', {
        style: {
          display: 'flex',
          marginRight: index === LINKS.length - 1 ? 0 : 18,
          borderBottom: '3px solid #ff00ff',
          paddingBottom: 1,
        },
      }, label)),
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 40,
        },
      },
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center' } },
        ...COLORS.map((color, index) => h('div', {
          style: {
            width: 36,
            height: 36,
            marginRight: index === COLORS.length - 1 ? 0 : 14,
            borderRadius: 36,
            background: color,
            border: color === '#ffffff' ? '1px solid rgba(0, 0, 0, 0.12)' : '0 solid transparent',
            boxShadow: `0 0 18px 4px ${ color === '#ffffff' ? 'rgba(0, 0, 0, 0.18)' : color }`,
          },
        })),
      ),
      h('div', {
        style: {
          display: 'flex',
          background: '#ff0000',
          color: '#ffffff',
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 0.4,
          padding: '10px 12px 8px',
          boxShadow: '0 0 18px 4px rgba(255, 0, 0, 0.35)',
        },
      }, 'HIRING?'),
    ),
  );
}

export async function renderOgPng(): Promise<Buffer> {
  const svg = await satori(card(), {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Cardo', data: font('Cardo-Bold.ttf'), weight: 700 },
      { name: 'Josefin Sans', data: font('JosefinSans-Regular.woff'), weight: 400 },
      { name: 'Josefin Sans', data: font('JosefinSans-Bold.woff'), weight: 700 },
    ],
  });

  return sharp(Buffer.from(svg)).png().toBuffer();
}
