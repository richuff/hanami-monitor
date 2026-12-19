English | [简体中文](README.zh-CN.md)

# Hanami Monitor (花见)

![Hanami mountain landscape](public/spring.webp)

[PNG illustration](artwork/spring.png) · [SVG vector](artwork/spring.svg) · [Landscape source](scripts/landscape.mjs) · [Integration protocol](PROTOCOL.md)

A self-hosted monitoring and data collection platform for a single administrator. One Node.js process provides a Chinese-language console, scheduled collection and SQLite storage. The frontend is built with React, TypeScript and Vite. No third-party services are required at runtime.

## Run

Deploy it on the Linux host you want to monitor, using Node.js 24.14 or a newer 24.x release, with the built-in `node:sqlite` kept available.

**From a prebuilt release archive**, extract it and run this command in the project directory:

```sh
node server/main.js
```

**From Git source**, run:

```sh
npm ci
npm run build
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The first launch creates `data/` automatically and collects real snapshots of the local host, Node.js and Docker. Resource curves appear after about 5 seconds; no historical values are fabricated. If Docker is unavailable, the other probes keep working independently. During development, rebuild after changing the frontend and restart the process after changing the backend.

## Daily use

| Entry | What it does |
| --- | --- |
| Overview | Pick pinned systems from the quick bar to see status lights, live metrics, 15-minute-to-24-hour curves, anomalous systems and recent collections. Click a legend to view CPU, memory or swap alone. |
| Host monitoring | Switch between server, Docker and Node.js. View services by Compose project; click a container to inspect usage, health checks and logs. |
| System management | Connect Hanami v1, HTTP or TCP systems; filter by group and status; select multiple items or all current results to batch pause, resume or collect. Cards show the last 30 statuses; details show the latest 60 collections. |
| Data collection | Select systems and click Collect now. Filter by system, keyword, time range, status and collection method; export matching records as a JSON summary. Open a record to copy or download the full snapshot. |
| Event log | View the latest 100 events, optionally showing only notices, and export the latest 1,000 events. The request source is the direct connection address; behind a reverse proxy this is usually the proxy address. |
| Platform settings | Change display name, theme and animation; view alert settings, export token-free configuration and check access methods. Checks only compare configuration and browser origin. |
| File transfer | Upload files to server-side transfer storage; the logged-in administrator can download them on desktop or the Android client. Supports Chinese file names and manual deletion. |

Press **Ctrl+K** or **⌘K** to search systems, tags, containers or Compose projects. Use the arrow keys to select and Enter to open a system entry or details. The "collection API URL" in system editing is accessed by the server. "System entry" opens only in the browser and can be written as `http://{host}:8000`; here `{host}` uses the current browser hostname without a port. With an SSH tunnel you also need to forward the target port. The icon accepts an emoji or short name. Do not put credentials in entries, system names, tags or addresses. Configuration export excludes tokens, webhooks, historical snapshots, entry query parameters and fragments.

**Pause** stops scheduled snapshots for that system; global Collect now skips it too, while individual manual collection still works. The Overview CPU and memory figures come from an independent lightweight sampler. **Delete** also deletes that external system's history; built-in probes can only be paused. Changing an external address requires re-entering or clearing the old token; historical records are retained under the original system name.

## Connecting your first system

Start the bundled [Node.js example](examples/service.js) on a local development machine:

```sh
node examples/service.js
```

In another terminal, start Hanami from the same project directory (stop any existing Hanami process first):

```sh
HANAMI_ALLOWED_ORIGINS=http://127.0.0.1:3612 node server/main.js
```

In **System management → Connect system**, enter `http://127.0.0.1:3612/api/hanami/v1/snapshot`, name it and save. The example returns the sample process's memory and uptime. `127.0.0.1` always refers to the machine running the collector. Services written in other languages only need to return JSON following the [Hanami v1 protocol](PROTOCOL.md).

## Lightweight probes and bot services

