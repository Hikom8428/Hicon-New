// /products filters become path segments internally so each view can be ISR-cached.
const filter = (key) => ({ type: "query", key, value: `(?<${key}>[a-z0-9-]+)` });

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  // Shared hosting's MySQL plan caps concurrent connections; one build worker at a
  // time keeps static-generation (which hits the DB) from opening dozens of pools.
  experimental: { cpus: 1 },
  // No remotePatterns: external image URLs can be on any host, and SmartImage serves them directly.
  images: { formats: ["image/avif", "image/webp"] },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/products", has: [filter("category"), filter("industry")], destination: "/products-filter/:category/:industry" },
        { source: "/products", has: [filter("category")], destination: "/products-filter/:category/_" },
        { source: "/products", has: [filter("industry")], destination: "/products-filter/_/:industry" },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};
export default nextConfig;
