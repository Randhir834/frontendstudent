import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* SEO and Performance Optimizations */
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header for security
  
  // Disable turbopack to use webpack
  experimental: {
    // turbo: false // Disable turbopack explicitly if needed
  },
  
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'zeitdsmatfzvxtufpcst.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Disable image optimization for external images if needed
    unoptimized: process.env.NODE_ENV === 'production',
  },

  // Headers for SEO and security
  // Old URL kept working: /privacy permanently redirects to the dedicated page
  async redirects() {
    return [
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
        ],
      },
      // Development assets can change without a new URL during Fast Refresh.
      ...(process.env.NODE_ENV === 'production' ? [
        // Long cache for static assets (images, fonts, etc.)
        {
          source: '/(.*)\\.(jpg|jpeg|png|webp|avif|gif|svg|ico|woff|woff2|ttf|otf|eot)',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=31536000, immutable',
            },
          ],
        },
        // Cache for Next.js static files
        {
          source: '/_next/static/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=31536000, immutable',
            },
          ],
        },
        // Cache for optimized images from next/image
        {
          source: '/_next/image/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'public, max-age=31536000, immutable',
            },
          ],
        },
      ] : []),
    ]
  },

  // Generate static pages for better SEO
  output: 'standalone',
  
  // Optimized for production
  reactStrictMode: true,
};

export default nextConfig;
