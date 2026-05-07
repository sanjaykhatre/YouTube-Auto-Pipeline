/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["fluent-ffmpeg", "sharp", "node-gtts"],
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
