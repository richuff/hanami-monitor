import { uiText } from './i18n'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CloudUpload,
  Copy,
  Download,
  Eraser,
  Eye,
  File as FileIcon,
  FileArchive,
  FileImage,
  FileText,
  HardDrive,
  RefreshCw,
  Trash,
  X,
} from 'lucide-react'
import {
  Empty,
  Header,
  SaveError,
  bytes,
  copyText,
  errorText,
  request,
  time,
  useApp,
  type FileItem,
  type FilesInfo,
} from './lib'

function fileIcon(type: string) {
  if (type.startsWith('image/')) return FileImage
  if (/zip|rar|7z|tar|gzip|compressed/.test(type)) return FileArchive
  if (/^text\/|json|xml|csv|pdf|word|excel|sheet|document/.test(type)) return FileText
  return FileIcon
}

function isImageFile(file: FileItem) {
  return file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(file.name)
}

function isTextPreviewable(file: FileItem) {
  return (
    file.type.startsWith('text/') ||
    /json|xml|javascript|typescript|yaml|toml|csv|sql/i.test(file.type) ||
    /\.(txt|log|md|json|js|ts|tsx|jsx|py|sh|yml|yaml|ini|conf|env|css|html|xml|csv|sql)$/i.test(
      file.name,
    )
  )
}

function canPreviewFile(file: FileItem) {
  return isImageFile(file) || isTextPreviewable(file)
}

type HanamiDownloadWindow = Window & {
  HanamiAndroid?: {
    downloadUrl?: (url: string, filename: string) => boolean
  }
}

