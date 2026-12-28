import type { ChunkLoadRecoveryProps } from './chunk-load-recovery.types';
import { chunkLoadRecoveryScript } from './chunk-load-recovery.utils';

export function ChunkLoadRecovery({ storageKey, assetPath }: ChunkLoadRecoveryProps) {
  return (
    <script
      id="chunk-load-recovery"
      dangerouslySetInnerHTML={{ __html: chunkLoadRecoveryScript({ storageKey, assetPath }) }}
    />
  );
}
