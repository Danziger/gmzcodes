import { execSync } from 'node:child_process';

import type { NextConfig } from 'next';

const COMMIT_HASH = (() => {
  try {
    return execSync('git rev-parse HEAD').toString().trim();
  } catch {
    return 'unknown';
  }
})();

const nextConfig: NextConfig = {
  transpilePackages: ['@gmzcodes/ui'],
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,
  env: {
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString(),
    NEXT_PUBLIC_COMMIT_HASH: COMMIT_HASH,
  },
};

export default nextConfig;
