// Plain JavaScript (not .ts): Hostinger's older Linux falls back to the WASM compiler, which cannot load a TypeScript config.

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const siteHost = new URL(siteUrl).host;

/** Extra external hosts next/image may optimise (comma-separated), e.g. a licensed image CDN. */
const imageHosts = (process.env.IMAGE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const noindex = [
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Cache-Control", value: "no-store" },
];

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Every public URL ends with "/" (e.g. /pompeii-tickets/skip-the-line/). Next redirects the other form with a 308.
  trailingSlash: true,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1600, 1920],
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
    localPatterns: [{ pathname: "/uploads/**" }, { pathname: "/images/**" }],
  },
  experimental: {
    // Server Actions check Origin against Host. Behind Hostinger's proxy, also accept the public domain.
    serverActions: { bodySizeLimit: "6mb", allowedOrigins: [siteHost, `www.${siteHost}`] },
  },
  async redirects() {
    // The Tours section moved from /pompeii-tours/ to /tours/ (December 2026): every old URL, including pages 2+, goes to its new one.
    const moved = [
      { source: "/pompeii-tours", destination: "/tours/", permanent: true },
      { source: "/pompeii-tours/:path+", destination: "/tours/:path+/", permanent: true },
    ];
    // www → apex (one canonical host).
    if (siteHost.startsWith("www.") || siteHost.startsWith("localhost") || siteHost.startsWith("127.")) return moved;
    return [
      ...moved,
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${siteHost}` }],
        destination: `${siteUrl}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: noindex },
      { source: "/login/:path*", headers: noindex },
      // Files offered in articles: saved to the visitor's device instead of opening in the browser.
      { source: "/downloads/:path*", headers: [{ key: "Content-Disposition", value: "attachment" }, ...noindex] },
      { source: "/go/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/book/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
