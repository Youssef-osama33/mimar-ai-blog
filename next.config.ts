import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This blog reads/writes live Markdown files and JSON comments from disk,
  // so disable experimental cacheComponents to allow standard dynamic rendering.
  cacheComponents: false,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
