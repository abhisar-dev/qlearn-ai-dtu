/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const rawApiUrl = process.env.NEXT_PUBLIC_API_URL;
const sameOriginProxy = rawApiUrl === "" || rawApiUrl === "same-origin";
const apiUrl = sameOriginProxy ? "" : rawApiUrl !== undefined ? rawApiUrl : "http://localhost:8000";
const backendInternalUrl = (process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const connectSrc = sameOriginProxy
  ? `'self'`
  : isProd
  ? `'self' ${apiUrl}`
  : `'self' ${apiUrl} http://localhost:8000 http://127.0.0.1:8000`;
const scriptSrc = isProd ? `'self' 'unsafe-inline'` : `'self' 'unsafe-inline' 'unsafe-eval'`;

const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backendInternalUrl}/api/:path*` },
      { source: "/health", destination: `${backendInternalUrl}/health` },
    ];
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      {
        key: "Content-Security-Policy",
        value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://images.unsplash.com; font-src 'self' data:; connect-src ${connectSrc}; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`,
      },
    ];
    if (isProd) {
      headers.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      });
    }
    return [{ source: "/(.*)", headers }];
  },
};

export default nextConfig;
