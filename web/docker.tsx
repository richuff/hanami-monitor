import { uiText, fieldLabel, english } from './i18n'
import { useEffect, useMemo, useRef, useState } from 'react'
import { renderAnsiLine, stripAnsi } from './log-highlight'
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Copy,
  FileText,
  Folder,
  Link2,
  LockKeyhole,
  RefreshCw,
  Terminal as TerminalIcon,
  Trash2,
  X,
} from 'lucide-react'
import {
  useApp,
  Header,
  Dialog,
  Empty,
  SaveError,
  entryHref,
  bytes,
  request,
  useData,
  type Container,
} from './lib'
import { RuiCheckbox, RuiSelect } from './rui'

type Stats = {
  cpuPercent: number | null
  memory: { used: number | null; limit: number | null; percent: number | null }
}
type Inspect = {
  restartCount: number
  startedAt: string | null
  workingDir?: string
  health: { status: string; exitCode?: number; output: string } | null
  mounts: { type: string; destination: string; rw: boolean }[]
}
type ContainerEntry = {
  name: string
  type: 'dir' | 'file' | 'link'
  size: number
  perms: string
  mtime: string
  target?: string
}
type ContainerFileContent = {
  path: string
  name: string
  size: number
  binary: boolean
  truncated: boolean
  content: string
}

function detectLineTone(plain: string): string {
  if (/\b(error|fatal|critical|exception|traceback|kickedoffline)\b|\[error\]|\[e\]/i.test(plain)) {
    return ' is-err'
  }
  if (/\b(warn|warning)\b|\[warn\]|\[w\]/i.test(plain)) return ' is-warn'
  return ''
}

function LogTail({ base, refresh }: { base: string; refresh: number }) {
  const [filter, search] = useState('')
  const [tail, setTail] = useState(200)
  const log = useRef<HTMLPreElement>(null)
  const follow = useRef(true)
  const { value, error } = useData<{ logs: string }>(base + 'logs?tail=' + tail, refresh)
  const lines = useMemo(() => {
    if (!value?.logs) return []
    const q = filter.trim().toLowerCase()
    return value.logs
      .split(/\r?\n/)
      .map((raw) => ({ raw, plain: stripAnsi(raw) }))
      .filter((item) => (!q ? true : item.plain.toLowerCase().includes(q)))
  }, [value?.logs, filter])

  useEffect(() => {
    if (log.current && follow.current) log.current.scrollTop = log.current.scrollHeight
  }, [lines])
  return (
    <div className="stack log-tail">
      <div className="row">
        <input
          type="search"
          value={filter}
          aria-label={uiText('过滤日志')}
          placeholder={uiText('过滤日志关键字')}
          onChange={(e) => search(e.target.value)}
        />
        <RuiSelect
          ariaLabel={uiText('日志行数')}
          className="hanami-select-compact"
          value={String(tail)}
          searchable={false}
          options={[50, 200, 500, 1000].map((n) => ({
            value: String(n),
            label: uiText('最近 ') + n + uiText(' 行'),
          }))}
          onChange={(v) => setTail(Number(v))}
        />
      </div>
      {error ? (
        <SaveError msg={error} />
      ) : (
        <pre
          tabIndex={0}
          ref={log}
          aria-label={uiText('只读日志')}
          onScroll={(e) => {
            const el = e.currentTarget
            follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          }}
        >
          {!value ? (
            uiText('正在读取日志…')
          ) : lines.length ? (
            lines.map((item, idx) => (
              <span className={'log-line' + detectLineTone(item.plain)} key={idx}>
                {renderAnsiLine(item.raw, filter.trim(), idx)}
                {'\n'}
              </span>
            ))
          ) : filter ? (
            uiText('没有匹配的日志')
          ) : (
            uiText('暂无日志')
          )}
        </pre>
      )}
    </div>
  )
}

