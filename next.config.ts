
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbopackPluginRuntimeStrategy: "childProcesses",
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sahyadale.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "amwoodo.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "silpakarman.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "bamboobootcamp.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.kulturafilipino.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "meticulousbplans.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
