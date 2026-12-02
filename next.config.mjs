/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // خروجی مستقل برای ایمیج داکر کوچک (‎.next/standalone)
  output: 'standalone',
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
