import type { NextConfig } from "next";

import path from "path";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.5", "192.168.1.5:3000", "localhost:3000"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
