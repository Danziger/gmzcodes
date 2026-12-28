import type { StackPillar } from './stack-teaser.types';

export const stackPillars = [
  { title: 'Interface', icons: ['react', 'nextjs', 'jotai'] },
  { title: 'Typed API', icons: ['typescript', 'nodejs', 'trpc'] },
  { title: 'Chain & Keys', icons: ['viem', 'wagmi', 'webcrypto'] },
  { title: 'Data & Infra', icons: ['postgres', 'supabase'] },
] as const satisfies readonly StackPillar[];

export const STACK_CARD_KICKER
  = 'Defaulting to end-to-end TypeScript, shipping simple first, and knowing when to scale off managed infra';
