import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "prais-catalog.famall-obs.ru",
        pathname: "/wp-content/**",
      },
    ],
  },
};

export default nextConfig;
