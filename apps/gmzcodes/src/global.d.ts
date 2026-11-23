interface Window {
  v?: () => string;
  DocumentTouch?: new () => unknown;
}

interface Navigator {
  userAgentData?: { mobile?: boolean };
}

declare module 'meta-png' {
  export function addMetadata(data: Uint8Array, key: string, value: string): Uint8Array;
  export function getMetadata(data: Uint8Array, key: string): string | undefined;
}
