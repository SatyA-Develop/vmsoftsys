/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "",
  trailingSlash: true,
  output: "export",
  images: {
    unoptimized: true,
    domains: ["localhost", "vmsoftsys.com"],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "vmsoftsys.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "vmsoftsys.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
