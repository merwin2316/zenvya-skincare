import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

const heroVideoPath = join(
  process.cwd(),
  "public",
  "media",
  "hero-botanical-ritual.mp4",
);

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_HERO_VIDEO_SRC: existsSync(heroVideoPath)
      ? "/media/hero-botanical-ritual.mp4?v=1"
      : "",
  },
  async headers() {
    return [{ source: '/admin/:path*', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
      { key: 'Cache-Control', value: 'no-store' },
    ] }];
  },
};

export default nextConfig;
