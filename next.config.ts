import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sent with every page: don't guess file types, don't leak full addresses to
  // other sites, and don't let another site put this one inside a frame.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
