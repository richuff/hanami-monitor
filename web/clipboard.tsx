import { uiText } from './i18n'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  ClipboardCopy,
  Download,
  Eraser,
  ExternalLink,
  FilePlus2,
  FolderUp,
  Image as ImageIcon,
  Link2,
  Pin,
  RefreshCw,
  Search,
  Send,
  Trash,
  Trash2,
  X,
} from 'lucide-react'
import {
  Empty,
  Header,
  SaveError,
  copyText as copyTextSafe,
  errorText,
  request,
  time,
  useApp,
  type ClipboardInfo,
  type ClipboardItem,
} from './lib'

declare global {
  interface Window {
    HanamiAndroid?: {
      copyText?: (text: string) => boolean | void
      readText?: () => string
      readAllItems?: () => string
    }
  }
}

const POLL_MS = 30000
const COLLAPSE_LINE_LIMIT = 5
const COLLAPSE_CHAR_LIMIT = 260

function detectDeviceLabel() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  if (typeof window !== 'undefined' && window.HanamiAndroid) return 'Android'
  if (/Android/i.test(ua)) return 'Android'
  if (/iPhone|iPad/i.test(ua)) return 'iOS'
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Mac/i.test(ua)) return 'Mac'
  return 'Web'
}

function extractPureUrl(text: string): string {
  const trimmed = text.trim()
  if (!trimmed || /[\s\r\n]/.test(trimmed)) return ''
  if (!/^https?:\/\//i.test(trimmed)) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href
  } catch {
    return ''
  }
  return ''
}

function countLines(text: string) {
  return text.split(/\r?\n/).length
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightText({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length || !text) return <>{text}</>
  const pattern = [...new Set(terms)].sort((a, b) => b.length - a.length).map(escapeRegExp).join('|')
  if (!pattern) return <>{text}</>
  const regex = new RegExp(`(${pattern})`, 'gi')
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark className="clip-highlight" key={i}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

function formatClock(ms: number) {
  const d = new Date(ms)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

async function uploadToRelay(file: File) {
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/files?name=' + encodeURIComponent(file.name))
    xhr.setRequestHeader('X-Hanami', '1')
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.responseType = 'json'
    xhr.onload = () => {
      if (xhr.status === 401) window.dispatchEvent(new Event('unauthorized'))
      const message = (xhr.response as { error?: string } | null)?.error
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(message || uiText('上传失败')))
    }
    xhr.onerror = () => reject(new Error(uiText('无法连接采集服务')))
    xhr.send(file)
  })
}

