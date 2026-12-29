interface Window {
  v?: () => string;
  DocumentTouch?: new () => unknown;
}

interface NavigatorUserAgentData {
  mobile?: boolean;
}

interface Navigator {
  userAgentData?: NavigatorUserAgentData;
}

declare module 'meta-png' {
  export function addMetadata(data: Uint8Array, key: string, value: string): Uint8Array;
  export function getMetadata(data: Uint8Array, key: string): string | undefined;
}
