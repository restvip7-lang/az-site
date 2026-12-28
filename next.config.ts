import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // A baseline policy that needs no list of script hosts: no plugins, no <base> hijacking,
  // forms only to this site, no framing by other sites.
  { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'" },
];

const nextConfig: NextConfig = {
  // On our own server the site runs from a self-contained build (Dockerfile); Vercel builds its own way.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  poweredByHeader: false,
  // One URL form everywhere: sections and cards end with "/", the other form gets a 308.
  trailingSlash: true,
  // …but the redirect itself is done in middleware, so that old URLs reach their target in one hop.
  skipTrailingSlashRedirect: true,
  // BUILD_CPUS=1 on a small server: fewer build workers, less memory.
  experimental: {
    globalNotFound: true,
    // Pages rendered on request stay in memory (cacheMaxMemorySize below) instead of on disk: crawlers walk every
    // filter combination of the catalogue, and on our own server that filled ~1 GB of disk in 20 minutes.
    isrFlushToDisk: false,
    ...(process.env.BUILD_CPUS ? { cpus: Number(process.env.BUILD_CPUS) } : {}),
  },
  cacheMaxMemorySize: 64 * 1024 * 1024,
  // A page built at deploy time may wait for the database on a busy server: more than the default 60 s.
  staticPageGenerationTimeout: 180,
  // Fonts and the photo that the share-image routes read from disk at runtime.
  outputFileTracingIncludes: {
    "/api/og/[file]": ["./src/fonts/og/**", "./public/img/dest/**"],
    // pdfkit loads its standard fonts by a computed path, so the tracer misses them.
    "/api/pdf/[file]": ["./src/fonts/og/**", "./node_modules/pdfkit/js/standard-fonts/**"],
    "/[lang]/opengraph-image": ["./src/fonts/og/**", "./public/img/dest/istanbul.webp"],
    // The image route reads our own pictures from disk (see src/app/api/img/route.ts).
    "/api/img": ["./public/img/**", "./public/brand/**", "./public/citizenship/**"],
  },
  images: {
    // Every next/image goes through our own resizer /api/img/ (src/lib/image-loader.ts): works the same on
    // Vercel and on our own server, with no per-image quota. The patterns below document the allowed sources;
    // the route itself enforces them (src/lib/image-sizes.ts).
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    remotePatterns: [
      // Photos on our own server (MEDIA_DIR).
      { protocol: "https", hostname: "azpo.ru", pathname: "/media/**" },
      // Photos uploaded in the admin (Supabase Storage, public bucket).
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      // Cover photos of the district guides (Unsplash licence: free use, hotlinking allowed).
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
    deviceSizes: [640, 828, 1080, 1280, 1920],
    // Same list as IMG_QUALITIES in src/lib/image-sizes.ts (Next 16 requires it to be declared).
    qualities: [60, 70, 75, 85],
    imageSizes: [96, 256, 384],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Static photos and the hero film change rarely: a week in browsers and CDNs, then revalidated.
      ...["/img/:path*", "/video/:path*", "/brand/:path*", "/citizenship/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      })),
    ];
  },
  async rewrites() {
    // Sitemap children named as in the spec: /sitemap-categories-ru.xml → route handler.
    return [{ source: "/sitemap-:name.xml", destination: "/sitemaps/:name" }];
  },
};

export default nextConfig;
