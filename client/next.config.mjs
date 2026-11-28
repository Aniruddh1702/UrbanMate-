/** @type {import('next').NextConfig} */
const backendHost =
  process.env.INTERNAL_BACKEND_URL ||
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === 'production' && !process.env.VERCEL ? 'http://backend:5000' : 'http://localhost:5000');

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