- **HTTP connectivity** sends a GET and reads only response headers without following redirects. 2xx and 3xx count as normal, 4xx as warning, and 5xx or connection failure as failure. It only checks the response and latency, not page content.
- **TCP port** uses `tcp://host:port`. It opens an IPv4 connection only, closes immediately, and does not verify database login or business state. The TCP origin must be explicitly allowed in `HANAMI_ALLOWED_ORIGINS`. Both probes time out after 8 seconds and do not send a Bearer token.
- **Active push** reports via the [push protocol](PROTOCOL.md#主动推送). Manual polling skips these systems, and pushes are ignored while paused.

When Hanami and the three services are on the same host and local ports are reachable, you can merge the following into the environment file. Keep any existing allowed origins.

```dotenv
HANAMI_ALLOWED_ORIGINS=http://127.0.0.1:8000,http://127.0.0.1:6099,tcp://127.0.0.1:5432
HANAMI_BOT_STACK=1
```

The first enable creates the AI Bot group: QQ Bot, NapCat and PostgreSQL, collected every minute, with the first two pinned at the top. Existing systems with the same name or collection address are left unchanged. Deleted items are not recreated on restart. If the root path returns 404, use the actual reachable health-check URL instead. If Hanami runs in a container, loopback points to the Hanami container itself; add the reachable service address manually instead of exposing the database publicly.

## Docker operations

Read-only by default. Published container TCP ports generate HTTP links; UDP only shows the mapping. The protocol is determined by the service, so databases and other non-web services cannot be opened in the browser. Enter a container name, Compose service name or `project/service` in the system form to add an exact web entry for that row.

Only after selecting a container does it request `GET /api/docker/:id/stats`, `/inspect`, `/logs?tail=200`. CPU is calculated per core and may exceed 100%. Memory first subtracts inactive file cache. Inspection results include only restart count, start time, recent health checks and mount type, target and read/write mode. Logs merge stdout and stderr, support 1–1000 lines and auto-refresh every 5 seconds. A single Docker response is capped at 4 MiB. Logs and health-check output may contain sensitive business information; view them on demand only, and they are not written to snapshots or alerts.

With control enabled, you can start, stop or restart a single container, or restart a Compose project or multi-replica service. Project operations list all targets even while the list is filtered. Only running, unprotected members are restarted. If members change after confirmation, collect again before operating. On partial failure, check the event log; restarts already executed cannot be rolled back.

## Alert push

Set the receiver through deployment environment variables. Without an address, alerts are only recorded as events. It monitors system failures, collection failures, push expiry, container anomalies, and memory/swap thresholds, and records recoveries. Paused systems are not pushed. Cooldowns are tracked separately per system, container or resource metric, and persist across restarts. A notified failure that recovers sends a recovery message. Delivery is asynchronous with a 5-second timeout and does not follow redirects. Failures are logged as events; ongoing anomalies are retried after the cooldown.

For QQ Bots implementing the [OneBot v11 private message API](https://github.com/botuniverse/onebot-11/blob/master/api/public.md), use the actual HTTP API address and recipient QQ number. The ports and numbers below are examples only. The WebUI port 6099 and the message API are separate. When authentication is required, configure `HANAMI_WEBHOOK_TOKEN`. If alerts depend on the bot itself, use an independently available receiver.

```dotenv
HANAMI_WEBHOOK_URL=http://127.0.0.1:3001/send_private_msg
HANAMI_WEBHOOK_TEMPLATE='{"user_id":123456789,"message":"{{text}}","auto_escape":true}'
HANAMI_WEBHOOK_COOLDOWN=900
```

The template must be a JSON object. String values support `{{text}}`, `{{name}}`, `{{kind}}`, `{{status}}`, `{{message}}` and `{{time}}`. For example, a Feishu text bot can use `{"msg_type":"text","content":{"text":"{{text}}"}}`. Only alert summaries are sent, never raw snapshots. Generic webhooks are judged by HTTP 2xx; OneBot private messages additionally check `status` and `retcode`.

## Configuration and access

By default it listens only on a loopback address and trusts local visitors. On a shared machine or for remote access, enable a password. Copy `.env.example` to `.env`, edit it and run `node --env-file=.env server/main.js`, or inject environment variables from a service manager. `npm start` does not load the file automatically.

| Variable | Default and purpose |
| --- | --- |
| `HOST` / `PORT` | `127.0.0.1` / `3000`. Keep loopback listening; use an HTTPS reverse proxy and preserve the Host header. |
| `HANAMI_PASSWORD` | Empty disables app login. When enabled it needs at least 12 characters; a random long password is recommended. Login lasts 12 hours and becomes invalid after restart. |
| `HANAMI_ORIGIN` | Public origin, e.g. `https://ops.example.com`. Set it when using an HTTPS reverse proxy to validate origins correctly and enable Secure cookies. |
| `HANAMI_TRUST_PROXY` | Default `0`. Set to `1` only when the upstream enforces authentication, the backend port is fully isolated, and an HTTPS origin is configured; allows listening on external addresses without an app password. This switch itself does not authenticate. |
| `HANAMI_NAME` | Initial administrator display name, default "管理员" (Administrator). After saving platform settings, the database value is used. |
| `HANAMI_DATA` | Default `./data`; must be writable by the service user. The `files/` subdirectory stores file-transfer content. |
| `HANAMI_FILE_LIMIT` / `HANAMI_FILES_LIMIT` | Single-file and total transfer quotas, default 1 GiB and 10 GiB in bytes. Exceeding them returns 413 or 507 on upload. |
| `HANAMI_REQUEST_TIMEOUT` | Timeout for receiving the complete request, default 300000 ms, to allow slow-network uploads. |
| `HANAMI_SOCKET` | Default `/var/run/docker.sock`. Rootless Docker can point to its actual local socket path. |
| `HANAMI_DOCKER_CONTROL` | Default `0`. Must be `1` to start/stop/restart containers; operations require double confirmation. |
| `HANAMI_DOCKER_PROTECTED` | Comma-separated container names or Compose service name prefixes, e.g. `postgres,hanami`. Matches cannot be stopped or restarted; group operations skip them automatically. No extra protection when unset. |
| `HANAMI_BOT_STACK` | Default `0`. Set to `1` to onboard the three local services once as described above. |
| `HANAMI_ALLOWED_ORIGINS` | Extra allowed origins for intranet, HTTP and non-standard ports, matched exactly by protocol, host and port, comma-separated. Does not affect the default allowed public HTTPS 443. |
| `HANAMI_REPORT_TOKEN` | Optional independent read-only token allowing another Hanami collector to collect this host's summary; see the protocol document. |
| `HANAMI_PUSH_TOKEN` | Allows business systems to push snapshots actively. |
| `HANAMI_API_TOKEN` | Read-only operations token. Use `X-Hanami: 1` and `Authorization: Bearer <token>` to read `GET /api/state`, `/api/records` and `/api/export`. Includes system addresses, messages and events, protected as administrative data. No container-detail permission. |
| `HANAMI_WEBHOOK_URL` / `HANAMI_WEBHOOK_TOKEN` | Optional JSON POST URL and separate Bearer credential. Use a trusted local or HTTPS receiver. |
| `HANAMI_WEBHOOK_TEMPLATE` / `HANAMI_WEBHOOK_COOLDOWN` | Default template `{"text":"{{text}}"}`; cooldown default 900 seconds, adjustable 1–86400. |
| `HANAMI_MEMORY_THRESHOLD` / `HANAMI_SWAP_THRESHOLD` | Default 90 and 80, integer percentages from 1 to 100. |

REPORT, PUSH and API tokens each use 24–256 visible ASCII characters and must not reuse the administrator password. Read-only tokens do not replace the panel password or proxy authentication.

Do not expose an unauthenticated port directly to the internet. External listening requires a password, or exclusive access through an authenticated HTTPS proxy. The reverse proxy should terminate TLS, rate-limit requests and reject unauthorized users. Run a single process with one instance per data directory.

## Persistent Linux deployment

1. Place the built project in `/opt/hanami`, containing at least `server/`, `dist/` and `package.json`. Make files readable by the service user; the program directory should not be writable by it.
2. Create a dedicated system user and group `hanami`. Copy `.env.example` to `/etc/hanami.env`, make it readable only by the administrator, and set `HANAMI_DATA=/var/lib/hanami`, the password and the real external origin.
3. Check that `ExecStart` in the [systemd unit](deploy/hanami.service) points to the actual Node 24 path. Install it to `/etc/systemd/system/hanami.service`, run `systemctl daemon-reload` and `systemctl enable --now hanami`. View logs with `journalctl -u hanami`.
4. To monitor Docker, provide a least-privilege local socket proxy to the service. Basic monitoring uses GET for version and container lists. Details fetch container `stats`, `json` and `logs` on demand; control operations need POST. Granting direct access to the full Docker socket may be equivalent to host administrator rights, even if the UI only displays read-only content.

## Metrics and retention

- Host resources are sampled every 5 seconds. On Linux it prefers cgroup v2 CPU quotas and memory working set, subtracting `inactive_file` from memory. Disk reports the filesystem of the current working directory; network reports non-loopback transmit/receive rates from `/proc/net/dev`. Load average and uptime use OS definitions. When deployed in a container, only container-visible data may be available.
- Linux swap comes from `/proc/meminfo`; the curve is omitted when swap is disabled or unreadable. Disk throughput comes from recognizable whole-disk devices in `/proc/diskstats`, computed from adjacent sample deltas in bytes per second without double-counting partitions. This differs from the filesystem capacity shown for the project.
- The Node page shows this service's version, memory, V8 details and more. On Linux it also lists Node processes owned by the same UID that it can read, up to 100. Process command lines and environment variables are not read. Docker `unhealthy`, `restarting`, `dead` and `exited` states generate alerts, including manually stopped or normally exited one-shot tasks.
- Resource curves retain 24 hours; long ranges average by time bucket. Built-in systems collect once a minute by default. External systems can choose 15 seconds, 30 seconds, 1 minute, 5 minutes, 15 minutes or 1 hour, with up to 50 systems including built-in probes. Timing starts after the previous collection finishes; concurrent requests for the same system are merged.
- Normal rate is the proportion of `ok` in recent samples. Today's collection summary uses the browser's local day boundary over retained records, including failed attempts. Collection records and raw snapshots are kept forever, never auto-deleted by days, count or size. The old retention-days setting is migrated to `forever` at startup. Clearing system history or deleting a system still deletes the corresponding samples. Check disk usage regularly and export full archives. Resource curves keep 24 hours; the event log keeps the latest 1,000 entries.
- For backup, stop the process first and copy the whole `HANAMI_DATA` directory, including the database and `credentials.key`. Access tokens use AES-256-GCM; snapshot bodies are not encrypted. Restrict access to backups and the original directory. Restore with the same version and matching key, and never commit the data directory to the repository.

## Verification

```sh
npm ci
npm run build
npm test
CHROMIUM=/usr/bin/chromium npm run test:browser
```

Tests use an independent database, protocol samples and a mock Docker socket in a temporary directory. Browser tests require Chromium installed locally. Regenerate the landscape source with `node scripts/landscape.mjs > spring.svg`; the page uses the compressed `public/spring.webp`.
