'use client'

import React from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

/**
 * Lightweight inline + display KaTeX + **bold** renderer that stays strictly inline
 * (no block <p> wrappers), so it can live cleanly inside highlighted <mark> spans
 * and MCQ option rows without breaking line flow.
 */
interface Token {
  type: 'text' | 'bold' | 'inline-math' | 'display-math'
  value: string
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = []
  // Match $$...$$, $...$, or **...**
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*\n]+?\*\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: input.slice(lastIndex, match.index) })
    }
    const raw = match[0]
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      tokens.push({ type: 'display-math', value: raw.slice(2, -2).trim() })
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      tokens.push({ type: 'inline-math', value: raw.slice(1, -1).trim() })
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) })
    }
    lastIndex = match.index + raw.length
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', value: input.slice(lastIndex) })
  }
  return tokens
}

function renderKatexSafe(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
    })
  } catch {
    return tex
  }
}

export function InlineMath({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const tokens = tokenize(text)
  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === 'text') {
          return <React.Fragment key={i}>{tok.value}</React.Fragment>
        }
        if (tok.type === 'bold') {
          return (
            <strong key={i} className="font-bold">
              <InlineMath text={tok.value} />
            </strong>
          )
        }
        if (tok.type === 'display-math') {
          return (
            <span
              key={i}
              className="my-2 block overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: renderKatexSafe(tok.value, true) }}
            />
          )
        }
        return (
          <span
            key={i}
            className="inline-block align-baseline"
            dangerouslySetInnerHTML={{ __html: renderKatexSafe(tok.value, false) }}
          />
        )
      })}
    </span>
  )
}
