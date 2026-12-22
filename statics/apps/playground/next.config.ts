import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Transpile the local workspace registry package so Next.js processes JSX, CSS, and TS inside it
  transpilePackages: ["@statics/registry"],
};

export default nextConfig;

