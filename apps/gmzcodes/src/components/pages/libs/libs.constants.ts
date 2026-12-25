import type { Lib } from './libs.types';

export const libs = [
  {
    name: 'corre',
    description: 'Declarative React hooks for setTimeout, setInterval, requestAnimationFrame, and throttling.',
    npmName: '@gmzcodes/corre',
    status: 'stable',
    docsPath: '/libs/corre',
  },
  {
    name: 'eslint-config',
    description: 'Shared ESLint, Stylelint, and EditorConfig presets for Astro, Next.js, React, Node, and plain JS/TS.',
    npmName: '@gmzcodes/eslint-config',
    status: 'stable',
    docsPath: null,
  },
  {
    name: 'styling',
    description: 'Shared SCSS reset, utilities, media-query mixins, tokens skeleton, and focusActive helper.',
    npmName: '@gmzcodes/styling',
    status: 'stable',
    docsPath: '/libs/styling',
  },
] as const satisfies readonly Lib[];
