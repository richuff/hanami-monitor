import { uiText, fieldLabel, displayName } from './i18n'
import { useState } from 'react'
import { Server, Cpu, HardDrive, MemoryStick, Globe, RotateCw } from 'lucide-react'
import {
  useApp,
  Header,
  Empty,
  Badge,
  SaveError,
  SourceIcon,
  bytes,
  format,
  duration,
  time,
  builtIn,
  statusOf,
  useData,
  request,
  type Detail,
  type Source,
} from './lib'

import { Docker } from './docker'
import type { Container } from './lib'
import { RichSortableTable, RuiProgress, type SortableColumn } from './rui'
export function Facts({ rows }: { rows: Record<string, string | number | undefined> }) {
  return (
    <dl className="facts">
      {Object.entries(rows).map(([k, v]) => (
        <div key={k}>
          <dt>{uiText(fieldLabel(k))}</dt>
          <dd>{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
type ProcRow = { pid: number; rss: number; threads: number }
function Processes({ list, pid }: { list: ProcRow[]; pid: number }) {
  const columns: SortableColumn<ProcRow>[] = [
    {
      key: 'pid',
      title: uiText('进程 ID'),
      sortable: true,
      sortValue: (r) => r.pid,
      render: (r) => <span className="mono-cell">{r.pid}</span>,
    },
    {
      key: 'role',
      title: uiText('运行时'),
      sortable: true,
      sortValue: (r) => (pid === r.pid ? uiText('花见服务') : 'Node.js'),
      render: (r) => (pid === r.pid ? uiText('花见服务') : 'Node.js'),
    },
    {
      key: 'threads',
      title: uiText('线程'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.threads,
      render: (r) => <span className="mono-cell">{r.threads}</span>,
    },
    {
      key: 'rss',
      title: uiText('常驻内存'),
      align: 'right',
      sortable: true,
      sortValue: (r) => r.rss,
      render: (r) => <span className="mono-cell">{bytes(r.rss)}</span>,
    },
  ]
  return (
    <section className="panel">
      <Header title={uiText('Node.js 进程')}>
        <small>{uiText('同一用户下按内存排序，最多 100 项')}</small>
      </Header>
      {list.length ? (
        <RichSortableTable columns={columns} rows={list} rowKey={(r) => r.pid} striped />
      ) : (
        <Empty>{uiText('暂无可读取的进程')}</Empty>
      )}
    </section>
  )
}
function Runtime({ source: s }: { source: Source }) {
  const { state, open, mobile } = useApp()
  const { value, error } = useData<Detail>('records/' + s.last, undefined, true)
  const p = value?.payload,
    data = p?.data || {},
    m = p?.metrics || {}
  const val = (key: string) => String(data[key] ?? '—')
  const isHost = s.id === 'host',
    docker = s.id === 'docker'
  const { point: r } = state
  const gauges = [
    {
      title: fieldLabel('CPU'),
      icon: Cpu,
      n: r.cpu,
      note: r.cores + uiText(' 核') + (r.limited ? uiText(' · 配额') : ''),
    },
    {
      title: uiText('内存'),
      icon: MemoryStick,
      n: r.memory.percent,
      note: bytes(r.memory.used) + ' / ' + bytes(r.memory.total),
    },
    {
      title: uiText('磁盘'),
      icon: HardDrive,
      n: r.disk.percent,
      note: bytes(r.disk.used) + ' / ' + bytes(r.disk.total),
    },
  ]
  return (
    <>
      {isHost && (
        <div className="stats host-stats">
          {gauges.map(({ title, icon: Icon, n, note }) => (
            <div key={title} className="panel gauge">
              <span>
                <Icon size={17} />
                {title}
              </span>
              <strong>{format(n)}%</strong>
              <RuiProgress
                percent={n}
                showText={false}
                status={n >= 85 ? 'danger' : n >= 70 ? 'warning' : 'default'}
              />
              <small>{note}</small>
            </div>
          ))}
          <div className="panel gauge">
            <span>
              <Globe size={17} />
              {uiText('网络速率')}
            </span>
            <p>↓ {bytes(r.network.receive)}/s</p>
            <p>↑ {bytes(r.network.send)}/s</p>
          </div>
        </div>
      )}
      <section className="panel">
        <div className="section-title">
          <h2>
            <Server size={18} />
            {displayName(s)}
          </h2>
          <Badge status={statusOf(s, state.now)} />
        </div>
        <SaveError msg={error || (!p && value ? value.message : '')} />
        {!value && !error && <Empty>{uiText('正在读取最近一次快照…')}</Empty>}
        {p && (
          <Facts
            rows={
              isHost
                ? mobile
                  ? {
                      主机名: val('hostname'),
                      运行时间: duration(m.uptime),
                      系统负载: (data.load as number[]).join(' / '),
                      内存:
                        bytes(r.memory.used) +
                        ' / ' +
                        bytes(r.memory.total) +
                        ' (' +
                        format(r.memory.percent) +
                        '%)',
                      磁盘:
                        bytes(r.disk.used) +
                        ' / ' +
                        bytes(r.disk.total) +
                        ' (' +
                        format(r.disk.percent) +
                        '%)',
                      Swap: r.swap
                        ? bytes(r.swap.used) + ' / ' + bytes(r.swap.total) + ' (' + format(r.swap.percent) + '%)'
                        : uiText('未启用'),
                    }
                  : {
                      主机名: val('hostname'),
                      系统版本: val('distribution'),
                      内核版本: val('release'),
                      架构: val('arch'),
                      处理器: val('cpuModel'),
                      运行时间: duration(m.uptime),
                      '系统负载 (1 / 5 / 15 分钟)': (data.load as number[]).join(' / '),
                      内存口径:
                        (r.memory.limited ? uiText('cgroup 工作集') : uiText('系统已用内存')) +
                        ' · ' +
                        bytes(r.memory.used) +
                        ' / ' +
                        bytes(r.memory.total) +
                        ' · ' +
                        format(r.memory.percent) +
                        '%',
                      磁盘口径:
                        uiText('项目所在文件系统') +
                        ' · ' +
                        bytes(r.disk.used) +
                        ' / ' +
                        bytes(r.disk.total) +
                        ' · ' +
                        format(r.disk.percent) +
                        '%',
                      'Swap 使用量': r.swap
                        ? bytes(r.swap.used) +
                          ' / ' +
                          bytes(r.swap.total) +
                          ' · ' +
                          format(r.swap.percent) +
                          '%'
                        : uiText('未启用或不可用'),
                      磁盘读取: r.diskIO.read == null ? '—' : bytes(r.diskIO.read) + '/s',
                      磁盘写入: r.diskIO.write == null ? '—' : bytes(r.diskIO.write) + '/s',
                    }
                : docker
                  ? mobile
                    ? {
                        'Docker Engine': val('version'),
                        容器数量: m.total,
                        运行中: m.running,
                        异常容器: m.unhealthy,
                      }
                    : {
                        'Docker Engine': val('version'),
                        'API 版本': val('api'),
                        平台: val('os') + ' / ' + val('arch'),
                        容器数量: m.total,
                        运行中: m.running,
                        异常容器: m.unhealthy,
                      }
                  : mobile
                    ? {
                        'Node.js': val('version'),
                        进程运行时间: duration(m.uptime),
                        '常驻内存 RSS': bytes(m.rss),
                        'V8 堆': bytes(m.heapUsed) + ' / ' + bytes(m.heapTotal),
                      }
                    : {
                        'Node.js': val('version'),
                        '进程 ID': val('pid'),
                        进程运行时间: duration(m.uptime),
                        '常驻内存 RSS': bytes(m.rss),
                        'V8 堆已用 / 总量': bytes(m.heapUsed) + ' / ' + bytes(m.heapTotal),
                        外部内存: bytes(m.external),
                        V8: val('v8'),
                        OpenSSL: val('openssl'),
                        libuv: val('uv'),
                        SQLite: val('sqlite'),
                        架构: val('arch'),
                        运行环境: val('env'),
                      }
            }
          />
        )}
        <div className="panel-foot">
          {uiText('最近快照 ·')} {time(s.time)}
          {s.id === 'node' ? uiText(' · 当前花见服务进程') : ''}
          <button className="link" onClick={() => open({ kind: 'source', id: s.id })}>
            {uiText('查看详情')}
          </button>
        </div>
      </section>
      {p && docker && <Docker list={data.containers as Container[]} />}
      {p && s.id === 'host' && <HostServices />}
      {p && s.id === 'node' && Array.isArray(data.processes) && (
        <Processes list={data.processes} pid={Number(data.pid)} />
      )}
    </>
  )
}
type HostServiceItem = {
  name: string
  active: string
  sub: string
  description: string
  startedAt: string
}
function HostServices() {
  const { open, notify } = useApp()
  const [tick, setTick] = useState(0)
  const { value } = useData<{ services: HostServiceItem[]; canControl: boolean }>(
    'host/services',
    tick,
    true,
  )
  const list = value?.services || []
  if (!list.length) return null
  return (
    <section className="panel">
      <Header title={uiText('宿主机服务')} />
      <div className="host-services">
        {list.map((svc) => {
          const ok = svc.active === 'active'
          return (
            <div className="host-service-row" key={svc.name}>
              <div className="host-service-row__info">
                <strong>{svc.name}</strong>
                {svc.description && <small>{svc.description}</small>}
              </div>
              <div className="host-service-row__actions">
                <span className={'badge ' + (ok ? 'ok' : 'error')}>
                  <i />
                  {svc.active} · {svc.sub}
                </span>
                {value?.canControl && (
                  <button
                    type="button"
                    className="icon"
                    title={uiText('重启服务 ') + svc.name}
                    aria-label={uiText('重启服务 ') + svc.name}
                    onClick={() =>
                      open({
                        kind: 'confirm',
                        title: uiText('确认重启服务？'),
                        description: uiText(`确定重启宿主机 systemd 服务「${svc.name}」吗？`),
                        action: async () => {
                          await request(`host/services/${encodeURIComponent(svc.name)}/restart`, 'POST')
                          notify(uiText('已重启服务：') + svc.name)
                          setTick((n) => n + 1)
                        },
                      })
                    }
                  >
                    <RotateCw size={15} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
export function Host() {
  const { state, filter } = useApp()
  const list = state.sources.filter((s) => builtIn(s.kind))
  const [tab, setTab] = useState(filter || 'host')
  const source = list.find((s) => s.id === tab) || list[0]
  return (
    <>
      <div className="page-title">
        <h1>{uiText('本机监控')}</h1>
      </div>
      <div className="tabs mobile-trio">
        {list.map((s) => (
          <button className={s.id === source.id ? 'selected' : ''} key={s.id} onClick={() => setTab(s.id)}>
            <SourceIcon name={displayName(s)} id={s.id} kind={s.kind} />
            {s.kind === 'host' ? uiText('服务器') : s.kind === 'docker' ? 'Docker' : 'Node.js'}
          </button>
        ))}
      </div>
      {source.last ? (
        <Runtime source={source} key={source.id} />
      ) : (
        <section className="panel">
          <Empty>{source.enabled ? uiText('等待首次自动采集') : uiText('采集已暂停，暂无快照')}</Empty>
        </section>
      )}
    </>
  )
}
