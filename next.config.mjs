/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/vmsoftsys",
  trailingSlash: true,
  output: "export",
  images: {
    unoptimized: true,
    domains: ["localhost", "digitalmarketingbengaluru.co.in"],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "digitalmarketingbengaluru.co.in",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "digitalmarketingbengaluru.co.in",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
