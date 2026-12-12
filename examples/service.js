import http from 'node:http'
const token = process.env.SAMPLE_TOKEN
http
  .createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== '/api/hanami/v1/snapshot') {
      res.writeHead(404).end()
      return
    }
    if (token && req.headers.authorization !== 'Bearer ' + token) {
      res.writeHead(401).end()
      return
    }
    const { rss, heapUsed } = process.memoryUsage()
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(
      JSON.stringify({
        version: 1,
        status: 'ok',
        message: '采集接口正常',
        metrics: { uptime: Math.round(process.uptime()), rss, heapUsed },
        data: { node: process.version, platform: process.platform },
      }),
    )
  })
  .listen(3612, '127.0.0.1', () => console.log('http://127.0.0.1:3612/api/hanami/v1/snapshot'))
