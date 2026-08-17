/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Pin the workspace root to this directory. Without this, Turbopack walks up
  // and can pick a lockfile from a parent folder as the root.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
