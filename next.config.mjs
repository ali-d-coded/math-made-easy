/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets phones on the home network open the dev server. No effect in production.
  allowedDevOrigins: ['192.168.*.*'],
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
};

export default nextConfig;
