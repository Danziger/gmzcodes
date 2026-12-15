import { writeFileSync } from 'node:fs';

import { renderOgPng } from '../src/og/card.ts';

const png = await renderOgPng();

writeFileSync(new URL('../public/og.png', import.meta.url), png);
