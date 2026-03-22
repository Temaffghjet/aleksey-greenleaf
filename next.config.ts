import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/",
        destination: "/partner/natalya-matveeva",
        permanent: false,
      },
    ];
  },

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
