import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { app, listen } from './fixtures.js'
import { mockDocker } from './docker.js'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'

const executablePath =
  process.env.CHROMIUM ||
  [
    '/usr/bin/chromium',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].find((p) => existsSync(p))

async function addSource(p, data) {
  const response = await p.request.post(new URL('/api/systems', p.url()).href, {
    headers: { 'X-Hanami': '1' },
    data: { interval: 60, ...data },
  })
  assert.ok(response.ok(), String(response.status()))
  await p.reload()
}
test(
  'light probes, service links, batch actions, Docker drawer, command menu and settings',
  { timeout: 60000 },
  async (t) => {
    const service = await listen(t, (_, res) => res.end('hello'))
    const { socket, calls } = await mockDocker(t)
    const url = await app(t, {
      HANAMI_ALLOWED_ORIGINS: service,
      HANAMI_SOCKET: socket,
      HANAMI_DOCKER_CONTROL: '1',
      HANAMI_DOCKER_PROTECTED: 'postgres',
    })
    const browser = await chromium.launch({ executablePath })
    t.after(() => browser.close())
    const p = await browser.newPage({ viewport: { width: 1360, height: 930 }, reducedMotion: 'reduce' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(4500)
    const button = (name, root = p) => root.getByRole('button', { name, exact: true })
    const pick = async (label, optionLabel) => {
      await p.locator(`button.rui-select__trigger[aria-label="${label}"]`).click()
      await p.locator('.rui-select-popper').getByRole('option', { name: optionLabel, exact: true }).click()
    }
    const nav = (name) => p.locator('nav').getByText(name, { exact: true }).click()
    const modal = p.locator('dialog')
    const screenshot = async (name) => {
      if (process.env.HANAMI_TEST_SCREENSHOTS) await p.screenshot({ path: 'test-results/' + name + '.png' })
    }
    await p.goto(url)
    await nav('采集管理')
    assert.equal(await p.getByText(/^(接入系统|接入协议)$/).count(), 0)
    await addSource(p, {
      kind: 'http',
      name: 'QQ Bot',
      url: service,
      entryUrl: 'http://{host}:8000/dashboard',
      pinned: true,
      group: 'AI Bot',
      container: 'bot-stack/bot',
      tags: ['WEB', '主机'],
    })
    await nav('运行概览')
    assert.equal(await p.locator('.shortcuts,.status-panel button').count(), 0)
    const entry = 'http://127.0.0.1:8000/dashboard'
    await screenshot('overview')
    await nav('系统管理')
    await screenshot('systems')
    await p.waitForFunction(() => document.querySelector('img[src="/icons/qq.ico"]')?.naturalWidth > 0)
    await pick('按分组筛选', 'AI Bot')
    const card = p.locator('.system')
    assert.equal(await card.count(), 1)
    assert.equal(await card.getByRole('link', { name: '打开系统' }).getAttribute('href'), entry)
    await button('系统详情', card).click()
    assert.equal(await modal.getByRole('link', { name: '打开系统' }).getAttribute('href'), entry)
    await button('关闭').click()
    await nav('采集管理')
    await pick('按分组筛选', 'AI Bot')
    await p.getByLabel(/全选当前/).check()
    await button('批量暂停').click()
    await button('确认').click()
    await card.getByText('已暂停').waitFor()
    await p.getByLabel('选择 QQ Bot').check()
    await button('批量恢复').click()
    await button('确认').click()
    await card.getByText('正常', { exact: true }).waitFor()
    await p.keyboard.press('Control+k')
    const search = modal.getByRole('combobox')
    await search.waitFor()
    await p.keyboard.type('btsckbt1')
    await modal.getByText('bot-stack-bot-1', { exact: true }).waitFor()
    await search.press('Enter')
    await modal.getByText('150%').waitFor()
    await modal.getByText(/worker ERROR/).waitFor()
    await p.getByLabel('过滤日志').fill('error')
    const log = modal.getByLabel('只读日志')
    assert.equal(await log.textContent(), 'worker ERROR')
    await p.getByLabel('每 5 秒刷新').check()
    await p.waitForResponse((response) => response.url().endsWith('/logs?tail=200'), { timeout: 8000 })
    assert.equal(await log.textContent(), 'worker ERROR')
    await screenshot('drawer')
    await p.keyboard.press('Escape')
    await nav('本机监控')
    await p.locator('.tabs').getByText('Docker').click()
    const project = p.locator('.compose')
    await project.getByText('bot-stack', { exact: true }).waitFor()
    const row = project.locator('tbody tr').first()
    assert.equal(
      await row.getByRole('link', { name: /8000→/ }).getAttribute('href'),
      'http://127.0.0.1:8000/',
    )
    assert.equal(await row.getByRole('link', { name: /1800→/ }).count(), 0)
    assert.equal(await row.getByRole('link', { name: 'QQ Bot' }).getAttribute('href'), entry)
    const pg = project.locator('tbody tr').filter({ hasText: 'postgres' })
    await pg.getByText('受保护').waitFor()
    assert.equal(await button('重启', pg).count(), 0)
    await screenshot('docker')
    await p.setViewportSize({ width: 360, height: 840 })
    await screenshot('docker-mobile')
    await row.locator('.container-name').click()
    await modal.getByText('150%').waitFor()
    await screenshot('drawer-mobile')
    assert.ok(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth))
    await p.keyboard.press('Escape')
    await button('重启项目').click()
    await modal.getByText(/跳过 2 个/).waitFor()
    await button('确认').click()
    await modal.waitFor({ state: 'hidden' })
    assert.equal(calls.filter((c) => c.startsWith('POST')).length, 1)
    for (const page of ['host/docker', 'systems', 'overview', 'settings']) {
      await p.goto(url + '/#' + page)
      await p.waitForTimeout(120)
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), page)
      if (page === 'systems') await screenshot('systems-mobile')
    }
    await button('检测外部访问安全').click()
    await p.getByText(/未设置管理密码/).waitFor()
    const [download] = await Promise.all([p.waitForEvent('download'), button('导出配置（不含密钥）').click()])
    const config = JSON.parse(await fs.readFile(await download.path(), 'utf8'))
    assert.equal(config.systems.find((s) => s.kind === 'http').group, 'AI Bot')
    assert.deepEqual(errors, [])
  },
)

