const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ...existing code...

  webpack: (config, { dev, isServer }) => {
    if (dev) {
      // Use memory cache in development
      config.cache = {
        type: 'memory',
      };
    } else {
      // Use filesystem cache in production
      config.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
        cacheDirectory: path.resolve(__dirname, '.next/cache'),
        store: 'pack',
        name: isServer ? 'server' : 'client',
        version: '1.0.0',
        compression: 'brotli',
        serialize: {
          // Use Buffer for large strings
          bigint: true,
          map: true,
          set: true,
          buffer: true,
          stringify: false,
        },
      };
    }

    return config;
  },

  // ...existing code...
};

module.exports = nextConfig;
