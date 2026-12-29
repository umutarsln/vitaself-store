/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Ürün görselleri Shopify CDN'inden gelir.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com', pathname: '/s/files/**' }],
  },
}

export default nextConfig
