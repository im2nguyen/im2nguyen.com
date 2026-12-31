import { posts, origin } from '../lib/posts'
export default function sitemap() {
  return ['/', '/posts/', ...posts.map(post => post.url)].map(path => ({url: origin + path}))
}
