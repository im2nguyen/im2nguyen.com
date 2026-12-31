'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'

export function TocLinks({ headings, current }) {
  return <div className="post-toc-links">{headings.map(h => <Link key={h.id} style={{paddingLeft: h.depth === 3 ? '1em' : 0}} href={'#'+h.id} aria-current={h.id === current ? 'location' : undefined}>
    {h.label}
  </Link>)}</div>
}

// How far below the top of the window a heading counts as reached.
const READING_LINE = 96

export function TocSide({ headings }) {
  const list = useRef(null)
  const fill = useRef(null)
  const [current, setCurrent] = useState()

  // The line fills to the link of the section being read, then on towards the
  // next link, so it stays level with the list however long each section is.
  // A layout effect, so its listeners stop before the list leaves the page.
  useLayoutEffect(() => {
    function update() {
      const listBox = list.current.getBoundingClientRect()
      if (!listBox.height) return // hidden on narrow screens
      const links = [...list.current.querySelectorAll('a')]
      const bodyBox = list.current.closest('.post-body').getBoundingClientRect()
      const y = window.scrollY
      const end = Math.max(1, bodyBox.bottom + y - window.innerHeight)
      const stops = [
        { at: 0, line: 0 },
        ...headings.map((h, i) => ({
          at: Math.min(end, document.getElementById(h.id).getBoundingClientRect().top + y - READING_LINE),
          line: links[i].getBoundingClientRect().top - listBox.top,
        })),
        { at: end, line: listBox.height },
      ]
      const next = stops.findIndex(stop => stop.at > y)
      const i = next === -1 ? stops.length - 1 : Math.max(1, next)
      const from = stops[i - 1]
      const to = stops[i]
      const progress = to.at > from.at ? Math.min(1, Math.max(0, (y - from.at) / (to.at - from.at))) : 1
      fill.current.style.height = from.line + (to.line - from.line) * progress + 'px'
      setCurrent(headings[i - 2]?.id)
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [headings])

  return <aside className="post-toc-side">
    <nav aria-labelledby="toc-title">
      <div className="post-toc-track" ref={list}>
        <span className="post-toc-progress" ref={fill} aria-hidden="true" />
        <p id="toc-title">Contents</p>
        <TocLinks headings={headings} current={current} />
      </div>
    </nav>
  </aside>
}
