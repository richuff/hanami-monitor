import { uiText } from './i18n'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Clipboard,
  ClipboardCopy,
  CloudUpload,
  Download,
  File as FileIcon,
  FileArchive,
  FileImage,
  FilePlus2,
  FileText,
  HardDrive,
  RefreshCw,
  Send,
  Trash,
} from 'lucide-react'
import {
  Empty,
  Header,
  SaveError,
  bytes,
  errorText,
  request,
  time,
  useApp,
  useData,
  type ClipboardInfo,
  type ClipboardItem,
  type FileItem,
  type FilesInfo,
} from './lib'

function fileIcon(type: string) {
  if (type.startsWith('image/')) return FileImage
  if (/zip|rar|7z|tar|gzip|compressed/.test(type)) return FileArchive
  if (/^text\/|json|xml|csv|pdf|word|excel|sheet|document/.test(type)) return FileText
  return FileIcon
}

function detectDeviceLabel() {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  if (/Android/i.test(ua)) return 'Android'
  if (/iPhone|iPad/i.test(ua)) return 'iOS'
  if (/Windows/i.test(ua)) return 'Windows'
  if (/Mac/i.test(ua)) return 'Mac'
  return 'Web'
}

async function copyTextSafe(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fallback for non-HTTPS or restricted WebView contexts
    }
  }
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  document.execCommand('copy')
  ta.remove()
}

