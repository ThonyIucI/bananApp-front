import type { NextConfig } from 'next';
import withSerwistInit from '@serwist/next';

const isDev = process.env.NODE_ENV === 'development';

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  // Disable SW in dev to avoid stale cache issues during development
  disable: isDev,
  additionalPrecacheEntries: [{ url: '/~offline', revision: crypto.randomUUID() }],
});

const nextConfig: NextConfig = {
  // Allow LAN access during development (phone testing, etc.)
  // Next 16 blocks /_next/* and /__nextjs_* from non-localhost origins by default.
  allowedDevOrigins: ['192.168.18.5', '192.168.*.*', '10.*.*.*'],
  // Piper WASM needs SharedArrayBuffer → requires cross-origin isolation.
  // Only enabled in production: SharedArrayBuffer requires a secure context
  // (HTTPS or localhost), so enforcing COEP/COOP over http://<LAN-IP> just
  // breaks Google OAuth popups and mobile testing without any benefit.
  async headers() {
    if (isDev) return [];
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
  serverExternalPackages: ['@diffusionstudio/vits-web', 'onnxruntime-web'],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    }
    config.experiments = { ...config.experiments, asyncWebAssembly: true };
    return config;
  },
};

export default withSerwist(nextConfig);
