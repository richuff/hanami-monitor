import { useState } from 'react'
import { Settings2, Server, Cpu, HardDrive, MemoryStick, Globe } from 'lucide-react'
import {
  useApp,
  Header,
  Empty,
  Badge,
  SaveError,
  SourceIcon,
  CollectButton,
  bytes,
  format,
  duration,
  time,
  builtIn,
  statusOf,
  useData,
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
          <dt>{k}</dt>
          <dd>{v ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
type ProcRow = { pid: number; rss: number; threads: number }
function Processes({ list, pid }: { list: ProcRow[]; pid: number }) {
  const columns: SortableColumn<ProcRow>[] = [
    { key: 'pid', title: '进程 ID', sortable: true, sortValue: (r) => r.pid, render: (r) => <span className="mono-cell">{r.pid}</span> },
    {
      key: 'role',
      title: '运行时',
      sortable: true,
      sortValue: (r) => (pid === r.pid ? '花见服务' : 'Node.js'),
      render: (r) => (pid === r.pid ? '花见服务' : 'Node.js'),
    },
    {
      key: 'threads',
      title: '线程',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.threads,
      render: (r) => <span className="mono-cell">{r.threads}</span>,
    },
    {
      key: 'rss',
      title: '常驻内存',
      align: 'right',
      sortable: true,
      sortValue: (r) => r.rss,
      render: (r) => <span className="mono-cell">{bytes(r.rss)}</span>,
    },
  ]
  return (
    <section className="panel">
      <Header title="Node.js 进程">
        <small>同一用户下按内存排序，最多 100 项</small>
      </Header>
      {list.length ? (
        <RichSortableTable columns={columns} rows={list} rowKey={(r) => r.pid} striped />
      ) : (
        <Empty>暂无可读取的进程</Empty>
      )}
    </section>
  )
}
function Runtime({ source: s }: { source: Source }) {
  const { state, open } = useApp()
  const { value, error } = useData<Detail>('records/' + s.last, undefined, true)
  const p = value?.payload,
    data = p?.data || {},
    m = p?.metrics || {}
  const val = (key: string) => String(data[key] ?? '—')
  const isHost = s.id === 'host',
    docker = s.id === 'docker'
  const { point: r } = state
  const gauges = [
    { title: 'CPU', icon: Cpu, n: r.cpu, note: r.cores + ' 核' + (r.limited ? ' · 配额' : '') },
    {
      title: '内存',
      icon: MemoryStick,
      n: r.memory.percent,
      note: bytes(r.memory.used) + ' / ' + bytes(r.memory.total),
    },
    {
      title: '磁盘',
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
              网络速率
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
            {s.name}
          </h2>
          <Badge status={statusOf(s, state.now)} />
          <div className="row push">
            <button className="btn compact" onClick={() => open({ kind: 'edit', id: s.id })}>
              <Settings2 size={16} />
              采集配置
            </button>
            <CollectButton id={s.id} small />
          </div>
        </div>
        <SaveError msg={error || (!p && value ? value.message : '')} />
        {!value && !error && <Empty>正在读取最近一次快照…</Empty>}
        {p && (
          <Facts
            rows={
              isHost
                ? {
                    主机名: val('hostname'),
                    系统版本: val('distribution'),
                    内核版本: val('release'),
                    架构: val('arch'),
                    处理器: val('cpuModel'),
                    运行时间: duration(m.uptime),
                    '系统负载 (1 / 5 / 15 分钟)': (data.load as number[]).join(' / '),
                    内存口径: r.memory.limited ? 'cgroup 工作集' : '系统已用内存',
                    磁盘口径: '项目所在文件系统',
                    'Swap 使用量': r.swap
                      ? bytes(r.swap.used) +
                        ' / ' +
                        bytes(r.swap.total) +
                        ' · ' +
                        format(r.swap.percent) +
                        '%'
                      : '未启用或不可用',
                    磁盘读取: r.diskIO.read == null ? '—' : bytes(r.diskIO.read) + '/s',
                    磁盘写入: r.diskIO.write == null ? '—' : bytes(r.diskIO.write) + '/s',
                  }
                : docker
                  ? {
                      'Docker Engine': val('version'),
                      'API 版本': val('api'),
                      平台: val('os') + ' / ' + val('arch'),
                      容器数量: m.total,
                      运行中: m.running,
                      异常容器: m.unhealthy,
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
          最近快照 · {time(s.time)}
          {s.id === 'node' ? ' · 当前花见服务进程' : ''}
          <button className="link" onClick={() => open({ kind: 'source', id: s.id })}>
            查看详情
          </button>
        </div>
      </section>
      {p && docker && <Docker list={data.containers as Container[]} />}
      {p && s.id === 'node' && Array.isArray(data.processes) && (
        <Processes list={data.processes} pid={Number(data.pid)} />
      )}
    </>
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
        <h1>本机监控</h1>
      </div>
      <div className="tabs">
        {list.map((s) => (
          <button className={s.id === source.id ? 'selected' : ''} key={s.id} onClick={() => setTab(s.id)}>
            <SourceIcon kind={s.kind} />
            {s.kind === 'host' ? '服务器' : s.kind === 'docker' ? 'Docker' : 'Node.js'}
          </button>
        ))}
      </div>
      {source.last ? (
        <Runtime source={source} key={source.id} />
      ) : (
        <section className="panel">
          <Empty>
            暂无快照
            <CollectButton id={source.id} />
          </Empty>
        </section>
      )}
    </>
  )
}
