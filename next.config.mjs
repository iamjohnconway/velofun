
/** @type {import('next').NextConfig} */

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true';

const nextConfig = {
  env: {
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? '/velofun' : '',
  },
  reactStrictMode: true,

  // Generate static HTML/CSS/JS for GitHub Pages
  output: 'export',

  // GitHub repository subpath
  basePath: isGitHubPages ? '/velofun' : '',

  // Generate directory-based routes
  trailingSlash: true,

  // GitHub Pages does not support Next.js image optimization server
  images: {
    unoptimized: true,
  },

  poweredByHeader: false,

  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
