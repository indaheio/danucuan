import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Upload foto produk lewat server action (batas request Vercel sekitar 4,5 MB)
  experimental: { serverActions: { bodySizeLimit: '4.5mb' } },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cjs'],
      '.js': ['.js', '.jsx'],
      '.mjs': ['.mjs'],
    }

    return webpackConfig
  },
  images: {
    // Foto produk disajikan oleh Payload lewat /api/media/file/<nama-file>
    localPatterns: [{ pathname: '/api/media/file/**' }],
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
