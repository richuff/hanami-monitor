[English](README.md) | 简体中文

# 花见 · Hanami Monitor

![花见山景](public/spring.webp)

[PNG 插画](artwork/spring.png) · [SVG 矢量图](artwork/spring.svg) · [绘图源码](scripts/landscape.mjs) · [接入协议](PROTOCOL.md)

面向单个管理员的自托管监控与数据采集平台。一个 Node.js 进程提供中文控制台、定时采集和 SQLite 存储。前端使用 React、TypeScript 和 Vite，运行时不需要安装第三方服务。

## 运行

建议直接部署到要监控的 Linux 主机，使用 Node.js 24.14 或更高的 24.x 版本，保留系统自带的 `node:sqlite`。

**已构建的发行包**解压后，在项目目录运行以下命令即可。

```sh
node server/main.js
```

**从 Git 源码构建**时执行以下命令。

```sh
npm ci
npm run build
npm start
```

打开 [http://127.0.0.1:3000](http://127.0.0.1:3000)。初次启动会自动创建 `data/`，采集本机、Node.js 和 Docker 的真实快照。资源曲线约 5 秒后出现，不补造历史值。Docker 不可用时，其余探针仍可独立工作。开发时修改前端后重建，修改后端后重启进程。

## 日常使用

| 入口 | 能做什么 |
| --- | --- |
| 运行概览 | 从快捷栏打开置顶系统，查看状态灯、实时指标、近 15 分钟至 24 小时曲线、异常系统和最近采集。点击图例可单独查看 CPU、内存或 Swap。 |
| 本机监控 | 切换服务器、Docker 和 Node.js。按 Compose 项目查看服务，点击容器查看用量、健康检查与日志。 |
| 系统管理 | 接入 Hanami v1、HTTP 或 TCP，按分组和状态筛选，勾选多项或全选当前结果后批量暂停、恢复或采集。卡片展示最近 30 次状态，详情可查看最近 60 次采集。 |
| 数据采集 | 选择系统后点击立即采集。可按系统、关键词、时间范围、状态和采集方式筛选，导出匹配记录的 JSON 摘要。点开单条记录可复制或下载其完整快照。 |
| 事件日志 | 查看最近 100 条事件，可只看提醒，导出最近 1,000 条事件。请求来源为直接连接地址，经反向代理时通常是代理地址。 |
| 平台设置 | 修改显示名、主题和动画，查看告警设置、导出无令牌配置、检查访问方式。检测只核对配置及浏览器来源。 |
| 文件中转 | 上传文件到服务器中转存储，登录管理员可在电脑或安卓客户端下载；支持中文文件名与手动删除。 |

按 **Ctrl+K** 或 **⌘K** 搜索系统、标签、容器或 Compose 项目。用方向键选择，回车打开系统入口或详情。系统编辑中的「采集接口地址」由服务器访问。「系统入口」只在浏览器中打开，可写 `http://{host}:8000`。此处 `{host}` 使用当前浏览器的主机名，不含端口。使用 SSH 隧道时还需转发目标端口。图标支持表情或简称。入口、系统名、标签和地址请勿填写凭据。配置导出不含令牌、Webhook、历史快照、入口查询参数或片段。

**暂停**会停止该系统的定时快照，全局立即采集也会跳过它，单独手动采集仍可使用。首页 CPU 和内存来自独立的轻量采样器。**删除**会一并删除该外接系统的历史，内置探针只能暂停。修改外接地址时需要重新输入或清除旧令牌，原系统名称下会保留历史记录。

## 接入第一个系统

在一台本地开发机上启动随附的 [Node.js 示例](examples/service.js)。

```sh
node examples/service.js
```

另开终端，在同一项目目录用以下命令启动花见。如果已有花见进程，先停止该进程。

```sh
HANAMI_ALLOWED_ORIGINS=http://127.0.0.1:3612 node server/main.js
```

在「系统管理 → 接入系统」填写 `http://127.0.0.1:3612/api/hanami/v1/snapshot`，命名后保存。示例返回当前示例进程的内存和运行时间。`127.0.0.1` 始终指采集服务所在机器。其他语言的应用只需按 [Hanami v1 协议](PROTOCOL.md) 返回 JSON。

## 轻量探针与机器人服务

- **HTTP 连通** 发送 GET，只读取响应头，不跟随重定向。2xx 和 3xx 记为正常，4xx 记为告警，5xx 及连接失败记为故障。只检查响应和耗时，不判断页面内容。
- **TCP 端口** 使用 `tcp://主机:端口`。仅建立 IPv4 连接，随即关闭，不验证数据库登录或业务状态。必须在 `HANAMI_ALLOWED_ORIGINS` 中单独放行该 TCP 来源。两类探针超时 8 秒，都不发送 Bearer 令牌。
- **主动推送** 按 [推送协议](PROTOCOL.md#主动推送) 上报。手动拉取会跳过这类系统，暂停期间忽略上报。

花见与三个服务在同一主机且本机端口可达时，可以将以下设置合并进环境文件。已有允许来源要保留。

```dotenv
HANAMI_ALLOWED_ORIGINS=http://127.0.0.1:8000,http://127.0.0.1:6099,tcp://127.0.0.1:5432
HANAMI_BOT_STACK=1
```

首次启用会创建 AI Bot 组的 QQ Bot、NapCat 和 PostgreSQL，每分钟采集，前两项置顶。已有同名或同一采集地址的系统保持原样。之后删除的项目不会在重启时自动创建。若根路径返回 404，请改用实际可达的健康检查地址。花见在容器内运行时，回环地址指向花见容器本身，可改为手动接入可达的服务地址，无需对公网开放数据库。

## Docker 运维

默认只读。容器的已发布 TCP 端口会生成 HTTP 外链，UDP 只显示映射。端口协议由服务决定，数据库等非 Web 服务无法通过浏览器访问。可在系统中填写容器名、Compose 服务名或 `项目/服务`，为对应行增加准确的 Web 入口。

选择容器后才请求 `GET /api/docker/:id/stats`、`/inspect`、`/logs?tail=200`。CPU 按核计算，可超过 100%。内存优先扣除非活跃文件缓存。检查结果只含重启次数、启动时间、最近健康检查和挂载类型、目标及读写模式。日志合并标准输出和错误，支持 1–1000 行和每 5 秒自动刷新。单次 Docker 响应上限 4 MiB。日志与健康检查输出可能含业务敏感信息，仅按需查看，不写入快照或告警。

开启控制后，可确认单容器启停、重启，以及 Compose 项目或多副本服务重启。项目操作会列出完整目标，即使列表正在筛选。只重启运行中且未受保护的成员。确认后如成员变化，需重新采集再操作。部分失败时请检查事件日志，已执行的重启无法回滚。

## 告警推送

通过部署环境设置接收端。未配置地址时只记事件。监测系统故障、采集失败、推送过期、容器异常、内存与 Swap 达到阈值，并记录恢复。暂停的系统不推送。冷却按系统、容器或资源指标独立计算，重启后保留。已通知的故障恢复后会发恢复消息。发送异步进行，超时 5 秒，不跟随重定向。发送失败记入事件日志，异常持续时在冷却结束后再次尝试。

对接支持 [OneBot v11 私聊接口](https://github.com/botuniverse/onebot-11/blob/master/api/public.md) 的 QQ Bot 时，使用实际 HTTP API 地址和接收人 QQ 号。下面的端口和号码仅作示例。WebUI 的 6099 端口与消息 API 独立。需要鉴权时配置 `HANAMI_WEBHOOK_TOKEN`。若告警依赖的机器人本身掉线，应使用独立可用的接收端。

```dotenv
HANAMI_WEBHOOK_URL=http://127.0.0.1:3001/send_private_msg
HANAMI_WEBHOOK_TEMPLATE='{"user_id":123456789,"message":"{{text}}","auto_escape":true}'
HANAMI_WEBHOOK_COOLDOWN=900
```

模板必须是 JSON 对象，字符串值支持 `{{text}}`、`{{name}}`、`{{kind}}`、`{{status}}`、`{{message}}`、`{{time}}`。例如飞书文本机器人可用 `{"msg_type":"text","content":{"text":"{{text}}"}}`。只传递告警摘要，不转发原始快照。通用 Webhook 根据 HTTP 2xx 判断投递，OneBot 私聊另检查 `status` 和 `retcode`。

## 配置和访问

默认只监听本机回环地址，信任本机访问者。多人机器或需要远程访问时请启用密码。复制 `.env.example` 为 `.env`，编辑后用 `node --env-file=.env server/main.js` 启动。也可以由服务管理器注入环境变量。`npm start` 不会自动加载文件。

| 变量 | 默认值及作用 |
| --- | --- |
| `HOST` / `PORT` | `127.0.0.1` / `3000`。建议保留回环监听，使用 HTTPS 反向代理并保留 Host。 |
不|HANAMI_PASSWORD|留空表示不启用应用登录。启用时至少 12 字符，推荐随机长密码。登录有效期 12 小时，重启后失效。|
| `HANAMI_ORIGIN` | 对外访问源，例如 `https://ops.example.com`。使用 HTTPS 反向代理时应设置，以正确验证来源并启用 Secure Cookie。 |
| `HANAMI_TRUST_PROXY` | 默认 0。仅在上游已强制认证、后端端口完全隔离且已配置 HTTPS 来源时可设为 1，允许在不配置应用密码时监听外部地址。这个开关本身不做身份验证。 |
| `HANAMI_NAME` | 初次显示的管理员名称，默认「管理员」。保存平台设置后以数据库为准。 |
| `HANAMI_DATA` | 默认 `./data`，需允许服务用户写入。`files/` 子目录保存文件中转内容。 |
| `HANAMI_FILE_LIMIT` / `HANAMI_FILES_LIMIT` | 单文件与中转总配额，默认 1 GiB 和 10 GiB，单位为字节。超出时上传返回 413 或 507。 |
| `HANAMI_REQUEST_TIMEOUT` | 接收完整请求的超时，默认 300000 毫秒，便于慢速网络上传。 |
| `HANAMI_SOCKET` | 默认 `/var/run/docker.sock`。Rootless Docker 可指定实际的本地套接字路径。 |
| `HANAMI_DOCKER_CONTROL` | 默认 0。设为 1 才能执行容器启停与重启。操作前会二次确认。 |
| `HANAMI_DOCKER_PROTECTED` | 逗号分隔的容器名或 Compose 服务名前缀，如 `postgres,hanami`。匹配后禁止停止和重启，组操作自动跳过。未设置时无额外保护。 |
| `HANAMI_BOT_STACK` | 默认 0。设为 1 后按上文说明一次性接入本机的三个服务。 |
| `HANAMI_ALLOWED_ORIGINS` | 内网、HTTP、非标准端口的额外许可来源，按协议、主机、端口精确匹配，逗号分隔。不影响默认允许的公网 HTTPS 443。 |
| `HANAMI_REPORT_TOKEN` | 可选的独立只读令牌，允许另一台花见采集本机汇总，详见协议。 |
| `HANAMI_PUSH_TOKEN` | 允许业务系统主动提交快照。 |
| `HANAMI_API_TOKEN` | 只读运维令牌。使用 `X-Hanami: 1` 和 `Authorization: Bearer <令牌>` 读取 `GET /api/state`、`/api/records`、`/api/export`。包含系统地址、消息与事件，按管理数据保护。无容器详情权限。 |
| `HANAMI_WEBHOOK_URL` / `HANAMI_WEBHOOK_TOKEN` | 可选的 JSON POST 地址和独立 Bearer 凭据。请使用可信的本机或 HTTPS 接收端。 |
| `HANAMI_WEBHOOK_TEMPLATE` / `HANAMI_WEBHOOK_COOLDOWN` | 默认 `{"text":"{{text}}"}`，冷却默认 900 秒，可配 1–86400 秒。 |
| `HANAMI_MEMORY_THRESHOLD` / `HANAMI_SWAP_THRESHOLD` | 默认 90 和 80，均为 1–100 的整数百分比。 |

REPORT、PUSH、API 三种令牌各自使用独立的 24–256 个可见 ASCII 字符，不能复用管理密码。只读令牌不会替代面板密码或代理认证。

不要直接将未鉴权的端口暴露到互联网。外部监听需要密码，或由已认证的 HTTPS 代理独占访问。反向代理应终止 TLS、限制请求频率并拒绝未授权用户。使用单进程运行，每个数据目录只启动一个实例。

## Linux 常驻部署

1. 在 `/opt/hanami` 放置已构建项目，至少包含 `server/`、`dist/` 和 `package.json`。将文件设为服务用户可读，程序目录不应允许它写入。
2. 创建专用系统用户及组 `hanami`。将 `.env.example` 复制到 `/etc/hanami.env`，只允许管理员读取，设置 `HANAMI_DATA=/var/lib/hanami`、密码和实际的外部来源。
3. 检查 [systemd 单元](deploy/hanami.service) 的 `ExecStart` 是否指向实际 Node 24 路径。将其装到 `/etc/systemd/system/hanami.service`，执行 `systemctl daemon-reload` 和 `systemctl enable --now hanami`。使用 `journalctl -u hanami` 查看日志。
4. 如要监控 Docker，请给服务提供最小权限的本地套接字代理。基础监控用 GET 读取版本和容器列表。详情按需读取容器的 `stats`、`json`、`logs`，控制操作才需要 POST。直接授权完整 Docker 套接字可能等同于主机管理员权限，即使 UI 仅显示只读内容也存在这一风险。

## 监控口径和保留规则

- 每 5 秒采样本机资源。Linux 优先按 cgroup v2 的 CPU 配额及内存工作集计算，内存扣除 inactive_file。磁盘为当前工作目录所在文件系统，网络为 `/proc/net/dev` 非回环接口收发速率。系统负载和开机时间使用操作系统口径。在容器中部署时可能只能看到容器内数据。
- Linux 的 Swap 取自 `/proc/meminfo`，未启用或无法读取时不绘制曲线。磁盘吞吐量取自 `/proc/diskstats` 中可辨识的整盘设备，按相邻采样差值计算每秒读写字节，不重复统计分区。此口径与项目所在文件系统的容量不同。
- Node 页展示本服务版本、内存、V8 等信息。Linux 另列同 UID 且有权读取的 Node 进程，最多 100 项。不读取进程命令行或环境变量。Docker 的 unhealthy、restarting、dead、exited 会产生告警，包括手动停止或正常退出的一次性任务。
- 资源曲线保留 24 小时，长时间范围按时间桶求平均。内置系统默认每分钟采集一次。外部系统可选择 15 秒、30 秒、1 分钟、5 分钟、15 分钟和 1 小时，最多 50 个系统含内置探针。上次采集结束后计时，同一个系统的并发请求合并执行。
- 正常率是最近采样中 `ok` 的比例。今日采集按浏览器本地日界线汇总仍保留的记录，包含失败尝试。采集记录和原始快照永久保留，不按天数、条数或大小自动删除。旧版设置中的保留天数在启动时迁移为 forever。清空系统历史或删除系统仍会删除对应样本。请定期检查磁盘空间并导出全量归档。资源曲线保留 24 小时，事件日志保留最近 1,000 条。
- 备份时先停止进程，复制整个 `HANAMI_DATA` 目录，包括数据库及 `credentials.key`。接入令牌使用 AES-256-GCM，快照正文没有加密。备份和原目录都须限制访问。恢复时使用相同版本与配套密钥，禁止向仓库提交数据目录。

## 验证

```sh
npm ci
npm run build
npm test
CHROMIUM=/usr/bin/chromium npm run test:browser
```

测试在临时目录中使用独立数据库、协议样例和模拟 Docker 套接字。浏览器测试需要本机已安装 Chromium。山景源文件可用 `node scripts/landscape.mjs > spring.svg` 重新生成，页面使用压缩后的 `public/spring.webp`。
