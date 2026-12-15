/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["dev.jackjona.com"],
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/img/:path*",
        destination: "https://image.tmdb.org/t/p/:path*",
      },
    ];
  },
};

const { withSentryConfig } = require("@sentry/nextjs/config");

const turbopackEnv = process.env.TURBOPACK;
const isTurbopack =
  (turbopackEnv && turbopackEnv !== "false" && turbopackEnv !== "0") ||
  process.argv.includes("--turbo");

const sentryWebpackPluginOptions = {
  org: "jackj",
  project: "vidore",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  webpack: {
    ...(!isTurbopack && {
      treeshake: {
        removeDebugLogging: true,
      },
    }),
    automaticVercelMonitors: true,
  },
};

module.exports = withSentryConfig(nextConfig, sentryWebpackPluginOptions);

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
