import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

// From shadcn/ui's Code Block, reduced to the languages the articles use. Runs on the server only.
const languages = {
  bash: () => import('shiki/langs/shellscript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
}

// The articles label TypeScript samples as javascript; the TypeScript grammar covers both.
const aliases = { javascript: 'typescript', js: 'typescript', ts: 'typescript', sh: 'bash', shell: 'bash' }

let highlighter

// Returns one React node per line. Each token carries its light color, and its dark one in --shiki-dark. A language that is not listed renders as plain text.
export async function highlightCode(code, language = '') {
  const lang = aliases[language] ?? language
  if (!Object.hasOwn(languages, lang)) return code.split('\n')

  highlighter ??= createHighlighterCore({
    themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark-default.mjs')],
    langs: Object.values(languages).map(load => load()),
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  const { tokens } = (await highlighter).codeToTokens(code, {
    lang, themes: { light: 'github-light', dark: 'github-dark-default' },
  })
  return tokens.map(line => line.map((token, index) =>
    <span key={index} style={token.htmlStyle}>{token.content}</span>
  ))
}
