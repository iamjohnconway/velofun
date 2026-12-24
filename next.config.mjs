
/** @type {import('next').NextConfig} */

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true';

const BASE_PATH = isGitHubPages ? '/velofun' : '';

const nextConfig = {
  reactStrictMode: true,

  // Static export for GitHub Pages
  output: 'export',

  // GitHub Pages repository subpath
  basePath: BASE_PATH,

  // Directory-based static routes
  trailingSlash: true,

  // Make the base path available to client-side code
  env: {
    NEXT_PUBLIC_BASE_PATH: BASE_PATH,
  },

  // GitHub Pages has no Next.js image optimization server
  images: {
    unoptimized: true,
  },

  poweredByHeader: false,

  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;

