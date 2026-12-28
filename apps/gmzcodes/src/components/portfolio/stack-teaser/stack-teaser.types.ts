export type StackIconId =
  | 'typescript'
  | 'react'
  | 'nextjs'
  | 'jotai'
  | 'nodejs'
  | 'trpc'
  | 'postgres'
  | 'supabase'
  | 'viem'
  | 'wagmi'
  | 'webcrypto';

export interface StackPillar {
  title: string;
  icons: readonly StackIconId[];
}