function joinContainerPath(dir: string, name: string) {
  return dir === '/' ? '/' + name : dir + '/' + name
}

function parentContainerPath(dir: string) {
  if (!dir || dir === '/') return '/'
  const idx = dir.lastIndexOf('/')
  return idx <= 0 ? '/' : dir.slice(0, idx)
}

function ContainerFileModal({
  path,
  loading,
  error,
  data,
  onClose,
  onCopy,
}: {
  path: string
  loading: boolean
  error: string
  data: ContainerFileContent | null
  onClose: () => void
  onCopy: (content: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!el.open) el.showModal()
    return () => {
      if (el.open) el.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="container-file-modal"
      aria-label={path || uiText('文件预览')}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <section className="container-file-modal__section">
        <div className="container-file-viewer__head">
          <strong title={path}>{path}</strong>
          <div className="container-file-viewer__actions">
            {data && !data.binary && (
              <button type="button" className="btn compact" onClick={() => onCopy(data.content)}>
                <Copy size={13} />
                <span>{uiText('复制')}</span>
              </button>
            )}
            <button
              type="button"
              className="icon"
              aria-label={uiText('关闭文件预览')}
              onClick={onClose}
            >
              <X size={16} />
            </button>
          </div>
        </div>
        {loading ? (
          <div className="container-files__empty">{uiText('正在读取文件内容…')}</div>
        ) : error ? (
          <div className="container-file-modal__body">
            <SaveError msg={error} />
          </div>
        ) : data?.binary ? (
          <div className="container-files__empty">
            {uiText('二进制文件（')}
            {bytes(data.size)}
            {uiText('），暂不支持文本预览')}
          </div>
        ) : data ? (
          <>
            <div className="container-file-viewer__info">
              <span>
                {bytes(data.size)}
                {data.truncated ? uiText(' · 已截断前 256 KB') : ''}
              </span>
            </div>
            <pre className="container-file-viewer__pre">
              {data.content || uiText('（空文件）')}
            </pre>
          </>
        ) : null}
      </section>
    </dialog>
  )
}

function ContainerFiles({
  base,
  running,
  info,
  refresh,
}: {
  base: string
  running: boolean
  info?: Inspect
  refresh: number
}) {
  const { notify } = useApp()
  const [dirPath, setDirPath] = useState('/')
  const [filter, setFilter] = useState('')
  const [listTick, setListTick] = useState(0)
  const [selectedPath, setSelectedPath] = useState('')
  const [fileData, setFileData] = useState<ContainerFileContent | null>(null)
  const [fileError, setFileError] = useState('')
  const [fileLoading, setFileLoading] = useState(false)

  const { value, error } = useData<{ path: string; entries: ContainerEntry[] }>(
    running ? base + 'files?path=' + encodeURIComponent(dirPath) : '',
    refresh + listTick,
    true,
  )

  const openDir = (nextPath: string) => {
    setDirPath(nextPath || '/')
    setFilter('')
    setSelectedPath('')
    setFileData(null)
    setFileError('')
  }

  const openFile = async (entry: ContainerEntry) => {
    const targetPath =
      entry.type === 'link' && entry.target
        ? entry.target.startsWith('/')
          ? entry.target
          : joinContainerPath(dirPath, entry.target)
        : joinContainerPath(dirPath, entry.name)
    setSelectedPath(targetPath)
    setFileLoading(true)
    setFileError('')
    try {
      const res = await request<ContainerFileContent>(
        base + 'file?path=' + encodeURIComponent(targetPath),
      )
      setFileData(res)
    } catch (e) {
      const msg = e instanceof Error ? e.message : uiText('读取文件失败')
      if (entry.type === 'link' && msg.includes('目录')) {
        openDir(targetPath)
        return
      }
      setFileData(null)
      setFileError(msg)
    } finally {
      setFileLoading(false)
    }
  }

  const quickPaths = Array.from(
    new Set([
      '/',
      ...(info?.workingDir && info.workingDir !== '/' ? [info.workingDir] : []),
      ...(info?.mounts?.map((m) => m.destination).filter(Boolean).slice(0, 4) || []),
    ]),
  )

  const segments = dirPath === '/' ? [] : dirPath.split('/').filter(Boolean)
  const entries = (value?.entries || []).filter((entry) =>
    !filter.trim() ? true : entry.name.toLowerCase().includes(filter.trim().toLowerCase()),
  )

  return (
    <div className="stack container-files">
      <div className="container-files__head">
        <div>
          <h2>{uiText('容器文件')}</h2>
          <small>{uiText('浏览容器内部目录并查看文本文件内容（上限 512 KB）。')}</small>
        </div>
        {running && (
          <div className="container-files__tools">
            <button
              type="button"
              className="btn compact"
              disabled={dirPath === '/'}
              onClick={() => openDir(parentContainerPath(dirPath))}
            >
              <ArrowUp size={14} />
              <span>{uiText('上级')}</span>
            </button>
            <button
              type="button"
              className="btn compact"
              onClick={() => setListTick((n) => n + 1)}
            >
              <RefreshCw size={14} />
              <span>{uiText('刷新目录')}</span>
            </button>
          </div>
        )}
      </div>

      {!running ? (
        <Empty>{uiText('容器未运行，启动后可浏览容器内部文件')}</Empty>
      ) : (
        <>
          <div className="container-files__shortcuts">
            {quickPaths.map((p) => (
              <button
                key={p}
                type="button"
                className={'container-path-pill' + (dirPath === p ? ' is-active' : '')}
                onClick={() => openDir(p)}
              >
                {p === '/' ? uiText('根目录 /') : p}
              </button>
            ))}
          </div>

          <div className="container-files__nav">
            <div className="container-breadcrumb" aria-label={uiText('当前目录')}>
              <button type="button" onClick={() => openDir('/')}>
                /
              </button>
              {segments.map((seg, i) => {
                const segPath = '/' + segments.slice(0, i + 1).join('/')
                return (
                  <span key={segPath} className="container-breadcrumb__seg">
                    <i>/</i>
                    <button type="button" onClick={() => openDir(segPath)}>
                      {seg}
                    </button>
                  </span>
                )
              })}
            </div>
            <input
              type="search"
              className="container-files__search"
              value={filter}
              placeholder={uiText('筛选当前目录文件…')}
              aria-label={uiText('筛选当前目录文件')}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>

          <SaveError msg={error || ''} />

          <div className="container-files__list">
            {!value && !error ? (
              <div className="container-files__empty">{uiText('正在读取目录…')}</div>
            ) : entries.length ? (
              entries.map((entry) => {
                const full = joinContainerPath(dirPath, entry.name)
                const isActive = selectedPath === full
                return (
                  <button
                    key={entry.name}
                    type="button"
                    className={'container-file-row' + (isActive ? ' is-active' : '')}
                    onClick={() => {
                      if (entry.type === 'dir') openDir(full)
                      else void openFile(entry)
                    }}
                  >
                    <span className={'container-file-row__icon is-' + entry.type}>
                      {entry.type === 'dir' ? (
                        <Folder size={15} />
                      ) : entry.type === 'link' ? (
                        <Link2 size={15} />
                      ) : (
                        <FileText size={15} />
                      )}
                    </span>
                    <span className="container-file-row__name">
                      <strong>{entry.name}</strong>
                      {entry.target ? <small>→ {entry.target}</small> : null}
                    </span>
                    <span className="container-file-row__meta">
                      <span>{entry.type === 'dir' ? uiText('目录') : bytes(entry.size)}</span>
                      <span className="container-file-row__perms">{entry.perms}</span>
                    </span>
                  </button>
                )
              })
            ) : (
              <div className="container-files__empty">
                {filter ? uiText('没有匹配的文件或目录') : uiText('当前目录为空')}
              </div>
            )}
          </div>

          {(selectedPath || fileLoading || fileError) && (
            <ContainerFileModal
              path={selectedPath}
              loading={fileLoading}
              error={fileError}
              data={fileData}
              onClose={() => {
                setSelectedPath('')
                setFileData(null)
                setFileError('')
              }}
              onCopy={(content) => {
                navigator.clipboard
                  ?.writeText(content)
                  .then(() => notify(uiText('已复制文件内容')))
                  .catch(() => notify(uiText('复制失败，请手动长按选择'), true))
              }}
            />
          )}
        </>
      )}
    </div>
  )
}

function ContainerTerminalModal({
  c,
  initialDir,
  onClose,
}: {
  c: Container
  initialDir?: string
  onClose: () => void
}) {
  const hostName = c.service || c.name
  const [dir, setDir] = useState(initialDir || '/')
  const [cmd, setCmd] = useState('')
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const [blocks, setBlocks] = useState<
    { id: number; cmd: string; dir: string; out: string; code: number; err?: string }[]
  >([])
  const dialogRef = useRef<HTMLDialogElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    const t = window.setTimeout(() => inputRef.current?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (screenRef.current) screenRef.current.scrollTop = screenRef.current.scrollHeight
  }, [blocks, busy])

  async function runCmd(raw?: string) {
    const line = (raw ?? cmd).trim()
    if (!line || busy) return
    if (!raw) setCmd('')
    if (line === 'clear' || line === 'cls') {
      setBlocks([])
      setHistIdx(-1)
      return
    }
    if (line === 'exit') {
      onClose()
      return
    }
    setBusy(true)
    setHistory((prev) => [line, ...prev.filter((x) => x !== line)].slice(0, 40))
    setHistIdx(-1)
    const runDir = dir || '/'
    try {
      const res = await request<{ stdout: string; exitCode: number; workdir: string; truncated?: boolean }>(
        `docker/${c.id}/exec`,
        'POST',
        { cmd: line, workdir: runDir },
      )
      if (res.workdir) setDir(res.workdir)
      setBlocks((prev) => [
        ...prev.slice(-40),
        { id: Date.now() + Math.random(), cmd: line, dir: runDir, out: res.stdout || '', code: res.exitCode },
      ])
    } catch (e) {
      setBlocks((prev) => [
        ...prev.slice(-40),
        {
          id: Date.now() + Math.random(),
          cmd: line,
          dir: runDir,
          out: '',
          code: 1,
          err: e instanceof Error ? e.message : String(e),
        },
      ])
    } finally {
      setBusy(false)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="linux-terminal-modal"
      aria-label={`Terminal ${hostName}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
    >
      <div className="linux-term">
        <div className="linux-term__titlebar">
          <div className="linux-term__dots" aria-hidden="true">
            <button type="button" className="dot red" title={uiText('关闭')} onClick={onClose} />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>
          <div className="linux-term__title" title={`root@${hostName}:${dir}`}>
            <TerminalIcon size={13} />
            <span>
              root@{hostName}:{dir}
            </span>
          </div>
          <div className="linux-term__tools">
            <div className="linux-term__presets mobile-hide">
              {['ls -la', 'ps aux', 'df -h', 'env'].map((q) => (
                <button
                  key={q}
                  type="button"
                  className="linux-term__chip"
                  disabled={busy}
                  onClick={() => void runCmd(q)}
                >
                  {q}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="linux-term__chip"
              title="Ctrl+L"
              onClick={() => setBlocks([])}
            >
              {uiText('清屏')}
            </button>
            <button
              type="button"
              className="linux-term__close"
              aria-label={uiText('关闭')}
              onClick={onClose}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div
          className="linux-term__screen"
          ref={screenRef}
          onClick={() => inputRef.current?.focus()}
        >
          <div className="linux-term__banner">
            Connected to <b>{c.name}</b> ({c.id.slice(0, 12)}) · /bin/sh · 支持 <code>cd</code>、<code>clear</code>、<code>↑/↓</code> 历史与 <code>Ctrl+L</code> 清屏
          </div>

          {blocks.map((b) => (
            <div key={b.id} className="linux-term__entry">
              <div className="linux-term__prompt-line">
                <span className="linux-term__prompt">
                  <span className="p-user">root@{hostName}</span>
                  <span className="p-sep">:</span>
                  <span className="p-dir">{b.dir}</span>
                  <span className="p-hash"> #</span>
                </span>
                <span className="linux-term__cmd-text">{b.cmd}</span>
                {b.code !== 0 && <span className="linux-term__exit">exit {b.code}</span>}
              </div>
              {b.err ? (
                <pre className="linux-term__out is-err">{b.err}</pre>
              ) : b.out ? (
                <pre className="linux-term__out">
                  {b.out.split('\n').map((line, i) => (
                    <span key={i}>
                      {renderAnsiLine(line, '', i)}
                      {'\n'}
                    </span>
                  ))}
                </pre>
              ) : null}
            </div>
          ))}

          <form
            className="linux-term__prompt-line is-active"
            onSubmit={(e) => {
              e.preventDefault()
              void runCmd()
            }}
          >
            <span className="linux-term__prompt">
              <span className="p-user">root@{hostName}</span>
              <span className="p-sep">:</span>
              <span className="p-dir">{dir}</span>
              <span className="p-hash"> #</span>
            </span>
            <input
              ref={inputRef}
              type="text"
              className="linux-term__input"
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
                  e.preventDefault()
                  setBlocks([])
                } else if (e.key === 'ArrowUp' && history.length) {
                  e.preventDefault()
                  const next = Math.min(history.length - 1, histIdx + 1)
                  setHistIdx(next)
                  setCmd(history[next])
                } else if (e.key === 'ArrowDown' && histIdx >= 0) {
                  e.preventDefault()
                  const next = histIdx - 1
                  setHistIdx(next)
                  setCmd(next >= 0 ? history[next] : '')
                }
              }}
              placeholder={busy ? uiText('命令执行中…') : ''}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              disabled={busy}
            />
          </form>
        </div>
      </div>
    </dialog>
  )
}

function ContainerTerminal({ c, workdir }: { c: Container; workdir?: string }) {
  const { state } = useApp()
  const [openTerm, setOpenTerm] = useState(false)
  if (!state.config.allowControl || c.state !== 'running') return null
  return (
    <>
      <div className="docker-terminal-launcher">
        <div className="docker-terminal-launcher__info">
          <TerminalIcon size={16} />
          <div>
            <strong>{uiText('Linux 交互终端')}</strong>
            <small>
              root@{c.service || c.name}:{workdir || '/'}
            </small>
          </div>
        </div>
        <button className="btn primary compact" type="button" onClick={() => setOpenTerm(true)}>
          <TerminalIcon size={14} />
          {uiText('打开命令行')}
        </button>
      </div>
      {openTerm && (
        <ContainerTerminalModal c={c} initialDir={workdir} onClose={() => setOpenTerm(false)} />
      )}
    </>
  )
}

export function ContainerDrawer({ c }: { c: Container }) {
  const base = 'docker/' + c.id + '/'
  const [auto, setAuto] = useState(false)
  const [refresh, reload] = useState(0)
  const running = c.state === 'running'
  const { value: stats, error: statsError } = useData<Stats>(running ? base + 'stats' : '', refresh)
  const { value: info, error } = useData<Inspect>(base + 'inspect', refresh)
  useEffect(() => {
    if (!auto) return
    const handle = window.setInterval(() => {
      if (!document.hidden) reload((n) => n + 1)
    }, 5000)
    return () => window.clearInterval(handle)
  }, [auto])
  const fields = {
    CPU: stats?.cpuPercent != null ? stats.cpuPercent + '%' : '—',
    内存: stats
      ? bytes(stats.memory.used) +
        ' / ' +
        bytes(stats.memory.limit) +
        (stats.memory.percent != null ? ' · ' + stats.memory.percent + '%' : '')
      : '—',
    重启次数: info?.restartCount ?? '—',
    启动时间:
      info?.startedAt && !info.startedAt.startsWith('0001-')
        ? new Date(info.startedAt).toLocaleString()
        : '—',
    健康检查: fieldLabel(info?.health?.status || '') || (info ? uiText('未配置') : '—'),
    '容器 ID': c.id.slice(0, 12),
  }
  return (
    <Dialog title={c.name} className="container-drawer">
      <div className="stack">
        <div className="row wrap">
          <small>{[c.project, c.service, c.image].filter(Boolean).join(' · ')}</small>
          <RuiCheckbox
            className="check push"
            checked={auto}
            onChange={setAuto}
            label={uiText('每 5 秒刷新')}
          />
          <button className="btn compact" onClick={() => reload((n) => n + 1)}>
            <RefreshCw size={15} />
            {uiText('刷新')}
          </button>
        </div>
        <SaveError msg={error || statsError || ''} />
        <dl className="facts">
          {Object.entries(fields).map(([name, v]) => (
            <div key={name}>
              <dt>{uiText(fieldLabel(name))}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {info?.health?.output && (
          <details open={info.health.status === 'unhealthy'}>
            <summary>
              {uiText('最近健康检查输出 · 退出码')} {info.health.exitCode}
            </summary>
            <pre>{info.health.output}</pre>
          </details>
        )}
        {!!info?.mounts.length && (
          <details>
            <summary>
              {uiText('挂载卷 ·')} {info.mounts.length}
            </summary>
            {info.mounts.map((m, i) => (
              <p key={i}>
                {m.type} · {m.destination} · {m.rw ? uiText('读写') : uiText('只读')}
              </p>
            ))}
          </details>
        )}
        <div>
          <h2>{uiText('容器日志')}</h2>
          <small>{uiText('仅在此处读取，日志与健康检查输出可能含有敏感信息。')}</small>
        </div>
        <LogTail base={base} refresh={refresh} />
        <ContainerTerminal c={c} workdir={info?.workingDir} />
        <ContainerFiles base={base} running={running} info={info} refresh={refresh} />
      </div>
    </Dialog>
  )
}

const canRestart = (c: Container) => c.state === 'running' && !c.protected
function Ports({ c }: { c: Container }) {
  const { state } = useApp()
  const links = state.sources.filter(
    (s) =>
      s.container &&
      entryHref(s.entryUrl) &&
      (s.container === c.name || s.container === c.service || s.container === c.project + '/' + c.service),
  )
  return (
    <div className="ports">
      {links.map((s) => (
        <a key={s.id} href={entryHref(s.entryUrl)} target="_blank" rel="noopener noreferrer">
          {s.name} <ArrowUpRight size={13} />
        </a>
      ))}
      {c.ports.map((port) => {
        const match = /^(\d+)→\d+\/tcp$/.exec(port)
        const href = match && entryHref('http://{host}:' + match[1])
        return href ? (
          <a key={port} href={href} target="_blank" rel="noopener noreferrer">
            {port} <ArrowUpRight size={13} />
          </a>
        ) : (
          <span key={port}>{port}</span>
        )
      })}
      {!links.length && !c.ports.length && '—'}
    </div>
  )
}

export function Docker({ list }: { list: Container[] }) {
  const { state, open, refresh, notify } = useApp()
  const [q, search] = useState('')
  const [collapsed, toggle] = useState<string[]>([])
  const [imgKey, setImgKey] = useState(0)
  const [termContainer, setTermContainer] = useState<Container | null>(null)
  const [statsMap, setStatsMap] = useState<Record<string, { cpuPercent: number | null; memUsed: number | null; memPercent: number | null }>>({})
  const { value: images } = useData<{ totalCount: number; totalSize: number; danglingCount: number; danglingSize: number }>('docker/images', imgKey)
  const runningIds = useMemo(
    () => list.filter((c) => c.state === 'running').map((c) => c.id).join(','),
    [list],
  )
  useEffect(() => {
    if (!runningIds) {
      setStatsMap({})
      return
    }
    let alive = true
    request<{ stats: typeof statsMap }>(`docker/stats-batch?ids=${encodeURIComponent(runningIds)}`)
      .then((res) => {
        if (alive && res?.stats) setStatsMap(res.stats)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [runningIds])
  const control = state.config.allowControl
  const groups = new Map<string, Container[]>()
  for (const c of list) {
    const key = c.project || ''
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(c)
  }
  const query = q.toLowerCase().trim()
  const matches = (c: Container) =>
    [c.name, c.image, c.project, c.service].join(' ').toLowerCase().includes(query)
  function confirm(title: string, description: string, body: object, danger = true, endpoint = 'docker') {
    open({
      kind: 'confirm',
      title,
      description,
      danger,
      action: async () => {
        try {
          await request(endpoint, 'POST', body)
          notify(uiText('容器操作已完成'))
          setImgKey((k) => k + 1)
        } finally {
          await refresh()
        }
      },
    })
  }
  function act(c: Container, action: 'restart' | 'start' | 'stop') {
    const verb = { restart: uiText('重启'), start: uiText('启动'), stop: uiText('停止') }[action]
    confirm(
      verb + uiText('容器'),
      uiText('确定要') +
        verb +
        uiText('容器「') +
        c.name +
        uiText('」吗？') +
        (action === 'start' ? '' : uiText('这会中断正在使用的服务。')),
      { id: c.id, action },
      action !== 'start',
    )
  }
  function restart(project: string, members: Container[], service?: string) {
    const targets = members.filter(canRestart)
    confirm(
      service ? uiText('重启服务') : uiText('重启项目'),
      uiText('将重启「') +
        project +
        (service ? '/' + service : '') +
        uiText('」中 ') +
        targets.length +
        uiText(' 个运行中的容器，可能中断服务。') +
        targets.map((c) => c.name).join('、') +
        (members.length > targets.length
          ? uiText('。跳过 ') + (members.length - targets.length) + uiText(' 个受保护或未运行的容器。')
          : ''),
      { action: 'restart', group: { project, service, ids: targets.map((c) => c.id) } },
    )
  }
  return (
    <section className="panel docker-panel">
      <Header title={uiText('容器列表 · ') + list.length}>
        <div className="docker-header-tools">
          {images && (
            <div className="docker-header-tools__images">
              <span className="docker-images-meta">
                {uiText('镜像')} {images.totalCount} · {bytes(images.totalSize)}
              </span>
              {control && images.danglingCount > 0 && (
                <button
                  className="btn compact"
                  type="button"
                  onClick={() =>
                    confirm(
                      uiText('清理悬空镜像'),
                      uiText(`将删除 ${images.danglingCount} 个未使用的悬空镜像，预计释放 ${bytes(images.danglingSize)}。`),
                      {},
                      false,
                      'docker/images/prune',
                    )
                  }
                >
                  <Trash2 size={14} />
                  {uiText('清理镜像')} ({images.danglingCount})
                </button>
              )}
            </div>
          )}
          <input
            className="search"
            type="search"
            placeholder={uiText('搜索项目、服务或镜像')}
            aria-label={uiText('搜索容器或镜像')}
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      </Header>
      {!control && (
        <div className="notice">
          <LockKeyhole size={16} />
          {uiText('当前为只读模式，启用 HANAMI_DOCKER_CONTROL=1 后可管理容器。')}
        </div>
      )}
      {!list.some(matches) && (
        <Empty>{list.length ? uiText('未找到匹配容器') : uiText('当前没有容器')}</Empty>
      )}
      {[...groups].map(([project, members]) => {
        const rows = members.filter(matches)
        if (!rows.length) return null
        const expanded = !collapsed.includes(project)
        const running = members.filter((c) => c.state === 'running').length
        return (
          <section className="compose" key={project}>
            <div className="row wrap">
              <button
                className="row project-title"
                aria-expanded={expanded}
                onClick={() =>
                  toggle(expanded ? [...collapsed, project] : collapsed.filter((p) => p !== project))
                }
              >
                <ChevronDown size={16} />
                <strong>{project || uiText('独立容器')}</strong>
                <small>
                  {running} / {members.length} {uiText('运行中')}
                </small>
              </button>
              {control && project && members.some(canRestart) && (
                <button className="link push" onClick={() => restart(project, members)}>
                  <RefreshCw size={14} />
                  {uiText('重启项目')}
                </button>
              )}
            </div>
            {expanded && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{uiText('服务 / 容器')}</th>
                      <th>{uiText('镜像')}</th>
                      <th>{uiText('端口与入口')}</th>
                      <th>{uiText('运行情况')}</th>
                      <th>{uiText('操作')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => {
                      const siblings = c.service ? members.filter((item) => item.service === c.service) : []
                      const show = () => open({ kind: 'container', container: c })
                      return (
                        <tr
                          key={c.id}
                          onClick={(e) => {
                            if (!(e.target as Element).closest('a,button')) show()
                          }}
                        >
                          <td>
                            <button className="container-name" onClick={show}>
                              {c.service || c.name}
                            </button>
                            <small>{c.service ? c.name : c.id.slice(0, 12)}</small>
                          </td>
                          <td>{c.image}</td>
                          <td>
                            <Ports c={c} />
                          </td>
                          <td>
                            <div className="container-status-cell">
                              {!english && c.state && c.status !== c.state ? (
                                <>
                                  <span className="container-status-cell__main">{fieldLabel(c.state)}</span>
                                  <small>{c.status}</small>
                                </>
                              ) : (
                                <span className="container-status-cell__main">{fieldLabel(c.status)}</span>
                              )}
                              {statsMap[c.id] && (
                                <span className="container-stats-pill">
                                  CPU {statsMap[c.id].cpuPercent ?? '—'}% ·{' '}
                                  {statsMap[c.id].memUsed != null ? bytes(statsMap[c.id].memUsed!) : '—'}
                                </span>
                              )}
                              {c.protected && (
                                <small className="protected">
                                  <LockKeyhole size={12} /> {uiText('受保护')}
                                </small>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="row">
                              <button className="link muted" onClick={show}>
                                {uiText('详情')}
                              </button>
                              {control && c.state === 'running' && (
                                <button className="link" onClick={() => setTermContainer(c)}>
                                  {uiText('终端')}
                                </button>
                              )}
                              {control && canRestart(c) && (
                                <>
                                  {project && siblings.length > 1 && siblings.find(canRestart) === c && (
                                    <button
                                      className="link"
                                      onClick={() => restart(project, siblings, c.service)}
                                    >
                                      {uiText('重启服务')}
                                    </button>
                                  )}
                                  <button className="link" onClick={() => act(c, 'restart')}>
                                    {uiText('重启')}
                                  </button>
                                  <button className="link danger" onClick={() => act(c, 'stop')}>
                                    {uiText('停止')}
                                  </button>
                                </>
                              )}
                              {control && ['exited', 'created'].includes(c.state) && (
                                <button className="link" onClick={() => act(c, 'start')}>
                                  {uiText('启动')}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )
      })}
      {termContainer && (
        <ContainerTerminalModal c={termContainer} onClose={() => setTermContainer(null)} />
      )}
    </section>
  )
}
