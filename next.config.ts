import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { ALIAS_HOSTS, CANONICAL_ORIGIN } from "./lib/site";

const nextConfig: NextConfig = {
  // Arena's proxied live preview host needs access to Next's dev-only HMR/font endpoints.
  allowedDevOrigins: [
    "3000-ihasn9avthxmrjf3y974r.e2b.app",
    "3000-iujhwggudnzs6zopwi5s5.e2b.app",
    ...(process.env.E2B_SANDBOX_ID ? [`3000-${process.env.E2B_SANDBOX_ID}.e2b.app`] : [])
  ],
  // Pin tracing to this app when a parent directory has another lockfile (avoids wrong root on CI/Vercel).
  outputFileTracingRoot: process.cwd(),
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 88]
  },
  async headers() {
    // Static, build-time CSP. Kept out of middleware on purpose: a per-request
    // nonce forces every route into dynamic SSR (a Vercel Function per hit),
    // which is what blew up Active CPU. A static policy lets pages stay CDN-cached.
    const developmentEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${developmentEval} https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com https://challenges.cloudflare.com https://scripts.simpleanalyticscdn.com https://cdn.jsdelivr.net https://www.clarity.ms https://scripts.clarity.ms https://tobira.ai`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      // The Vapi widget loads its Lucide icon font from unpkg (lucide-static).
      "font-src 'self' data: https://unpkg.com https://tobira.ai",
      // vapi/daily/jsdelivr are required by the chat widget.
      "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://vitals.vercel-insights.com https://*.vercel-insights.com https://challenges.cloudflare.com https://queue.simpleanalyticscdn.com https://api.vapi.ai https://*.vapi.ai wss://*.vapi.ai https://*.daily.co wss://*.daily.co https://cdn.jsdelivr.net https://*.clarity.ms https://c.bing.com https://tobira.ai",
      "worker-src 'self' blob:",
      "media-src 'self' blob: data:",
      "frame-src https://www.googletagmanager.com https://challenges.cloudflare.com https://*.daily.co https://tobira.ai",
      "form-action 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'self'",
      "upgrade-insecure-requests"
    ].join("; ");

    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self \"https://tobira.ai\"), geolocation=(), browsing-topics=()"
          }
        ]
      },
      {
        source: "/hq/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Content-Security-Policy", value: `default-src 'self'; script-src 'self' 'unsafe-inline'${developmentEval}; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` }
        ]
      }
    ];
  },
  async redirects() {
    return [
      // One domain: retired/alias hosts 301 to the canonical origin (path + query preserved)
      // so search engines consolidate on a single URL set. Runs before every other rule.
      ...ALIAS_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replace(/\./g, "\\.") }],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true
      })),
      // Retire the legacy public catalog; private /hq and API routes are unchanged.
      // /website-design and /industries are live again as the local search layer, so they are
      // deliberately absent from this list. Their pages are what towns and trades can rank with.
      ...["/services","/systems","/portfolio","/demo","/jax"].map((source) => ({ source, destination: "/#solutions", permanent: true })),
      { source: "/faq", destination: "/#faq", permanent: true },
      { source: "/contact", destination: "/intake", permanent: true },
      // Legacy redirects
      { source: "/jax-coming-soon", destination: "/#solutions", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms-of-service", destination: "/terms", permanent: true },
      { source: "/case-studies", destination: "/#solutions", permanent: true },
      { source: "/dashboard", destination: "/", permanent: true },
      { source: "/register", destination: "/intake", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/contact.html", destination: "/intake", permanent: true }
    ];
  },
  async rewrites() {
    return [
      { source: "/.well-known/:path*", destination: "/well-known/:path*" }
    ];
  }
};

export default withSentryConfig(nextConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "chaoticallyorganizedai",

  project: "sentry-canary-apple",

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  webpack: {
    // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
    // See the following for more information:
    // https://docs.sentry.io/product/crons/
    // https://vercel.com/docs/cron-jobs
    automaticVercelMonitors: true,

    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  }
});
