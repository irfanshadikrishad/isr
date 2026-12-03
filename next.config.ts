import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'i.ibb.co.com',
      },
      { hostname: 'ik.imagekit.io' },
    ],
  },
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  allowedDevOrigins: ['192.168.0.102'],
  agentRules: false,
}

export default nextConfig
