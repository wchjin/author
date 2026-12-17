import { readFileSync } from 'fs';

const { version } = JSON.parse(readFileSync('./package.json', 'utf-8'));
const isDevelopment = process.env.NODE_ENV === 'development';

// 自用部署同样带上基础安全响应头；开发环境不启用 HSTS/CSP，避免热更新和本机调试受阻。
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https: wss:",
      "media-src 'self' data: blob: https:",
      "worker-src 'self' blob:",
      "frame-src 'self'",
      "manifest-src 'self'",
      'upgrade-insecure-requests',
    ].join('; '),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 网页端自托管：可用 Docker 或 `npm run build && npm start`。
  output: 'standalone',
  poweredByHeader: false,
  devIndicators: false,
  allowedDevOrigins: isDevelopment ? ['127.0.0.1'] : undefined,
  // 可选子路径部署，例如反向代理到 https://example.com/app 时设为 /app。
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
  },
  async headers() {
    if (isDevelopment) return [];
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // pdf-parse / word-extractor 仅在服务端 API 路由中使用，标记为外部包避免打包解析
  serverExternalPackages: ['pdf-parse', 'word-extractor'],
  outputFileTracingExcludes: {
    '*': [
      '.git',
      '.git/**/*',
      '.env*',
      'data',
      'data/**/*',
      'logs',
      'logs/**/*',
      'output',
      'output/**/*',
      '*.log',
      '**/*.log',
      '*.key',
      '**/*.key',
      '*.pem',
      '**/*.pem',
      'docs',
      'docs/**/*',
      '.idea/**/*',
      '.venv/**/*',
    ],
  },
  outputFileTracingIncludes: {
    '/api/parse-file': [
      './app/lib/file-parser-child.cjs',
      './node_modules/pdf-parse/**/*',
      './node_modules/node-ensure/**/*',
      './node_modules/word-extractor/**/*',
      './node_modules/saxes/**/*',
      './node_modules/xmlchars/**/*',
      './node_modules/yauzl/**/*',
      './node_modules/fd-slicer/**/*',
      './node_modules/pend/**/*',
      './node_modules/buffer-crc32/**/*',
    ],
  },
  // API routes enforce their own streaming byte limits in the route wrapper.
  experimental: {
    proxyClientMaxBodySize: '1mb',
    serverActions: {
      bodySizeLimit: '1mb',
    },
  },
};

export default nextConfig;
