import { useState } from 'react'
import {
  Settings2,
  RefreshCw,
  Play,
  Square,
  LockKeyhole,
  Server,
  Cpu,
  HardDrive,
  MemoryStick,
  Globe,
} from 'lucide-react'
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
  request,
  statusOf,
  useData,
  type Detail,
  type Source,
} from './lib'

type Container = {
  id: string
  name: string
  state: string
  image: string
  status: string
  ports: string[]
  created: number
}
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
function Docker({ list }: { list: Container[] }) {
  const { state, open, refresh, notify } = useApp()
  const [q, setQ] = useState('')
  const matches = list.filter((c) => (c.name + ' ' + c.image).toLowerCase().includes(q.toLowerCase()))
  function act(c: Container, action: string, title: string) {
    open({
      kind: 'confirm',
      title: title + '容器',
      description:
        '确定要' +
        title +
        '容器「' +
        c.name +
        '」吗？' +
        (action === 'start' ? '容器会按原有配置运行。' : '可能会中断正在使用的服务。'),
      danger: action !== 'start',
      action: async () => {
        await request('docker', 'POST', { id: c.id, action })
        await refresh()
        notify('容器操作已完成')
      },
    })
  }
  return (
    <section className="panel">
      <Header title={'容器列表 · ' + list.length}>
        <input
          className="search"
          placeholder="搜索容器或镜像"
          aria-label="搜索容器或镜像"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </Header>
      {!state.config.allowControl && (
        <div className="notice">
          <LockKeyhole size={16} />
          当前为只读模式，启用 HANAMI_DOCKER_CONTROL=1 后可管理容器。
        </div>
      )}
      {!matches.length ? (
        <Empty>{list.length ? '未找到匹配容器' : '当前没有容器'}</Empty>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>名称 / ID</th>
                <th>镜像</th>
                <th>端口</th>
                <th>运行情况</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.name}
                    <small>{c.id.slice(0, 12)}</small>
                  </td>
                  <td>{c.image}</td>
                  <td>{c.ports.join(', ') || '—'}</td>
                  <td>{c.status}</td>
                  <td>
                    {state.config.allowControl ? (
                      <div className="row">
                        {c.state === 'running' ? (
                          <>
                            <button className="link" onClick={() => act(c, 'restart', '重启')}>
                              <RefreshCw size={14} />
                              重启
                            </button>
                            <button className="link danger" onClick={() => act(c, 'stop', '停止')}>
                              <Square size={13} />
                              停止
                            </button>
                          </>
                        ) : ['exited', 'created'].includes(c.state) ? (
                          <button className="link" onClick={() => act(c, 'start', '启动')}>
                            <Play size={14} />
                            启动
                          </button>
                        ) : (
                          c.state
                        )}
                      </div>
                    ) : (
                      '只读'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
function Processes({ list, pid }: { list: { pid: number; rss: number; threads: number }[]; pid: number }) {
  return (
    <section className="panel">
      <Header title="Node.js 进程">
        <small>同一用户下按内存排序，最多 100 项</small>
      </Header>
      {list.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>进程 ID</th>
                <th>运行时</th>
                <th>线程</th>
                <th>常驻内存</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.pid}>
                  <td>{row.pid}</td>
                  <td>{pid === row.pid ? '花见服务' : 'Node.js'}</td>
                  <td>{row.threads}</td>
                  <td>{bytes(row.rss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty>暂无可读取的进程</Empty>
      )}
    </section>
  )
}
function Runtime({ source: s }: { source: Source }) {
  const { state, open } = useApp()
  const { value, error } = useData<Detail>('records/' + s.last)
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
              <div>
                <i style={{ width: n + '%' }} />
              </div>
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
  const list = state.sources.filter((s) => s.kind !== 'remote')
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
            {{ host: '服务器', docker: 'Docker', node: 'Node.js', remote: '' }[s.kind]}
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
