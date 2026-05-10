/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build minimalista para Docker: gera .next/standalone com tudo necessário
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
    ],
  },
  // Compress assets (nginx pode também, mas redundância é ok)
  compress: true,
  // Desabilita o telemetry banner em prod
  poweredByHeader: false,
}

export default nextConfig
