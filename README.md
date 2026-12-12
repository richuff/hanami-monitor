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
| 运行概览 | 查看实时指标、近 15 分钟至 24 小时曲线、异常系统和最近采集。点击曲线图例可单独查看一个指标。右下角风形按钮控制飘花。 |
| 本机监控 | 切换服务器、Docker 和 Node.js。可编辑名称与采集周期，在部署端启用控制后可对容器执行启动、停止、重启。 |
| 系统管理 | 接入 HTTP 系统，筛选、暂停、恢复、编辑或移除。卡片从左到右展示最近 30 次状态，灰色代表暂无记录。打开详情，可按指标查看最近 60 次采集。 |
| 数据采集 | 选择系统后点击立即采集。可按系统、关键词、时间范围、状态和采集方式筛选，导出匹配记录的 JSON 摘要。点开单条记录可复制或下载其完整快照。 |
| 事件日志 | 查看最近 100 条接入、状态变化、手动采集、配置及容器操作事件，可只看提醒。 |
| 平台设置 | 修改显示名与保留时间。主题和动画偏好保存在当前浏览器，尊重系统的减少动态效果设置。 |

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

## 配置和访问

默认只监听本机回环地址，信任本机访问者。多人机器或需要远程访问时请启用密码。复制 `.env.example` 为 `.env`，编辑后用 `node --env-file=.env server/main.js` 启动。也可以由服务管理器注入环境变量。`npm start` 不会自动加载文件。

| 变量 | 默认值及作用 |
| --- | --- |
| `HOST` / `PORT` | `127.0.0.1` / `3000`。建议保留回环监听，使用 HTTPS 反向代理并保留 Host。 |
| `HANAMI_PASSWORD` | 留空表示不启用应用登录。启用时至少 12 字符，推荐随机长密码。登录有效期 12 小时，重启后失效。 |
| `HANAMI_ORIGIN` | 对外访问源，例如 `https://ops.example.com`。使用 HTTPS 反向代理时应设置，以正确验证来源并启用 Secure Cookie。 |
| `HANAMI_TRUST_PROXY` | 默认 0。仅在上游已强制认证、后端端口完全隔离且已配置 HTTPS 来源时可设为 1，允许在不配置应用密码时监听外部地址。这个开关本身不做身份验证。 |
| `HANAMI_NAME` | 初次显示的管理员名称，默认「管理员」。保存平台设置后以数据库为准。 |
| `HANAMI_DATA` | 默认 `./data`，需允许服务用户写入。 |
| `HANAMI_SOCKET` | 默认 `/var/run/docker.sock`。Rootless Docker 可指定实际的本地套接字路径。 |
| `HANAMI_DOCKER_CONTROL` | 默认 0。设为 1 才能执行容器启停与重启。操作前会二次确认。 |
| `HANAMI_ALLOWED_ORIGINS` | 内网、HTTP、非标准端口的额外许可来源，按协议、主机、端口精确匹配，逗号分隔。不影响默认允许的公网 HTTPS 443。 |
| `HANAMI_REPORT_TOKEN` | 可选的独立只读令牌，允许另一台花见采集本机汇总，详见协议。 |

不要直接将未鉴权的端口暴露到互联网。外部监听需要密码，或由已认证的 HTTPS 代理独占访问。反向代理应终止 TLS、限制请求频率并拒绝未授权用户。使用单进程运行，每个数据目录只启动一个实例。

## Linux 常驻部署

1. 在 `/opt/hanami` 放置已构建项目，至少包含 `server/`、`dist/` 和 `package.json`。将文件设为服务用户可读，程序目录不应允许它写入。
2. 创建专用系统用户及组 `hanami`。将 `.env.example` 复制到 `/etc/hanami.env`，只允许管理员读取，设置 `HANAMI_DATA=/var/lib/hanami`、密码和实际的外部来源。
3. 检查 [systemd 单元](deploy/hanami.service) 的 `ExecStart` 是否指向实际 Node 24 路径。将其装到 `/etc/systemd/system/hanami.service`，执行 `systemctl daemon-reload` 和 `systemctl enable --now hanami`。使用 `journalctl -u hanami` 查看日志。
4. 如要管理 Docker，请给服务提供最小权限的本地套接字代理。读取版本和容器列表用 GET，启停用 POST。直接授权完整 Docker 套接字可能等同于主机管理员权限，即使 UI 仅显示只读内容也存在这一风险。

## 监控口径和保留规则

- 每 5 秒采样本机资源。Linux 优先按 cgroup v2 的 CPU 配额及内存工作集计算，内存扣除 inactive_file。磁盘为当前工作目录所在文件系统，网络为 `/proc/net/dev` 非回环接口收发速率。系统负载和开机时间使用操作系统口径。在容器中部署时可能只能看到容器内数据。
- Node 页展示本服务版本、内存、V8 等信息。Linux 另列同 UID 且有权读取的 Node 进程，最多 100 项。不读取进程命令行或环境变量。Docker 的 unhealthy、restarting、dead 会产生告警。
- 资源曲线保留 24 小时，长时间范围按时间桶求平均。内置系统默认每分钟采集一次。外部系统可选择 15 秒、30 秒、1 分钟、5 分钟、15 分钟和 1 小时，最多 50 个系统含内置探针。上次采集结束后计时，同一个系统的并发请求合并执行。
- 正常率是最近采样中 `ok` 的比例。今日采集按浏览器本地日界线汇总仍保留的记录，包含失败尝试。采集结果默认保留 7 天，可选 1–30 天。记录数超过 50,000 或快照总量超过 256 MiB 时优先移除旧记录。每 5 分钟清理一次。SQLite 文件和日志可能大于逻辑数据上限。
- 备份时先停止进程，复制整个 `HANAMI_DATA` 目录，包括数据库及 `credentials.key`。接入令牌使用 AES-256-GCM，快照正文没有加密。备份和原目录都须限制访问。恢复时使用相同版本与配套密钥，禁止向仓库提交数据目录。

## 验证

```sh
npm ci
npm run build
npm test
CHROMIUM=/usr/bin/chromium npm run test:browser
```

测试在临时目录中使用独立数据库、协议样例和模拟 Docker 套接字。浏览器测试需要本机已安装 Chromium。山景源文件可用 `node scripts/landscape.mjs > spring.svg` 重新生成，页面使用压缩后的 `public/spring.webp`。
