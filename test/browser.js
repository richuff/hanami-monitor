import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { app, listen } from './fixtures.js'
import fs from 'node:fs/promises'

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
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' })
    t.after(() => browser.close())
    const p = await browser.newPage({ viewport: { width: 1350, height: 920 }, reducedMotion: 'reduce' })
    p.setDefaultTimeout(4500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const button = (name, root = p) => root.getByRole('button', { name, exact: true })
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
    await p.getByLabel('监控指标').selectOption('queue')
    await modal.locator('.metric-chart').getByText('30', { exact: true }).waitFor()
    await modal.locator('summary').click()
    assert.match(await modal.locator('pre').innerText(), /queue/)
    await button('关闭').click()
    await button('编辑系统', card).click()
    await enter('系统名称', '队列服务')
    await p.getByLabel('定时采集周期').selectOption('15')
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
    await p.getByLabel('采集时间范围').selectOption('1')
    await enter('搜索采集记录', '没有这条记录')
    await p.getByText('暂无匹配的采集记录').waitFor()
    await enter('搜索采集记录', '队列等待')
    await p.getByLabel('采集方式', { exact: true }).selectOption('manual')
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
