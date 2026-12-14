import { uiText } from './i18n'
import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import {
  Dialog,
  Empty,
  SourceIcon,
  entryHref,
  kinds,
  statusOf,
  statuses,
  useApp,
  useContainers,
  type Kind,
} from './lib'

function rank(query: string, value: string) {
  const term = query.trim().toLowerCase()
  const text = value.toLowerCase()
  const index = text.indexOf(term)
  if (index >= 0) return index
  let at = -1
  for (const ch of term) {
    at = text.indexOf(ch, at + 1)
    if (at < 0) return Infinity
  }
  return 1000 + at
}
export function CommandMenu() {
  const { state, open } = useApp()
  const containers = useContainers()
  const [q, search] = useState('')
  const [current, select] = useState(0)
  const items = [
    ...state.sources.map((s) => ({
      name: s.name,
      kind: s.kind,
      icon: s.icon,
      id: s.id,
      title: kinds[s.kind] + ' · ' + statuses[statusOf(s, state.now)],
      score: rank(q, [s.name, s.group, ...s.tags].join(' ')),
      href: entryHref(s.entryUrl),
      act: () => open({ kind: 'source', id: s.id }),
    })),
    ...containers.map((c) => ({
      name: c.name,
      kind: 'docker' as Kind,
      icon: '',
      id: '',
      title: [c.project, c.service, c.state].filter(Boolean).join(' · '),
      score: rank(q, [c.name, c.project, c.service].join(' ')),
      href: '',
      act: () => open({ kind: 'container', container: c }),
    })),
  ]
    .filter((i) => Number.isFinite(i.score))
    .sort((a, b) => a.score - b.score)
  const index = Math.min(items.length - 1, current)
  useEffect(() => {
    document.getElementById('match-' + index)?.scrollIntoView({ block: 'nearest' })
  }, [index])
  function activate(i: number) {
    const item = items[i]
    if (!item) return
    if (item.href) {
      window.open(item.href, '_blank', 'noopener,noreferrer')
      open(null)
    } else item.act()
  }
  return (
    <Dialog title={uiText('搜索系统与容器')} className="command-menu">
      <input
        data-focus
        role="combobox"
        aria-controls="matches"
        aria-expanded={true}
        aria-activedescendant={index >= 0 ? 'match-' + index : undefined}
        aria-label={uiText('搜索系统与容器')}
        placeholder={uiText('输入名称、标签或 Compose 项目')}
        value={q}
        onChange={(e) => {
          search(e.target.value)
          select(0)
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || !items.length) return
          if (e.key === 'Enter') {
            e.preventDefault()
            activate(index)
          }
          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault()
            select((index + (e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length)
          }
        }}
      />
      <div id="matches" role="listbox" className="status-list">
        {items.map((item, i) => (
          <button
            key={i}
            role="option"
            id={'match-' + i}
            aria-selected={index === i}
            onClick={() => activate(i)}
          >
            <SourceIcon name={item.name} id={item.id} kind={item.kind} icon={item.icon} />
            <span className="name">
              <strong>{item.name}</strong>
              <small>{item.title}</small>
            </span>
            {item.href ? <ArrowUpRight size={16} /> : <ChevronRight size={16} />}
          </button>
        ))}
        {!items.length && <Empty>{uiText('未找到匹配项')}</Empty>}
      </div>
      <small className="panel-foot">{uiText('↑ ↓ 选择　回车打开入口或详情　Esc 关闭')}</small>
    </Dialog>
  )
}