export function Files() {
  const { notify, open } = useApp()
  const [tick, setTick] = useState(0)
  const [clipTick, setClipTick] = useState(0)
  const [clipText, setClipText] = useState('')
  const [clipBusy, setClipBusy] = useState(false)
  const [progress, setProgress] = useState<{ name: string; pct: number } | null>(null)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const { value, error } = useData<FilesInfo>('files', tick, true)
  const { value: clipData, error: clipError } = useData<ClipboardInfo>('clipboard', clipTick, true)
  const uploading = !!progress

  const upload = useCallback(async (picked: FileList | File[] | null) => {
    const list = picked ? Array.from(picked) : []
    if (!list.length) return
    for (const file of list) {
      if (value && file.size > value.fileLimit) {
        notify(uiText('文件超过单文件上限：') + file.name, true)
        continue
      }
      setProgress({ name: file.name, pct: 0 })
      try {
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest()
          xhr.open('POST', '/api/files?name=' + encodeURIComponent(file.name))
          xhr.setRequestHeader('X-Hanami', '1')
          xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
          xhr.responseType = 'json'
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable)
              setProgress({
                name: file.name,
                pct: Math.min(100, Math.round((event.loaded / event.total) * 100)),
              })
          }
          xhr.onload = () => {
            if (xhr.status === 401) window.dispatchEvent(new Event('unauthorized'))
            const message = (xhr.response as { error?: string } | null)?.error
            if (xhr.status >= 200 && xhr.status < 300) resolve()
            else reject(new Error(message || uiText('上传失败')))
          }
          xhr.onerror = () => reject(new Error(uiText('无法连接采集服务')))
          xhr.send(file)
        })
        notify(uiText('已上传：') + file.name)
      } catch (e) {
        notify(errorText(e), true)
      }
    }
    setProgress(null)
    if (input.current) input.current.value = ''
    setTick((n) => n + 1)
  }, [value, notify])

  const saveClip = useCallback(async (raw?: string) => {
    const text = (raw ?? clipText).trim()
    if (!text) return
    setClipBusy(true)
    try {
      await request('clipboard', 'POST', { content: text, device: detectDeviceLabel() })
      if (raw === undefined) setClipText('')
      setClipTick((n) => n + 1)
      notify(uiText('已保存到服务器剪贴板'))
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setClipBusy(false)
    }
  }, [clipText, notify])

  const saveTextAsFile = useCallback(async (text: string) => {
    const clean = text.trim()
    if (!clean) return
    const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
    const file = new File([clean], `clip-${ts}.txt`, { type: 'text/plain;charset=utf-8' })
    await upload([file])
  }, [upload])

  const readSystemClipboard = useCallback(async () => {
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read()
        const files: File[] = []
        let text = ''
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'))
          if (imgType) {
            const blob = await item.getType(imgType)
            const ext = imgType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'png'
            const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
            files.push(new File([blob], `clipboard-${ts}.${ext}`, { type: imgType }))
          } else if (!text && item.types.includes('text/plain')) {
            const blob = await item.getType('text/plain')
            text = await blob.text()
          }
        }
        if (files.length) {
          await upload(files)
          return
        }
        if (text.trim()) {
          await saveClip(text)
          return
        }
      }
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText()
        if (text.trim()) {
          await saveClip(text)
          return
        }
      }
      notify(uiText('剪贴板为空，请直接在下方文本框 Ctrl+V 粘贴'), true)
    } catch {
      notify(uiText('浏览器未授予剪贴板读取权限，请直接在下方文本框或页面按 Ctrl+V 粘贴'), true)
    }
  }, [upload, saveClip, notify])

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
        void upload(normalized)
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
  }, [upload, saveClip])

  function removeClip(item: ClipboardItem) {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('删除剪贴板记录'),
      description: uiText('确定删除这条服务器剪贴板记录吗？'),
      action: async () => {
        await request('clipboard/' + item.id, 'DELETE')
        notify(uiText('已删除剪贴板记录'))
        setClipTick((n) => n + 1)
      },
    })
  }

  function remove(file: FileItem) {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('删除中转文件'),
      description:
        uiText('确定删除「') +
        file.name +
        uiText('」吗？删除后电脑和安卓端都将无法下载。'),
      action: async () => {
        await request('files/' + file.id, 'DELETE')
        notify(uiText('已删除中转文件：') + file.name)
        setTick((n) => n + 1)
      },
    })
  }

  return (
    <>
      <div className="page-title">
        <h1>{uiText('文件中转站 & 剪贴板')}</h1>
      </div>
      <div className="files-page">
        <section className="panel">
          <Header title={uiText('跨设备剪贴板中转')}>
            <button
              type="button"
              className="btn compact"
              disabled={clipBusy || uploading}
              onClick={() => void readSystemClipboard()}
            >
              <Clipboard size={14} />
              {uiText('读取剪贴板')}
            </button>
            <button
              type="button"
              className="btn compact"
              onClick={() => setClipTick((n) => n + 1)}
            >
              <RefreshCw size={14} />
              {uiText('刷新')}
            </button>
          </Header>
          <div className="clip-composer">
            <textarea
              className="clip-textarea"
              rows={3}
              placeholder={uiText('在此输入或直接 Ctrl+V 粘贴文本、链接、截图或文件（粘贴图片/文件会自动存为中转文件，长期保存在服务器）…')}
              value={clipText}
              onChange={(e) => setClipText(e.target.value)}
            />
            <div className="clip-composer__actions">
              <button
                type="button"
                className="btn compact primary"
                disabled={clipBusy || !clipText.trim()}
                onClick={() => void saveClip()}
              >
                <Send size={14} />
                {uiText('保存到剪贴板')}
              </button>
              <button
                type="button"
                className="btn compact"
                disabled={uploading || !clipText.trim()}
                onClick={() => {
                  void saveTextAsFile(clipText).then(() => setClipText(''))
                }}
              >
                <FilePlus2 size={14} />
                {uiText('存为 .txt 文件')}
              </button>
            </div>
          </div>
          <SaveError msg={clipError || ''} />
          {clipData?.items?.length ? (
            <div className="clip-list">
              {clipData.items.map((item) => (
                <div className="clip-row" key={item.id}>
                  <div className="clip-row__body">
                    <pre className="clip-row__text">{item.content}</pre>
                    <small className="clip-row__meta">
                      {item.device} · {time(item.time)} · {item.content.length} {uiText('字')}
                    </small>
                  </div>
                  <div className="clip-row__actions">
                    <button
                      type="button"
                      className="btn compact primary"
                      onClick={() =>
                        void copyTextSafe(item.content).then(() => notify(uiText('已复制到本机剪贴板')))
                      }
                    >
                      <ClipboardCopy size={14} />
                      <span>{uiText('复制')}</span>
                    </button>
                    <button
                      type="button"
                      className="btn compact"
                      disabled={uploading}
                      title={uiText('保存为 .txt 文件到中转站，方便安卓直接下载')}
                      onClick={() => void saveTextAsFile(item.content)}
                    >
                      <FilePlus2 size={14} />
                      <span>{uiText('存为文件')}</span>
                    </button>
                    <button
                      type="button"
                      className="icon danger"
                      title={uiText('删除')}
                      aria-label={uiText('删除')}
                      onClick={() => removeClip(item)}
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty>{uiText('暂无剪贴板记录，可在任意设备粘贴文本、图片或文件保存到服务器')}</Empty>
          )}
        </section>
        <section className="panel">
          <Header title={uiText('上传文件')}>
            <button
              className="btn compact"
              disabled={uploading}
              onClick={() => setTick((n) => n + 1)}
            >
              <RefreshCw size={14} />
              {uiText('刷新列表')}
            </button>
          </Header>
          <label
            className={'file-drop' + (drag ? ' is-drag' : '') + (uploading ? ' is-busy' : '')}
            onDragEnter={(event) => {
              event.preventDefault()
              setDrag(true)
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDrag(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) setDrag(false)
            }}
            onDrop={(event) => {
              event.preventDefault()
              setDrag(false)
              void upload(event.dataTransfer.files)
            }}
          >
            <input
              ref={input}
              type="file"
              multiple
              disabled={uploading}
              onChange={(event) => void upload(event.target.files)}
            />
            <CloudUpload size={30} />
            <strong>{uiText('点击或拖拽文件到此处上传')}</strong>
            <small>{uiText('支持多选。文件先保存在花见服务器，随后可在电脑或安卓端下载。')}</small>
            <small>{uiText('仅登录管理员可下载，请在下发后及时删除中转文件。')}</small>
          </label>
          {progress && (
            <div className="upload-progress" role="status">
              <div className="upload-progress__meta">
                <span>
                  {uiText('上传中')} · {progress.name}
                </span>
                <b>{progress.pct}%</b>
              </div>
              <div className="upload-progress__bar">
                <i style={{ width: progress.pct + '%' }} />
              </div>
            </div>
          )}
        </section>

        <section className="panel">
          <Header
            title={
              uiText('中转文件') + (value ? ' (' + value.files.length + ')' : '')
            }
          />
          <SaveError msg={error || ''} />
          {value ? (
            <>
              <div className="storage-summary files-summary">
                <div className="telemetry-kpi">
                  <span className="telemetry-kpi__label">
                    <HardDrive size={14} />
                    {uiText('已用空间')}
                  </span>
                  <strong className="telemetry-kpi__value">{bytes(value.used)}</strong>
                  <span className="telemetry-kpi__sub">
                    {uiText('配额')} {bytes(value.limit)}
                  </span>
                </div>
                <div className="telemetry-kpi">
                  <span className="telemetry-kpi__label">{uiText('剩余空间')}</span>
                  <strong className="telemetry-kpi__value">
                    {bytes(Math.max(0, value.limit - value.used))}
                  </strong>
                  <span className="telemetry-kpi__sub">{uiText('删除文件后立即释放')}</span>
                </div>
                <div className="telemetry-kpi">
                  <span className="telemetry-kpi__label">{uiText('单文件上限')}</span>
                  <strong className="telemetry-kpi__value">{bytes(value.fileLimit)}</strong>
                  <span className="telemetry-kpi__sub">{uiText('可在服务端环境变量调整')}</span>
                </div>
              </div>
              {value.files.length ? (
                <div className="file-list">
                  {value.files.map((file) => {
                    const Icon = fileIcon(file.type)
                    return (
                      <div className="file-row" key={file.id}>
                        <span className="file-row__icon" aria-hidden="true">
                          <Icon size={19} />
                        </span>
                        <span className="file-row__info">
                          <strong title={file.name}>{file.name}</strong>
                          <small>
                            {bytes(file.size)} · {time(file.time)} ·{' '}
                            {file.type || uiText('未知类型')}
                          </small>
                        </span>
                        <span className="file-row__actions">
                          <a
                            className="btn compact primary"
                            href={'/api/files/' + file.id + '/download'}
                            download={file.name}
                            title={uiText('下载') + ' ' + file.name}
                          >
                            <Download size={14} />
                            <span>{uiText('下载')}</span>
                          </a>
                          <button
                            type="button"
                            className="icon danger"
                            title={uiText('删除') + ' ' + file.name}
                            aria-label={uiText('删除') + ' ' + file.name}
                            disabled={uploading}
                            onClick={() => remove(file)}
                          >
                            <Trash size={16} />
                          </button>
                        </span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <Empty>{uiText('暂无中转文件')}</Empty>
              )}
            </>
          ) : (
            <Empty>{uiText('正在读取中转文件…')}</Empty>
          )}
        </section>
      </div>
    </>
  )
}
