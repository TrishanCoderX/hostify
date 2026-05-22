/** @type {import('next').NextConfig} */
const path = require('path');

const nextConfig = {
  transpilePackages: ['@hostify/ui', '@hostify/types', '@hostify/utils'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'cdn.hostify.app' },
    ],
  },
  experimental: {},
  webpack: (config) => {
    config.resolve.modules = [
      path.join(__dirname, 'node_modules'),
      path.join(__dirname, '../../node_modules'),
      'node_modules',
    ];
    return config;
  },
};

module.exports = nextConfig;
