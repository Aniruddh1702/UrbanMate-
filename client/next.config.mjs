/** @type {import('next').NextConfig} */
const backendHost =
  process.env.INTERNAL_BACKEND_URL ||
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (!process.env.VERCEL && process.env.NODE_ENV !== 'production'
    ? 'http://localhost:5001'
    : !process.env.VERCEL && process.env.NODE_ENV === 'production'
    ? 'http://backend:5000'
    : undefined);

const nextConfig = {
  reactStrictMode: true,
  output: process.env.VERCEL ? undefined : 'standalone',
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', '@urbanmate/shared'],
  async rewrites() {
    if (!backendHost) return [];
    return [
      {
        source: '/api/:path*',
        destination: `${backendHost}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
