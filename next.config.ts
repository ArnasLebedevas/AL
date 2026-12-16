import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // 90 for the two photos, so hair and edges stay crisp.
    qualities: [75, 90],
  },
  async redirects() {
    return [
      // The old CV path still works for links already out there.
      { source: "/resume.pdf", destination: "/Arnas-Lebedevas-CV.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
