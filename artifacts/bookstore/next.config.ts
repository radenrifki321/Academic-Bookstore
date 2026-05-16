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
};

export default nextConfig;
