import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from external sources (book covers)
  images: {
    remotePatterns: [
      { hostname: "covers.openlibrary.org" },
      { hostname: "images.unsplash.com" },
      { hostname: "via.placeholder.com" },
      { hostname: "m.media-amazon.com" },
      { hostname: "picsum.photos" },
      { hostname: "placehold.co" },
    ],
  },
  // Allow requests from the Replit proxy in dev mode
  allowedDevOrigins: ["*"],
  // Prevent browser from caching JS/CSS chunks in dev — avoids stale-chunk 404s
  // after a dev-server restart (which generates new content hashes).
  async headers() {
    if (process.env.NODE_ENV !== "production") {
      return [
        {
          source: "/_next/static/:path*",
          headers: [
            {
              key: "Cache-Control",
              value: "no-store, must-revalidate",
            },
          ],
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
