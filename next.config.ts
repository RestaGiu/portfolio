import type { NextConfig } from "next";
import widths from "./lib/image-widths.json";

const nextConfig: NextConfig = {
  // Cloudflare Pages serves the generated files directly; no Node server is required.
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    // The WebP files are made ahead of time by scripts/optimize-images.mjs.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    imageSizes: widths.slice(0, 1),
    deviceSizes: widths.slice(1),
  },
};

export default nextConfig;
