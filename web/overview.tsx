import { english, uiText, fieldLabel } from './i18n'
import { useEffect, useRef, useId, useState } from 'react'
import { Check, Cpu, Database, Layers, MemoryStick } from 'lucide-react'
import { PushOverviewStrip } from './telemetry'
import { RuiSelect } from './rui'
import { useApp, Header, StatusList, Table, time, format, statusOf, type Point } from './lib'

function Panorama() {
  const { state } = useApp()
  const hour = new Date().getHours()
  const greeting =
    hour < 5
      ? uiText('夜深了')
      : hour < 11
        ? uiText('早上好')
        : hour < 14
          ? uiText('中午好')
          : hour < 18
            ? uiText('下午好')
            : uiText('晚上好')
  const enabled = state.sources.filter((s) => s.enabled)
  const alerts = enabled.filter((s) => statusOf(s, state.now) !== 'ok').length
  return (
    <section className="panorama">
      <div className="scenery" />
      <div className="greeting">
        <h1>
          {greeting}
          {english ? ', ' : '，'}
          {state.config.name}
        </h1>
        <p>
          {enabled.length === 0
            ? uiText('所有系统的定时采集已暂停')
            : alerts
              ? uiText('正在监控 ') + enabled.length + uiText(' 个系统，') + alerts + uiText(' 个需要关注。')
              : uiText('正在监控 ') + enabled.length + uiText(' 个系统，一切运行正常。')}
        </p>
      </div>
    </section>
  )
}

type XY = [number, number]
function curve(coords: XY[]) {
  let line = ''
  coords.forEach(([x, y], index) => {
    if (!index) {
      line = 'M' + x + ',' + y
      return
    }
    const [x0, y0] = coords[index - 1]
    const gap = (x - x0) * 0.38
    line += ' C' + (x0 + gap) + ',' + y0 + ' ' + (x - gap) + ',' + y + ' ' + x + ',' + y
  })
  return line
}
function Series({
  xy,
  color,
  baseline,
  thick = 2,
}: {
  xy: XY[]
  color: string
  baseline: number
  thick?: number
}) {
  const id = useId()
  if (!xy.length) return null
  const d = curve(xy)
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity=".22" />
          <stop offset="1" stopColor={color} stopOpacity=".008" />
        </linearGradient>
      </defs>
      <path d={d + ' V' + baseline + ' H' + xy[0][0] + 'Z'} fill={'url(#' + id + ')'} />
      <path
        d={d}
        stroke={color}
        strokeWidth={thick}
        vectorEffect="non-scaling-stroke"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </>
  )
}
function Spark({ field }: { field: 'cpu' | 'mem' }) {
  const { state } = useApp()
  const values = state.points.slice(-36).map((p) => p[field])
  const min = Math.min(...values),
    span = Math.max(0.03, Math.max(...values) - min)
  return (
    <svg className="spark" viewBox="0 0 110 45" preserveAspectRatio="none" aria-hidden="true">
      <Series
        xy={values.map((v, i) => [
          2 + (i / Math.max(1, values.length - 1)) * 106,
          33 - ((v - min) / span) * 28,
        ])}
        baseline={45}
        color="currentColor"
        thick={2}
      />
    </svg>
  )
}
function Stats() {
  const { state, go } = useApp()
  const count = state.sources.length,
    online = state.sources.filter((s) => statusOf(s, state.now) === 'ok').length
  const bars = Array.from({ length: 15 }, (_, i) => state.activity?.find((v) => v.ago === 14 - i)?.n || 0)
  const peak = Math.max(1, ...bars)
  const tiles = [
    {
      title: uiText('在线系统'),
      icon: Layers,
      value: online,
      unit: '/ ' + count,
      tone: 'mint',
      page: 'systems' as const,
      viz: (
        <div className="ring">
          <svg viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" opacity=".15" strokeWidth="5" />
            <circle
              cx="24"
              cy="24"
              r="20"
              pathLength="100"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeDasharray={(online / count) * 100 + ' 100'}
              transform="rotate(-90 24 24)"
              strokeLinecap="round"
            />
          </svg>
          {online === count ? <Check size={20} strokeWidth={3} /> : Math.round((online / count) * 100) + '%'}
        </div>
      ),
    },
    {
      title: uiText('CPU 使用率'),
      icon: Cpu,
      value: format(state.point.cpu),
      unit: '%',
      tone: 'pink',
      page: 'host' as const,
      viz: <Spark field="cpu" />,
    },
    {
      title: uiText('内存使用率'),
      icon: MemoryStick,
      value: format(state.point.memory.percent),
      unit: '%',
      tone: 'purple',
      page: 'host' as const,
      viz: <Spark field="mem" />,
    },
    {
      title: uiText('今日采集'),
      icon: Database,
      value: state.today.n.toLocaleString(),
      unit: uiText('次'),
      tone: 'blue',
      page: 'records' as const,
      viz: (
        <div className="bars" title={uiText('近 15 分钟每分钟采集次数')}>
          {bars.map((n, i) => (
            <i key={i} style={{ height: (n ? 10 + (n / peak) * 84 : 7) + '%', opacity: n ? 0.82 : 0.25 }} />
          ))}
        </div>
      ),
    },
  ]
  return (
    <div className="stats">
      {tiles.map(({ title, icon: Icon, value, unit, tone, page, viz }) => (
        <button className={'panel stat ' + tone} key={title} onClick={() => go(page)}>
          <span className="stat-title">
            <span>
              <Icon size={18} />
            </span>
            {title}
          </span>
          <strong>
            {value}
            <small>{unit}</small>
          </strong>
          {viz}
        </button>
      ))}
    </div>
  )
}

