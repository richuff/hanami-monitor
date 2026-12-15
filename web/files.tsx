import { uiText } from './i18n'
import { useRef, useState } from 'react'
import {
  CloudUpload,
  Download,
  File as FileIcon,
  FileArchive,
  FileImage,
  FileText,
  HardDrive,
  RefreshCw,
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
  type FileItem,
  type FilesInfo,
} from './lib'

function fileIcon(type: string) {
  if (type.startsWith('image/')) return FileImage
  if (/zip|rar|7z|tar|gzip|compressed/.test(type)) return FileArchive
  if (/^text\/|json|xml|csv|pdf|word|excel|sheet|document/.test(type)) return FileText
  return FileIcon
}

export function Files() {
  const { notify, open } = useApp()
  const [tick, setTick] = useState(0)
  const [progress, setProgress] = useState<{ name: string; pct: number } | null>(null)
  const [drag, setDrag] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const { value, error } = useData<FilesInfo>('files', tick, true)
  const uploading = !!progress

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
                            {bytes(file.size)} · {time(file.time)}
                            <span className="mobile-hide">
                              {' · '}
                              {file.type || uiText('未知类型')}
                            </span>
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
