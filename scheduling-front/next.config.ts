import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',
  env: readAppEnv(),
  reactStrictMode: true,
  reactCompiler: true,
  poweredByHeader: false,
  experimental: { optimizePackageImports: ['lucide-react', 'date-fns', 'motion'] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default config;

function readAppEnv() {
  const { name, version } = JSON.parse(readFileSync('./package.json', 'utf8'));
  return { APP_NAME: name, APP_VERSION: version };
}