const labels = { cpu: fieldLabel('CPU'), mem: uiText('内存'), swap: fieldLabel('Swap') }
const colors = { cpu: 'var(--chart-pink)', mem: 'var(--chart-purple)', swap: 'var(--green)' }
function Trend() {
  const {
    state: { points, point },
    minutes,
    setMinutes,
  } = useApp()
  const keys = (['cpu', 'mem', 'swap'] as const).filter(
    (k) => k !== 'swap' || point.swap || points.some((p) => p.swap != null),
  )
  const [visible, setVisible] = useState({ cpu: true, mem: true, swap: true })
  const [fraction, setFraction] = useState<number | null>(null)
  const press = useRef<{ id: number; x: number; y: number; timer: number; active: boolean } | null>(null)
  function clearPress() {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
    setFraction(null)
  }
  useEffect(
    () => () => {
      if (press.current) window.clearTimeout(press.current.timer)
    },
    [],
  )
  useEffect(() => {
    clearPress()
  }, [minutes])
  function locate(el: HTMLElement, clientX: number) {
    const rect = el.getBoundingClientRect()
    setFraction(Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)))
  }
  const active = keys.filter((k) => visible[k])
  const max = Math.max(1, ...points.flatMap((p) => active.map((k) => p[k] ?? 0)))
  const cap = [2, 4, 8, 12, 20, 40, 60, 80, 100].find((n) => n >= max * 1.1) || 100
  const first = points[0]?.time || 0,
    last = points.at(-1)?.time || first,
    range = Math.max(1, last - first)
  const x = (p: Point) => (p.time - first) / range
  const y = (v: number) => 100 - (100 * v) / cap
  const nearest =
    fraction === null
      ? null
      : points.reduce<Point | null>(
          (best, p) => (!best || Math.abs(x(p) - fraction) < Math.abs(x(best) - fraction) ? p : best),
          null,
        )
  const ticks = Array.from({ length: 6 }, (_, i) =>
    time(first + (range / 5) * i, range < 300000 ? 'clock' : 'short'),
  )
  const chunks = (key: keyof typeof labels) =>
    points.reduce<Point[][]>((acc, p, i) => {
      if (p[key] == null) return acc
      if (
        !i ||
        points[i - 1][key] == null ||
        p.time - points[i - 1].time > Math.max(15000, (minutes * 60000) / 60)
      )
        acc.push([])
      acc[acc.length - 1].push(p)
      return acc
    }, [])
  return (
    <section className="panel trend">
      <Header title={uiText('资源趋势')}>
        <RuiSelect
          ariaLabel={uiText('趋势范围')}
          className="hanami-select-compact"
          value={String(minutes)}
          searchable={false}
          options={[
            { value: '15', label: uiText('近 15 分钟') },
            { value: '60', label: uiText('近 1 小时') },
            { value: '1440', label: uiText('近 24 小时') },
          ]}
          onChange={(v) => setMinutes(Number(v))}
        />
      </Header>
      <div className="legend">
        {keys.map((k) => (
          <button
            key={k}
            aria-pressed={visible[k]}
            onClick={() => {
              if (!visible[k] || active.length > 1) setVisible({ ...visible, [k]: !visible[k] })
            }}
          >
            <i style={{ background: colors[k] }} />
            {labels[k]}
          </button>
        ))}
        {points.length >= 2 && <small className="trend-hint">{uiText('长按曲线，左右滑动查看数据')}</small>}
      </div>
      {points.length < 2 ? (
        <div className="empty">{uiText('正在积累采样点…')}</div>
      ) : (
        <div
          className="plot"
          onContextMenu={(e) => {
            if (press.current) e.preventDefault()
          }}
          onPointerDown={(e) => {
            if (e.pointerType === 'mouse') return
            clearPress()
            if (!e.isPrimary) return
            const { currentTarget: el, clientX: x, clientY: y, pointerId: id } = e
            press.current = {
              id,
              x,
              y,
              active: false,
              timer: window.setTimeout(() => {
                if (press.current?.id !== id) return
                press.current.active = true
                try {
                  el.setPointerCapture(id)
                } catch {
                  // Ignore if pointer already ended on some WebViews.
                }
                locate(el, x)
              }, 250),
            }
          }}
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') {
              locate(e.currentTarget, e.clientX)
              return
            }
            const start = press.current
            if (start?.id !== e.pointerId) return
            if (start.active) {
              locate(e.currentTarget, e.clientX)
              return
            }
            const dx = Math.abs(e.clientX - start.x)
            const dy = Math.abs(e.clientY - start.y)
            if (dx > 8 && dx > dy * 1.15) {
              window.clearTimeout(start.timer)
              start.active = true
              try {
                e.currentTarget.setPointerCapture(e.pointerId)
              } catch {
                // Ignore if pointer capture is unavailable.
              }
              locate(e.currentTarget, e.clientX)
            } else if (dy > 10 && dy >= dx) {
              clearPress()
            }
          }}
          onPointerUp={(e) => {
            if (e.pointerType !== 'mouse') clearPress()
          }}
          onLostPointerCapture={(e) => {
            if (e.pointerType !== 'mouse' && press.current?.active) clearPress()
          }}
          onPointerCancel={clearPress}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') clearPress()
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="gridline" style={{ top: i * 25 + '%' }} key={i}>
              <span>{((4 - i) * cap) / 4}%</span>
            </div>
          ))}
          <svg
            viewBox="0 0 760 180"
            preserveAspectRatio="none"
            role="img"
            aria-label={uiText('采样曲线，横轴为采样时间，纵轴为使用率')}
          >
            {active.map((k) =>
              chunks(k).map((c, i) => (
                <Series
                  key={k + i}
                  xy={c.map((p) => [x(p) * 760, y(p[k]!) * 1.8])}
                  color={colors[k]}
                  baseline={180}
                  thick={2.2}
                />
              )),
            )}
          </svg>
          <div className="ticks">
            {ticks.map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </div>
          {nearest && (
            <div className="cursor" style={{ left: x(nearest) * 100 + '%' }}>
              {active.map(
                (k) =>
                  nearest[k] != null && (
                    <i key={k} style={{ top: y(nearest[k]) + '%', background: colors[k] }} />
                  ),
              )}
              <div className={'tip ' + (x(nearest) > 0.55 ? 'reverse' : '')}>
                {time(nearest.time, 'clock')}
                {active.map((k) => (
                  <div key={k}>
                    <i style={{ background: colors[k] }} />
                    {labels[k]}
                    <b>{nearest[k] == null ? '—' : nearest[k] + '%'}</b>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
export function Overview() {
  const { state } = useApp()
  const sources = [...state.sources].sort(
    (a, b) =>
      Number(['ok', 'paused'].includes(statusOf(a, state.now))) -
      Number(['ok', 'paused'].includes(statusOf(b, state.now))),
  )
  return (
    <>
      <Panorama />
      <Stats />
      <PushOverviewStrip />
      <div className="split overview-split">
        <Trend />
        <section className="panel status-panel">
          <Header title={uiText('系统状态')} />
          <StatusList sources={sources} readOnly />
        </section>
      </div>
      <section className="panel">
        <Header title={uiText('最近采集')} page="records" />
        <Table rows={state.recent} />
      </section>
    </>
  )
}
