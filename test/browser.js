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

test(
  'light probes, shortcuts, batch actions, Docker drawer, command menu and settings',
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
    await button('接入系统').click()
    await p.getByLabel('系统名称').fill('QQ Bot')
    await pick('采集类型', 'HTTP 连通')
    await p.getByLabel('采集接口地址').fill(service)
    await p.getByLabel('系统入口').fill('http://{host}:8000/dashboard')
    await p.getByLabel('置顶到概览快捷栏').check()
    await p.getByLabel('系统分组').fill('AI Bot')
    await p.getByLabel('关联容器').fill('bot-stack/bot')
    await p.getByLabel('标签', { exact: true }).fill('WEB，主机')
    await p.getByLabel('图标').fill('🌸')
    await screenshot('editor')
    await button('保存并采集').click()
    const shortcut = p.locator('.shortcuts a')
    await shortcut.waitFor()
    const entry = 'http://127.0.0.1:8000/dashboard'
    assert.equal(await shortcut.getAttribute('href'), entry)
    assert.equal(await shortcut.getAttribute('target'), '_blank')
    await screenshot('overview')
    await nav('系统管理')
    await screenshot('systems')
    await pick('按分组筛选', 'AI Bot')
    const card = p.locator('.system')
    assert.equal(await card.count(), 1)
    assert.equal(await card.getByRole('link', { name: '打开系统' }).getAttribute('href'), entry)
    await button('系统详情', card).click()
    assert.equal(await modal.getByRole('link', { name: '打开系统' }).getAttribute('href'), entry)
    await button('关闭').click()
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
          metrics: { queue: 30 },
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
    await button('接入系统').click()
    await enter('系统名称', '任务队列')
    await enter('采集接口地址', service + '/snapshot')
    await enter('Bearer 令牌', 'test-token')
    await button('保存并采集').click()
    await modal.waitFor({ state: 'hidden' })
    await nav('系统管理')
    const card = p.locator('.system').filter({ hasText: '任务队列' })
    await card.getByText('告警').waitFor()
    await button('系统详情', card).click()
    await modal.getByText('队列等待', { exact: true }).waitFor()
    await pick('监控指标', 'queue')
    await modal.locator('.metric-chart').getByText('30', { exact: true }).waitFor()
    await modal.locator('summary').click()
    assert.match(await modal.locator('pre').innerText(), /queue/)
    await button('关闭').click()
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
    await p.keyboard.press('Escape')
    await nav('本机监控')
    await p.locator('.tabs').getByText('Node.js').click()
    await p.getByText('常驻内存 RSS').waitFor()
    await p.locator('.tabs').getByText('Docker').click()
    await p.getByText(/无法连接 Docker/).waitFor()
    await nav('平台设置')
    await enter('管理员显示名称', '管理员 B')
    await button('保存设置').click()
    await p.locator('.profile').getByText('管理员 B').waitFor()
    await button('切换主题').click()
    await nav('系统管理')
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
    for (const width of [320, 390, 768, 1024, 1440]) {
      await p.setViewportSize({ width, height: 860 })
      for (const page of ['overview', 'systems', 'records', 'host', 'events', 'settings']) {
        await p.goto(url + '/#' + page)
        await p.waitForTimeout(80)
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          page + ' width ' + width,
        )
      }
    }
    await button('退出登录').click()
    await button('登录').waitFor()
    assert.deepEqual(errors, [])
  },
)
