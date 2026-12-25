# Hanami & 关联服务部署规范

> 生产主机：`ubuntu@106.52.177.138`（SSH 别名 `个人服务器`） · 默认本地 Shell：Windows PowerShell 5.1（命令串联用 `;`，勿用 `&&` / `||`）。

## 1. 服务总览

| 服务 | 运行方式 | 端口 | 部署目录 | 环境/凭据文件 |
| :--- | :--- | :--- | :--- | :--- |
| `hanami.service` | systemd (`hanami`) | `127.0.0.1:3000` | `/opt/hanami/` | `/etc/hanami.env` (`640 root:hanami`)、`/etc/hanami-*-token` (`600 root:root`) |
| `traffic-server.service` | systemd (`hanami`) | `0.0.0.0:7900` | `/opt/traffic-server/` | `/etc/traffic-server.env` (`600 root:root`) |
| `hanami-bot-reporter.service` | systemd (`root`) | — | `/opt/hanami/scripts/bot-reporter.mjs` | — |
| `gemini-qq-bot-bot-1` | Docker Compose | `8000` / `6199` | `/opt/gemini-qq-bot/` | `/opt/gemini-qq-bot/.env.docker` (`600 ubuntu:ubuntu`) |
| `gemini-qq-bot-postgres-1` | Docker Compose | `5432` (内网) | `/opt/gemini-qq-bot/pgdata/` | `/opt/gemini-qq-bot/.env.docker` (`POSTGRES_PASSWORD`) |
| `gemini-qq-bot-napcat-1` | Docker Compose | `6099` | `/opt/gemini-qq-bot/napcat-docker/` | — |
| `vaultwarden` | Docker | `127.0.0.1:8080` | `/opt/vaultwarden/` | — |
| `nginx.service` | systemd | `80` / `443` | `/etc/nginx/` | SSL 证书 |

## 2. 发布前必查红线

1. **禁止直接修改打包产物**（严禁 patch `dist/assets/index-*.js`），永远改源码 → 重新 build。
2. **禁止只传单个哈希文件**：Vite 每次构建可能重算多个 sibling chunk 哈希，**必须全量打包 `dist/index.html` + `dist/assets/`**。
3. **断言单 React 实例**：发布前确认 `dist/assets/` 中仅入口 chunk（如 `index-*.js`）包含 React 运行时。
4. **不要对 root 拥有的 `/opt/hanami/dist/index.html` 执行 `chmod`**，使用 `cp -f` 覆盖即可；新写入的 `assets/*` 用 `chmod 644`。
5. **不要无故重启 `gemini-qq-bot-napcat-1`**（会掉 QQ 登录态）；仅重启 `gemini-qq-bot-bot-1`。
6. **严禁回显/提交任何密钥**（API Key、Token、密码、Cookie、`.env*` 实体文件）。
7. **`docker compose` 操作必须显式传 `--env-file .env.docker`**（例如 `docker compose --env-file .env.docker up -d`）。

## 3. 标准部署流程

### A. Hanami 前端（`D:\Mygit\hanami-monitor`）

```powershell
Set-Location D:\Mygit\hanami-monitor
npm run build
npm test
# 确认 dist/assets/*.js 中仅 1 个入口文件含 react-dom / createRoot
tar -czf hanami_dist.tgz -C dist index.html assets
```

上传至 `/tmp/hanami_dist.tgz` 后在服务器执行：

```bash
set -e
STAGE=/tmp/hanami_stage
rm -rf "$STAGE" && mkdir -p "$STAGE"
tar -xzf /tmp/hanami_dist.tgz -C "$STAGE"
cp -f /opt/hanami/dist/index.html "/home/ubuntu/backups/hanami-index.html.bak"
for f in "$STAGE"/assets/*; do
  base=$(basename "$f")
  cp -f "$f" "/opt/hanami/dist/assets/$base"
  chmod 644 "/opt/hanami/dist/assets/$base" 2>/dev/null || true
done
cp -f "$STAGE/index.html" /opt/hanami/dist/index.html
rm -rf "$STAGE" /tmp/hanami_dist.tgz
```

仅当修改了 `server/*.js` 或 `server/bot-routes.json` 时重启：`sudo -n systemctl restart hanami.service`。

### B. Traffic Server（`D:\Mygit\traffic-dashboard`）

- 本机客户端：`node --check server.js` 通过后重启本机 `D:\Mygit\traffic-dashboard\server.js`（可用 `D:\Myscript\start-traffic-dashboard.vbs`）。
- 服务端 `/opt/traffic-server/server.js`：先备份到 `/home/ubuntu/backups/`，通过 `node --check` 后 `sudo -n cp -f` 并 `chmod 444`，再 `sudo -n systemctl restart traffic-server.service`。
- 同步规范：客户端向 `/api/ingest` 发送 **gzip 压缩** JSON（心跳 15s + 明细 60s），服务端离线阈值 `240s`。

### C. Gemini QQ Bot（`D:\MYcode\gemini_qq_bot`）

- **自带前端面板**：`cd frontend; npm run rebuild`，全量上传 `index.html` + `assets/` 至 `/opt/gemini-qq-bot/gemini_qq_bot/web/static/dashboard/` 并 `chmod 644`（bind-mount，**无需重启容器**）。
- **Python 后端**：如改了非 bind-mount 文件（如 `agent/openai_client.py`），需同步更新宿主机副本并用 `docker cp` 写入 `gemini-qq-bot-bot-1:/app/...`，执行 `python3 -m py_compile` 校验后**仅** `docker restart gemini-qq-bot-bot-1`。
- **Compose 配置校验**：`cd /opt/gemini-qq-bot && docker compose --env-file .env.docker config --quiet`。

## 4. 验收清单

- 所有引用到的前端 `assets/*` 与 `/` 返回 HTTP `200`，跨 chunk 依赖 **0 缺失**。
- `systemctl is-active hanami.service traffic-server.service nginx.service` 均为 `active`。
- `docker ps` 中 `bot-1` / `postgres-1` / `vaultwarden` 均为 `healthy`，`napcat-1` 未被误重启。
- 若变更了环境变量，检查权限为 `600`（或 `640 root:hanami`），并同步更新各仓库 `.env.example`。

## 5. 定期清理建议

- 仅保留 `index.html` 可达的 `dist/assets/*` 与 dashboard `assets/*`，定期清理历史哈希旧文件。
- NapCat `global.bak.*` 目录仅保留最新 1 份。
- Docker 构建缓存定期执行 `docker builder prune -f`；无用镜像执行 `docker image prune -a -f`。
- 回滚备份统一存放在 `/home/ubuntu/backups/YYYYMMDD/`，避免散落在 `/opt/` 与 `/tmp/`。
