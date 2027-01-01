import createMDX from '@next/mdx'

const withMDX = createMDX({ extension: /\.mdx?$/ })

const nextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  trailingSlash: true,
  agentRules: false,
  async rewrites() {
    // The story library is its own Vercel project, "fables", whose files sit under /fables.
    return [{ source: '/fables/:path*', destination: 'https://modern-fables.vercel.app/fables/:path*' }]
  },
  async redirects() {
    // URLs published by the previous site.
    return [
      { source: '/img/:file', destination: '/images/:file', permanent: true },
      { source: '/posts/page/1/', destination: '/posts/', permanent: true },
      ...['tags', 'categories'].flatMap(name => [
        { source: '/' + name + '/', destination: '/posts/', permanent: true },
        { source: '/' + name + '/index.xml', destination: '/index.xml', permanent: true },
      ]),
    ]
  },
}

export default withMDX(nextConfig)
