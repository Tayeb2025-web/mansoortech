/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "qpigjfjixaqjuusotabj.supabase.co",
        pathname: "/storage/v1/object/public/product-media/**",
      },
    ],
  },
};
export default nextConfig;