test(
  'administrator flow from sign-in to system onboarding, history, settings and removal',
  { timeout: 60000 },
  async (t) => {
    const service = await listen(t, (req, res) => {
      if (req.headers.authorization !== 'Bearer test-token') return res.writeHead(401).end()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          version: 1,
          status: 'degraded',
          message: '队列等待',
          metrics: { queue: 30, custom_metric_01: 7 },
          data: { version: '1.0' },
        }),
      )
    })
    const password = 'hanami-test-password'
    const url = await app(t, { HANAMI_PASSWORD: password, HANAMI_ALLOWED_ORIGINS: service })
    const browser = await chromium.launch({ executablePath })
    t.after(() => browser.close())
    const p = await browser.newPage({ viewport: { width: 1350, height: 920 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(4500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const button = (name, root = p) => root.getByRole('button', { name, exact: true })
    const pick = async (label, optionLabel) => {
      await p.locator(`button.rui-select__trigger[aria-label="${label}"]`).click()
      await p.locator('.rui-select-popper').getByRole('option', { name: optionLabel, exact: true }).click()
    }
    const nav = (name) => p.locator('nav').getByText(name, { exact: true }).click()
    const modal = p.locator('dialog')
    const enter = async (name, value) => {
      await p.getByLabel(name).fill(value)
    }
    await p.goto(url)
    await enter('管理密码', password)
    await button('登录').click()
    await p.locator('.panorama').waitFor()
    assert.equal(await p.locator('.petals').isVisible(), false)
    await nav('采集管理')
    await addSource(p, { kind: 'remote', name: '任务队列', url: service + '/snapshot', token: 'test-token' })
    await nav('事件日志')
    await enter('搜索事件', '任务队列')
    await p.locator('.event').filter({ hasText: '首次 → 告警' }).getByText('查看快照').click()
    await modal.getByText('队列等待', { exact: true }).first().waitFor()
    await button('关闭').click()
    await nav('系统管理')
    const card = p.locator('.system').filter({ hasText: '任务队列' })
    await card.getByText('告警').waitFor()
    await button('系统详情', card).click()
    await modal.getByText('队列等待', { exact: true }).waitFor()
    await pick('监控指标', '队列长度（queue）')
    await modal.locator('.metric-chart').getByText('30', { exact: true }).waitFor()
    await modal.locator('summary').click()
    assert.match(await modal.locator('pre').innerText(), /queue/)
    await button('关闭').click()
    await button('任务队列 更多', card).click()
    await button('采集管理', p.getByRole('menu')).click()
    await p.getByText('查看全部系统').waitFor()
    await button('编辑系统', card).click()
    await enter('系统名称', '队列服务')
    await pick('定时采集周期', '每 15 秒')
    await button('保存配置').click()
    const changed = p.locator('.system').filter({ hasText: '队列服务' })
    await changed.getByText('15 秒').waitFor()
    await button('暂停定时采集', changed).click()
    await button('确认').click()
    await changed.getByText('已暂停').waitFor()
    await button('立即采集', changed).click()
    await changed.getByText('最近 3 次').waitFor()
    await button('恢复定时采集', changed).click()
    await button('确认').click()
    await changed.getByText('最近 4 次').waitFor()
    await button('系统详情', changed).click()
    await button('采集历史').click()
    await p.locator('.records tbody tr').first().waitFor()
    assert.equal(await p.locator('.records tbody tr').count(), 4)
    await p.locator('.record-stats').getByText('4 条', { exact: true }).first().waitFor()
    await p.locator('.record-reading').filter({ hasText: '队列等待' }).first().waitFor()
    await pick('采集时间范围', '近 1 小时')
    await enter('搜索采集记录', '没有这条记录')
    await p.getByText('暂无匹配的采集记录').waitFor()
    await enter('搜索采集记录', '队列等待')
    await pick('采集方式', '手动采集')
    await p.locator('.panel-foot').getByText('共 1 条记录').waitFor()
    const [download] = await Promise.all([p.waitForEvent('download'), button('导出摘要').click()])
    const items = JSON.parse(await fs.readFile(await download.path(), 'utf8'))
    assert.equal(items.length, 1)
    assert.equal(items[0].name, '队列服务')
    await button('查看详情').click()
    await modal.getByText('采集详情').waitFor()
    await modal.getByText('队列长度（queue）', { exact: true }).waitFor()
    await modal.getByText('custom_metric_01', { exact: true }).waitFor()
    await p.keyboard.press('Escape')
    await nav('本机监控')
    await p.locator('.tabs').getByText('Node.js').click()
    await p.getByText('常驻内存（RSS）').waitFor()
    await p.locator('.tabs').getByText('Docker').click()
    await p.getByText(/无法连接 Docker/).waitFor()
    await nav('平台设置')
    const settings = p.locator('.settings')
    await settings.locator('.storage-summary').waitFor()
    const retention = p.getByLabel('采集记录保留时间')
    assert.equal(await retention.inputValue(), '永久保留')
    assert.equal(await retention.isEditable(), false)
    const [archive] = await Promise.all([p.waitForEvent('download'), button('导出全量归档').click()])
    assert.ok(JSON.parse(await fs.readFile(await archive.path(), 'utf8')).samples.length > 0)
    for (const width of [390, 1440]) {
      await p.setViewportSize({ width, height: 900 })
      await p.waitForTimeout(180)
      const [workspace, display, access, storage] = await settings
        .locator(':scope > section')
        .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect()))
      assert.equal(workspace.top === display.top, width === 1440)
      assert.equal(access.width, storage.width)
      assert.equal(access.left, workspace.left)
      if (width === 1440) {
        const [input, select] = await settings
          .locator('.workspace-fields input')
          .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect()))
        assert.equal(input.top, select.top)
        assert.equal(input.height, select.height)
      }
      if (process.env.HANAMI_TEST_SCREENSHOTS) {
        await p.locator('.toast').waitFor({ state: 'hidden' })
        await p.mouse.move(0, 0)
        await p.screenshot({
          path: 'test-results/settings-' + width + '.png',
          clip: {
            x: workspace.x,
            y: workspace.y,
            width: access.width,
            height: Math.ceil(access.bottom - workspace.y),
          },
        })
      }
    }
    await enter('管理员显示名称', '管理员 B')
    await button('保存设置').click()
    await p.locator('.profile').getByText('管理员 B').waitFor()
    await button('切换主题').click()
    await nav('采集管理')
    await button('编辑系统', changed).click()
    await button('删除系统').click()
    await button('确认').click()
    await changed.waitFor({ state: 'detached' })
    await nav('运行概览')
    await p.reload()
    await p
      .locator('.greeting')
      .getByText(/管理员 B/)
      .waitFor()
    assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark')
    for (const width of [320, 390, 768, 820, 960, 961, 1024, 1440]) {
      await p.setViewportSize({ width, height: 860 })
      const mobile = width <= 960
      await p.locator(mobile ? '.mobile-tabbar' : 'aside').waitFor()
      assert.equal(await p.locator('aside').count(), mobile ? 0 : 1)
      assert.equal(await p.locator('.mobile-tabbar a').count(), mobile ? 5 : 0)
      assert.equal(await button('管理员菜单').count(), mobile ? 1 : 0)
      assert.equal(await button('展开导航').count(), 0)
      if (mobile) {
        await button('管理员菜单').click()
        const menu = p.getByRole('menu')
        await menu.waitFor()
        await menu.evaluate(async (el) => Promise.all(el.getAnimations().map((a) => a.finished)))
        const rect = await menu.boundingBox()
        assert.ok(rect.y >= 48 && rect.x > 0 && rect.x + rect.width <= width, JSON.stringify({ width, rect }))
        assert.equal(await button('管理员菜单').getAttribute('aria-expanded'), 'true')
        assert.equal(await menu.locator('button').count(), 5)
        await button('采集管理', menu).click()
        await p.waitForURL('**/#collection')
        await button('采集全部').waitFor()
        await button('管理员菜单').click()
        await button('事件日志', menu).click()
        await p.waitForURL('**/#events')
        await button('管理员菜单').click()
        await button('平台设置', menu).click()
        await p.waitForURL('**/#settings')
        await menu.waitFor({ state: 'detached' })
        assert.equal(await button('退出登录').count(), 0)
        await p.locator('.mobile-tabbar a').first().click()
        await p.waitForURL('**/#overview')
      }
      for (const page of [
        'overview',
        'apps',
        'systems',
        'records',
        'host',
        'collection',
        'events',
        'settings',
      ]) {
        await p.goto(url + '/#' + page)
        await p.waitForTimeout(80)
        if (page === 'records' && width <= 390) {
          await p.locator('.history-rows tbody .col-check label').first().click()
          await p.locator('.selection-tools').waitFor()
          await p.locator('.history-rows').waitFor()
          assert.ok(
            await p.locator('.history-rows tr').evaluateAll((rows) =>
              rows.every((row) => {
                if (!row.querySelector('td')) return true
                const cells = [...row.querySelectorAll('td')]
                  .map((td) => td.getBoundingClientRect())
                  .filter((c) => c.width > 0)
                return cells.every((c, i) =>
                  cells
                    .slice(i + 1)
                    .every((d) => d.x >= c.right || d.right <= c.x || d.y >= c.bottom || d.bottom <= c.y),
                )
              }),
            ),
            'history cell overlap at ' + width,
          )
        }
        if (mobile && (page === 'settings' || page === 'host' || (page === 'records' && width <= 390))) {
          const selector =
            page === 'settings'
              ? '.storage-panel .mobile-trio'
              : page === 'host'
                ? '.tabs.mobile-trio'
                : '.selection-tools'
          const buttons = p.locator(selector + ' > button')
          await buttons.first().waitFor()
          const sizes = await buttons.evaluateAll((els) =>
            els.map((el) => ({
              top: el.getBoundingClientRect().top,
              width: el.clientWidth,
              content: el.scrollWidth,
            })),
          )
          assert.equal(sizes.length, 3)
          assert.ok(
            sizes.every(
              (r) =>
                r.top === sizes[0].top && r.content <= r.width && Math.abs(r.width - sizes[0].width) <= 1,
            ),
            JSON.stringify({ page, width, sizes }),
          )
        }
        if (page === 'systems') {
          const [input, group, status] = await Promise.all(
            ['input', '[aria-label="按分组筛选"]', '[aria-label="按状态筛选"]'].map((sel) =>
              p.locator('.system-filters ' + sel).boundingBox(),
            ),
          )
          assert.ok(Math.abs(group.y - status.y) < 1)
          assert.ok(
            width <= 760 ? input.y + input.height <= group.y : Math.abs(input.y - group.y) < 1,
            JSON.stringify({ width, input, group }),
          )
        }
        if (page !== 'collection')
          assert.equal(
            await p
              .locator('main')
              .getByText(/^(立即采集|采集配置|接入系统|采集全部|接入新项目)$/)
              .count(),
            0,
          )
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          page + ' width ' + width,
        )
      }
    }
    await button('退出登录').click()
    await button('登录').waitFor()
    await p.setViewportSize({ width: 390, height: 844 })
    await enter('管理密码', password)
    await button('登录').click()
    await button('管理员菜单').click()
    await button('退出登录', p.getByRole('menu')).click()
    await button('登录').waitFor()
    await p.reload()
    await button('登录').waitFor()
    assert.deepEqual(errors, [])
  },
)

