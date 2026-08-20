import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHost = supabaseUrl ? new URL(supabaseUrl).hostname : undefined;

const nextConfig: NextConfig = {
  experimental: {
    viewTransition: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHost ? [
      {
        hostname: supabaseHost,
        pathname: "/storage/v1/object/public/images/**",
        protocol: "https",
      },
    ] : [],
  },
};

export default nextConfig;
