import { uiText } from '../i18n'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, BarChart3, Coins, Database, ListFilter, Settings } from 'lucide-react'
import {
  RuiBadge,
  RuiBarChart,
  RuiButton,
  RuiEmpty,
  RuiPieChart,
  RuiProgress,
  RuiSelect,
  RuiCheckbox,
  RuiTable,
} from '../vendor/richuff-ui/react/index.js'
import { boardFetch, downloadBoard } from './client'
import './traffic.css'

const GB = 1024 * 1024 * 1024

function fmtBytes(n) {
  const v = Number(n) || 0
  if (v <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let val = v
  let i = 0
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024
    i++
  }
  return (val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2)) + ' ' + units[i]
}

async function api(path, method = 'GET', body) {
  const res = await boardFetch('traffic/api/' + path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const value = await res.json()
  if (!res.ok) throw new Error(value.error || uiText('流量服务请求失败'))
  return value
}

function EmailPreview({ html }) {
  const markup = useMemo(() => {
    const template = document.createElement('template')
    template.innerHTML = html
    for (const el of template.content.querySelectorAll('*')) {
      if (
        !/^(TABLE|THEAD|TBODY|TH|TR|TD|TFOOT|DIV|P|H[1-6]|SPAN|B|STRONG|I|BR|HR|SMALL|LI|UL|OL|EM|CODE|PRE|A)$/.test(
          el.tagName,
        )
      ) {
        el.remove()
        continue
      }
      for (const attr of Array.from(el.attributes)) {
        if (!['colspan', 'rowspan'].includes(attr.name)) el.removeAttribute(attr.name)
      }
    }
    return template.innerHTML
  }, [html])
  return <div className="ts-mail" dangerouslySetInnerHTML={{ __html: markup }} />
}

const NAV_ITEMS = [
  { key: 'overview', label: uiText('实时概览'), Icon: Activity },
  { key: 'ranks', label: uiText('排行统计'), Icon: BarChart3 },
  { key: 'records', label: uiText('流量台账'), Icon: ListFilter },
  { key: 'quota', label: uiText('余额与签到'), Icon: Coins },
  { key: 'manage', label: uiText('运维与报告'), Icon: Settings },
]

export default function App() {
  const [tab, setTab] = useState('overview')
  const [data, setData] = useState(null)
  const [range, setRange] = useState('7')
  const [stats, setStats] = useState(null)
  const [recQuery, setRecQuery] = useState('')
  const [records, setRecords] = useState({ rows: [], total: 0 })
  const [budgetCfg, setBudgetCfg] = useState({ dayLimitGb: 10, monthLimitGb: 185, warnPct: 80 })
  const [quota, setQuota] = useState(null)
  const [subForm, setSubForm] = useState({ name: '', url: '' })
  const [checkin, setCheckin] = useState(null)
  const [cookieInput, setCookieInput] = useState('')
  const [reportsCfg, setReportsCfg] = useState({
    enabled: false,
    days: 7,
    hour: 21,
    title: 'Clash 代理流量报告',
    targets: [],
  })
  const [emailForm, setEmailForm] = useState({
    host: '',
    port: 465,
    security: 'ssl',
    user: '',
    pass: '',
    from: '',
    to: '',
  })
  const [backups, setBackups] = useState([])
  const [preview, setPreview] = useState(null)
  const [sending, setSending] = useState(false)
  const [reportsReady, setReportsReady] = useState(false)
  const [msg, setMsg] = useState('')

  const loadData = useCallback(async () => {
    try {
      const d = await api('data')
      setData(d)
    } catch (e) {
      setMsg(e.message)
    }
  }, [])

  useEffect(() => {
    loadData()
    const id = setInterval(() => {
      if (!document.hidden) loadData()
    }, 8000)
    return () => clearInterval(id)
  }, [loadData])

  const loadQuotaAndCheckin = useCallback(async (auto = false) => {
    try {
      const [qRes, cRes, bRes] = await Promise.all([
        api('clash/quota'),
        api('checkin' + (auto ? '?auto=1' : '')),
        api('budget'),
      ])
      setQuota(qRes)
      setSubForm({ name: qRes.subscription?.name || '', url: qRes.subscription?.url || '' })
      setCheckin(cRes)
      if (bRes?.budget) {
        setBudgetCfg({
          dayLimitGb: bRes.budget.day ? Number((bRes.budget.day / GB).toFixed(2)) : 0,
          monthLimitGb: bRes.budget.month ? Number((bRes.budget.month / GB).toFixed(2)) : 0,
          warnPct: bRes.budget.warnPct || 80,
        })
      }
    } catch (e) {
      setMsg(e.message)
    }
  }, [])

  const loadManage = useCallback(async () => {
    try {
      const [rRes, bRes] = await Promise.all([api('reports'), api('db/backups')])
      const cfg = rRes.config || rRes
      setReportsCfg(cfg)
      setReportsReady(true)
      const em = (cfg.targets || []).find((t) => t.type === 'email')
      if (em) {
        setEmailForm({
          host: em.host || '',
          port: em.port || 465,
          security: em.security || 'ssl',
          user: em.user || '',
          pass: '',
          from: em.from || '',
          to: em.to || '',
        })
      }
      setBackups(bRes.files || [])
    } catch (e) {
      setReportsReady(false)
      setMsg(e.message || uiText('读取运维配置失败'))
    }
  }, [])

  useEffect(() => {
    if (tab === 'ranks') {
      api(`stats?range=${range}`)
        .then(setStats)
        .catch((e) => setMsg(e.message))
    } else if (tab === 'records') {
      api(`records?q=${encodeURIComponent(recQuery)}`)
        .then(setRecords)
        .catch((e) => setMsg(e.message))
    } else if (tab === 'quota') {
      loadQuotaAndCheckin(true)
    } else if (tab === 'manage') {
      loadManage()
    }
  }, [tab, range, recQuery, loadQuotaAndCheckin, loadManage])

  async function sendNow() {
    if (!confirm(uiText('立即推送当前统计周期的流量报告？'))) return
    setSending(true)
    try {
      const res = await api('reports/push', 'POST', {})
      setPreview(res)
      const failed = (res.results || []).filter((x) => !x.ok)
      setMsg(
        !(res.results || []).length
          ? uiText('已生成预览（尚未配置推送渠道）')
          : failed.length
            ? uiText('部分通道推送失败：') + (failed[0].error || '')
            : uiText('报告已推送到所有配置渠道'),
      )
    } catch (e) {
      setMsg(e.message)
    } finally {
      setSending(false)
    }
  }

  const kpi = data?.kpi || {}
  const status = data?.status || {}
  const budgetStatus = kpi.budgetStatus || {}
  const todayTotal = (Number(kpi.up) || 0) + (Number(kpi.down) || 0)
  const monthUsed = Number(budgetStatus.month?.used) || 0

  const hostRows = useMemo(
    () =>
      (stats?.hosts || data?.hosts || []).map((h) => ({
        host: h.host,
        down: fmtBytes(h.down),
        up: fmtBytes(h.up),
        totalBytes: (Number(h.up) || 0) + (Number(h.down) || 0),
        total: fmtBytes((Number(h.up) || 0) + (Number(h.down) || 0)),
      })),
    [stats, data],
  )

  const procRows = useMemo(
    () =>
      (stats?.procs || data?.procs || []).map((p) => ({
        proc: p.proc,
        hits: p.hits || 0,
        totalBytes: (Number(p.up) || 0) + (Number(p.down) || 0),
        total: fmtBytes((Number(p.up) || 0) + (Number(p.down) || 0)),
      })),
    [stats, data],
  )

  const activeRows = useMemo(
    () =>
      (data?.active || []).slice(0, 60).map((c) => ({
        proc: c.proc || '—',
        host: c.host || '—',
        proxy: c.proxy || 'DIRECT',
        rule: c.rule || '—',
        down: fmtBytes(c.down),
        up: fmtBytes(c.up),
      })),
    [data],
  )

  const proxyPie = useMemo(() => {
    const map = new Map()
    for (const r of data?.routes || []) {
      const name = r.proxy || 'DIRECT'
      map.set(name, (map.get(name) || 0) + (Number(r.up) || 0) + (Number(r.down) || 0))
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, bytes]) => ({
        name,
        value: Number((bytes / 1048576).toFixed(2)),
      }))
  }, [data])

  const dayBars = useMemo(
    () => (data?.days || []).slice(-7).map((d) => ({
      label: String(d.day || '').slice(5),
      mb: Number((((Number(d.up) || 0) + (Number(d.down) || 0)) / 1048576).toFixed(1)),
    })),
    [data],
  )

  function downloadCsv(table = 'traffic_daily') {
    downloadBoard('traffic/api/db/csv?table=' + encodeURIComponent(table), `${table}.csv`).catch((e) =>
      setMsg(e.message),
    )
  }

  return (
    <section className="ts-main" aria-label={uiText('Clash 流量控制台')}>
      <div className="console-nav">
        {NAV_ITEMS.map(({ key, label, Icon }) => (
          <RuiButton
            key={key}
            variant={tab === key ? 'primary' : 'secondary'}
            onClick={() => {
              setTab(key)
              setMsg('')
            }}
          >
            <Icon size={15} />
            {label}
          </RuiButton>
        ))}
        {data && (
          <RuiBadge variant={status.online ? 'success' : 'warning'}>
            {status.online ? status.node || uiText('在线') : uiText('等待客户端同步')}
          </RuiBadge>
        )}
      </div>
      {msg && <div className="ts-toast">{msg}</div>}

      {tab === 'overview' && data && (
        <>
          <div className="ts-grid-4">
            <div className="ts-card">
              <span className="ts-muted">{uiText('实时下行 / 上行')}</span>
              <div className="ts-kpi-val">↓ {fmtBytes(kpi.downRate)}/s</div>
              <span className="ts-muted">↑ {fmtBytes(kpi.upRate)}/s</span>
            </div>
            <div className="ts-card">
              <span className="ts-muted">{uiText('今日流量总计')}</span>
              <div className="ts-kpi-val">{fmtBytes(todayTotal)}</div>
              <span className="ts-muted">
                {uiText('活跃连接')} · {kpi.active || 0} ({kpi.procs || 0} {uiText('进程')})
              </span>
            </div>
            <div className="ts-card">
              <span className="ts-muted">{uiText('本月累计')}</span>
              <div className="ts-kpi-val">{fmtBytes(monthUsed)}</div>
              <span className="ts-muted">
                {uiText('同步')}{' '}
                {status.lastPoll
                  ? new Date(status.lastPoll).toLocaleTimeString(document.documentElement.lang)
                  : '—'}
              </span>
            </div>
            <div className="ts-card">
              <span className="ts-muted">{uiText('当前出口节点')}</span>
              <div className="ts-kpi-val" style={{ fontSize: 15.5 }} title={status.node}>
                {status.node || '—'}
              </div>
              <span className="ts-muted">
                {status.version ? `mihomo ${status.version}` : uiText('服务端托管')}
              </span>
            </div>
          </div>

          <div className="ts-grid-2">
            <div className="ts-card">
              <h3>
                {uiText('今日预算 ·')} {fmtBytes(budgetStatus.day?.used)} /{' '}
                {budgetStatus.day?.limit ? fmtBytes(budgetStatus.day.limit) : uiText('未设')}
              </h3>
              <RuiProgress
                percent={Math.min(100, (budgetStatus.day?.pct || 0) * 100)}
                status={
                  budgetStatus.day?.level === 'over'
                    ? 'danger'
                    : budgetStatus.day?.level === 'warn'
                      ? 'warning'
                      : 'success'
                }
              />
            </div>
            <div className="ts-card">
              <h3>
                {uiText('本月预算 ·')} {fmtBytes(budgetStatus.month?.used)} /{' '}
                {budgetStatus.month?.limit ? fmtBytes(budgetStatus.month.limit) : uiText('未设')}
              </h3>
              <RuiProgress
                percent={Math.min(100, (budgetStatus.month?.pct || 0) * 100)}
                status={
                  budgetStatus.month?.level === 'over'
                    ? 'danger'
                    : budgetStatus.month?.level === 'warn'
                      ? 'warning'
                      : 'success'
                }
              />
            </div>
          </div>

          <div className="ts-grid-2">
            <div className="ts-card">
              <h3>{uiText('近 7 日流量趋势 (MB)')}</h3>
              {dayBars.length ? (
                <RuiBarChart
                  labels={dayBars.map((d) => d.label)}
                  series={[{ name: uiText('总流量 (MB)'), values: dayBars.map((d) => d.mb) }]}
                  height={180}
                />
              ) : (
                <RuiEmpty description={uiText('等待本地同步趋势数据')} />
              )}
            </div>
            <div className="ts-card">
              <h3>{uiText('今日出口节点分布')}</h3>
              {proxyPie.length ? (
                <RuiPieChart
                  data={proxyPie}
                  donut
                  height={152}
                  centerLabel={uiText('今日')}
                  centerValue={fmtBytes(todayTotal)}
                />
              ) : (
                <RuiEmpty description={uiText('暂无节点分布')} />
              )}
            </div>
          </div>

          <div className="ts-card">
            <h3>{uiText('实时转发链路')} ({activeRows.length})</h3>
            <div className="ts-table-scroll">
              <RuiTable
                emptyText={uiText('当前无活跃连接')}
                columns={[
                  { key: 'proc', title: uiText('进程') },
                  { key: 'host', title: uiText('域名') },
                  { key: 'proxy', title: uiText('出口节点') },
                  { key: 'rule', title: uiText('规则') },
                  { key: 'down', title: uiText('下行'), align: 'right' },
                  { key: 'up', title: uiText('上行'), align: 'right' },
                ]}
                rows={activeRows}
              />
            </div>
          </div>
        </>
      )}

      {tab === 'ranks' && (
        <>
          <div className="ts-row ts-ranges">
            {[
              ['7', uiText('近 7 天')],
              ['30', uiText('近 30 天')],
              ['90', uiText('近 90 天')],
              ['all', uiText('全部历史')],
            ].map(([k, label]) => (
              <RuiButton
                key={k}
                size="sm"
                variant={range === k ? 'primary' : 'secondary'}
                onClick={() => setRange(k)}
              >
                {label}
              </RuiButton>
            ))}
          </div>
          <div className="ts-grid-2">
            <div className="ts-card">
              <h3>{uiText('Top 域名')}</h3>
              <div className="ts-table-scroll">
                <RuiTable
                  emptyText={uiText('暂无数据')}
                  columns={[
                    { key: 'host', title: uiText('域名'), sortable: true },
                    { key: 'down', title: uiText('下行'), align: 'right' },
                    { key: 'up', title: uiText('上行'), align: 'right' },
                    { key: 'total', title: uiText('总流量'), align: 'right', sortable: true, sortBy: 'totalBytes' },
                  ]}
                  rows={hostRows}
                />
              </div>
            </div>
            <div className="ts-card">
              <h3>{uiText('Top 进程')}</h3>
              <div className="ts-table-scroll">
                <RuiTable
                  emptyText={uiText('暂无数据')}
                  columns={[
                    { key: 'proc', title: uiText('进程'), sortable: true },
                    { key: 'hits', title: uiText('连接数'), align: 'right', sortable: true },
                    { key: 'total', title: uiText('总流量'), align: 'right', sortable: true, sortBy: 'totalBytes' },
                  ]}
                  rows={procRows}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'records' && (
        <div className="ts-card">
          <div className="ts-row">
            <input
              className="ts-input"
              placeholder={uiText('按域名、进程或节点筛选')}
              value={recQuery}
              onChange={(e) => setRecQuery(e.target.value)}
            />
            <RuiButton variant="secondary" onClick={() => downloadCsv('traffic_daily')}>
              {uiText('导出每日汇总 CSV')}
            </RuiButton>
            <span className="ts-muted ts-push">
              {uiText('共')} {records.total} {uiText('条')}
            </span>
          </div>
          <div className="ts-table-scroll">
            <RuiTable
              emptyText={uiText('暂无匹配的流量记录')}
              columns={[
                { key: 'day', title: uiText('日期') },
                { key: 'proc', title: uiText('进程') },
                { key: 'host', title: uiText('域名') },
                { key: 'proxy', title: uiText('出口节点') },
                { key: 'down', title: uiText('下行'), align: 'right' },
                { key: 'up', title: uiText('上行'), align: 'right' },
                { key: 'hits', title: uiText('次数'), align: 'right' },
              ]}
              rows={(records.rows || []).slice(0, 100).map((r) => ({
                day: r.day,
                proc: r.proc || '—',
                host: r.host,
                proxy: r.proxy || 'DIRECT',
                down: fmtBytes(r.down),
                up: fmtBytes(r.up),
                hits: r.hits || 0,
              }))}
            />
          </div>
        </div>
      )}

      {tab === 'quota' && (
        <div className="ts-grid-2">
          <div className="ts-card">
            <h3>{uiText('订阅流量余额（服务端查询）')}</h3>
            {quota?.remote?.ok ? (
              <>
                <div className="ts-kpi-val">
                  {fmtBytes(quota.remote.used)} / {fmtBytes(quota.remote.total)}
                </div>
                <RuiProgress
                  percent={quota.remote.total ? Math.min(100, (quota.remote.used / quota.remote.total) * 100) : 0}
                  status="brand"
                />
                <span className="ts-muted">
                  {uiText('剩余')} {fmtBytes(quota.remote.remaining)} ·{' '}
                  {quota.remote.expire ? `${uiText('到期')} ${quota.remote.expire}` : ''}
                </span>
              </>
            ) : (
              <span className="ts-muted">{quota?.remote?.error || uiText('尚未配置订阅地址或暂未获取到用量')}</span>
            )}
            <label className="ts-field">
              {uiText('订阅名称')}
              <input value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} />
            </label>
            <label className="ts-field">
              {uiText('订阅链接')}
              <input value={subForm.url} onChange={(e) => setSubForm({ ...subForm, url: e.target.value })} />
            </label>
            <div className="ts-row">
              <RuiButton
                variant="primary"
                onClick={async () => {
                  try {
                    await api('clash/subscription', 'POST', subForm)
                    setMsg(uiText('订阅地址已保存'))
                    loadQuotaAndCheckin(false)
                  } catch (e) {
                    setMsg(e.message)
                  }
                }}
              >
                {uiText('保存并刷新余额')}
              </RuiButton>
            </div>
          </div>

          <div className="ts-card">
            <h3>{uiText('iKuuu 每日自动签到（服务端托管）')}</h3>
            <div className="ts-row">
              <RuiBadge variant={checkin?.lastSuccessDay === checkin?.today ? 'success' : 'neutral'}>
                {checkin?.lastSuccessDay === checkin?.today ? uiText('今日已签到') : uiText('今日待签到')}
              </RuiBadge>
              <span className="ts-muted">
                {checkin?.configured ? `${uiText('Cookie 已配置')}: ${checkin.cookieMasked}` : uiText('未配置 Cookie')}
              </span>
            </div>
            {checkin?.last?.msg && <span className="ts-muted">{checkin.last.msg}</span>}
            <label className="ts-field">
              {uiText('更新整行 Cookie（留空则不修改）')}
              <input
                type="password"
                placeholder="uid=...; key=...; ip=...; expire_in=..."
                value={cookieInput}
                onChange={(e) => setCookieInput(e.target.value)}
              />
            </label>
            <div className="ts-row">
              <RuiButton
                variant="primary"
                onClick={async () => {
                  try {
                    const r = await api('checkin', 'POST', { action: 'run' })
                    setMsg(r.msg || uiText('签到已执行'))
                    loadQuotaAndCheckin(false)
                  } catch (e) {
                    setMsg(e.message)
                  }
                }}
              >
                {uiText('立即签到')}
              </RuiButton>
              {cookieInput.trim() && (
                <RuiButton
                  variant="secondary"
                  onClick={async () => {
                    try {
                      const r = await api('checkin', 'POST', { action: 'save', cookie: cookieInput })
                      setCookieInput('')
                      setMsg(r.warning || uiText('Cookie 已保存并通过校验'))
                      loadQuotaAndCheckin(false)
                    } catch (e) {
                      setMsg(e.message)
                    }
                  }}
                >
                  {uiText('保存 Cookie')}
                </RuiButton>
              )}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
            <h3>{uiText('流量预算设置')}</h3>
            <div className="ts-grid-2">
              <label className="ts-field">
                {uiText('日预算 (GB)')}
                <input
                  type="number"
                  value={budgetCfg.dayLimitGb}
                  onChange={(e) => setBudgetCfg({ ...budgetCfg, dayLimitGb: Number(e.target.value) })}
                />
              </label>
              <label className="ts-field">
                {uiText('月预算 (GB)')}
                <input
                  type="number"
                  value={budgetCfg.monthLimitGb}
                  onChange={(e) => setBudgetCfg({ ...budgetCfg, monthLimitGb: Number(e.target.value) })}
                />
              </label>
            </div>
            <RuiButton
              variant="secondary"
              onClick={async () => {
                try {
                  await api('budget', 'POST', {
                    day: Math.round((Number(budgetCfg.dayLimitGb) || 0) * GB),
                    month: Math.round((Number(budgetCfg.monthLimitGb) || 0) * GB),
                    warnPct: budgetCfg.warnPct,
                  })
                  setMsg(uiText('预算配置已保存'))
                  loadData()
                } catch (e) {
                  setMsg(e.message)
                }
              }}
            >
              {uiText('保存预算')}
            </RuiButton>
          </div>
        </div>
      )}

      {tab === 'manage' && (
        <div className="ts-grid-2">
          <div className="ts-card">
            <h3>{uiText('服务端定时报告推送')}</h3>
            <div className="ts-schedule">
              <RuiCheckbox
                label={uiText('启用每日自动推送')}
                checked={!!reportsCfg.enabled}
                onChange={(v) => setReportsCfg((prev) => ({ ...prev, enabled: v }))}
              />
            </div>
            <div className="ts-grid-2">
              <label className="ts-field">
                {uiText('报告标题')}
                <input
                  value={reportsCfg.title || ''}
                  onChange={(e) => setReportsCfg({ ...reportsCfg, title: e.target.value })}
                />
              </label>
              <label className="ts-field">
                {uiText('统计周期')}
                <RuiSelect
                  ariaLabel={uiText('统计周期')}
                  fullWidth
                  searchable={false}
                  value={String(reportsCfg.days ?? 7)}
                  options={[
                    { value: '7', label: uiText('近 7 天（周报）') },
                    { value: '30', label: uiText('近 30 天（月报）') },
                  ]}
                  onChange={(v) => setReportsCfg({ ...reportsCfg, days: Number(v) })}
                />
              </label>
              <label className="ts-field">
                {uiText('每日触发小时')}
                <RuiSelect
                  ariaLabel={uiText('每日触发小时')}
                  fullWidth
                  searchable={false}
                  value={String(reportsCfg.hour ?? 9)}
                  options={Array.from({ length: 24 }, (_, h) => ({
                    value: String(h),
                    label: `${String(h).padStart(2, '0')}:00`,
                  }))}
                  onChange={(v) => setReportsCfg({ ...reportsCfg, hour: Number(v) })}
                />
              </label>
              <label className="ts-field">
                {uiText('SMTP 加密方式')}
                <RuiSelect
                  ariaLabel={uiText('SMTP 加密方式')}
                  fullWidth
                  searchable={false}
                  value={emailForm.security || 'ssl'}
                  options={[
                    { value: 'ssl', label: 'SSL / TLS (465)' },
                    { value: 'starttls', label: 'STARTTLS (587)' },
                    { value: 'none', label: uiText('明文 (25)') },
                  ]}
                  onChange={(v) => setEmailForm({ ...emailForm, security: v })}
                />
              </label>
              <label className="ts-field">
                {uiText('SMTP 主机')}
                <input value={emailForm.host} onChange={(e) => setEmailForm({ ...emailForm, host: e.target.value })} />
              </label>
              <label className="ts-field">
                {uiText('SMTP 端口')}
                <input
                  type="number"
                  value={emailForm.port}
                  onChange={(e) => setEmailForm({ ...emailForm, port: Number(e.target.value) })}
                />
              </label>
              <label className="ts-field">
                {uiText('发件邮箱')}
                <input value={emailForm.from} onChange={(e) => setEmailForm({ ...emailForm, from: e.target.value })} />
              </label>
              <label className="ts-field">
                {uiText('收件邮箱')}
                <input value={emailForm.to} onChange={(e) => setEmailForm({ ...emailForm, to: e.target.value })} />
              </label>
              <label className="ts-field">
                {uiText('SMTP 账号')}
                <input value={emailForm.user} onChange={(e) => setEmailForm({ ...emailForm, user: e.target.value })} />
              </label>
              <label className="ts-field">
                {uiText('SMTP 授权码')}
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder={uiText('留空保留已保存授权码')}
                  value={emailForm.pass}
                  onChange={(e) => setEmailForm({ ...emailForm, pass: e.target.value })}
                />
              </label>
            </div>
            <div className="ts-row ts-send">
              <RuiButton
                variant="primary"
                disabled={!reportsReady || sending}
                onClick={async () => {
                  const others = (reportsCfg.targets || []).filter((t) => t.type !== 'email')
                  const next = {
                    ...reportsCfg,
                    targets: emailForm.host ? [...others, { type: 'email', ...emailForm }] : others,
                  }
                  try {
                    const res = await api('reports', 'POST', next)
                    setReportsCfg(res.config || res)
                    setEmailForm((prev) => ({ ...prev, pass: '' }))
                    setMsg(uiText('推送配置已保存'))
                  } catch (e) {
                    setMsg(e.message)
                  }
                }}
              >
                {uiText('保存推送配置')}
              </RuiButton>
              <RuiButton variant="secondary" disabled={!reportsReady || sending} onClick={sendNow}>
                {uiText('立即推送报告')}
              </RuiButton>
            </div>
          </div>

          <div className="ts-card">
            <h3>
              <Database size={16} /> {uiText('数据库运维（服务端）')}
            </h3>
            <div className="ts-row">
              <RuiButton
                variant="primary"
                onClick={async () => {
                  try {
                    const r = await api('db/backup', 'POST', {})
                    setMsg(`${uiText('备份完成')}: ${r.file} (${fmtBytes(r.size)})`)
                    loadManage()
                  } catch (e) {
                    setMsg(e.message)
                  }
                }}
              >
                {uiText('立即备份')}
              </RuiButton>
              <RuiButton
                variant="secondary"
                onClick={async () => {
                  try {
                    const r = await api('db/vacuum', 'POST', {})
                    setMsg(`${uiText('VACUUM 完成')}: ${fmtBytes(r.size)}`)
                  } catch (e) {
                    setMsg(e.message)
                  }
                }}
              >
                {uiText('压缩数据库')}
              </RuiButton>
              <RuiButton variant="secondary" onClick={() => downloadCsv('traffic_daily')}>
                {uiText('导出 CSV')}
              </RuiButton>
            </div>
            <div className="ts-table-scroll">
              <RuiTable
                emptyText={uiText('暂无快照备份')}
                columns={[
                  { key: 'file', title: uiText('快照文件') },
                  { key: 'size', title: uiText('大小'), align: 'right' },
                ]}
                rows={backups.map((b) => ({ file: b.file, size: fmtBytes(b.size) }))}
              />
            </div>
          </div>

          {preview?.html && (
            <div className="ts-card" style={{ gridColumn: '1 / -1' }}>
              <h3>{uiText('HTML 邮件渲染预览')}</h3>
              <EmailPreview html={preview.html} />
            </div>
          )}
        </div>
      )}
    </section>
  )
}