export function Files() {
  const { notify, open } = useApp()
  const [tick, setTick] = useState(0)
  const [progress, setProgress] = useState<{ name: string; pct: number } | null>(null)
  const [downloads, setDownloads] = useState<Record<string, { pct: number; indeterminate?: boolean }>>({})
  const [refreshing, setRefreshing] = useState(false)
  const [previewTarget, setPreviewTarget] = useState<FileItem | null>(null)
  const [previewState, setPreviewState] = useState<{
    loading: boolean
    error: string
    binary?: boolean
    truncated?: boolean
    content?: string
  } | null>(null)
  const previewDialogRef = useRef<HTMLDialogElement>(null)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState<FilesInfo | undefined>(undefined)
  const [error, setError] = useState<string | undefined>(undefined)
  const uploading = !!progress

  const loadFiles = useCallback(
    async (feedback = false) => {
      if (feedback) setRefreshing(true)
      try {
        const data = await request<FilesInfo>('files?_t=' + Date.now())
        setValue(data)
        setError(undefined)
        if (feedback) notify(uiText('已刷新文件列表'))
      } catch (e) {
        const msg = errorText(e)
        setError(msg)
        if (feedback) notify(msg, true)
      } finally {
        if (feedback) setRefreshing(false)
      }
    },
    [notify],
  )

  useEffect(() => {
    void loadFiles(false)
  }, [loadFiles, tick])

  async function upload(picked: FileList | File[] | null) {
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
  }

  async function downloadFile(file: FileItem) {
    if (downloads[file.id]) return
    const url = '/api/files/' + file.id + '/download'
    const bridge = (window as HanamiDownloadWindow).HanamiAndroid
    if (bridge && typeof bridge.downloadUrl === 'function') {
      const absUrl = new URL(url, window.location.href).href
      if (bridge.downloadUrl(absUrl, file.name)) {
        setDownloads((prev) => ({ ...prev, [file.id]: { pct: 100 } }))
        notify(uiText('下载完成：') + file.name)
        window.setTimeout(() => {
          setDownloads((prev) => {
            const next = { ...prev }
            delete next[file.id]
            return next
          })
        }, 900)
        return
      }
    }

    setDownloads((prev) => ({ ...prev, [file.id]: { pct: 0, indeterminate: !file.size } }))
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('GET', url)
        xhr.setRequestHeader('X-Hanami', '1')
        xhr.responseType = 'blob'
        xhr.onprogress = (event) => {
          const total = event.lengthComputable ? event.total : file.size
          if (total > 0) {
            setDownloads((prev) => ({
              ...prev,
              [file.id]: { pct: Math.min(100, Math.round((event.loaded / total) * 100)) },
            }))
          }
        }
        xhr.onload = () => {
          if (xhr.status === 401) window.dispatchEvent(new Event('unauthorized'))
          if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response as Blob)
          else reject(new Error(uiText('下载失败')))
        }
        xhr.onerror = () => reject(new Error(uiText('无法连接采集服务')))
        xhr.send()
      })
      setDownloads((prev) => ({ ...prev, [file.id]: { pct: 100 } }))
      const blobUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = blobUrl
      anchor.download = file.name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500)
      notify(uiText('下载完成：') + file.name)
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      window.setTimeout(() => {
        setDownloads((prev) => {
          const next = { ...prev }
          delete next[file.id]
          return next
        })
      }, 350)
    }
  }

  function pruneOldFiles() {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('清理 7 天前文件'),
      description: uiText('确定删除 7 天前上传的所有中转文件吗？此操作不可撤销。'),
      action: async () => {
        const res = await request<{ removed: number }>('files/prune', 'POST', { days: 7 })
        notify(
          res.removed
            ? uiText(`已清理 ${res.removed} 个 7 天前的文件`)
            : uiText('没有需要清理的 7 天前文件'),
        )
        setTick((n) => n + 1)
      },
    })
  }

  useEffect(() => {
    const el = previewDialogRef.current
    if (!el) return
    if (previewTarget && !el.open) el.showModal()
    if (!previewTarget && el.open) el.close()
  }, [previewTarget])

  async function openPreview(file: FileItem) {
    setPreviewTarget(file)
    if (isImageFile(file)) {
      setPreviewState({ loading: false, error: '' })
      return
    }
    setPreviewState({ loading: true, error: '' })
    try {
      const res = await request<{ binary: boolean; truncated: boolean; content: string }>(
        `files/${file.id}/preview`,
      )
      setPreviewState({
        loading: false,
        error: '',
        binary: res.binary,
        truncated: res.truncated,
        content: res.content,
      })
    } catch (e) {
      setPreviewState({ loading: false, error: errorText(e) })
    }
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
        <h1>{uiText('文件中转站')}</h1>
      </div>
      <div className="files-page">
        <section className="panel">
          <Header title={uiText('上传文件')}>
            <button
              type="button"
              className="icon"
              title={uiText('刷新列表')}
              aria-label={uiText('刷新列表')}
              disabled={uploading || refreshing}
              onClick={() => void loadFiles(true)}
            >
              <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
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
          >
            {value && value.files.length > 0 && (
              <button
                type="button"
                className="icon danger"
                title={uiText('清理 7 天前文件')}
                aria-label={uiText('清理 7 天前文件')}
                disabled={uploading}
                onClick={pruneOldFiles}
              >
                <Eraser size={15} />
              </button>
            )}
          </Header>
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
                    const dl = downloads[file.id]
                    return (
                      <div className="file-row" key={file.id}>
                        <span className="file-row__icon" aria-hidden="true">
                          <Icon size={19} />
                        </span>
                        <span className="file-row__info">
                          <strong title={file.name}>{file.name}</strong>
                          <small>
                            {bytes(file.size)} · {time(file.time)}
                            <span className="mobile-hide">
                              {' · '}
                              {file.type || uiText('未知类型')}
                            </span>
                          </small>
                        </span>
                        <span className="file-row__actions">
                          {dl ? (
                            <div
                              className="file-download-progress"
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={dl.pct}
                              aria-label={uiText('下载中') + ' ' + file.name}
                            >
                              <span
                                className="file-download-progress__fill"
                                style={{ width: (dl.indeterminate ? 45 : dl.pct) + '%' }}
                              />
                              <span className="file-download-progress__label">
                                {dl.indeterminate ? uiText('下载中…') : `${uiText('下载中')} ${dl.pct}%`}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn compact primary"
                              title={uiText('下载') + ' ' + file.name}
                              onClick={() => void downloadFile(file)}
                            >
                              <Download size={14} />
                              <span>{uiText('下载')}</span>
                            </button>
                          )}
                          {canPreviewFile(file) && (
                            <button
                              type="button"
                              className="icon"
                              title={uiText('在线预览') + ' ' + file.name}
                              aria-label={uiText('在线预览') + ' ' + file.name}
                              onClick={() => void openPreview(file)}
                            >
                              <Eye size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="icon danger"
                            title={uiText('删除') + ' ' + file.name}
                            aria-label={uiText('删除') + ' ' + file.name}
                            disabled={uploading || !!dl}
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
      <dialog
        ref={previewDialogRef}
        className="container-file-modal"
        aria-label={previewTarget ? previewTarget.name : uiText('文件预览')}
        onCancel={(e) => {
          e.preventDefault()
          setPreviewTarget(null)
        }}
        onClick={(e) => {
          if (e.target === previewDialogRef.current) setPreviewTarget(null)
        }}
      >
        {previewTarget && (
          <section className="container-file-modal__section">
            <div className="container-file-viewer__head">
              <strong title={previewTarget.name}>{previewTarget.name}</strong>
              <div className="container-file-viewer__actions">
                {!isImageFile(previewTarget) && previewState?.content && (
                  <button
                    type="button"
                    className="icon"
                    title={uiText('复制内容')}
                    aria-label={uiText('复制内容')}
                    onClick={() =>
                      void copyText(previewState.content || '')
                        .then(() => notify(uiText('已复制文件内容')))
                        .catch((e) => notify(errorText(e), true))
                    }
                  >
                    <Copy size={15} />
                  </button>
                )}
                <button
                  type="button"
                  className="icon"
                  title={uiText('下载')}
                  aria-label={uiText('下载')}
                  onClick={() => void downloadFile(previewTarget)}
                >
                  <Download size={15} />
                </button>
                <button
                  type="button"
                  className="icon"
                  title={uiText('关闭')}
                  aria-label={uiText('关闭')}
                  onClick={() => setPreviewTarget(null)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="container-file-viewer__info">
              {bytes(previewTarget.size)} · {time(previewTarget.time)}
              {previewState?.truncated ? uiText(' · 仅显示前 256 KB') : ''}
            </div>
            {previewState?.loading ? (
              <div className="container-files__empty">{uiText('正在加载预览…')}</div>
            ) : previewState?.error ? (
              <div className="container-file-modal__body">
                <SaveError msg={previewState.error} />
              </div>
            ) : isImageFile(previewTarget) ? (
              <div className="container-file-modal__body">
                <img
                  className="file-preview-img"
                  src={`/api/files/${previewTarget.id}/download?inline=1`}
                  alt={previewTarget.name}
                />
              </div>
            ) : previewState?.binary ? (
              <div className="container-files__empty">{uiText('二进制文件暂不支持文本预览，请下载查看')}</div>
            ) : (
              <pre className="container-file-viewer__pre">
                {previewState?.content || uiText('（空文件）')}
              </pre>
            )}
          </section>
        )}
      </dialog>
    </>
  )
}
