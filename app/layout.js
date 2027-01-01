import localFont from 'next/font/local'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import { origin, title } from '../lib/posts'
import { themeScript } from '../lib/theme'
import { SiteFooter } from '../components/site-footer'
import { WatercolorWake } from '../components/watercolor-wake'
import './globals.css'

const jetbrainsMono = localFont({
  src: [
    { path: './fonts/JetBrainsMono-Regular.woff2', weight: '400' },
    { path: './fonts/JetBrainsMono-Bold.woff2', weight: '700' },
  ],
  variable: '--font-jetbrains-mono',
  adjustFontFallback: false,
})

export const metadata = {
  metadataBase: new URL(origin),
  title: { default: title, template: '%s | ' + title },
  description: "Tu Nguyen’s writing on technology and education.",
  openGraph: { siteName: title, type: 'website', locale: 'en_US', url: './' },
  twitter: { card: 'summary' },
  alternates: { canonical: './', types: { 'application/rss+xml': '/index.xml' } },
}

export default function Layout({ children }) {
  return <html lang="en" className={jetbrainsMono.variable} suppressHydrationWarning>
    <body>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <WatercolorWake />
      <div className="site-shell">
        {children}
        <SiteFooter year={new Date().getFullYear()} />
      </div>
      {process.env.VERCEL_ENV === 'production' && <Script src="/js/analytics.js" />}
      {process.env.VERCEL_ENV === 'production' && (
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token":"23ae504784a04e9d9b49cbc35c50ac05"}'
        />
      )}
      {process.env.VERCEL_ENV === 'production' && <Analytics />}
    </body>
  </html>
}
