import { uiText } from './i18n'
import { useCallback, useEffect, useState } from 'react'
import { Clipboard, ClipboardCopy, FilePlus2, RefreshCw, Send, Trash } from 'lucide-react'
import {
  Empty,
  Header,
  SaveError,
  errorText,
  request,
  time,
  useApp,
  useData,
  type ClipboardInfo,
  type ClipboardItem,
} from './lib'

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
  const { notify, open } = useApp()
  const [tick, setTick] = useState(0)
  const [clipText, setClipText] = useState('')
  const [busy, setBusy] = useState(false)
  const { value: clipData, error: clipError } = useData<ClipboardInfo>('clipboard', tick, true)

  const saveClip = useCallback(async (raw?: string) => {
    const text = (raw ?? clipText).trim()
    if (!text) return
    setBusy(true)
    try {
      await request('clipboard', 'POST', { content: text, device: detectDeviceLabel() })
      if (raw === undefined) setClipText('')
      setTick((n) => n + 1)
      notify(uiText('已保存到服务器剪贴板'))
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setBusy(false)
    }
  }, [clipText, notify])

  const uploadFiles = useCallback(async (files: File[]) => {
    if (!files.length) return
    setBusy(true)
    try {
      for (const file of files) {
        await uploadToRelay(file)
        notify(uiText('已保存为中转文件（可在「文件中转」下载）：') + file.name)
      }
    } catch (e) {
      notify(errorText(e), true)
    } finally {
      setBusy(false)
    }
  }, [notify])

  const saveTextAsFile = useCallback(async (text: string) => {
    const clean = text.trim()
    if (!clean) return
    const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
    const file = new File([clean], `clip-${ts}.txt`, { type: 'text/plain;charset=utf-8' })
    await uploadFiles([file])
  }, [uploadFiles])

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
          await uploadFiles(files)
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
  }, [uploadFiles, saveClip, notify])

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
        void uploadFiles(normalized)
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
  }, [uploadFiles, saveClip])

  function removeClip(item: ClipboardItem) {
    open({
      kind: 'confirm',
      danger: true,
      title: uiText('删除剪贴板记录'),
      description: uiText('确定删除这条服务器剪贴板记录吗？'),
      action: async () => {
        await request('clipboard/' + item.id, 'DELETE')
        notify(uiText('已删除剪贴板记录'))
        setTick((n) => n + 1)
      },
    })
  }

  return (
    <>
      <div className="page-title">
        <h1>{uiText('剪贴板中转')}</h1>
      </div>
      <div className="files-page">
        <section className="panel">
          <Header title={uiText('跨设备剪贴板')}>
            <button
              type="button"
              className="btn compact"
              disabled={busy}
              onClick={() => void readSystemClipboard()}
            >
              <Clipboard size={14} />
              {uiText('读取剪贴板')}
            </button>
            <button
              type="button"
              className="btn compact"
              onClick={() => setTick((n) => n + 1)}
            >
              <RefreshCw size={14} />
              {uiText('刷新')}
            </button>
          </Header>
          <div className="clip-composer">
            <textarea
              className="clip-textarea"
              rows={4}
              placeholder={uiText('在此输入或直接 Ctrl+V 粘贴文本、链接、截图或文件（粘贴图片/文件会自动存到「文件中转」，长期保存在服务器）…')}
              value={clipText}
              onChange={(e) => setClipText(e.target.value)}
            />
            <div className="clip-composer__actions">
              <button
                type="button"
                className="btn compact primary"
                disabled={busy || !clipText.trim()}
                onClick={() => void saveClip()}
              >
                <Send size={14} />
                {uiText('保存到剪贴板')}
              </button>
              <button
                type="button"
                className="btn compact"
                disabled={busy || !clipText.trim()}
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
                      disabled={busy}
                      title={uiText('保存为 .txt 文件到「文件中转」，方便安卓直接下载')}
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
      </div>
    </>
  )
}
