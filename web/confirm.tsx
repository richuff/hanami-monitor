import { useEffect, useState } from 'react'
import { RuiButton, RuiModal } from './vendor/richuff-ui/react/index.js'
import { uiText } from './i18n'

export type ConfirmOptions = {
  title?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

type PendingConfirm = {
  message: string
  options: ConfirmOptions
  resolve: (ok: boolean) => void
}

type Listener = (req: PendingConfirm | null) => void

let current: PendingConfirm | null = null
const listeners = new Set<Listener>()

function notify() {
  for (const fn of listeners) fn(current)
}

export function askConfirm(message: string, options: ConfirmOptions = {}): Promise<boolean> {
  if (current) {
    current.resolve(false)
    current = null
  }
  return new Promise<boolean>((resolve) => {
    current = { message, options, resolve }
    notify()
  })
}

export function ConfirmHost() {
  const [req, setReq] = useState<PendingConfirm | null>(current)

  useEffect(() => {
    const fn: Listener = (next) => setReq(next)
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  }, [])

  const finish = (ok: boolean) => {
    if (!req) return
    const target = req
    current = null
    notify()
    target.resolve(ok)
  }

  return (
    <RuiModal
      open={Boolean(req)}
      title={req?.options.title || uiText('确认操作')}
      onClose={() => finish(false)}
      footer={
        <>
          <RuiButton variant="secondary" onClick={() => finish(false)}>
            {req?.options.cancelText || uiText('取消')}
          </RuiButton>
          <RuiButton
            variant={req?.options.danger === false ? 'primary' : 'danger'}
            onClick={() => finish(true)}
          >
            {req?.options.confirmText || uiText('确定')}
          </RuiButton>
        </>
      }
    >
      <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6, fontSize: 13.5 }}>
        {req?.message || ''}
      </p>
    </RuiModal>
  )
}
