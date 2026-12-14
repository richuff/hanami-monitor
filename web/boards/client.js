import { uiText } from '../i18n'
export async function boardFetch(path, options = {}) {
  const res = await fetch('/api/boards/' + path, {
    ...options,
    headers: { ...options.headers, 'X-Hanami': '1' },
  })
  if (res.status === 401) window.dispatchEvent(new Event('unauthorized'))
  return res
}
export async function downloadBoard(path, filename) {
  const response = await boardFetch(path)
  if (!response.ok) throw new Error(uiText("导出失败"))
  const link = document.createElement('a')
  link.href = URL.createObjectURL(await response.blob())
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 3000)
}