test(
  'resource trend supports mouse hover and touch hold, drag, release and short tap',
  { timeout: 25000 },
  async (t) => {
    const url = await app(t, {})
    const browser = await chromium.launch({ executablePath })
    t.after(() => browser.close())
    const p = await browser.newPage({
      viewport: { width: 390, height: 840 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(4500)
    await p.route('**/api/state?*', async (r) => {
      const res = await r.fetch()
      const state = await res.json()
      state.points = [0, 1, 2, 3, 4].map((i) => ({
        time: Date.now() - (4 - i) * 5000,
        cpu: i + 1,
        mem: 42,
        swap: 10,
      }))
      await r.fulfill({ response: res, json: state })
    })
    await p.goto(url)
    const plot = p.locator('.trend .plot')
    await plot.waitFor()
    await plot.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await p.waitForTimeout(350)
    const rect = await plot.boundingBox()
    const cdp = await p.context().newCDPSession(p)
    const touch = (type, x) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: rect.x + x * rect.width, y: rect.y + rect.height / 2 }],
      })
    const tip = p.locator('.plot .tip')
    await touch('touchStart', 0.2)
    await p.waitForTimeout(100)
    assert.equal(await tip.count(), 0)
    await touch('touchEnd')
    await p.waitForTimeout(380)
    assert.equal(await tip.count(), 0)
    await touch('touchStart', 0.2)
    await tip.waitFor()
    const before = await tip.innerText()
    assert.match(before, /CPU/)
    await touch('touchMove', 0.8)
    await p.waitForTimeout(120)
    assert.notEqual(await tip.innerText(), before)
    await touch('touchEnd')
    await tip.waitFor({ state: 'detached' })
    await plot.hover()
    await tip.waitFor()
    await p.mouse.move(1, 1)
    await tip.waitFor({ state: 'detached' })
  },
)

