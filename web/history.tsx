import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  Moon,
  Wind,
  Clock3,
  BookOpen,
} from 'lucide-react'
import {
  request,
  useApp,
  Empty,
  Table,
  CollectButton,
  statuses,
  triggers,
  time,
  Header,
  useData,
  SaveError,
  errorText,
  type Entry,
  downloadJSON,
} from './lib'

export function Records() {
  const { state, filter, notify } = useApp()
  const [id, setId] = useState(filter),
    [status, setStatus] = useState(''),
    [trigger, setTrigger] = useState(''),
    [hours, setHours] = useState(''),
    [q, setQ] = useState(''),
    [page, setPage] = useState(1)
  const params = new URLSearchParams({ id, status, trigger, hours, q, page: String(page) })
  const { value, error } = useData<{ rows: Entry[]; total: number }>('records?' + params, state.recent[0]?.id)
  const count = Math.max(1, Math.ceil((value?.total || 0) / 12))
  async function download() {
    try {
      const payload = await request<Entry[]>('export?' + params)
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(
        new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
      )
      anchor.download = 'hanami-' + Date.now() + '.json'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 5000)
      notify('已导出 ' + payload.length + ' 条记录摘要')
    } catch (e) {
      notify(errorText(e), true)
    }
  }
  return (
    <>
      <div className="page-title">
        <h1>数据采集</h1>
        <div className="row">
          <button className="btn" disabled={!value?.total} onClick={download}>
            <Download size={16} />
            导出摘要
          </button>
          {state.sources.find((s) => s.id === id)?.kind !== 'push' && <CollectButton id={id || undefined} />}
        </div>
      </div>
      <section className="panel">
        <div className="toolbar">
          <input
            type="search"
            aria-label="搜索采集记录"
            placeholder="搜索系统名称或消息"
            maxLength={80}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
          <select
            aria-label="采集时间范围"
            value={hours}
            onChange={(e) => {
              setHours(e.target.value)
              setPage(1)
            }}
          >
            <option value="">全部时间</option>
            <option value="1">近 1 小时</option>
            <option value="6">近 6 小时</option>
            <option value="24">近 24 小时</option>
            <option value="168">近 7 天</option>
          </select>
          <select
            aria-label="系统筛选"
            value={id}
            onChange={(e) => {
              setId(e.target.value)
              setPage(1)
            }}
          >
            <option value="">全部系统</option>
            {state.sources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            aria-label="采集方式"
            value={trigger}
            onChange={(e) => {
              setTrigger(e.target.value)
              setPage(1)
            }}
          >
            <option value="">全部方式</option>
            {Object.entries(triggers).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            aria-label="采集状态"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value="">全部状态</option>
            {Object.entries(statuses)
              .slice(0, 4)
              .map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
          </select>
          <button
            className="link"
            onClick={() => {
              setId('')
              setStatus('')
              setTrigger('')
              setQ('')
              setHours('')
              setPage(1)
            }}
          >
            重置
          </button>
        </div>
        {value ? <Table rows={value.rows} /> : <Empty>{error || '正在加载…'}</Empty>}
        <div className="panel-foot">
          <span>共 {value?.total ?? '—'} 条记录</span>
          <div className="row">
            <button
              className="icon"
              aria-label="上一页"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft />
            </button>
            {page} / {count}
            <button
              className="icon"
              aria-label="下一页"
              disabled={page >= count}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
function ExportButton({ events = false }: { events?: boolean }) {
  const { notify } = useApp()
  return (
    <button
      className="btn compact"
      onClick={async () => {
        try {
          await downloadJSON(events ? 'events/export' : 'settings/export', events ? 'events' : 'config')
          notify(events ? '已导出事件日志' : '已导出配置，不包含令牌')
        } catch (e) {
          notify(errorText(e), true)
        }
      }}
    >
      <Download size={15} />
      {events ? '导出日志' : '导出配置（不含密钥）'}
    </button>
  )
}
export function Events() {
  const { state } = useApp()
  const [warn, setWarn] = useState(false)
  const list = state.events.filter((e) => !warn || e.level === 'warn')
  return (
    <>
      <div className="page-title">
        <h1>事件日志</h1>
        <select
          aria-label="事件分类"
          value={warn ? 'warn' : 'all'}
          onChange={(e) => setWarn(e.target.value === 'warn')}
        >
          <option value="all">全部事件</option>
          <option value="warn">仅提醒</option>
        </select>
      </div>
      <section className="panel">
        <Header title="最近 100 条事件">
          <ExportButton events />
        </Header>
        {list.length ? (
          list.map((e) => (
            <div className="event" key={e.id}>
              {e.level === 'warn' ? <AlertCircle className="danger" /> : <CheckCircle2 />}
              <span>{e.content}</span>
              <small>{time(e.time)}</small>
            </div>
          ))
        ) : (
          <Empty>暂无事件</Empty>
        )}
      </section>
    </>
  )
}
function Operations() {
  const {
    state: {
      config: { alerts },
    },
  } = useApp()
  type Security = {
    password: boolean
    origin: string
    https: boolean
    proxy: boolean
    local: boolean
    apiToken: boolean
  }
  const [security, setSecurity] = useState<Security>()
  const [error, setError] = useState('')
  async function check() {
    try {
      setSecurity(await request<Security>('settings/security'))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  return (
    <section className="panel">
      <Header title="告警与访问安全" />
      <div className="stack">
        <p>
          Webhook {alerts.webhook ? '已启用' : '未启用'}，同类告警冷却 {alerts.cooldown} 秒。内存达到{' '}
          {alerts.memory}% 或 Swap 达到 {alerts.swap}% 时记录提醒。
        </p>
        <div className="row wrap">
          <button className="btn compact" onClick={check}>
            检测外部访问安全
          </button>
          <ExportButton />
        </div>
        <SaveError msg={error} />
        {security && (
          <>
            <div className="notice">
              {[
                security.local ? '仅监听本机' : '监听外部地址',
                security.password ? '已启用管理密码' : '未设置管理密码',
                security.proxy ? '已声明信任代理，需确认上游强制认证' : '未声明信任代理',
                security.apiToken ? '已配置只读 API 令牌' : '未配置只读 API 令牌',
                security.origin ? 'Origin 为 ' + security.origin : '未配置 HANAMI_ORIGIN',
              ].join(' · ')}
            </div>
            {(!security.password || !security.https || security.origin !== location.origin) && (
              <div className="notice warn">
                外部访问建议启用管理密码，通过 HTTPS 反向代理访问，并将 HANAMI_ORIGIN
                设为浏览器使用的完整来源。
              </div>
            )}
            <small>检查当前配置与浏览器来源，无法验证防火墙或代理的实际认证策略。</small>
          </>
        )}
      </div>
    </section>
  )
}
export function Settings() {
  const { state, dark, setDark, petals, setPetals, refresh, notify, login, open } = useApp()
  const [name, setName] = useState(state.config.name),
    [days, setDays] = useState(state.config.retention),
    [error, setError] = useState('')
  async function save() {
    try {
      await request('settings', 'PUT', { name, retention: days })
      await refresh()
      notify('设置已保存')
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }
  const options = [
    {
      title: '落花动画',
      desc: '首页山景中的飘落花瓣，跟随系统的减少动态效果设置。',
      icon: Wind,
      on: petals,
      act: setPetals,
    },
    { title: '深色模式', desc: '仅在此浏览器中生效。', icon: Moon, on: dark, act: setDark },
  ]
  return (
    <>
      <div className="page-title">
        <h1>平台设置</h1>
      </div>
      <div className="split settings">
        <section className="panel">
          <Header title="工作空间" />
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (days < state.config.retention)
                open({
                  kind: 'confirm',
                  title: '缩短保留时间',
                  description: '该设置将立即清理超过 ' + days + ' 天的采集记录，无法撤销。',
                  action: save,
                  danger: true,
                })
              else save()
            }}
          >
            <label>
              管理员显示名称
              <input required maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              采集记录保留时间
              <select value={days} onChange={(e) => setDays(+e.target.value)}>
                {[1, 3, 7, 14, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} 天
                  </option>
                ))}
              </select>
            </label>
            <div className="notice">
              <Clock3 size={17} />
              最多保存 50,000 条或 256 MiB 快照。资源曲线独立保留 24 小时。
            </div>
            <SaveError msg={error} />
            <button className="btn primary" disabled={!name.trim()}>
              保存设置
            </button>
          </form>
        </section>
        <section className="panel">
          <Header title="显示偏好" />
          {options.map(({ title, desc, icon: Icon, on, act }) => (
            <button key={title} role="switch" aria-checked={on} className="setting" onClick={() => act(!on)}>
              <Icon size={18} />
              <span>
                {title}
                <small>{desc}</small>
              </span>
              <i />
            </button>
          ))}
          <div className="panel-foot">
            <button className="link" onClick={() => open({ kind: 'protocol' })}>
              <BookOpen size={16} />
              接入协议
            </button>
            {state.config.auth && (
              <button
                className="link muted"
                onClick={async () => {
                  await request('logout', 'POST')
                  login()
                }}
              >
                <LogOut size={16} />
                退出登录
              </button>
            )}
          </div>
        </section>
        <Operations />
      </div>
    </>
  )
}
