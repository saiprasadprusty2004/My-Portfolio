export default {
  devIndicators: false,
  experimental: { cpus: 2 },
  async headers() {
    return [
      "/assets/:path*",
      "/fonts/:path*",
      "/shelf/:path*",
      "/icons/:path*",
      "/stars.svg",
    ].map((source) => ({
      source,
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    }));
  },
};
