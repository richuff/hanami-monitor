# Hanami v1 采集协议

花见主动向接入的完整地址发送 GET 请求，业务系统不需要连接花见数据库或安装 SDK。把监控接口做成无副作用的读操作。建议返回最近一次计算的轻量快照。

## 请求和响应

```http
GET /api/hanami/v1/snapshot HTTP/1.1
Host: service.example.com
Accept: application/json
User-Agent: Hanami/1
Authorization: Bearer <token>
```

路径由业务系统决定。只有配置了令牌才会附加 Authorization。令牌是 1–1024 个不含空格的可见 ASCII 字符，推荐随机生成 32 字节后编码为十六进制。

成功采集必须返回 HTTP 200 和 `Content-Type: application/json`，即使业务自报故障也要返回 200。

```json
{
  "version": 1,
  "status": "ok",
  "message": "订单处理正常",
  "metrics": {
    "orders_per_minute": 86,
    "latency_p95_ms": 43.5,
    "queue_depth": 2
  },
  "data": {
    "release": "2026.12",
    "workers": [{"name": "billing", "healthy": true}]
  }
}
```

| 字段 | 要求 |
| --- | --- |
| `version` | 必填，数字 1 |
| `status` | 必填，`ok` 正常、`degraded` 告警或 `down` 故障 |
| `message` | 可选，最长 240 字符 |
| `metrics` | 可选，最多 100 个名称与有限数值的键值对。名称 1–80 字符，建议将单位写进名称。每一项可在系统详情中查看历史曲线。 |
| `data` | 可选，自定义 JSON 对象，内部支持数组，嵌套最多 32 层。不得包含令牌、密码或个人敏感信息。 |

花见保留规范字段，忽略未声明的顶层字段，并记录接收时间、耗时和触发方式。若需要服务端时间戳，可以放入 `data`。最小合法响应为 `{"version":1,"status":"ok"}`。

## 错误和网络边界

- 超时 8 秒，响应上限 256 KiB，使用 UTF-8 明文 JSON，不返回压缩包或重定向。请保持证书有效。
- 未认证可返回 401，权限不足可返回 403。非 200 响应、连接失败、超时和无效 JSON 均记作「采集失败」。`down` 代表收到一条有效的故障报告。
- 默认走 IPv4 公网 HTTPS 443。内网、回环、HTTP 和自定义端口需按精确来源设置 `HANAMI_ALLOWED_ORIGINS`，例如 `https://orders.internal:8443,http://127.0.0.1:3612`。只准入可信的专用服务，不要批准通用管理接口。HTTP 仅推荐用于本地无密钥调试。
- URL 不允许附带账号、查询参数或片段。每次请求对解析结果做地址检查并固定连接地址，不跟随跳转。链路本地、云元数据地址等即使加入许可也会被拒绝。生产环境还应配置出站网络访问策略。

## 使用另一个花见作为数据源

在被监控端设置 `HANAMI_REPORT_TOKEN` 为专用的 24–256 字符随机值，和管理密码分开。重启后，通过 HTTPS 发布 `GET /api/hanami/v1/snapshot`。默认不开启此接口。

在采集端的「系统管理」接入该地址，令牌栏只填写令牌值。只读接口提供 CPU、内存、磁盘以及启用的 Docker 与 Node.js 汇总信息，不包含其他外接系统、容器清单、主机名或进程列表。若不使用 Docker，可暂停该内置探针。只读令牌不创建管理会话。

可用以下命令在已授权的终端验证返回值。

```sh
curl --fail --silent --show-error \
  -H "Authorization: Bearer $HANAMI_REPORT_TOKEN" \
  https://ops.example.com/api/hanami/v1/snapshot
```

