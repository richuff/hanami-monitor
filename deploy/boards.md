# 花见原生看板

管理员在花见登录后，可以访问综合面板 `#apps`、Clash `#apps/traffic` 和 AI Bot `#apps/bot`。只读令牌没有看板管理权限。通过 HTTPS 反向代理访问花见时，请保留同源请求头，并根据备份大小设置上传限制。

## 同机部署

- 花见后端需要 `server/boards.js` 和 `server/bot-routes.json`，前端使用 `npm run build` 生成的完整 dist。React 组件在 web/boards，使用项目内的 Richuff UI。
- Clash 流量服务需要配套的 traffic-server/server.js，在本机 7900 端口提供服务。AI Bot 管理服务使用本机 8000 端口。
- 在服务器上使用仅 root 可读的文件保存凭据。traffic-board 为两个服务共享的独立随机密钥，bot-board 与 Bot 管理端配置一致。不要将这些文件复制进仓库或打包进前端。

为花见配置 systemd 服务覆盖文件

```ini
[Service]
LoadCredential=traffic-board:/etc/hanami-boards/traffic-board
LoadCredential=bot-board:/etc/hanami-boards/bot-board
```

为 traffic-server 配置同一条 traffic-board 指令。修改服务配置后执行 systemctl daemon-reload，更新密钥后重启使用该密钥的服务。花见只转发允许的方法和路径，新增功能时同步检查路由清单与 test/boards.test.js。

## 验收

在同一管理员会话中分别检查流量统计和 Bot 概览。检查日志弹窗打开时每两秒刷新，关闭后停止。发信、修改配置和恢复备份应使用测试环境验证，以免更改生产数据。
