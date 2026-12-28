import type { ImageLoaderProps } from "next/image";

/** Maps "/projects/x/cover.png" to the WebP made by scripts/optimize-images.mjs. Other paths are served as they are. */
export default function imageLoader({ src, width }: ImageLoaderProps) {
  return /^\/(projects|profile)\/.+\.png$/.test(src) ? src.replace(/\.png$/, `-${width}.webp`) : src;
}
