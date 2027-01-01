import type { NextConfig } from 'next';

function parseRemotePattern(rawUrl?: string) {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    return {
      protocol: parsed.protocol.replace(':', '') as 'http' | 'https',
      hostname: parsed.hostname,
      ...(parsed.port ? { port: parsed.port } : {}),
      pathname: '/media/**',
    };
  } catch {
    return null;
  }
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001/api/v1';
const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8001';

let apiOrigin = 'http://localhost:8001';
try {
  apiOrigin = new URL(apiUrl).origin;
} catch {
  // Keep localhost fallback
}

let wsOrigin = 'ws://localhost:8001';
try {
  wsOrigin = new URL(wsUrl).origin;
} catch {
  // Keep localhost fallback
}

const isDev = process.env.NODE_ENV !== 'production';

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https: ${apiOrigin}`,
  "font-src 'self' data: https:",
  `connect-src 'self' ${apiOrigin} ${wsOrigin}`,
  "frame-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const dynamicPattern = parseRemotePattern(apiUrl);

const nextConfig: NextConfig = {
  output: 'standalone',
  devIndicators: false,
  images: {
    remotePatterns: [
      ...(dynamicPattern ? [dynamicPattern] : []),
      {
        protocol: 'https',
        hostname: 'emailcampaign-api.musfiqdehan.com',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8001',
        pathname: '/media/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: cspDirectives },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(self), geolocation=()',
          },
          ...(isDev
            ? []
            : [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=31536000; includeSubDomains; preload',
                },
              ]),
        ],
      },
    ];
  },
};

export default nextConfig;