test(
  'combined React dashboards, sample range, mobile layout and native controls',
  { timeout: 30000 },
  async (t) => {
    const token = 'dashboard-test-'.repeat(3)
    const url = await app(t, { HANAMI_PUSH_TOKEN: token })
    const browser = await chromium.launch({ executablePath })
    t.after(() => browser.close())
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(5000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const button = (name) => p.getByRole('button', { name, exact: true })
    const urls = []
    p.on('request', (r) => {
      if (r.url().includes('/history?limit=')) urls.push(r.url())
    })
    for (const id of ['traffic-ledger', 'ai-bot']) {
      const bot = id === 'ai-bot'
      const name = bot ? '双子座星猫 AI Bot' : '本机 Clash 代理流量'
      for (let i = 1; i <= 3; i++) {
        const res = await p.request.post(url + '/api/hanami/v1/push', {
          headers: { Authorization: 'Bearer ' + token },
          data: {
            version: 1,
            id,
            name,
            status: 'ok',
            metrics: bot
              ? { bot_today_tokens: i * 1000, bot_today_requests: i }
              : { proxy_today_mb: i, proxy_down_rate_bps: 2048 * i },
            data: bot
              ? { models: [{ model: 'demo', totalTokens: i * 1000 }] }
              : { topHosts: [{ host: 'example.org', total: 1000 }], proxies: [{ name: 'demo', down: 1000 }] },
          },
        })
        assert.ok(res.ok())
      }
      const res = await p.request.put(url + '/api/systems/' + id, {
        headers: { 'X-Hanami': '1' },
        data: { kind: 'push', name, interval: 60, entryUrl: bot ? 'http://{host}:8000/' : url + '/traffic/' },
      })
      assert.ok(res.ok(), String(res.status()))
    }
    await p.goto(url + '/#apps')
    await p.getByText('模型调用分布与明细').waitFor()
    await p.getByText('热门代理域名').waitFor()
    await p.getByText('代理流量趋势分析').waitFor()
    await p.getByText('AI Bot 运行趋势').waitFor()
    await p.getByText('今日 Token 消耗', { exact: true }).first().waitFor()
    assert.doesNotMatch(await p.locator('main').innerText(), /词元/)
    await button('看板趋势采样范围').click()
    await p.getByRole('option', { name: '近 240 次采样' }).click()
    await p.waitForTimeout(180)
    assert.equal(urls.filter((u) => u.endsWith('limit=240')).length, 2)
    await button('单独查看 双子座星猫 AI Bot').click()
    assert.equal(await p.locator('.service-board').count(), 1)
    await button('恢复同屏 双子座星猫 AI Bot').click()
    for (const width of [1440, 1180, 961, 390, 320]) {
      await p.setViewportSize({ width, height: 840 })
      await p.waitForTimeout(160)
      const rects = await p
        .locator('.service-board')
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
      assert.equal(rects.length, 2)
      assert.equal(rects[0] === rects[1], width > 1140)
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'page width ' + width,
      )
      if (process.env.HANAMI_TEST_SCREENSHOTS)
        await p.screenshot({ path: 'test-results/board-' + width + '.png' })
    }
    await mockBoards(p)
    p.on('pageerror', (e) => console.log('browser error', e.message, e.stack?.slice(0, 180)))
    await button('Clash').click()
    await p.locator('.ts-main').waitFor()
    await p.waitForTimeout(250)
    await button('流量台账').click()
    await p.getByPlaceholder('搜索域名 / 进程 / 节点').waitFor()
    await button('AI Bot').click()
    await p.locator('.bot-body').waitFor()
    await p.waitForTimeout(300)
    assert.equal(await p.locator('iframe').count(), 0)
    if (process.env.HANAMI_TEST_SCREENSHOTS) await p.screenshot({ path: 'test-results/bot.png' })
    await button('切换主模型').waitFor()
    for (const width of [1440, 960, 390, 320]) {
      await p.setViewportSize({ width, height: 840 })
      const bar = p.locator('.bot-toolbar')
      assert.ok(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth))
      const tops = await bar
        .locator('.bot-actions button')
        .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top))
      assert.equal(new Set(tops).size, 1)
      if (process.env.HANAMI_TEST_SCREENSHOTS)
        await bar.screenshot({ path: 'test-results/tools-' + width + '.png' })
    }
    await button('切换主模型').click()
    await p.getByRole('option', { name: 'demo', exact: true }).waitFor()
    await p.keyboard.press('Escape')
    await button('AI Bot 功能').click()
    await p.getByRole('option', { name: '定时任务调度' }).click()
    await p.locator('.bot-body').waitFor()
    await p.waitForTimeout(100)
    await button('管理员菜单').click()
    await button('English').click()
    await button('AI Bot features').waitFor()
    assert.equal(new URL(p.url()).hash, '#apps/bot')
    const tabs = p.locator('.rui-select-popper [role=option]')
    await button('AI Bot features').click()
    assert.equal(await tabs.count(), 15)
    await p.keyboard.press('Escape')
    for (let i = 0; i < 15; i++) {
      await button('AI Bot features').click()
      await tabs.nth(i).click()
      await p.waitForTimeout(120)
      if (process.env.HANAMI_TEST_SCREENSHOTS) await p.screenshot({ path: 'test-results/tab-' + i + '.png' })
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'wide tab ' + i)
    }
    await button('Clash').click()
    for (const name of ['Overview', 'Rankings', 'Traffic ledger', 'Email & budgets']) {
      await p.locator('.ts-main').getByRole('button', { name, exact: true }).click()
      await p.waitForTimeout(110)
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'wide traffic ' + name,
      )
    }
    await p.locator('.ts-main').waitFor()
    await button('Account menu').click()
    await button('简体中文').click()
    await button('服务导航').click()
    await p.locator('.app-launchpad').waitFor()
    assert.deepEqual(errors, [])
  },
)