export function ClipboardPage() {
  const { notify, open, go, desktopNotify } = useApp()
  const [tick, setTick] = useState(0)
  const [clipText, setClipText] = useState('')
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'pinned'>('all')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState('')
  const [lastSyncedAt, setLastSyncedAt] = useState<number>(0)
  const [recentFiles, setRecentFiles] = useState<string[]>([])
  const [previewImg, setPreviewImg] = useState<ClipboardItem | null>(null)
  const [lightboxStatus, setLightboxStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const imgInputRef = useRef<HTMLInputElement>(null)
  const lastRefreshRef = useRef(0)
  const copiedTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 220)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (!previewImg) return
    setLightboxStatus('loading')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewImg(null)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [previewImg])

  const [clipData, setClipData] = useState<ClipboardInfo | undefined>(undefined)
  const [clipError, setClipError] = useState<string | undefined>(undefined)
  const [refreshing, setRefreshing] = useState(false)

  const loadClips = useCallback(
    async (feedback = false) => {
      if (feedback) setRefreshing(true)
      try {
        const path =
          'clipboard?_t=' +
          Date.now() +
          (debouncedQuery ? '&q=' + encodeURIComponent(debouncedQuery) : '')
        const data = await request<ClipboardInfo>(path)
        setClipData(data)
        setClipError(undefined)
        setLastSyncedAt(Date.now())
        if (feedback) notify(uiText('已刷新剪贴板'))
      } catch (e) {
        const msg = errorText(e)
        setClipError(msg)
        if (feedback) notify(msg, true)
      } finally {
        if (feedback) setRefreshing(false)
      }
    },
    [debouncedQuery, notify],
  )

  useEffect(() => {
    void loadClips(false)
  }, [loadClips, tick])

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current)
    }
  }, [])

  const triggerRefresh = useCallback(
    (force = false, feedback = false) => {
      const now = Date.now()
      if (!force && now - lastRefreshRef.current < 1500) return
      lastRefreshRef.current = now
      if (feedback) void loadClips(true)
      else setTick((n) => n + 1)
    },
    [loadClips],
  )

  // Real-time SSE stream + lightweight visibility/fallback polling.
  useEffect(() => {
    const source = new EventSource('/api/clipboard/stream')
    const onClipEvent = () => {
      triggerRefresh(true)
      if (
        desktopNotify &&
        document.visibilityState === 'hidden' &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        new Notification(uiText('花见剪贴板已更新'), {
          body: uiText('收到新的跨设备剪贴板内容'),
        })
      }
    }
    source.addEventListener('clipboard', onClipEvent)
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !busy) {
        triggerRefresh()
      }
    }, POLL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') triggerRefresh(true)
    }
    const onFocus = () => triggerRefresh()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onFocus)
    return () => {
      source.removeEventListener('clipboard', onClipEvent)
      source.close()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onFocus)
    }
  }, [busy, triggerRefresh])

  const saveClip = useCallback(
    async (raw?: string) => {
      const text = (raw ?? clipText).trim()
      if (!text) return
      setBusy(true)
      try {
        await request('clipboard', 'POST', { content: text, device: detectDeviceLabel() })
        if (raw === undefined) setClipText('')
        triggerRefresh(true)
        notify(uiText('已保存到服务器剪贴板'))
      } catch (e) {
        notify(errorText(e), true)
      } finally {
        setBusy(false)
      }
    },
    [clipText, notify, triggerRefresh],
  )

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (!files.length) return
      setBusy(true)
      const uploaded: string[] = []
      try {
        for (const file of files) {
          await uploadToRelay(file)
          uploaded.push(file.name)
        }
        setRecentFiles(uploaded)
        notify(
          uploaded.length === 1
            ? uiText('已存入「文件中转」：') + uploaded[0]
            : uiText('已存入「文件中转」：') + `${uploaded.length} ${uiText('个文件')}`,
        )
      } catch (e) {
        notify(errorText(e), true)
      } finally {
        setBusy(false)
      }
    },
    [notify],
  )

  const uploadClipImages = useCallback(
    async (files: File[]) => {
      if (!files.length) return
      setBusy(true)
      let okCount = 0
      try {
        for (const file of files) {
          const resp = await fetch(
            `/api/clipboard/image?name=${encodeURIComponent(file.name || 'screenshot.png')}&device=${encodeURIComponent(detectDeviceLabel())}`,
            {
              method: 'POST',
              headers: {
                'X-Hanami': '1',
                'Content-Type': file.type || 'image/png',
              },
              body: file,
            },
          )
          if (resp.status === 401) window.dispatchEvent(new Event('unauthorized'))
          if (!resp.ok) {
            const err = (await resp.json().catch(() => null)) as { error?: string } | null
            throw new Error(err?.error || uiText('图片上传失败'))
          }
          okCount++
        }
        if (okCount > 0) {
          triggerRefresh(true)
          notify(okCount === 1 ? uiText('已同步剪贴板图片') : uiText(`已同步 ${okCount} 张剪贴板图片`))
        }
      } catch (e) {
        notify(errorText(e), true)
      } finally {
        setBusy(false)
        if (imgInputRef.current) imgInputRef.current.value = ''
      }
    },
    [notify, triggerRefresh],
  )

  const saveTextAsFile = useCallback(
    async (text: string) => {
      const clean = text.trim()
      if (!clean) return
      const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
      const file = new File([clean], `clip-${ts}.txt`, { type: 'text/plain;charset=utf-8' })
      await uploadFiles([file])
    },
    [uploadFiles],
  )

  const readSystemClipboard = useCallback(async () => {
    const bridge = typeof window !== 'undefined' ? window.HanamiAndroid : undefined
    if (bridge?.readAllItems || bridge?.readText) {
      try {
        let nativeTexts: string[] = []
        if (bridge.readAllItems) {
          const raw = String(bridge.readAllItems() || '[]')
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) {
            nativeTexts = [...new Set(parsed.map((v) => String(v ?? '').trim()).filter(Boolean))]
          }
        } else if (bridge.readText) {
          const single = String(bridge.readText() || '').trim()
          if (single) nativeTexts = [single]
        }

        if (nativeTexts.length) {
          setBusy(true)
          try {
            for (const t of nativeTexts) {
              await request('clipboard', 'POST', { content: t, device: detectDeviceLabel() })
            }
            triggerRefresh(true)
            notify(
              nativeTexts.length === 1
                ? uiText('已保存到服务器剪贴板')
                : uiText(`已批量保存 ${nativeTexts.length} 条剪贴板内容`),
            )
            return
          } finally {
            setBusy(false)
          }
        }
        notify(uiText('本机剪贴板为空，可直接在下方输入框粘贴'), true)
        return
      } catch {
        // Fall through to Web Clipboard API if native bridge failed
      }
    }

    let permissionDenied = false
    if (navigator.clipboard?.read) {
      try {
        const items = await navigator.clipboard.read()
        const files: File[] = []
        const texts: string[] = []
        const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
        let imgSeq = 0

        for (const item of items) {
          for (const type of item.types) {
            if (type.startsWith('image/')) {
              const blob = await item.getType(type)
              const ext = type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'png'
              imgSeq += 1
              files.push(new File([blob], `clipboard-${ts}-${imgSeq}.${ext}`, { type }))
            }
          }
          if (item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain')
            const text = (await blob.text()).trim()
            if (text && !texts.includes(text)) {
              texts.push(text)
            }
          }
        }

        if (files.length || texts.length) {
          if (files.length) {
            await uploadFiles(files)
          }
          if (texts.length) {
            setBusy(true)
            try {
              for (const t of texts) {
                await request('clipboard', 'POST', { content: t, device: detectDeviceLabel() })
              }
              triggerRefresh(true)
              if (!files.length) {
                notify(
                  texts.length === 1
                    ? uiText('已保存到服务器剪贴板')
                    : uiText(`已批量保存 ${texts.length} 条剪贴板内容`),
                )
              } else {
                notify(uiText(`已同步保存 ${files.length} 个文件与 ${texts.length} 条文本`))
              }
            } finally {
              setBusy(false)
            }
          }
          return
        }
      } catch {
        permissionDenied = true
      }
    }

    if (navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText()
        if (text.trim()) {
          await saveClip(text)
          return
        }
        permissionDenied = false
      } catch {
        permissionDenied = true
      }
    }

    notify(
      permissionDenied
        ? uiText('浏览器未授予剪贴板读取权限，请直接在下方输入框粘贴')
        : uiText('剪贴板为空，请直接在下方输入框粘贴'),
      true,
    )
  }, [uploadFiles, saveClip, notify, triggerRefresh])

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const dt = event.clipboardData
      if (!dt) return
      const picked: File[] = []
      if (dt.files?.length) {
        picked.push(...Array.from(dt.files))
      } else if (dt.items?.length) {
        for (const item of Array.from(dt.items)) {
          if (item.kind === 'file') {
            const f = item.getAsFile()
            if (f) picked.push(f)
          }
        }
      }
      if (picked.length) {
        event.preventDefault()
        const normalized = picked.map((f, idx) => {
          if (f.name && f.name !== 'image.png') return f
          const ext = f.type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'png'
          const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
          return new File([f], `paste-${ts}-${idx + 1}.${ext}`, { type: f.type || 'application/octet-stream' })
        })
        const images = normalized.filter((f) => f.type.startsWith('image/'))
        const others = normalized.filter((f) => !f.type.startsWith('image/'))
        if (images.length) void uploadClipImages(images)
        if (others.length) void uploadFiles(others)
        return
      }
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      const text = dt.getData('text/plain')
      if (text && text.trim()) {
        event.preventDefault()
        void saveClip(text)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [uploadFiles, uploadClipImages, saveClip])

  const togglePin = useCallback(
    async (item: ClipboardItem) => {
      const next = !item.pinned
      setBusy(true)
      try {
        await request(`clipboard/${item.id}/pin`, 'PUT', { pinned: next })
        triggerRefresh(true)
        notify(next ? uiText('已置顶该片段') : uiText('已取消置顶'))
      } catch (e) {
        notify(errorText(e), true)
      } finally {
        setBusy(false)
      }
    },
    [notify, triggerRefresh],
  )

  const handleCopy = useCallback(
    async (item: ClipboardItem) => {
      try {
        if (item.kind === 'image') {
          if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof window.ClipboardItem === 'function') {
            const resp = await fetch(`/api/clipboard/${item.id}/image`)
            const blob = await resp.blob()
            const pngBlob = blob.type === 'image/png' ? blob : await new Promise<Blob>((resolve, reject) => {
              const img = new window.Image()
              const objUrl = URL.createObjectURL(blob)
              img.onload = () => {
                URL.revokeObjectURL(objUrl)
                const canvas = document.createElement('canvas')
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                canvas.getContext('2d')?.drawImage(img, 0, 0)
                canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('转换 PNG 失败'))), 'image/png')
              }
              img.onerror = () => {
                URL.revokeObjectURL(objUrl)
                reject(new Error('加载图片失败'))
              }
              img.src = objUrl
            })
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': pngBlob })])
            setCopiedId(item.id)
            if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current)
            copiedTimerRef.current = window.setTimeout(() => setCopiedId(''), 1800)
            notify(uiText('已复制图片到剪贴板'))
            return
          }
          notify(uiText('当前环境不支持直接复制图片，请点击下载或长按保存'), true)
          return
        }
        await copyTextSafe(item.content)
        setCopiedId(item.id)
        if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current)
        copiedTimerRef.current = window.setTimeout(() => setCopiedId(''), 1800)
        notify(uiText('已复制到本机剪贴板'))
      } catch (e) {
        notify(errorText(e), true)
      }
    },
    [notify],
  )

  function removeClip(item: ClipboardItem) {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('删除剪贴板记录'),
      description: uiText('确定删除这条服务器剪贴板记录吗？'),
      action: async () => {
        await request('clipboard/' + item.id, 'DELETE')
        notify(uiText('已删除剪贴板记录'))
        triggerRefresh(true)
      },
    })
  }

  function pruneOldClips() {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('清理 7 天前未置顶记录'),
      description: uiText('确定删除 7 天前保存的非置顶剪贴板片段吗？已置顶内容会保留。'),
      action: async () => {
        const res = await request<{ removed: number }>('clipboard/prune', 'POST', { days: 7 })
        notify(
          res.removed
            ? uiText(`已清理 ${res.removed} 条 7 天前未置顶记录`)
            : uiText('没有需要清理的 7 天前记录'),
        )
        triggerRefresh(true)
      },
    })
  }

  const items = clipData?.items || []
  const pinnedCount = useMemo(() => items.filter((item) => Boolean(item.pinned)).length, [items])
  const unpinnedCount = items.length - pinnedCount

  function clearClips() {
    const clearAll = unpinnedCount === 0 || pinnedCount === 0
    open({
      kind: 'confirm',
      danger: true,
      title: clearAll ? uiText('清空全部剪贴板') : uiText('清空未置顶剪贴板'),
      description: clearAll
        ? pinnedCount > 0
          ? uiText('确定清空全部剪贴板记录（包含已置顶项）吗？此操作不可撤销。')
          : uiText(`确定清空全部 ${items.length} 条剪贴板记录吗？此操作不可撤销。`)
        : uiText(`将清空 ${unpinnedCount} 条未置顶记录，已置顶的 ${pinnedCount} 条常用片段会保留。`),
      action: async () => {
        const res = await request<{ removed: number }>('clipboard/clear', 'POST', { all: clearAll })
        notify(uiText(`已清空 ${res.removed} 条剪贴板记录`))
        triggerRefresh(true)
      },
    })
  }

  const searchTerms = useMemo(
    () => query.trim().split(/\s+/).filter(Boolean).slice(0, 8),
    [query],
  )

  const filteredItems = useMemo(() => {
    const lowerTerms = searchTerms.map((t) => t.toLowerCase())
    return items.filter((item) => {
      if (filterMode === 'pinned' && !item.pinned) return false
      if (!lowerTerms.length) return true
      const content = item.content.toLowerCase()
      const device = item.device.toLowerCase()
      return lowerTerms.every((t) => content.includes(t) || device.includes(t))
    })
  }, [items, filterMode, searchTerms])

  const draftUrl = useMemo(() => extractPureUrl(clipText), [clipText])
  const hasNativeBridge = typeof window !== 'undefined' && Boolean(window.HanamiAndroid?.readText)

  return (
    <>
      <div className="page-title">
        <h1>{uiText('剪贴板中转')}</h1>
        <div className="clip-page-meta">
          <span className="clip-sync-pill" title={uiText('页面在前台时每 8 秒自动同步，切回前台自动刷新')}>
            <i />
            {lastSyncedAt
              ? `${uiText('自动同步')} · ${formatClock(lastSyncedAt)}`
              : uiText('自动同步已开启')}
          </span>
        </div>
      </div>

      <div className="files-page clip-page">
        <section className="panel clip-panel">
          <Header title={uiText('快速粘贴保存')}>
            <button
              type="button"
              className="icon primary"
              title={hasNativeBridge ? uiText('一键粘贴本机') : uiText('读取剪贴板')}
              aria-label={hasNativeBridge ? uiText('一键粘贴本机') : uiText('读取剪贴板')}
              disabled={busy}
              onClick={() => void readSystemClipboard()}
            >
              <Clipboard size={16} />
            </button>
          </Header>

          <div className="clip-route-tip">
            <span>
              {uiText('文本与链接存入下方剪贴板列表；直接粘贴截图或文件会自动存入')}
            </span>
            <button
              type="button"
              className="clip-inline-link"
              onClick={() => go('files')}
            >
              <FolderUp size={13} />
              <span>{uiText('文件中转')}</span>
            </button>
          </div>

          <div className="clip-composer">
            <textarea
              className="clip-textarea"
              rows={3}
              placeholder={uiText('在此输入或 Ctrl+V 粘贴文本、链接、截图或文件…')}
              value={clipText}
              onChange={(e) => setClipText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && clipText.trim() && !busy) {
                  e.preventDefault()
                  void saveClip()
                }
              }}
            />
            <div className="clip-composer__footer">
              <div className="clip-composer__actions">
                <button
                  type="button"
                  className="btn compact primary"
                  disabled={busy || !clipText.trim()}
                  onClick={() => void saveClip()}
                >
                  <Send size={14} />
                  <span>{uiText('保存')}</span>
                </button>
                <button
                  type="button"
                  className="icon"
                  title={uiText('发送图片/截图')}
                  aria-label={uiText('发送图片/截图')}
                  disabled={busy}
                  onClick={() => imgInputRef.current?.click()}
                >
                  <ImageIcon size={15} />
                </button>
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const list = e.target.files ? Array.from(e.target.files) : []
                    if (list.length) void uploadClipImages(list)
                  }}
                />
                <button
                  type="button"
                  className="icon"
                  title={uiText('存为 .txt 文件')}
                  aria-label={uiText('存为 .txt 文件')}
                  disabled={busy || !clipText.trim()}
                  onClick={() => {
                    void saveTextAsFile(clipText).then(() => setClipText(''))
                  }}
                >
                  <FilePlus2 size={15} />
                </button>
                {draftUrl && (
                  <a
                    className="icon"
                    href={draftUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={uiText('打开链接')}
                    aria-label={uiText('打开链接')}
                  >
                    <ExternalLink size={15} />
                  </a>
                )}
                {clipText && (
                  <button
                    type="button"
                    className="icon"
                    title={uiText('清空输入框')}
                    aria-label={uiText('清空输入框')}
                    onClick={() => setClipText('')}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <span className="clip-composer__hint">
                {clipText.trim()
                  ? `${clipText.trim().length} ${uiText('字')} · Ctrl+Enter`
                  : uiText('Ctrl+Enter 快速保存')}
              </span>
            </div>
          </div>

          {recentFiles.length > 0 && (
            <div className="clip-relay-banner" role="status">
              <div className="clip-relay-banner__info">
                <FolderUp size={15} />
                <span>
                  {uiText('已存入「文件中转」：')}
                  <strong>{recentFiles.join('、')}</strong>
                </span>
              </div>
              <div className="clip-relay-banner__actions">
                <button
                  type="button"
                  className="btn compact primary"
                  onClick={() => go('files')}
                >
                  <span>{uiText('前往文件中转')}</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  className="icon"
                  aria-label={uiText('关闭提示')}
                  onClick={() => setRecentFiles([])}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="panel clip-panel">
          <Header title={`${uiText('服务器剪贴板')} (${items.length})`}>
            <div className="clip-head-actions">
              <button
                type="button"
                className="icon"
                title={uiText('刷新')}
                aria-label={uiText('刷新')}
                disabled={busy || refreshing}
                onClick={() => triggerRefresh(true, true)}
              >
                <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
              </button>
              {items.length > 0 && (
                <>
                  <button
                    type="button"
                    className="icon"
                    title={uiText('清理 7 天前未置顶')}
                    aria-label={uiText('清理 7 天前未置顶')}
                    disabled={busy}
                    onClick={pruneOldClips}
                  >
                    <Eraser size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon danger"
                    title={pinnedCount > 0 && unpinnedCount > 0 ? uiText('清空未置顶') : uiText('清空全部')}
                    aria-label={pinnedCount > 0 && unpinnedCount > 0 ? uiText('清空未置顶') : uiText('清空全部')}
                    disabled={busy}
                    onClick={clearClips}
                  >
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </div>
          </Header>

          {(items.length > 0 || Boolean(query.trim())) && (
            <div className="clip-toolbar">
              <div className="clip-search">
                <Search size={14} className="clip-search__icon" />
                <input
                  type="search"
                  className="clip-search__input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && query) setQuery('')
                  }}
                  placeholder={uiText('输入关键词搜索（空格分隔多词）或设备名…')}
                  aria-label={uiText('搜索剪贴板')}
                />
                {query && (
                  <button
                    type="button"
                    className="clip-search__clear"
                    aria-label={uiText('清除搜索')}
                    onClick={() => setQuery('')}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
              <div className="clip-filters" role="tablist" aria-label={uiText('筛选片段')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === 'all'}
                  className={'clip-filter-pill' + (filterMode === 'all' ? ' is-active' : '')}
                  onClick={() => setFilterMode('all')}
                >
                  {uiText('全部')} ({items.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filterMode === 'pinned'}
                  className={'clip-filter-pill' + (filterMode === 'pinned' ? ' is-active' : '')}
                  onClick={() => setFilterMode('pinned')}
                >
                  <Pin size={12} />
                  {uiText('仅置顶')} ({pinnedCount})
                </button>
              </div>
            </div>
          )}

          <SaveError msg={clipError || ''} />

          {filteredItems.length ? (
            <div className="clip-list">
              {filteredItems.map((item) => {
                const pinned = Boolean(item.pinned)
                const pureUrl = extractPureUrl(item.content)
                const lines = countLines(item.content)
                const isLong = lines > COLLAPSE_LINE_LIMIT || item.content.length > COLLAPSE_CHAR_LIMIT
                const isExpanded = Boolean(expanded[item.id])
                const isCopied = copiedId === item.id

                return (
                  <article className={'clip-card' + (pinned ? ' is-pinned' : '')} key={item.id}>
                    <div className="clip-card__head">
                      <div className="clip-card__meta">
                        {pinned && (
                          <span className="clip-badge is-pin">
                            <Pin size={11} />
                            {uiText('置顶')}
                          </span>
                        )}
                        {pureUrl && (
                          <span className="clip-badge is-link">
                            <Link2 size={11} />
                            {uiText('链接')}
                          </span>
                        )}
                        {item.kind === 'image' && (
                          <span className="clip-badge is-link">
                            <ImageIcon size={11} />
                            {uiText('图片')}
                          </span>
                        )}
                        <span className="clip-badge">
                          <HighlightText text={item.device} terms={searchTerms} />
                        </span>
                        <span className="clip-meta-text">{time(item.time)}</span>
                        {item.kind !== 'image' && (
                          <span className="clip-meta-text">
                            {item.content.length} {uiText('字')}
                          </span>
                        )}
                      </div>
                    </div>

                    {item.kind === 'image' ? (
                      <div className="clip-card__image-wrap">
                        <img
                          className="clip-card__img"
                          src={`/api/clipboard/${item.id}/image`}
                          alt={item.content}
                          loading="lazy"
                          onClick={() => setPreviewImg(item)}
                        />
                        <small className="clip-meta-text">{item.content}</small>
                      </div>
                    ) : (
                      <div
                        className={
                          'clip-card__text' +
                          (isLong && !isExpanded ? ' is-collapsed' : '') +
                          (pureUrl ? ' is-url' : '')
                        }
                      >
                        <HighlightText text={item.content} terms={searchTerms} />
                      </div>
                    )}

                    {isLong && (
                      <button
                        type="button"
                        className="clip-expand-btn"
                        onClick={() =>
                          setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp size={14} />
                            <span>{uiText('收起内容')}</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown size={14} />
                            <span>
                              {uiText('展开全文')} ({lines} {uiText('行')} · {item.content.length}{' '}
                              {uiText('字')})
                            </span>
                          </>
                        )}
                      </button>
                    )}

                    <div className="clip-card__actions">
                      <button
                        type="button"
                        className={'icon ' + (isCopied ? 'is-success' : 'primary')}
                        title={isCopied ? uiText('已复制') : uiText('复制')}
                        aria-label={isCopied ? uiText('已复制') : uiText('复制')}
                        onClick={() => void handleCopy(item)}
                      >
                        {isCopied ? <Check size={15} /> : <ClipboardCopy size={15} />}
                      </button>

                      {pureUrl && (
                        <a
                          className="icon"
                          href={pureUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={uiText('打开链接')}
                          aria-label={uiText('打开链接')}
                        >
                          <ExternalLink size={15} />
                        </a>
                      )}

                      <button
                        type="button"
                        className={'icon' + (pinned ? ' is-active' : '')}
                        title={pinned ? uiText('取消置顶') : uiText('置顶')}
                        aria-label={pinned ? uiText('取消置顶') : uiText('置顶')}
                        disabled={busy}
                        onClick={() => void togglePin(item)}
                      >
                        <Pin size={15} />
                      </button>

                      {item.kind === 'image' ? (
                        <a
                          className="icon"
                          href={`/api/clipboard/${item.id}/image`}
                          download={`hanami-clip-${item.id.slice(0, 8)}.png`}
                          title={uiText('下载图片')}
                          aria-label={uiText('下载图片')}
                        >
                          <Download size={15} />
                        </a>
                      ) : (
                        <button
                          type="button"
                          className="icon"
                          disabled={busy}
                          title={uiText('存为 .txt 文件到「文件中转」')}
                          aria-label={uiText('存为文件')}
                          onClick={() => void saveTextAsFile(item.content)}
                        >
                          <FilePlus2 size={15} />
                        </button>
                      )}

                      <button
                        type="button"
                        className="icon danger clip-delete-btn"
                        title={uiText('删除')}
                        aria-label={uiText('删除')}
                        onClick={() => removeClip(item)}
                      >
                        <Trash size={15} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : items.length > 0 ? (
            <Empty>
              {query.trim()
                ? uiText('没有匹配当前关键词的剪贴板记录')
                : uiText('暂无已置顶的剪贴板片段')}
            </Empty>
          ) : (
            <Empty>{uiText('暂无剪贴板记录，可在任意设备粘贴文本、链接或截图保存到服务器')}</Empty>
          )}
        </section>
      </div>
      {previewImg && (
        <div
          className="clip-img-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={uiText('图片预览')}
          onClick={() => setPreviewImg(null)}
        >
          <button
            type="button"
            className="clip-img-lightbox__close"
            title={uiText('关闭预览')}
            aria-label={uiText('关闭预览')}
            onClick={() => setPreviewImg(null)}
          >
            <X size={20} />
          </button>
          <div className="clip-img-lightbox__stage">
            {lightboxStatus === 'error' ? (
              <div className="clip-img-lightbox__status">{uiText('图片加载失败，请尝试下载查看')}</div>
            ) : (
              <>
                {lightboxStatus === 'loading' && (
                  <div className="clip-img-lightbox__status">{uiText('正在加载图片…')}</div>
                )}
                <img
                  src={`/api/clipboard/${previewImg.id}/image`}
                  alt={previewImg.content}
                  className={lightboxStatus === 'loaded' ? 'is-loaded' : 'is-loading'}
                  onLoad={() => setLightboxStatus('loaded')}
                  onError={() => setLightboxStatus('error')}
                  onClick={(e) => e.stopPropagation()}
                />
              </>
            )}
          </div>
          <div className="clip-img-lightbox__bar" onClick={(e) => e.stopPropagation()}>
            <div className="clip-img-lightbox__meta">
              <strong title={previewImg.content}>{previewImg.content.replace(/^\[图片\]\s*/, '')}</strong>
              <small>
                {previewImg.device} · {time(previewImg.time)}
              </small>
            </div>
            <div className="clip-img-lightbox__actions">
              <button
                type="button"
                className="btn compact clip-img-lightbox__btn"
                onClick={() => void handleCopy(previewImg)}
              >
                {copiedId === previewImg.id ? <Check size={15} /> : <ClipboardCopy size={15} />}
                <span>{copiedId === previewImg.id ? uiText('已复制') : uiText('复制图片')}</span>
              </button>
              <a
                className="btn compact primary clip-img-lightbox__btn"
                href={`/api/clipboard/${previewImg.id}/image`}
                download={`hanami-clip-${previewImg.id.slice(0, 8)}.png`}
              >
                <Download size={15} />
                <span>{uiText('下载')}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
