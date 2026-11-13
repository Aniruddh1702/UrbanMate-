/** @type {import('next').NextConfig} */
const backendHost =
  process.env.INTERNAL_BACKEND_URL ||
  (process.env.NODE_ENV === 'production' ? 'http://backend:5000' : 'http://localhost:5000');

const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', '@urbanmate/shared'],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendHost}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
