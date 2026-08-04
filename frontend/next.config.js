const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true, // ✅ allows production build even if TS errors exist
  },
  eslint: {
    ignoreDuringBuilds: true, // ✅ also skip ESLint errors during build
  },
  images: {
    domains: [
      'localhost',
      '127.0.0.1',
      'api.metaxmart.com',
      'metaxmart.com',
    ],
    minimumCacheTTL: 60,
  },
  compress: true,
};

module.exports = nextConfig;

