/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/spotify',
        destination: '/?utm_source=spotify',
        permanent: false,
      },
    ]
  },
}

module.exports = nextConfig
