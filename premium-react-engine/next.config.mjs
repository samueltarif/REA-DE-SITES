import path from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    const localNodeModules = path.resolve(process.cwd(), "node_modules");
    config.resolve.modules = [localNodeModules];
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "@": path.resolve(process.cwd(), "src"),
    };
    config.resolve.fallback = {
      ...(config.resolve.fallback ?? {}),
      process: false,
    };
    return config;
  },
};

export default nextConfig;
