import { readFileSync, readdirSync } from 'node:fs'
import { parse } from 'yaml'
import { Marked } from 'marked'

export const origin = 'https://im2nguyen.com'
export const title = "Tu's Thoughts"
export const author = 'Tu Nguyen'

export const posts = readdirSync('content/posts')
  .filter(file => file.endsWith('.md'))
  .map(file => {
    const raw = readFileSync('content/posts/' + file, 'utf8')
    const [, header, body] = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/)
    const slug = file.slice(0, -3)
    return { ...parse(header), slug, body: body.trim(), url: '/posts/' + slug + '/' }
  })
  .filter(post => !post.draft)
  .sort((a,b) => Date.parse(b.date) - Date.parse(a.date))

// Only render trusted Markdown committed to this repository.
export function renderPost(body) {
  const headings = []
  const ids = new Set()
  const markdown = new Marked({ renderer: {
    heading({ text, tokens, depth }) {
      const label = text.replace(/[`*]/g, '')
      const base = label.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')
      let id = base
      for (let i = 1; ids.has(id); i++) id = base + '-' + i
      ids.add(id)
      if (depth <= 3) headings.push({ label, id, depth })
      return '<h'+depth+' id="'+id+'">'+this.parser.parseInline(tokens)+'</h'+depth+'>'
    },
  }})
  return { html: markdown.parse(body), headings }
}
