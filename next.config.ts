import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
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

// Sites kept as static files in public/. Cloudflare opens their index.html by itself,
// but `next dev` does not, so the folders are mapped to it during development only.
const staticSites = ["onda-brilla", "terrabrada-mx-park", "construction-management", "cv-assistant"];

const developmentConfig: NextConfig = {
  ...nextConfig,
  output: undefined, // Rewrites are not available with "export".
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: staticSites.flatMap((site) => [
      { source: `/${site}`, destination: `/${site}/index.html` },
      { source: `/${site}/:path*`, destination: `/${site}/:path*/index.html` },
    ]),
    fallback: [],
  }),
};

export default function config(phase: string): NextConfig {
  return phase === PHASE_DEVELOPMENT_SERVER ? developmentConfig : nextConfig;
}
