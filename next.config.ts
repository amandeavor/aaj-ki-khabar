import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "@sanity/icons"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "cdn.tazasamacharlive.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/:key((?!robots)[a-zA-Z0-9-]{8,128})\\.txt",
        destination: "/api/indexnow/key?key=:key",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "tazasamacharlive.com" }],
        destination: "https://www.tazasamacharlive.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    const buildCsp = (allowUnsafeEval: boolean) =>
      [
        "default-src 'self'",
        `script-src 'self' 'unsafe-inline'${allowUnsafeEval ? " 'unsafe-eval'" : ""} https://www.youtube.com https://platform.twitter.com https://www.instagram.com https://core.sanity-cdn.com https://*.sanity-cdn.com https://static.cloudflareinsights.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://adservice.google.com https://*.adtrafficquality.google`,
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data: https://fonts.gstatic.com https://*.sanity.io",
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://platform.twitter.com https://www.instagram.com https://*.sanity.io https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.adtrafficquality.google",
        "connect-src 'self' https://*.sanity.io wss://*.sanity.io https://sanity-cdn.com https://*.sanity-cdn.com https://cloudflareinsights.com https://www.google-analytics.com https://*.google-analytics.com https://pagead2.googlesyndication.com https://*.adtrafficquality.google",
      ].join("; ");

    const securityHeaders = [
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      {
        key: "X-Frame-Options",
        value: "SAMEORIGIN",
      },
      {
        key: "X-Content-Type-Options",
        value: "nosniff",
      },
      {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
      },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      },
      {
        key: "Content-Security-Policy",
        value: buildCsp(false),
      },
    ];

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/studio/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: buildCsp(true),
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/api/draft-mode/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/api/revalidate",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store",
          },
        ],
      },
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=900",
          },
        ],
      },
      {
        source: "/category/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=900",
          },
        ],
      },
      {
        source: "/state/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=900",
          },
        ],
      },
      {
        source:
          "/:category((?!api|_next|studio|category|state|author|search|about|editorial-policy|corrections-policy|grievance-officer|privacy-policy|terms|disclaimer|contact|news-sitemap\\.xml|sitemap\\.xml|rss\\.xml|ads\\.txt|robots\\.txt|favicon\\.ico)[^/]+)/:slug",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=300, stale-while-revalidate=900",
          },
        ],
      },
      {
        source: "/news-sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=120",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
