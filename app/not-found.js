import Image from 'next/image'
import Link from 'next/link'
import { Header } from './writing'
import { SectionHeading } from '../components/section-heading'

export const metadata = {
  title: 'Page not found',
  description: 'There’s nothing at this address.',
}

export default function NotFound() {
  return <>
    <Header />
    <main>
      <SectionHeading title="404, page not found" />
      <div className="markdown-body">
        <p>There’s nothing at this address, so here’s a painting instead.</p>
        <p>You can <Link href="/posts/">read my writing</Link> or <Link href="/">go home</Link>.</p>
      </div>
      <Image className="painting mt-6 block h-auto w-full" src="/images/beach-cove.jpg" width={1500} height={1000}
        sizes="(max-width: 768px) 100vw, 720px" decoding="sync" priority
        alt="Watercolor of a turquoise cove with rocky points, a pale beach, palms and hillside houses" />
    </main>
  </>
}
