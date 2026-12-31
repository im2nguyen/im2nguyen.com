import { notFound } from 'next/navigation'
import Link from 'next/link'
import { posts, renderPost } from '../../../lib/posts'
import { TocLinks, TocSide } from '../../../components/post-toc'
import { PostContent } from '../../../components/post-content'
import { ThemeToggle } from '../../../components/theme-toggle'

export const dynamicParams = false
export function generateStaticParams() {
  return posts.map(({slug}) => ({slug}))
}

async function getPost(params) {
  const { slug } = await params
  return posts.find(post => post.slug === slug) ?? notFound()
}

export async function generateMetadata({params}) {
  const post = await getPost(params)
  return { title: post.title, description: post.body.split('\n\n')[0] }
}

export default async function Article({params}) {
  const post = await getPost(params)
  const { html, headings } = renderPost(post.body)
  const index = posts.indexOf(post)
  return <article className="post-page" id="top">
    <div className="post-top">
      <nav className="post-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/posts/">Writings</Link></nav>
      <ThemeToggle />
    </div>
    <header className="post-header">
      <h1>{post.title}</h1>
      <time dateTime={post.date}>{post.date.slice(0,10)}</time>
    </header>
    <div className="post-body">
      {/* Beside the article on wide screens, in a toggle above it on narrow ones. */}
      {!!headings.length && <>
        <details className="post-toc">
          <summary>Contents</summary>
          <TocLinks headings={headings} />
        </details>
        <TocSide headings={headings} />
      </>}
      <PostContent html={html} />
    </div>
    <nav className="post-navigation" aria-label="Post navigation">
      {posts[index+1] ? <Link href={posts[index+1].url}>← Older post</Link> : <span />}
      <Link href="#top">Back to top ↑</Link>
      {posts[index-1] ? <Link href={posts[index-1].url}>Newer post →</Link> : null}
    </nav>
  </article>
}
