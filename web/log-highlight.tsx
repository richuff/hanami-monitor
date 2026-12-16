import type { CSSProperties, ReactNode } from 'react'

const ANSI_FG: Record<number, string> = {
  30: '#64748b',
  31: '#fb7185',
  32: '#34d399',
  33: '#fbbf24',
  34: '#60a5fa',
  35: '#c084fc',
  36: '#22d3ee',
  37: '#e2e8f0',
  90: '#94a3b8',
  91: '#fda4af',
  92: '#6ee7b7',
  93: '#fde047',
  94: '#93c5fd',
  95: '#d8b4fe',
  96: '#67e8f9',
  97: '#f8fafc',
}

const TOKEN_RE =
  /(\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\b|\b\d{2}-\d{2} \d{2}:\d{2}:\d{2}\b|\b\d{2}:\d{2}:\d{2}(?:\.\d+)?\b|\[(?:error|err|fatal|critical|warn|warning|info|debug|trace|E|W|I|D)\]|(?:^|\s)(?:ERROR|FATAL|CRITICAL|WARN|WARNING|INFO|DEBUG|TRACE)(?=[:\s|])|https?:\/\/[^\s"'<>]+|\[[A-Za-z0-9_.:/-]{2,48}\])/gi

export function stripAnsi(raw: string): string {
  return String(raw || '').replace(/\x1b\[[0-9;]*m/g, '')
}

function highlightKeywords(text: string, query: string, keyPrefix: string): ReactNode {
  if (!query || !text) return text
  const lower = text.toLowerCase()
  const q = query.toLowerCase()
  if (!lower.includes(q)) return text
  const out: ReactNode[] = []
  let idx = 0
  let pos = lower.indexOf(q, idx)
  let part = 0
  while (pos !== -1) {
    if (pos > idx) out.push(text.slice(idx, pos))
    out.push(
      <mark className="log-hit" key={keyPrefix + 'h' + part++}>
        {text.slice(pos, pos + q.length)}
      </mark>,
    )
    idx = pos + q.length
    pos = lower.indexOf(q, idx)
  }
  if (idx < text.length) out.push(text.slice(idx))
  return out
}

function highlightSemantic(text: string, query: string, keyPrefix: string): ReactNode {
  if (!text) return text
  const out: ReactNode[] = []
  let last = 0
  let part = 0
  TOKEN_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = TOKEN_RE.exec(text)) !== null) {
    const raw = m[0]
    let start = m.index
    let token = raw
    if (raw[0] === ' ' || raw[0] === '\t') {
      start += 1
      token = raw.slice(1)
    }
    if (start > last) out.push(highlightKeywords(text.slice(last, start), query, keyPrefix + 'p' + part++))
    let cls = 'log-tok'
    const low = token.toLowerCase()
    if (/^\d{2,4}[-:]/.test(token)) cls = 'log-ts'
    else if (/^https?:\/\//i.test(token)) cls = 'log-url'
    else if (/error|err|fatal|critical|^\[e\]$/i.test(low)) cls = 'log-lvl-err'
    else if (/warn|^\[w\]$/i.test(low)) cls = 'log-lvl-warn'
    else if (/info|^\[i\]$/i.test(low)) cls = 'log-lvl-info'
    else if (/debug|trace|^\[d\]$/i.test(low)) cls = 'log-lvl-dbg'
    else if (token.startsWith('[')) cls = 'log-tag'
    out.push(
      <span className={cls} key={keyPrefix + 't' + part++}>
        {highlightKeywords(token, query, keyPrefix + 'k' + part)}
      </span>,
    )
    last = m.index + raw.length
  }
  if (last < text.length) out.push(highlightKeywords(text.slice(last), query, keyPrefix + 'e'))
  return out.length ? out : text
}

export function renderAnsiLine(line: string, query: string, lineIdx: number): ReactNode {
  if (!line.includes('\x1b[')) return highlightSemantic(line, query, `L${lineIdx}-`)
  const parts = line.split(/(\x1b\[[0-9;]*m)/g)
  let color = ''
  let bold = false
  let dim = false
  const nodes: ReactNode[] = []
  for (let i = 0; i < parts.length; i++) {
    const seg = parts[i]
    if (!seg) continue
    if (seg.startsWith('\x1b[') && seg.endsWith('m')) {
      const codes = seg
        .slice(2, -1)
        .split(';')
        .map((n) => (n === '' ? 0 : Number(n)))
      for (const code of codes) {
        if (code === 0) {
          color = ''
          bold = false
          dim = false
        } else if (code === 1) bold = true
        else if (code === 2) dim = true
        else if (code === 22) {
          bold = false
          dim = false
        } else if (code === 39) color = ''
        else if (ANSI_FG[code]) color = ANSI_FG[code]
      }
      continue
    }
    const style: CSSProperties | undefined =
      color || bold || dim
        ? {
            ...(color ? { color } : null),
            ...(bold ? { fontWeight: 650 } : null),
            ...(dim ? { opacity: 0.72 } : null),
          }
        : undefined
    const content = style ? highlightKeywords(seg, query, `L${lineIdx}a${i}`) : highlightSemantic(seg, query, `L${lineIdx}s${i}`)
    nodes.push(
      style ? (
        <span key={i} style={style}>
          {content}
        </span>
      ) : (
        <span key={i}>{content}</span>
      ),
    )
  }
  return nodes
}