test('language defaults to Chinese and persists across desktop and mobile', async (t) => {
  const url = await app(t, {})
  const browser = await chromium.launch({ executablePath })
  t.after(() => browser.close())
  const p = await browser.newPage({ viewport: { width: 1440, height: 880 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(4500)
  const button = (name) => p.getByRole('button', { name, exact: true })
  await p.goto(url + '/#overview')
  await p.getByText('CPU 使用率', { exact: true }).first().waitFor()
  assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN')
  await p.goto(url + '/#host/node')
  await p.getByText('常驻内存（RSS）').waitFor()
  await button('English').click()
  await p.getByText('Resident memory (RSS)').waitFor()
  assert.equal(new URL(p.url()).hash, '#host/node')
  await p.goto(url + '/#overview')
  await p.getByText('CPU usage', { exact: true }).first().waitFor()
  assert.equal(await p.locator('html').getAttribute('lang'), 'en')
  await p.reload()
  await button('简体中文').waitFor()
  for (const width of [1440, 390, 320]) {
    await p.setViewportSize({ width, height: 840 })
    for (const page of [
      'overview',
      'systems',
      'collection',
      'host',
      'records',
      'events',
      'settings',
      'apps',
    ]) {
      await p.goto(url + '/#' + page)
      await p.waitForTimeout(180)
      const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)
      assert.ok(!wide, page + ' width ' + width)
      if (process.env.HANAMI_TEST_SCREENSHOTS && width === 320)
        await p.screenshot({ path: 'test-results/en-' + page + '.png' })
    }
  }
  await button('Account menu').click()
  await button('简体中文').click()
  await button('管理员菜单').waitFor()
  assert.equal(new URL(p.url()).hash, '#apps')
  assert.equal(await p.locator('html').getAttribute('lang'), 'zh-CN')
})

async function mockBoards(p) {
  await p.route('**/api/boards/**', (r) => {
    const path = new URL(r.request().url()).pathname
    const body = path.endsWith('/reports')
      ? { targets: [], dailyEnabled: true, weeklyEnabled: true, hour: 21, minute: 0, weeklyDay: 2 }
      : path.endsWith('/budget')
        ? { config: { dayLimitGb: 10, monthLimitGb: 100, warnPct: 80 } }
        : path.endsWith('/metrics')
          ? { llm: { by_model: {}, by_scope: {} }, embedding: {} }
          : path.endsWith('/data')
            ? {
                online: true,
                node: 'Hong Kong · Premium 01 / Very long node name',
                kpi: {
                  todayTotal: 12345678901,
                  monthUsed: 234567890123,
                  activeConns: 12345,
                  downRate: 987654321,
                  upRate: 456789,
                },
                days: Array.from({ length: 7 }, (_, i) => ({
                  day: '2026-12-0' + (i + 1),
                  total: 10000000 * (i + 1),
                })),
                proxies: [{ name: 'Hong Kong · Premium 01 / Very long node name', down: 12345678901 }],
                topHosts: [{ host: 'example.org', down: 4321, up: 123 }],
                topProcs: [],
              }
            : path.endsWith('/records')
              ? { rows: [], total: 0 }
              : path.endsWith('/providers')
                ? {
                    active_provider_id: 'demo',
                    providers: [
                      {
                        id: 'demo',
                        name: 'Demo provider',
                        primary_model: 'deepseek-v4.1-flash-1017',
                        models: ['deepseek-v4.1-flash-1017', 'demo'],
                      },
                    ],
                  }
                : path.endsWith('/overview')
                  ? { hardware: {}, counts: {}, bot: {}, groups: [] }
                  : {}
    return r.fulfill({ json: body })
  })
}

test('bilingual boards keep controls readable on narrow screens', { timeout: 60000 }, async (t) => {
  const url = await app(t, {})
  const browser = await chromium.launch({ executablePath })
  t.after(() => browser.close())
  const widths = process.env.HANAMI_BOARD_WIDTHS?.split(',').map(Number) || [320, 390]
  for (const lang of ['zh-CN', 'en']) {
    const p = await browser.newPage({
      viewport: { width: 320, height: 880 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(4000)
    await p.addInitScript((l) => localStorage.setItem('hanami.language', l), lang)
    await mockBoards(p)
    const inspect = async (id) => {
      await p.waitForTimeout(110)
      const issues = await p.evaluate(() => {
        const found = []
        const root = document.querySelector('.ts-main,.bot-body')
        if (!root || document.documentElement.scrollWidth > innerWidth) found.push('page width')
        const controls = [
          ...document.querySelectorAll(
            '.ts-main button,.bot-body button,.bot-toolbar button,.ts-muted,.bot-body h2,.bot-body h3,.bot-body .rui-statistic__row,.bot-section .rui-select__value,.bot-body .rui-badge',
          ),
        ]
        for (const el of controls) {
          if (!el.clientWidth || !el.textContent?.trim() || el.closest('table,pre,[hidden]')) continue
          if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 3)
            found.push([
              el.tagName,
              el.className.toString().slice(0, 32),
              el.scrollWidth - el.clientWidth,
              el.scrollHeight - el.clientHeight,
            ])
        }
        for (const group of document.querySelectorAll(
          '.bot-actions,.ts-send,.console-nav,.stats-actions,.rui-tabs,.bot-tools',
        )) {
          const rects = [...group.children].map((n) => n.getBoundingClientRect()).filter((r) => r.width)
          for (let i = 0; i < rects.length; i++)
            for (const b of rects.slice(i + 1)) {
              const a = rects[i]
              if (
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
              )
                found.push('overlap ' + group.className)
            }
        }
        return found
      })
      if (lang === 'en')
        assert.doesNotMatch(await p.locator('.ts-main,.bot-body').first().innerText(), /[\u4e00-\u9fff]/)
      const key = lang + '-' + p.viewportSize().width + '-' + id
      if (issues.length) console.log(key, JSON.stringify(issues.slice(0, 4)))
      if (process.env.HANAMI_TEST_SCREENSHOTS) {
        await p.mouse.move(0, 0)
        await p.screenshot({ path: 'test-results/board-' + key + '.png' })
        if (process.env.HANAMI_TEXT_AUDIT)
          await fs.writeFile(
            'test-results/text-' + key + '.txt',
            await p.locator('.ts-main,.bot-body').first().innerText(),
          )
      }
      errors.push(...issues.map((x) => key + JSON.stringify(x)))
    }
    for (const width of widths) {
      await p.setViewportSize({ width, height: 880 })
      await p.goto(url + '/#apps/traffic')
      const nav = p.locator('.ts-main .console-nav button')
      await p.locator('.ts-grid-4').waitFor()
      assert.equal(await nav.count(), 4)
      for (let i = 0; i < 4; i++) {
        await nav.nth(i).click()
        await inspect('clash' + i)
      }
      await p.getByRole('button', { name: 'AI Bot', exact: true }).click()
      await p.locator('.bot-body').waitFor()
      const select = p.locator('.bot-section button')
      for (let i = 0; i < 15; i++) {
        await select.click()
        const tabs = p.locator('.rui-select-popper [role=option]')
        assert.equal(await tabs.count(), 15)
        await tabs.nth(i).click()
        await inspect('bot' + i)
      }
      const sections = p.locator('.bot-config-tabs button')
      assert.equal(await sections.count(), 6)
      for (let i = 0; i < 6; i++) {
        await sections.nth(i).click()
        const table = p.locator('.bot-config-table').first()
        await table.waitFor()
        await table.evaluate((el) => el.scrollIntoView({ block: 'center' }))
        await inspect('config' + i)
        assert.ok(
          await table.evaluate((el) => el.scrollWidth <= el.clientWidth + 2),
          'config ' + i + ' ' + lang + ' ' + width,
        )
      }
    }
    await p.close()
    assert.deepEqual(errors, [])
  }
})
