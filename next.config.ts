import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    // the old tool-launch template is gone: send its address to the tools themselves
    return [
      { source: "/tools", destination: "https://gelert.osintjourno.com", permanent: false },
      { source: "/tools/:path*", destination: "https://gelert.osintjourno.com", permanent: false },
    ];
  },
};

export default nextConfig;
