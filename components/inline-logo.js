export function InlineLogo({ src, href, children }) {
  const content = <><img src={src} alt="" aria-hidden="true" />{children}</>

  if (href) {
    return <a className="inline-logo" href={href}>{content}</a>
  }

  return <span className="inline-logo">{content}</span>
}
