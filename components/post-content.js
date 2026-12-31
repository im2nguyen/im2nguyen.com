import parse from 'html-react-parser'
import { highlightCode } from '../lib/highlighter'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockLine } from './ui/code-block'

async function ArticleCode({ code, language }) {
  const lines = await highlightCode(code, language)
  return <CodeBlock size="sm" className="my-5 bg-card">
    <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>
    <CodeBlockContent>
      {lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)}
    </CodeBlockContent>
  </CodeBlock>
}

// Renders an article's HTML, with each fenced code block as a CodeBlock.
export function PostContent({ html }) {
  return <div className="post-content">{parse(html, {
    replace(node) {
      const code = node.name === 'pre' && node.children.find(child => child.name === 'code')
      if (!code) return
      const text = code.children.map(child => child.data).join('').replace(/\n$/, '')
      return <ArticleCode code={text} language={code.attribs.class?.replace('language-', '')} />
    },
  })}</div>
}
