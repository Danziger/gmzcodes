export interface ChunkLoadRecoveryProps {
  /** `sessionStorage` key that stamps the last recovery reload. */
  storageKey: string;
  /** Substring that marks a failed hashed script. Defaults to `/_next/static/`. */
  assetPath?: string;
}

export type ChunkLoadRecoveryScriptOptions = ChunkLoadRecoveryProps;
