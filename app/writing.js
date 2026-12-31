import Image from 'next/image'
import Link from 'next/link'
import { author, posts } from '../lib/posts'
import { SectionHeading } from '../components/section-heading'
import { ThemeToggle } from '../components/theme-toggle'

export function Header() {
  return <header className="site-header">
    <Link className="brand" href="/" aria-label={`${author} home`}>
      <Image className="brand-mark" src="/images/logo.png" width={30} height={30} alt="" priority />
      <span className="brand-name">{author.toLowerCase()}</span>
    </Link>
    <ThemeToggle />
  </header>
}

export function Writing() {
  return <section id="writing" className="page-section">
    <SectionHeading title="writing" action={<Link className="quiet-link" href="/posts/">all posts</Link>} />
    <div className="post-list">
      {posts.map(post => <article key={post.slug} className="post-list-item">
        <time className="post-date" dateTime={post.date}>{post.date.slice(0, 10)}</time>
        <Link className="post-link" href={post.url}>{post.title}</Link>
      </article>)}
    </div>
  </section>
}
