import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Mongoose must run in the Node.js runtime and not be bundled for the edge.
  serverExternalPackages: ["mongoose"],
  // Three.js ships ES modules that Next should transpile for the client bundle.
  transpilePackages: ["three"],
};

export default nextConfig;
