import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/*': ['./content/recipes/**/*.md', './content/*.json'] },
  outputFileTracingExcludes: {
    '/*': [
      './.local/**/*',
      './tools/image-enhancements/**/*',
      './output/**/*',
      './content/recipes/*/images/**/*',
      './public/content/recipes/**/*',
    ],
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" },
      ],
    }];
  },
  images: {
    localPatterns: [
      { pathname: '/content/recipes/*/images/*' },
      { pathname: '/**', search: '' },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
  },
};

export default function config(phase: string) {
  return withNextIntl(phase === PHASE_DEVELOPMENT_SERVER ? {
    ...nextConfig,
    pageExtensions: ['dev.ts', 'tsx', 'ts', 'jsx', 'js'],
    async rewrites() {
      return {
        beforeFiles: [{
          source: '/content/recipes/:slug/images/:image',
          destination: '/api/dev-recipe-images/:slug/:image',
        }],
      };
    },
  } : nextConfig);
}
