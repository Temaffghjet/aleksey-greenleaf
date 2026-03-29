import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Меньше шансов, что CDN отдаст старый HTML краулерам (Telegram кэширует превью отдельно). */
  async headers() {
    return [
      {
        source: "/partner/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/",
        destination: "/partner/svetlana-apisarova",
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
