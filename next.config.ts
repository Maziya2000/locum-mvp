import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Allows files up to 10 Megabytes
    },
  },
};

export default nextConfig;