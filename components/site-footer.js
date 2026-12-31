'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function SiteFooter({ year }) {
  const pathname = usePathname()

  return <footer className="site-footer">
    <span>Copyright © {year} im2nguyen</span>
    {pathname !== '/' && <Link href="/">Home</Link>}
  </footer>
}
