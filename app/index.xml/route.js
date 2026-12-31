import { posts, title, origin } from '../../lib/posts'
import { marked } from 'marked'

export const dynamic = 'force-static'

function cdata(value) {
  return '<![CDATA[' + value.replaceAll(']]>', ']]]]><![CDATA[>') + ']]>'
}

export function GET() {
  const items = posts.map(post => {
    const url = origin + post.url
    const html = marked.parse(post.body).replaceAll('src="/', 'src="' + origin + '/')
    return `<item><title>${cdata(post.title)}</title><link>${url}</link>
      <guid>${url}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${cdata(html)}</description></item>`
  })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><title>${title}</title><link>${origin}/</link>
    <description>Writing by Tu Nguyen</description>${items.join('')}</channel></rss>`,
    {headers: {'Content-Type':'application/rss+xml; charset=utf-8'}})
}
