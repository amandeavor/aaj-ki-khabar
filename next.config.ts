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
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://platform.twitter.com https://www.instagram.com https://core.sanity-cdn.com https://*.sanity-cdn.com https://static.cloudflareinsights.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data: https://fonts.gstatic.com https://*.sanity.io",
          "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://platform.twitter.com https://www.instagram.com https://*.sanity.io",
          "connect-src 'self' https://*.sanity.io wss://*.sanity.io https://sanity-cdn.com https://*.sanity-cdn.com https://cloudflareinsights.com",
        ].join("; "),
      },
    ];

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=0, must-revalidate",
          },
        ],
      },
      {
        source: "/category/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=0, must-revalidate",
          },
        ],
      },
      {
        source: "/state/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=0, must-revalidate",
          },
        ],
      },
      {
        source:
          "/:category((?!api|_next|studio|category|state|author|search|about|editorial-policy|corrections-policy|grievance-officer|privacy-policy|terms|contact|news-sitemap\\.xml|sitemap\\.xml|robots\\.txt|favicon\\.ico)[^/]+)/:slug",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=0, must-revalidate",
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
