import { uiText } from '../../i18n'
import { askConfirm } from '../../confirm'
import { boardFetch, downloadBoard } from '../client.js'
export function createBotState(store) {
  const { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } = store
  const avatarUrl = ref(''),
    loading = ref(false)

  // Element Plus Select Dropdowns State
  const headerModelDropdownOpen = ref(false)
  const headerModelSearchQuery = ref('')
  const providerModelDropdownOpen = ref(false)
  const providerModelSearchQuery = ref('')

  const filteredHeaderModels = computed(() => {
    const list = activeProvider.value && activeProvider.value.models ? activeProvider.value.models : []
    const q = headerModelSearchQuery.value.trim().toLowerCase()
    if (!q) return list
    return list.filter((m) => m.toLowerCase().includes(q))
  })

  const filteredProviderFormModels = computed(() => {
    const list = providerForm && providerForm.available_models ? providerForm.available_models : []
    const q = providerModelSearchQuery.value.trim().toLowerCase()
    if (!q) return list
    return list.filter((m) => m.toLowerCase().includes(q))
  })
  const tabs = [
    {
      id: 'overview',
      name: uiText('系统总览'),
      shortName: uiText('总览'),
      group: uiText('概览监控'),
      icon: 'lucide-layout-dashboard',
      keywords: uiText('dashboard overview 硬件 cpu gpu 状态 监控'),
    },
    {
      id: 'daily_stats',
      name: uiText('数据统计'),
      shortName: uiText('统计'),
      group: uiText('概览监控'),
      icon: 'lucide-bar-chart-3',
      keywords: uiText('stats analytics daily chart 每日 统计 图表 趋势 token 消息'),
    },
    {
      id: 'memories',
      name: uiText('长期记忆检索库'),
      shortName: uiText('记忆'),
      group: uiText('智能中枢'),
      icon: 'lucide-brain',
      keywords: uiText('memory rag 向量 语义 检索 bge pgvector'),
    },
    {
      id: 'prompts',
      name: uiText('人设与提示词'),
      shortName: uiText('人设'),
      group: uiText('智能中枢'),
      icon: 'lucide-pen-tool',
      keywords: uiText('prompt persona system master note 人设 提示词 小本本 热重载'),
    },
    {
      id: 'tools',
      name: uiText('工具与 MCP 中心'),
      shortName: uiText('工具'),
      group: uiText('智能中枢'),
      icon: 'lucide-wrench',
      keywords: uiText('tools mcp 原生工具 协议 调试'),
    },
    {
      id: 'deepseek_harness',
      name: 'DeepSeek Harness',
      shortName: 'Harness',
      group: uiText('智能中枢'),
      icon: 'lucide-terminal',
      keywords: uiText('deepseek harness dsh 自主 引擎 工具 委托 沙箱'),
    },
    {
      id: 'plugins',
      name: uiText('外置插件管理'),
      shortName: uiText('插件'),
      group: uiText('智能中枢'),
      icon: 'lucide-puzzle',
      keywords: uiText('plugins 扩展 插件'),
    },
    {
      id: 'providers',
      name: uiText('模型供应商'),
      shortName: uiText('供应商'),
      group: uiText('模型与算力'),
      icon: 'lucide-server',
      keywords: uiText('provider model api llm 切换 模型 供应商'),
    },
    {
      id: 'circuit_breaker',
      name: uiText('模型熔断管理'),
      shortName: uiText('熔断'),
      group: uiText('模型与算力'),
      icon: 'lucide-shield-alert',
      keywords: uiText('circuit breaker 熔断 健康 降级 ping'),
    },
    {
      id: 'sessions_metrics',
      name: uiText('会话与 Token'),
      shortName: uiText('会话'),
      group: uiText('模型与算力'),
      icon: 'lucide-message-square-text',
      keywords: uiText('session token 上下文 统计 消耗 治理'),
    },
    {
      id: 'traces',
      name: uiText('推理调用链'),
      shortName: uiText('调用链'),
      group: uiText('模型与算力'),
      icon: 'lucide-activity',
      keywords: uiText('trace chain llm tool thinking token handoff 调用链 思考 工具 上下文 80% 共享'),
    },
    {
      id: 'users',
      name: uiText('群友身份评价'),
      shortName: uiText('群友'),
      group: uiText('运营与配置'),
      icon: 'lucide-user-cog',
      keywords: uiText('users profile 画像 群友 评价 身份'),
    },
    {
      id: 'tasks',
      name: uiText('定时任务调度'),
      shortName: uiText('定时'),
      group: uiText('运营与配置'),
      icon: 'lucide-clock',
      keywords: uiText('tasks cron 定时 任务 调度'),
    },
    {
      id: 'records',
      name: uiText('小记录与提醒'),
      shortName: uiText('记录'),
      group: uiText('运营与配置'),
      icon: 'lucide-book-marked',
      keywords: uiText('records reminder todo ledger meme qzone 记录 提醒 闹钟 待办 记账 群梗 草稿'),
    },
    {
      id: 'groups',
      name: uiText('群控与治理'),
      shortName: uiText('群控'),
      group: uiText('运营与配置'),
      icon: 'lucide-users',
      keywords: uiText('groups qq 群聊 开关 治理'),
    },
    {
      id: 'config',
      name: uiText('核心配置'),
      shortName: uiText('配置'),
      group: uiText('运营与配置'),
      icon: 'lucide-settings',
      keywords: uiText('config json 核心 配置 白名单 触发器 回复 工作区'),
    },
  ]
  const navGroupOrder = [uiText('概览监控'), uiText('智能中枢'), uiText('模型与算力'), uiText('运营与配置')]
  const navGroups = navGroupOrder.map((label) => ({
    label,
    items: tabs.filter((t) => t.group === label),
  }))
  const mobilePrimaryTabs = ['overview', 'memories', 'providers', 'groups']
    .map((id) => tabs.find((t) => t.id === id))
    .filter(Boolean)
  const validTabIds = new Set(tabs.map((t) => t.id))
  const currentTab = ref('overview')
  // Floating Left Navigation (功能栏滑出屏幕后在左侧动画生成下拉框)
  const mainNavRef = ref(null)
  const showFloatingNav = ref(false)
  const floatingDropdownOpen = ref(false)
  let navObserver = null
  let scrollTicking = false
  let navPollTimer = null

  const activeTabObj = computed(() => {
    return tabs.find((t) => t.id === currentTab.value) || tabs[0]
  })

  // 视口位置计算（被 rAF 或 IntersectionObserver 异步驱动，规避主线程高频重排与掉帧）
  const checkNavScroll = () => {
    if (!mainNavRef.value) return
    const rect = mainNavRef.value.getBoundingClientRect()
    // 当原水平功能栏移出视口顶部，或页面已明显滚动时显示左侧下拉框。
    // 同时保留 scrollY 兜底，避免 CSS zoom / 浏览器差异导致视口矩形判定失效。
    const shouldShow = rect.bottom <= 10 || window.scrollY > 240
    if (showFloatingNav.value !== shouldShow) {
      showFloatingNav.value = shouldShow
      if (!shouldShow) {
        floatingDropdownOpen.value = false
      }
    }
  }

  const onScrollThrottled = () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        checkNavScroll()
        scrollTicking = false
      })
      scrollTicking = true
    }
  }

  const toggleFloatingDropdown = () => {
    floatingDropdownOpen.value = !floatingDropdownOpen.value
  }

  const selectFloatingTab = (tabId) => {
    currentTab.value = tabId
    floatingDropdownOpen.value = false
    if (mainNavRef.value) {
      const navBottom = mainNavRef.value.offsetTop + mainNavRef.value.offsetHeight
      if (window.scrollY > navBottom) {
        window.scrollTo({ top: navBottom - 10, behavior: 'smooth' })
      }
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    floatingDropdownOpen.value = false
  }

  // Commercial Shell State (Sidebar, Popovers, Quick Search, Mobile Thumb-Zone Sheet)
  const sidebarCollapsed = ref(
    (() => {
      try {
        return localStorage.getItem('hakimi_sidebar_collapsed') === '1'
      } catch (e) {
        return false
      }
    })(),
  )
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
    try {
      localStorage.setItem('hakimi_sidebar_collapsed', sidebarCollapsed.value ? '1' : '0')
    } catch (e) {
      /* ignore */
    }
  }
  const statusPopoverOpen = ref(false)
  const toolsMenuOpen = ref(false)
  const mobileSheetOpen = ref(false)
  const quickSearchOpen = ref(false)
  const quickSearchQuery = ref('')
  const quickSearchInputRef = ref(null)
  const hasInitialLoaded = ref(false)

  const navigateToTab = (tabId) => {
    if (!validTabIds.has(tabId)) return
    currentTab.value = tabId
    mobileSheetOpen.value = false
    statusPopoverOpen.value = false
    toolsMenuOpen.value = false
    quickSearchOpen.value = false
    quickSearchQuery.value = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goHome = () => navigateToTab('overview')

  const quickActionsList = [
    {
      id: 'action_logs',
      type: 'action',
      name: uiText('打开实时日志流'),
      desc: uiText('实时查看后端结构化终端日志'),
      icon: 'lucide-terminal',
      keywords: uiText('logs terminal 日志 终端'),
    },
    {
      id: 'action_backup',
      type: 'action',
      name: uiText('系统备份与迁移'),
      desc: uiText('一键导出或恢复配置与长期记忆'),
      icon: 'lucide-archive',
      keywords: uiText('backup restore 备份 迁移 导出'),
    },
    {
      id: 'action_snowluma',
      type: 'action',
      name: uiText('打开 SnowLuma 控制台'),
      desc: uiText('新标签页进入 NTQQ 扫码登录面板'),
      icon: 'lucide-snowflake',
      keywords: uiText('snowluma qq 扫码 登录'),
    },
    {
      id: 'action_refresh',
      type: 'action',
      name: uiText('立即刷新全部数据'),
      desc: uiText('同步硬件、基础设施、模型与群聊状态'),
      icon: 'lucide-refresh-cw',
      keywords: uiText('refresh reload 刷新 同步'),
    },
  ]

  const filteredQuickTargets = computed(() => {
    const q = quickSearchQuery.value.trim().toLowerCase()
    const tabItems = tabs.map((t) => ({
      id: t.id,
      type: 'tab',
      name: t.name,
      desc: t.group,
      icon: t.icon,
      keywords: t.keywords || '',
    }))
    const all = [...tabItems, ...quickActionsList]
    if (!q) return all.slice(0, 8)
    return all
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q),
      )
      .slice(0, 10)
  })

  const selectQuickTarget = (item) => {
    quickSearchOpen.value = false
    quickSearchQuery.value = ''
    if (item.type === 'tab') {
      navigateToTab(item.id)
    } else if (item.id === 'action_logs') {
      openLogsModal()
    } else if (item.id === 'action_backup') {
      openBackupModal()
    } else if (item.id === 'action_snowluma') {
      window.open(`http://${location.hostname}:8000/snowluma`, '_blank', 'noopener,noreferrer')
    } else if (item.id === 'action_refresh') {
      refreshTab(true)
    }
  }

  const jumpToMemorySearch = () => {
    const q = quickSearchQuery.value.trim()
    quickSearchOpen.value = false
    quickSearchQuery.value = ''
    currentTab.value = 'memories'
    memoryMode.value = 'semantic'
    if (q) {
      semanticQuery.value = q
      nextTick(() => runSemanticSearch())
    }
  }

  const onGlobalKeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      quickSearchOpen.value = true
      statusPopoverOpen.value = false
      toolsMenuOpen.value = false
      nextTick(() => {
        if (quickSearchInputRef.value && typeof quickSearchInputRef.value.focus === 'function') {
          quickSearchInputRef.value.focus()
        }
      })
    } else if (e.key === 'Escape') {
      quickSearchOpen.value = false
      statusPopoverOpen.value = false
      toolsMenuOpen.value = false
      mobileSheetOpen.value = false
    }
  }

  // Overview Data
  const overview = reactive({
    hardware: {
      cpu_percent: 0,
      memory_percent: 0,
      memory_free_gb: 0,
      memory_total_gb: 0,
      gpu_name: '',
      gpu_vram_percent: 0,
      gpu_util_percent: 0,
      platform: '',
    },
    bot: { connected: false, info: null },
    counts: {
      memories: 0,
      tasks_total: 0,
      tasks_enabled: 0,
      groups_total: 0,
      groups_enabled: 0,
      plugins_count: 0,
    },
    snowluma: { running: false, webui_url: 'http://127.0.0.1:5099' },
    napcat: { running: false, webui_url: 'http://127.0.0.1:8080/webui' },
    onebot_bridge: 'snowluma',
    groups: [],
  })

  // JM Downloader live download/upload progress
  const jmProgress = reactive({ active: [], recent: [], loading: false })
  const fetchJmProgress = async () => {
    jmProgress.loading = true
    try {
      const resp = await boardFetch('bot/api/jm/progress')
      if (resp.ok) {
        const data = await resp.json()
        jmProgress.active = Array.isArray(data?.active) ? data.active : []
        jmProgress.recent = Array.isArray(data?.recent) ? data.recent : []
      }
    } catch {
      // Keep UI quiet if JM endpoint is unavailable
    } finally {
      jmProgress.loading = false
    }
  }

  // Toast
  const toast = reactive({ show: false, message: '', type: 'success' })
  let toastTimer = null
  const showToast = (msg, type = 'success', duration = 3500) => {
    toast.message = msg
    toast.type = type
    toast.show = true
    if (toastTimer) clearTimeout(toastTimer)
    const stayTime = type === 'error' ? 6000 : type === 'info' ? 2500 : duration
    toastTimer = setTimeout(() => {
      toast.show = false
    }, stayTime)
  }

  // HTTP Client helper（附带并发 GET 去重，避免双触或切换竞态重复请求）
  const _inflightGets = new Map()
  const apiFetch = async (url, options = {}) => {
    const method = String(options.method || 'GET').toUpperCase()
    const isDedupeGet = method === 'GET' && !options.signal
    if (isDedupeGet && _inflightGets.has(url)) {
      return _inflightGets.get(url)
    }
    const task = (async () => {
      try {
        const resp = await boardFetch('bot' + url, options)
        if (!resp.ok) {
          const errData = await resp.json().catch(() => ({}))
          throw new Error(errData.detail || errData.error || `HTTP ${resp.status}`)
        }
        return await resp.json()
      } catch (err) {
        if (err.message !== 'Unauthorized') {
          showToast(err.message, 'error')
        }
        throw err
      }
    })()
    if (isDedupeGet) {
      _inflightGets.set(url, task)
      const clear = () => {
        if (_inflightGets.get(url) === task) _inflightGets.delete(url)
      }
      task.then(clear, clear)
    }
    return task
  }

  // Fetch Overview (when WS transitions from disconnected -> connected, silently refresh active view)
  let lastWsConnected = null
  const fetchOverview = async () => {
    if (currentTab.value === 'overview' || currentTab.value === 'plugins') {
      void fetchJmProgress()
    }
    try {
      const data = await apiFetch('/api/overview')
      const nowConnected = Boolean(data.bot && data.bot.connected)
      const justConnected = lastWsConnected === false && nowConnected === true
      lastWsConnected = nowConnected
      Object.assign(overview.hardware, data.hardware)
      Object.assign(overview.bot, data.bot)
      Object.assign(overview.counts, data.counts)
      if (data.snowluma) overview.snowluma = data.snowluma
      if (data.napcat) overview.napcat = data.napcat
      if (data.onebot_bridge) overview.onebot_bridge = data.onebot_bridge
      overview.groups = data.groups || []
      if (data.services) {
        if (data.services.postgres) Object.assign(infra.postgres, data.services.postgres)
        if (data.services.pgvector) Object.assign(infra.pgvector, data.services.pgvector)
        if (data.services.ollama) Object.assign(infra.ollama, data.services.ollama)
      }
      if (justConnected) {
        window.dispatchEvent(new CustomEvent('hakimi-ws-connected'))
        if (currentTab.value !== 'overview') {
          if (currentTab.value === 'groups') fetchPlugins()
          else if (currentTab.value === 'users') fetchUsers()
          else if (currentTab.value === 'plugins') fetchPlugins()
          else if (currentTab.value === 'sessions_metrics') fetchSessionsAndMetrics()
          else if (currentTab.value === 'traces') fetchTraces()
        }
      }
    } catch (e) {
    } finally {
      hasInitialLoaded.value = true
    }
  }

  // Infrastructure State (Postgres, pgvector, Ollama)
  const infraLoading = ref(false)
  const infraActionLoading = reactive({})
  const infraFeedback = reactive({
    ollama: null,
    postgres: null,
    ping: null,
  })
  const lastActionTimestamp = reactive({})

  const infra = reactive({
    postgres: {
      status: 'checking',
      host: '127.0.0.1',
      port: 5432,
      db_name: 'postgres',
      version: '',
      db_size: '',
      connections: 0,
      uptime: '',
      latency_ms: null,
      data_dir: '',
      error: null,
    },
    pgvector: {
      status: 'checking',
      version: '',
      table_name: 'agent_memories',
      dimension: 1024,
      metric: 'Cosine',
      total_memories: 0,
      has_hnsw_index: false,
      index_def: '',
      error: null,
    },
    ollama: {
      status: 'checking',
      host: '127.0.0.1',
      port: 11434,
      version: '',
      current_model: 'bge-m3:latest',
      dimension: 1024,
      latency_ms: null,
      installed_models: [],
      models_dir: '',
      binary_path: '',
      error: null,
    },
  })

  const systemHealthSummary = computed(() => {
    const checks = [
      Boolean(overview.bot.connected),
      infra.postgres.status === 'running',
      infra.ollama.status === 'running',
    ]
    const healthyCount = checks.filter(Boolean).length
    if (!hasInitialLoaded.value) {
      return { status: 'loading', label: uiText('检测中'), healthyCount, totalCount: checks.length }
    }
    if (healthyCount === checks.length) {
      return { status: 'ok', label: uiText('系统正常'), healthyCount, totalCount: checks.length }
    }
    if (!overview.bot.connected) {
      return { status: 'error', label: uiText('OneBot 未连接'), healthyCount, totalCount: checks.length }
    }
    return {
      status: 'warn',
      label: `${healthyCount}/${checks.length} ${uiText('服务在线')}`,
      healthyCount,
      totalCount: checks.length,
    }
  })

  const fetchInfraStatus = async () => {
    try {
      infraLoading.value = true
      const data = await apiFetch('/api/infrastructure/status')
      if (data.postgres) Object.assign(infra.postgres, data.postgres)
      if (data.pgvector) Object.assign(infra.pgvector, data.pgvector)
      if (data.ollama) Object.assign(infra.ollama, data.ollama)
    } catch (e) {
      console.error('Failed to fetch infrastructure status:', e)
    } finally {
      infraLoading.value = false
    }
  }

  const triggerInfraAction = async (action) => {
    const now = Date.now()
    if (
      infraActionLoading[action] ||
      (lastActionTimestamp[action] && now - lastActionTimestamp[action] < 1200)
    ) {
      return
    }
    lastActionTimestamp[action] = now
    infraActionLoading[action] = true
    infraLoading.value = true

    const targetService = action.includes('ollama')
      ? 'ollama'
      : action.includes('postgres')
        ? 'postgres'
        : 'ping'

    if (action === 'start_ollama') {
      infraFeedback.ollama = { type: 'loading', message: uiText('正在启动并检测本地 Ollama 实例，请稍候...') }
      showToast(uiText('正在启动本地 Ollama 嵌入服务，请稍候...'), 'info')
    } else if (action === 'start_postgres') {
      infraFeedback.postgres = {
        type: 'loading',
        message: uiText('正在启动 PostgreSQL 数据库服务，请稍候...'),
      }
      showToast(uiText('正在启动 PostgreSQL 数据库服务，请稍候...'), 'info')
    } else if (action === 'ping') {
      showToast(uiText('正在探测底层基础服务连通性与响应延迟...'), 'info')
    }

    try {
      const res = await apiFetch('/api/infrastructure/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const isSuccess = res.code === 200
      const msg = res.message || (isSuccess ? uiText('操作执行成功') : uiText('操作失败'))
      showToast(msg, isSuccess ? 'success' : 'error')

      if (targetService === 'ollama') {
        infraFeedback.ollama = {
          type: isSuccess ? 'success' : 'error',
          message: msg,
          time: new Date().toLocaleTimeString(),
        }
      } else if (targetService === 'postgres') {
        infraFeedback.postgres = {
          type: isSuccess ? 'success' : 'error',
          message: msg,
          time: new Date().toLocaleTimeString(),
        }
      }

      if (res.data) {
        if (res.data.postgres) Object.assign(infra.postgres, res.data.postgres)
        if (res.data.pgvector) Object.assign(infra.pgvector, res.data.pgvector)
        if (res.data.ollama) Object.assign(infra.ollama, res.data.ollama)
      }
    } catch (e) {
      const errMsg = `${uiText('操作失败:')} ${e.message}`
      showToast(errMsg, 'error')
      if (targetService === 'ollama') {
        infraFeedback.ollama = { type: 'error', message: errMsg, time: new Date().toLocaleTimeString() }
      } else if (targetService === 'postgres') {
        infraFeedback.postgres = { type: 'error', message: errMsg, time: new Date().toLocaleTimeString() }
      }
    } finally {
      infraActionLoading[action] = false
      infraLoading.value = false
    }
  }

  // Memory State
  const memoryMode = ref('semantic')
  const memoryStats = reactive({ total: 0, roles: {}, top_scopes: [] })
  const semanticQuery = ref('')
  const semanticTopK = ref(8)
  const semanticMinScore = ref(0.35)
  const semanticSearching = ref(false)
  const semanticResults = ref([])
  const lastSearchQuery = ref('')

  const browseRole = ref('')
  const browseKeyword = ref('')
  const browsePage = ref(1)
  const browsePageSize = ref(15)
  const browseTotal = ref(0)
  const browseList = ref([])

  const roleFilters = [
    { key: '', label: uiText('全部') },
    { key: 'assistant', label: uiText('星猫回复') },
    { key: 'user', label: uiText('用户发言') },
    { key: 'note', label: uiText('小本本/指正') },
    { key: 'handoff', label: uiText('交接笔记') },
  ]

  const fetchMemoryStats = async () => {
    try {
      const res = await apiFetch('/api/memories/stats')
      Object.assign(memoryStats, res)
    } catch (e) {
      console.warn('获取记忆统计失败:', e)
    }
  }

  const runSemanticSearch = async () => {
    if (!semanticQuery.value.trim()) return
    semanticSearching.value = true
    try {
      const res = await apiFetch('/api/memories/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: semanticQuery.value.trim(),
          top_k: semanticTopK.value,
          min_score: semanticMinScore.value,
        }),
      })
      semanticResults.value = res.results || []
      lastSearchQuery.value = res.query
      showToast(`${uiText('召回')} ${res.results.length} ${uiText('条高相似度记忆')}`)
    } catch (e) {
    } finally {
      semanticSearching.value = false
    }
  }

  const fetchMemories = async (page = 1) => {
    browsePage.value = page
    try {
      const query = new URLSearchParams({
        page: browsePage.value,
        page_size: browsePageSize.value,
        role: browseRole.value,
        keyword: browseKeyword.value,
      })
      const res = await apiFetch(`/api/memories?${query.toString()}`)
      browseTotal.value = res.total
      browseList.value = res.items || []
    } catch (e) {}
  }

  const deleteMemory = async (id) => {
    if (!await askConfirm(`${uiText('确定彻底删除记忆 #')}${id} ${uiText('吗？此操作不可逆。')}`)) return
    try {
      await apiFetch(`/api/memories/${id}`, { method: 'DELETE' })
      showToast(`${uiText('记忆 #')}${id} ${uiText('已删除')}`)
      if (memoryMode.value === 'semantic') {
        semanticResults.value = semanticResults.value.filter((r) => r.id !== id)
      } else {
        fetchMemories(browsePage.value)
      }
      fetchMemoryStats()
      overview.counts.memories--
    } catch (e) {}
  }

  // Add Memory Modal
  const showAddMemoryModal = ref(false)
  const addingMemory = ref(false)
  const newMemory = reactive({ text: '', role: 'note', speaker: uiText('投喂官'), scope: 'global' })
  const saveNewMemory = async () => {
    if (!newMemory.text.trim()) {
      showToast(uiText('内容不能为空'), 'error')
      return
    }
    addingMemory.value = true
    try {
      await apiFetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMemory),
      })
      showToast(uiText('已成功通过 Ollama 向量化并注入 PostgreSQL！'))
      showAddMemoryModal.value = false
      newMemory.text = ''
      fetchMemoryStats()
      fetchOverview()
      if (memoryMode.value === 'browse') fetchMemories(1)
    } catch (e) {
    } finally {
      addingMemory.value = false
    }
  }

  // Edit Memory Modal
  const showEditMemoryModal = ref(false)
  const updatingMemory = ref(false)
  const editingMemory = reactive({ id: 0, text: '', role: 'note', speaker: '', scope: '' })

  const openEditMemoryModal = (item) => {
    editingMemory.id = item.id
    editingMemory.text = item.text
    editingMemory.role = item.role || 'note'
    editingMemory.speaker = item.speaker || uiText('投喂官')
    editingMemory.scope = item.scope || 'global'
    showEditMemoryModal.value = true
  }

  const saveEditMemory = async () => {
    if (!editingMemory.text.trim()) {
      showToast(uiText('内容不能为空'), 'error')
      return
    }
    updatingMemory.value = true
    try {
      await apiFetch(`/api/memories/${editingMemory.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: editingMemory.text.trim(),
          role: editingMemory.role,
          speaker: editingMemory.speaker,
          scope: editingMemory.scope,
        }),
      })
      showToast(`${uiText('记忆 #')}${editingMemory.id} ${uiText('已成功更新并重算语义向量！')}`)
      showEditMemoryModal.value = false
      if (memoryMode.value === 'semantic') {
        const target = semanticResults.value.find((r) => r.id === editingMemory.id)
        if (target) {
          target.text = editingMemory.text.trim()
          target.role = editingMemory.role
          target.speaker = editingMemory.speaker
          target.scope = editingMemory.scope
        }
      } else {
        fetchMemories(browsePage.value)
      }
    } catch (e) {
    } finally {
      updatingMemory.value = false
    }
  }

  // Prompts & Notes & Core Config
  const readStoredSetting = (key, fallback, allowed = null) => {
    try {
      const value = localStorage.getItem(key)
      if (value && (!allowed || allowed.includes(value))) return value
    } catch (e) {
      /* localStorage 不可用时忽略 */
    }
    return fallback
  }
  const currentPromptKey = ref(
    readStoredSetting('hakimi_prompt_key', 'persona', ['persona', 'system', 'master', 'note']),
  )
  const promptSaving = ref(false)
  const prompts = reactive({ persona: '', system: '', master: '', note: '', config: '' })
  const promptTabs = [
    { key: 'persona', label: uiText('人设规则'), file: 'persona.md', icon: 'lucide-cat' },
    { key: 'system', label: uiText('系统与工具'), file: 'system.md', icon: 'lucide-sliders-horizontal' },
    { key: 'master', label: uiText('主人设定'), file: 'master.md', icon: 'lucide-crown' },
    { key: 'note', label: uiText('星猫小本本'), file: 'note.md', icon: 'lucide-book-marked' },
  ]

  // Core Config Form & Table State
  const configViewMode = ref(readStoredSetting('hakimi_config_view', 'table', ['table', 'json'])) // 'table' or 'json'
  const configSectionTab = ref(
    readStoredSetting('hakimi_config_section', 'ai', [
      'ai',
      'trigger',
      'profiles',
      'memory',
      'reply',
      'basic',
    ]),
  ) // 'ai', 'trigger', 'profiles', 'memory', 'reply', 'basic'
  watch(currentPromptKey, (value) => {
    try {
      localStorage.setItem('hakimi_prompt_key', value)
    } catch (e) {
      /* ignore */
    }
  })
  watch(configViewMode, (value) => {
    try {
      localStorage.setItem('hakimi_config_view', value)
    } catch (e) {
      /* ignore */
    }
  })
  watch(configSectionTab, (value) => {
    try {
      localStorage.setItem('hakimi_config_section', value)
    } catch (e) {
      /* ignore */
    }
  })
  const agentConfig = reactive({
    name: 'ai_agent',
    display_name: uiText('赛博哈基米'),
    version: '1.1.0',
    description: uiText('具备长期记忆与工作区文件能力的 AI 助手，支持交接笔记'),
    author: 'assistant',
    setting: {
      enable: true,
      priority: 5,
      event: ['GroupMessage', 'FriendMessage'],
      hide: false,
    },
    developer_setting: {
      debug: false,
      countRuntime: false,
      runtimeThreshold: 15.0,
    },
    ai: {
      provider_id: 'openrouter',
      api_key: '',
      base_url: 'https://openrouter.ai/api/v1',
      model: 'google/gemma-4-31b-it:free',
      fallback_models: [
        'google/gemma-4-31b-it:free',
        'nvidia/nemotron-3.5-lightning:free',
        'baidu/ernie-5.5-flash-preview:free',
      ],
      temperature: 0.9,
      max_tokens: 4096,
      request_timeout: 20,
      circuit_breaker_threshold: 3,
      circuit_breaker_cooldown: 180,
      message_max_lifetime: 25.0,
    },
    memory_embedder: {
      kind: 'ollama',
      auto_start: true,
      model: 'bge-m3',
      dimension: 1024,
      base_url: 'http://127.0.0.1:11434',
      host: '127.0.0.1',
      port: 11434,
      user: '',
      password: '',
    },
    vector_store: {
      kind: 'pgvector',
      auto_start: true,
      table: 'agent_memories',
      host: '127.0.0.1',
      port: 5432,
      user: 'postgres',
      password: '',
      database: 'postgres',
      dsn: 'host=127.0.0.1 port=5432 dbname=postgres user=postgres',
    },
    workspace: {
      root: 'workspace',
      max_read_bytes: 65536,
      allow_write: true,
    },
    memory: {
      short_term_limit: 20,
      long_term_top_k: 5,
      min_score: 0.45,
      dir: 'Memory',
      isolate_scope: true,
    },
    handoff: {
      enable: true,
      idle_seconds: 180,
      min_messages: 4,
      auto_milestone_messages: 20,
      auto_event_trigger: true,
      dir: 'Memory/handoff',
    },
    interrupt: {
      enable: true,
      window_seconds: 6.0,
      debounce_seconds: 1.2,
      max_wait_seconds: 6.0,
      max_interrupts: 3,
      filter_low_value_followups: true,
    },
    reply: {
      max_segments: 3,
      segment_max_chars: 20,
      segment_tech_max_chars: 80,
      segment_delay: 0,
    },
    reply_worthiness: {
      enable: true,
      threshold: 0.15,
      ambient_reply_probability: 0.05,
      recent_conversation_boost: 0.35,
      recent_conversation_window: 90.0,
    },
    user_profiles: {
      enable: true,
      master_qq_list: ['1691401076'],
      default_thresholds: {
        master: 0.0,
        vip: 0.05,
        normal: 0.15,
        noisy: 0.5,
        bot: 0.95,
      },
      auto_detect_bots: true,
    },
    trigger: {
      prefixes: [uiText('哈基米'), 'ai', 'AI'],
      reply_without_prefix_in_private: true,
      at_reply_in_group: true,
      reply_to_all_group_messages: true,
      reply_on_poke: true,
      group_ignore_self: true,
      group_ignore_commands: true,
      group_min_chars: 1,
      max_replies_per_minute: 15,
      stale_message_ttl: 6.0,
      group_whitelist: [1080972143],
      whitelist_only: true,
    },
  })

  const syncTextToAgentConfig = () => {
    if (!prompts.config) return
    try {
      const parsed = JSON.parse(prompts.config)
      const mergeDeep = (target, source) => {
        for (const key of Object.keys(source)) {
          if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            if (!target[key]) target[key] = {}
            mergeDeep(target[key], source[key])
          } else {
            target[key] = source[key]
          }
        }
      }
      mergeDeep(agentConfig, parsed)
    } catch (e) {
      console.error('syncTextToAgentConfig error:', e)
    }
  }

  const syncAgentConfigToText = () => {
    try {
      const plain = JSON.parse(JSON.stringify(agentConfig))
      prompts.config = JSON.stringify(plain, null, 4)
    } catch (e) {
      console.error('syncAgentConfigToText error:', e)
    }
  }

  const onOllamaHostPortChange = () => {
    const h = agentConfig.memory_embedder.host || '127.0.0.1'
    const p = agentConfig.memory_embedder.port || 11434
    agentConfig.memory_embedder.base_url = `http://${h}:${p}`
  }

  const onOllamaBaseUrlChange = () => {
    try {
      const url = new URL(agentConfig.memory_embedder.base_url)
      if (url.hostname) agentConfig.memory_embedder.host = url.hostname
      if (url.port) agentConfig.memory_embedder.port = parseInt(url.port)
    } catch (e) {}
  }

  const onPgFieldChange = () => {
    const h = agentConfig.vector_store.host || '127.0.0.1'
    const p = agentConfig.vector_store.port || 5432
    const d = agentConfig.vector_store.database || 'postgres'
    const u = agentConfig.vector_store.user || 'postgres'
    const pw = agentConfig.vector_store.password || ''
    const parts = [`host=${h}`, `port=${p}`, `dbname=${d}`, `user=${u}`]
    if (pw) parts.push(`password=${pw}`)
    agentConfig.vector_store.dsn = parts.join(' ')
  }

  const onPgDsnChange = () => {
    const dsn = agentConfig.vector_store.dsn || ''
    if (dsn.startsWith('postgresql://') || dsn.startsWith('postgres://')) {
      try {
        const u = new URL(dsn)
        if (u.hostname) agentConfig.vector_store.host = u.hostname
        if (u.port) agentConfig.vector_store.port = parseInt(u.port)
        if (u.username) agentConfig.vector_store.user = decodeURIComponent(u.username)
        if (u.password) agentConfig.vector_store.password = decodeURIComponent(u.password)
        if (u.pathname && u.pathname.length > 1)
          agentConfig.vector_store.database = decodeURIComponent(u.pathname.slice(1))
      } catch (e) {}
    } else {
      const matches = [...dsn.matchAll(/(\w+)=(?:([^\s"']+)|\"([^\"]*)\"|'([^']*)')/g)]
      for (const m of matches) {
        const k = m[1]
        const v = m[2] || m[3] || m[4] || ''
        if (k === 'host') agentConfig.vector_store.host = v
        else if (k === 'port') agentConfig.vector_store.port = parseInt(v) || 5432
        else if (k === 'user' || k === 'username') agentConfig.vector_store.user = v
        else if (k === 'password' || k === 'pass') agentConfig.vector_store.password = v
        else if (k === 'dbname' || k === 'database') agentConfig.vector_store.database = v
      }
    }
  }

  // Infrastructure Settings Modal (PostgreSQL & Ollama IP / Port / User / Password)
  const showInfraModal = ref(false)
  const infraModalTarget = ref('postgres')
  const infraModalForm = reactive({
    postgres: {
      host: '127.0.0.1',
      port: 5432,
      database: 'postgres',
      user: 'postgres',
      password: '',
      table: 'agent_memories',
      auto_start: true,
    },
    ollama: {
      host: '127.0.0.1',
      port: 11434,
      user: '',
      password: '',
      base_url: 'http://127.0.0.1:11434',
      model: 'bge-m3',
      dimension: 1024,
      auto_start: true,
    },
  })
  const infraTesting = ref(false)
  const infraSaving = ref(false)
  const infraTestResult = ref(null)

  const openInfraModal = (target) => {
    infraModalTarget.value = target
    infraTestResult.value = null
    if (target === 'postgres') {
      infraModalForm.postgres.host = agentConfig.vector_store?.host || infra.postgres?.host || '127.0.0.1'
      infraModalForm.postgres.port = agentConfig.vector_store?.port || infra.postgres?.port || 5432
      infraModalForm.postgres.database =
        agentConfig.vector_store?.database || infra.postgres?.database || 'postgres'
      infraModalForm.postgres.user = agentConfig.vector_store?.user || infra.postgres?.user || 'postgres'
      infraModalForm.postgres.password = agentConfig.vector_store?.password || ''
      infraModalForm.postgres.table = agentConfig.vector_store?.table || 'agent_memories'
      infraModalForm.postgres.auto_start = agentConfig.vector_store?.auto_start ?? true
    } else {
      infraModalForm.ollama.host = agentConfig.memory_embedder?.host || infra.ollama?.host || '127.0.0.1'
      infraModalForm.ollama.port = agentConfig.memory_embedder?.port || infra.ollama?.port || 11434
      infraModalForm.ollama.user = agentConfig.memory_embedder?.user || ''
      infraModalForm.ollama.password = agentConfig.memory_embedder?.password || ''
      infraModalForm.ollama.base_url =
        agentConfig.memory_embedder?.base_url || infra.ollama?.base_url || 'http://127.0.0.1:11434'
      infraModalForm.ollama.model =
        agentConfig.memory_embedder?.model || infra.ollama?.current_model || 'bge-m3'
      infraModalForm.ollama.dimension = agentConfig.memory_embedder?.dimension || 1024
      infraModalForm.ollama.auto_start = agentConfig.memory_embedder?.auto_start ?? true
    }
    showInfraModal.value = true
  }

  const updateOllamaModalBaseUrl = () => {
    const h = infraModalForm.ollama.host || '127.0.0.1'
    const p = infraModalForm.ollama.port || 11434
    infraModalForm.ollama.base_url = `http://${h}:${p}`
  }

  const testInfraConnection = async () => {
    infraTesting.value = true
    infraTestResult.value = null
    try {
      const payload = { target: infraModalTarget.value }
      if (infraModalTarget.value === 'postgres') {
        Object.assign(payload, infraModalForm.postgres)
      } else {
        Object.assign(payload, infraModalForm.ollama)
      }
      const res = await apiFetch('/api/infrastructure/test_connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      infraTestResult.value = res
      if (res.code === 200) {
        showToast(res.message, 'success')
      } else {
        showToast(res.message, 'error')
      }
    } catch (err) {
      infraTestResult.value = { code: 500, message: err.message || uiText('网络探测异常'), latency_ms: null }
    } finally {
      infraTesting.value = false
    }
  }

  const saveInfraConfig = async () => {
    infraSaving.value = true
    try {
      const payload = {}
      if (infraModalTarget.value === 'postgres') {
        payload.postgres = infraModalForm.postgres
      } else {
        payload.ollama = infraModalForm.ollama
      }
      const res = await apiFetch('/api/infrastructure/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.code === 200) {
        showToast(uiText('基础设施配置已保存并实时热重载！'), 'success')
        showInfraModal.value = false
        await fetchInfraStatus(true)
        await loadPrompts()
      } else {
        showToast(res.message || uiText('保存失败'), 'error')
      }
    } catch (err) {
      showToast(err.message || uiText('保存失败'), 'error')
    } finally {
      infraSaving.value = false
    }
  }

  const switchConfigViewMode = (mode) => {
    if (mode === configViewMode.value) return
    if (mode === 'json') {
      syncAgentConfigToText()
      configViewMode.value = 'json'
    } else {
      try {
        JSON.parse(prompts.config)
        syncTextToAgentConfig()
        configViewMode.value = 'table'
      } catch (e) {
        showToast(uiText('当前 JSON 存在语法错误，无法切换为表格模式: ') + e.message, 'error')
      }
    }
  }

  const formatRawJson = () => {
    try {
      const p = JSON.parse(prompts.config)
      prompts.config = JSON.stringify(p, null, 4)
      showToast(uiText('JSON 格式化成功'))
    } catch (e) {
      showToast(uiText('JSON 格式有误: ') + e.message, 'error')
    }
  }

  const newTriggerPrefix = ref('')
  const addTriggerPrefix = (prefix = null) => {
    const val = (prefix || newTriggerPrefix.value || '').trim()
    if (!val) return
    if (!agentConfig.trigger.prefixes) agentConfig.trigger.prefixes = []
    if (!agentConfig.trigger.prefixes.includes(val)) {
      agentConfig.trigger.prefixes.push(val)
    }
    if (!prefix) newTriggerPrefix.value = ''
  }
  const removeTriggerPrefix = (idx) => {
    if (agentConfig.trigger?.prefixes) {
      agentConfig.trigger.prefixes.splice(idx, 1)
    }
  }

  const newWhitelistGroup = ref('')
  const addWhitelistGroup = (gid = null) => {
    const raw = gid !== null ? gid : newWhitelistGroup.value
    const val = parseInt(raw)
    if (isNaN(val) || val <= 0) return
    if (!agentConfig.trigger.group_whitelist) agentConfig.trigger.group_whitelist = []
    if (!agentConfig.trigger.group_whitelist.includes(val)) {
      agentConfig.trigger.group_whitelist.push(val)
    }
    if (gid === null) newWhitelistGroup.value = ''
  }
  const removeWhitelistGroup = (idx) => {
    if (agentConfig.trigger?.group_whitelist) {
      agentConfig.trigger.group_whitelist.splice(idx, 1)
    }
  }

  // 群白名单：Element Plus 风格的下拉选择器
  const whitelistGroupDropdownOpen = ref(false)
  const whitelistGroupSearchQuery = ref('')
  const filteredWhitelistGroups = computed(() => {
    const list = overview.groups || []
    const q = whitelistGroupSearchQuery.value.trim().toLowerCase()
    if (!q) return list
    return list.filter((g) => {
      const name = String(g.group_name || '').toLowerCase()
      return name.includes(q) || String(g.group_id).includes(q)
    })
  })
  const isWhitelistGroupSelected = (gid) => {
    const list = agentConfig.trigger?.group_whitelist || []
    return list.map(Number).includes(Number(gid))
  }
  const pickWhitelistGroup = (gid) => {
    addWhitelistGroup(gid)
    whitelistGroupDropdownOpen.value = false
    whitelistGroupSearchQuery.value = ''
  }

  const newMasterQQ = ref('')
  const addMasterQQ = () => {
    const val = newMasterQQ.value.trim()
    if (!val) return
    if (!agentConfig.user_profiles.master_qq_list) agentConfig.user_profiles.master_qq_list = []
    if (!agentConfig.user_profiles.master_qq_list.includes(val)) {
      agentConfig.user_profiles.master_qq_list.push(val)
    }
    newMasterQQ.value = ''
  }
  const removeMasterQQ = (idx) => {
    if (agentConfig.user_profiles?.master_qq_list) {
      agentConfig.user_profiles.master_qq_list.splice(idx, 1)
    }
  }

  const newFallbackModel = ref('')
  const addFallbackModel = (modelName = null) => {
    const val = (modelName || newFallbackModel.value || '').trim()
    if (!val) return
    if (!agentConfig.ai.fallback_models) agentConfig.ai.fallback_models = []
    if (!agentConfig.ai.fallback_models.includes(val)) {
      agentConfig.ai.fallback_models.push(val)
    }
    if (!modelName) newFallbackModel.value = ''
  }
  const removeFallbackModel = (idx) => {
    if (agentConfig.ai?.fallback_models) {
      agentConfig.ai.fallback_models.splice(idx, 1)
    }
  }

  const toggleConfigEvent = (evt) => {
    if (!agentConfig.setting.event) agentConfig.setting.event = []
    const idx = agentConfig.setting.event.indexOf(evt)
    if (idx >= 0) {
      agentConfig.setting.event.splice(idx, 1)
    } else {
      agentConfig.setting.event.push(evt)
    }
  }
  const hasConfigEvent = (evt) => {
    return (agentConfig.setting?.event || []).includes(evt)
  }

  const onConfigProviderSelected = () => {
    const prov = (providersList.value || []).find((p) => p.id === agentConfig.ai.provider_id)
    if (prov) {
      if (prov.base_url) agentConfig.ai.base_url = prov.base_url
      if (prov.primary_model && !agentConfig.ai.model) agentConfig.ai.model = prov.primary_model
    }
  }

  const selectedConfigProvider = computed(() => {
    return (providersList.value || []).find((p) => p.id === agentConfig.ai?.provider_id) || null
  })

  const selectedConfigProviderModels = computed(() => {
    return selectedConfigProvider.value?.models || []
  })

  const loadPrompts = async () => {
    try {
      const res = await apiFetch('/api/prompts')
      Object.assign(prompts, res)
      syncTextToAgentConfig()
    } catch (e) {}
  }

  const saveCurrentPrompt = async () => {
    promptSaving.value = true
    try {
      await apiFetch(`/api/prompts/${currentPromptKey.value}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: prompts[currentPromptKey.value] }),
      })
      showToast(`[${currentPromptKey.value}${uiText('] 已保存并实时热重载生效！')}`)
    } catch (e) {
    } finally {
      promptSaving.value = false
    }
  }

  const saveConfig = async () => {
    promptSaving.value = true
    try {
      if (configViewMode.value === 'table') {
        syncAgentConfigToText()
      } else {
        try {
          JSON.parse(prompts.config)
        } catch (e) {
          showToast(uiText('JSON 格式有误: ') + e.message, 'error')
          promptSaving.value = false
          return
        }
      }
      await apiFetch('/api/prompts/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: prompts.config }),
      })
      showToast(uiText('[config.json] 已保存并实时热重载生效！'))
    } catch (e) {
    } finally {
      promptSaving.value = false
    }
  }

  // Scheduled Tasks
  const tasks = ref([])
  const showTaskModal = ref(false)
  const editingTask = ref(null)
  const taskForm = reactive({
    name: '',
    schedule_type: 'daily',
    schedule_value: '08:30',
    action_type: 'ai_group_msg',
    target_id: 0,
    content: '',
  })

  const fetchTasks = async () => {
    try {
      tasks.value = await apiFetch('/api/tasks')
    } catch (e) {}
  }

  // BOT 小记录与小提醒 (Records & Small Reminders)
  const recordsLoading = ref(false)
  const recordsFilter = ref('all')
  const selectedRecordDetail = ref(null)
  const botRecords = reactive({
    pending_reminders: [],
    once_reminders: [],
    todos: [],
    ledgers: [],
    memes: [],
    qzone_drafts: [],
    counts: {
      pending_reminders: 0,
      once_reminders: 0,
      reminders_active: 0,
      todos: 0,
      ledgers: 0,
      memes: 0,
      qzone_drafts: 0,
    },
  })

  const fetchRecords = async () => {
    recordsLoading.value = true
    try {
      const res = await apiFetch('/api/records')
      botRecords.pending_reminders = res.pending_reminders || []
      botRecords.once_reminders = res.once_reminders || []
      botRecords.todos = res.todos || []
      botRecords.ledgers = res.ledgers || []
      botRecords.memes = res.memes || []
      botRecords.qzone_drafts = res.qzone_drafts || []
      if (res.counts) Object.assign(botRecords.counts, res.counts)
    } catch (e) {
    } finally {
      recordsLoading.value = false
    }
  }

  const openRecordDetail = (item) => {
    selectedRecordDetail.value = item
  }

  const closeRecordDetail = () => {
    selectedRecordDetail.value = null
  }

  const confirmPendingReminder = async (item) => {
    try {
      await apiFetch(`/api/records/pending_reminder/${encodeURIComponent(item.scope)}/confirm`, {
        method: 'POST',
      })
      showToast(uiText('已设为一次性提醒'))
      delete _tabFetchedAt.tasks
      await Promise.all([fetchRecords(), fetchTasks()])
    } catch (e) {}
  }

  const dismissPendingReminder = async (scope) => {
    try {
      await apiFetch(`/api/records/pending_reminder/${encodeURIComponent(scope)}`, {
        method: 'DELETE',
      })
      showToast(uiText('已忽略该提醒提议'))
      await fetchRecords()
    } catch (e) {}
  }

  const toggleRecordTodo = async (td) => {
    try {
      await apiFetch(
        `/api/records/todo/${encodeURIComponent(td.user_id)}/${encodeURIComponent(td.id)}/toggle`,
        { method: 'POST' },
      )
      await fetchRecords()
    } catch (e) {}
  }

  const deleteRecordTodo = async (td) => {
    if (!await askConfirm(uiText('确定删除这条待办吗？'))) return
    try {
      await apiFetch(
        `/api/records/todo/${encodeURIComponent(td.user_id)}/${encodeURIComponent(td.id)}`,
        { method: 'DELETE' },
      )
      await fetchRecords()
    } catch (e) {}
  }

  const deleteRecordLedger = async (lg) => {
    if (!await askConfirm(uiText('确定删除这条记账记录吗？'))) return
    try {
      await apiFetch(
        `/api/records/ledger/${encodeURIComponent(lg.user_id)}/${encodeURIComponent(lg.id)}`,
        { method: 'DELETE' },
      )
      await fetchRecords()
    } catch (e) {}
  }

  const deleteRecordMeme = async (m) => {
    if (!await askConfirm(`${uiText('确定删除群梗「')}${m.term}${uiText('」吗？')}`)) return
    try {
      await apiFetch(
        `/api/records/meme/${encodeURIComponent(m.bucket)}/${encodeURIComponent(m.term)}`,
        { method: 'DELETE' },
      )
      await fetchRecords()
    } catch (e) {}
  }

  const recordStatusBadge = (status) => {
    const map = {
      pending: '待审批',
      published: '已发布',
      deleted: '已删除',
      replaced: '已替换',
    }
    return map[status] || status || '-'
  }

  const draftTabJump = (tabId) => {
    navigateToTab(tabId)
  }

  const openTaskModal = (task) => {
    editingTask.value = task
    if (task) {
      Object.assign(taskForm, {
        name: task.name,
        schedule_type: task.schedule_type,
        schedule_value: task.schedule_value,
        action_type: task.action_type,
        target_id: task.target_id,
        content: task.content,
      })
    } else {
      Object.assign(taskForm, {
        name: '',
        schedule_type: 'daily',
        schedule_value: '08:30',
        action_type: 'ai_group_msg',
        target_id: overview.groups[0]?.group_id || 0,
        content: '现在是早上8点半，请以双子座星猫的身份向大家发一句可爱的早安问候喵！',
      })
    }
    showTaskModal.value = true
  }

  const saveTask = async () => {
    if (!taskForm.name.trim()) return showToast(uiText('任务名称不能为空'), 'error')
    if (!String(taskForm.schedule_value || '').trim())
      return showToast(uiText('调度时间/间隔不能为空'), 'error')
    try {
      if (editingTask.value?.id) {
        await apiFetch(`/api/tasks/${editingTask.value.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskForm),
        })
        showToast(uiText('任务已更新'))
      } else {
        await apiFetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskForm),
        })
        showToast(uiText('任务创建成功'))
      }
      showTaskModal.value = false
      fetchTasks()
      fetchOverview()
    } catch (e) {}
  }

  const toggleTask = async (id) => {
    try {
      await apiFetch(`/api/tasks/${id}/toggle`, { method: 'POST' })
      fetchTasks()
      fetchOverview()
    } catch (e) {}
  }

  const runningTaskId = ref(null)
  const runTaskNow = async (id) => {
    if (runningTaskId.value) return // Debounce
    runningTaskId.value = id
    try {
      showToast(uiText('已发起立即执行...'), 'info')
      const res = await apiFetch(`/api/tasks/${id}/run`, { method: 'POST' })
      if (res.success) {
        showToast(`${uiText('执行成功:')} ${res.message}`, 'success')
      } else {
        showToast(`${uiText('执行报错:')} ${res.message}`, 'error')
      }
      await fetchTasks()
    } catch (e) {
      showToast(`${uiText('执行失败:')} ${e.message}`, 'error')
    } finally {
      runningTaskId.value = null
    }
  }

  const deleteTask = async (id) => {
    if (!await askConfirm(uiText('确定删除该定时任务吗？'))) return
    try {
      await apiFetch(`/api/tasks/${id}`, { method: 'DELETE' })
      showToast(uiText('任务已删除'))
      fetchTasks()
      fetchOverview()
    } catch (e) {}
  }

  // Group Toggle
  const toggleGroupStatus = async (g) => {
    const newStatus = !g.status?.enable
    try {
      await apiFetch('/group_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ group_id: g.group_id, is_enable: newStatus }),
      })
      g.status.enable = newStatus
      showToast(`${uiText('群')} ${g.group_id} ${newStatus ? uiText('已启用') : uiText('已禁用')}`)
      fetchOverview()
    } catch (e) {}
  }

  // Plugin Toggle within Group
  // AI 星猫主服务的群内独立开关：群总开关是总闸，插件键 ai_agent 独立控制
  const aiAgentEnabled = (g) => !!g?.status?.enable && g?.status?.plugins?.ai_agent !== false
  // 普通插件徽章（ai_agent 有独立的开关条，不再重复显示为插件）
  const pluginChips = (g) => Object.entries(g?.status?.plugins || {}).filter(([k]) => k !== 'ai_agent')

  const togglePluginStatus = async (g, pName) => {
    if (!g.status) g.status = { enable: true, plugins: {} }
    if (!g.status.plugins) g.status.plugins = {}
    const currentStatus =
      pName === 'ai_agent' ? g.status.plugins.ai_agent !== false : !!g.status.plugins[pName]
    const newStatus = !currentStatus
    try {
      await apiFetch('/group_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          group_id: g.group_id,
          plugin_name: pName,
          is_enable: newStatus,
        }),
      })
      g.status.plugins[pName] = newStatus
      const label = pName === 'ai_agent' ? uiText('AI 星猫主服务') : `${uiText('插件 [')}${pName}]`
      showToast(
        `${uiText('群 [')}${g.group_name || g.group_id}] ${label} ${newStatus ? uiText('已启用') : uiText('已禁用')}`,
      )
      fetchOverview()
    } catch (e) {}
  }

  // ==========================================
  // Tools & MCP Center
  // ==========================================
  const toolsSubTab = ref('mcp')
  const nativeTools = ref([])
  const mcpServers = ref([])
  const pingingId = ref('')
  const showMcpServerModal = ref(false)
  const editingMcpServer = ref(null)
  const savingMcpServer = ref(false)
  const mcpServerForm = reactive({
    id: '',
    name: '',
    description: '',
    type: 'stdio',
    command: 'python',
    argsText: 'gemini_qq_bot/tools/mcp/builtin_server.py',
    envJson: '',
    url: '',
    enabled: true,
  })

  const showToolTestModal = ref(false)
  const toolTesting = ref(false)
  const toolTestResult = ref(null)
  const toolTestDuration = ref(0)
  const currentSelectedTool = ref('')
  const toolTestForm = reactive({
    tool_name: '',
    server_id: '',
    arguments_json: '{}',
  })

  const allMcpTools = computed(() => {
    const list = []
    for (const s of mcpServers.value) {
      for (const t of s.tools || []) {
        list.push({
          ...t,
          server_id: s.id,
          server_name: s.name,
        })
      }
    }
    return list
  })

  const fetchToolsAndMcp = async () => {
    try {
      const [tRes, mRes] = await Promise.all([apiFetch('/api/tools'), apiFetch('/api/mcp/servers')])
      nativeTools.value = Array.isArray(tRes)
        ? tRes
        : Array.isArray(tRes?.native_tools)
          ? tRes.native_tools
          : []
      mcpServers.value = Array.isArray(mRes) ? mRes : []
    } catch (e) {
      console.warn('获取工具与 MCP 列表失败:', e)
    }
  }

  const toggleNativeTool = async (t) => {
    try {
      const res = await apiFetch(`/api/tools/${encodeURIComponent(t.name)}/toggle`, {
        method: 'POST',
        body: JSON.stringify({ enabled: !t.enabled }),
      })
      t.enabled = res.enabled
      showToast(`${uiText('工具 [')}${t.name}] ${t.enabled ? uiText('已启用') : uiText('已禁用')}`)
    } catch (e) {
      showToast(`${uiText('切换失败:')} ${e.message}`, 'error')
    }
  }

  const togglingMcpId = ref(null)
  const toggleMcpServer = async (s) => {
    if (togglingMcpId.value === s.id) return // Debounce
    togglingMcpId.value = s.id
    try {
      showToast(
        `${s.enabled ? uiText('停用中') : uiText('启用中')} ${uiText('MCP 服务 [')}${s.name}]...`,
        'info',
      )
      const res = await apiFetch(`/api/mcp/servers/${encodeURIComponent(s.id)}/toggle`, {
        method: 'POST',
        body: JSON.stringify({ enabled: !s.enabled }),
      })
      s.enabled = res.enabled
      s.connected = res.connected
      showToast(
        `${uiText('MCP 服务 [')}${s.name}] ${s.enabled ? uiText('已启用') : uiText('已禁用')}`,
        'success',
      )
      await fetchToolsAndMcp()
    } catch (e) {
      showToast(`${uiText('切换失败:')} ${e.message}`, 'error')
    } finally {
      togglingMcpId.value = null
    }
  }

  const pingMcpServer = async (s) => {
    if (pingingId.value === s.id) return // Debounce
    pingingId.value = s.id
    try {
      showToast(`${uiText('正在测试连接 MCP 服务 [')}${s.name}]...`, 'info')
      const res = await apiFetch(`/api/mcp/servers/${s.id}/ping`, { method: 'POST' })
      if (res.connected) {
        s.connected = true
        s.tools = res.tools || []
        s.last_error = null
        showToast(`${uiText('连接成功！发现')} ${res.tools_count || 0} ${uiText('个 MCP 工具')}`, 'success')
      } else {
        s.connected = false
        s.last_error = res.error || uiText('连接失败')
        showToast(`${uiText('连接失败:')} ${res.error || uiText('无法建立握手')}`, 'error')
      }
    } catch (e) {
      showToast(`${uiText('连接测试异常:')} ${e.message}`, 'error')
    } finally {
      pingingId.value = ''
    }
  }

  const deleteMcpServer = async (id) => {
    if (!await askConfirm(`${uiText('确定删除 MCP 服务 [')}${id}${uiText('] 吗？')}`)) return
    try {
      await apiFetch(`/api/mcp/servers/${id}`, { method: 'DELETE' })
      showToast(uiText('MCP 服务已删除'))
      fetchToolsAndMcp()
    } catch (e) {}
  }

  const openMcpServerModal = (server) => {
    editingMcpServer.value = server
    if (server) {
      Object.assign(mcpServerForm, {
        id: server.id,
        name: server.name,
        description: server.description || '',
        type: server.type || 'stdio',
        command: server.command || 'python',
        argsText: (server.args || []).join('\n'),
        envJson: server.env ? JSON.stringify(server.env, null, 2) : '',
        url: server.url || '',
        enabled: server.enabled !== false,
      })
    } else {
      Object.assign(mcpServerForm, {
        id: 'mcp_server_' + Date.now().toString().slice(-4),
        name: '',
        description: '',
        type: 'stdio',
        command: 'python',
        argsText: '',
        envJson: '',
        url: '',
        enabled: true,
      })
    }
    showMcpServerModal.value = true
  }

  const applyMcpPreset = (preset) => {
    if (preset === 'builtin') {
      mcpServerForm.id = 'builtin_time_calc'
      mcpServerForm.name = uiText('通用实用工具套件')
      mcpServerForm.description = uiText('提供实时高精度日期时间、安全数学计算器与运行状态')
      mcpServerForm.type = 'stdio'
      mcpServerForm.command = 'python'
      mcpServerForm.argsText = 'gemini_qq_bot/tools/mcp/builtin_server.py'
      mcpServerForm.envJson = '{\n  "PYTHONIOENCODING": "utf-8"\n}'
    } else if (preset === 'sqlite') {
      mcpServerForm.id = 'mcp_sqlite'
      mcpServerForm.name = uiText('SQLite 数据库查询器')
      mcpServerForm.description = uiText('通过 MCP 标准协议安全检索并管理 SQLite 数据库')
      mcpServerForm.type = 'stdio'
      mcpServerForm.command = 'npx'
      mcpServerForm.argsText = '-y\n@modelcontextprotocol/server-sqlite\n--db-path\ntest.db'
      mcpServerForm.envJson = ''
    } else if (preset === 'fetch') {
      mcpServerForm.id = 'mcp_fetch'
      mcpServerForm.name = uiText('网页内容提取 MCP')
      mcpServerForm.description = uiText('获取指定网页内容并转换为 Markdown 供大模型分析')
      mcpServerForm.type = 'stdio'
      mcpServerForm.command = 'uvx'
      mcpServerForm.argsText = 'mcp-server-fetch'
      mcpServerForm.envJson = ''
    }
  }

  const saveMcpServer = async () => {
    if (!mcpServerForm.id.trim()) return showToast(uiText('服务标识 ID 不能为空'), 'error')
    if (!mcpServerForm.name.trim()) return showToast(uiText('显示名称不能为空'), 'error')

    let envObj = {}
    if (mcpServerForm.envJson.trim()) {
      try {
        envObj = JSON.parse(mcpServerForm.envJson.trim())
      } catch (e) {
        return showToast(uiText('环境变量 JSON 格式非法'), 'error')
      }
    }

    const argsList = mcpServerForm.argsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      id: mcpServerForm.id.trim(),
      name: mcpServerForm.name.trim(),
      description: mcpServerForm.description.trim(),
      type: mcpServerForm.type,
      command: mcpServerForm.command.trim(),
      args: argsList,
      env: envObj,
      url: mcpServerForm.url.trim(),
      enabled: mcpServerForm.enabled,
    }

    savingMcpServer.value = true
    try {
      if (editingMcpServer.value) {
        await apiFetch(`/api/mcp/servers/${payload.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        showToast(uiText('MCP 服务已更新'))
      } else {
        await apiFetch('/api/mcp/servers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        showToast(uiText('MCP 服务已创建并就绪'))
      }
      showMcpServerModal.value = false
      fetchToolsAndMcp()
    } catch (e) {
    } finally {
      savingMcpServer.value = false
    }
  }

  const openToolTestModal = (toolName = '', serverId = '') => {
    toolTestResult.value = null
    toolTestDuration.value = 0
    if (toolName) {
      if (serverId) {
        currentSelectedTool.value = `mcp:${serverId}:${toolName}`
      } else {
        const isNat = nativeTools.value.some((t) => t.name === toolName)
        if (isNat) {
          currentSelectedTool.value = `native:${toolName}`
        } else {
          const found = allMcpTools.value.find((t) => t.name === toolName)
          if (found) {
            currentSelectedTool.value = `mcp:${found.server_id}:${toolName}`
          } else {
            currentSelectedTool.value = `native:${toolName}`
          }
        }
      }
    } else {
      if (allMcpTools.value.length > 0) {
        const first = allMcpTools.value[0]
        currentSelectedTool.value = `mcp:${first.server_id}:${first.name}`
      } else if (nativeTools.value.length > 0) {
        currentSelectedTool.value = `native:${nativeTools.value[0].name}`
      }
    }
    onToolSelectChange()
    showToolTestModal.value = true
  }

  const onToolSelectChange = () => {
    const val = currentSelectedTool.value
    if (!val) return
    const parts = val.split(':')
    if (parts[0] === 'mcp') {
      toolTestForm.server_id = parts[1]
      toolTestForm.tool_name = parts[2]
    } else {
      toolTestForm.server_id = ''
      toolTestForm.tool_name = parts[1]
    }
    fillDefaultArgs()
  }

  const fillDefaultArgs = () => {
    const tName = toolTestForm.tool_name
    const samples = {
      get_current_time: '{\n  "format": "readable"\n}',
      calculate_expression: '{\n  "expression": "math.sqrt(144) + 25 * 4"\n}',
      query_system_status: '{\n  "include_hardware": true\n}',
      search_rag_memory: JSON.stringify({ query: uiText('主人最爱吃的食物是什么？'), top_k: 3 }, null, 2),
      read_notes: '{\n  "query": ""\n}',
      write_note: JSON.stringify({ content: uiText('主人喜欢吃草莓蛋糕') }, null, 2),
      read_persona: '{}',
      read_system_prompt: '{}',
      read_master_prompt: '{}',
    }
    toolTestForm.arguments_json = samples[tName] || '{\n\n}'
  }

  const runToolTest = async () => {
    let args = {}
    if (toolTestForm.arguments_json.trim()) {
      try {
        args = JSON.parse(toolTestForm.arguments_json.trim())
      } catch (e) {
        return showToast(uiText('入参参数 JSON 格式非法'), 'error')
      }
    }
    toolTesting.value = true
    toolTestResult.value = null
    const startTime = Date.now()
    try {
      let res
      if (toolTestForm.server_id) {
        res = await apiFetch(`/api/mcp/servers/${encodeURIComponent(toolTestForm.server_id)}/call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool_name: toolTestForm.tool_name,
            arguments: args,
          }),
        })
      } else {
        res = await apiFetch('/api/tools/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tool_name: toolTestForm.tool_name,
            arguments: args,
          }),
        })
      }
      toolTestResult.value = res?.output ?? res?.result ?? res
      toolTestDuration.value = Date.now() - startTime
      if (res?.success === false) {
        showToast(uiText('工具调用失败'), 'error')
      } else {
        showToast(uiText('工具调用成功'))
      }
    } catch (e) {
      toolTestResult.value = `${uiText('调用报错:')} ${e.message}`
    } finally {
      toolTesting.value = false
    }
  }

  // Utilities
  const formatTime = (ts) => {
    if (!ts) return '-'
    const d = new Date(ts * 1000)
    return d.toLocaleString(document.documentElement.lang, { hour12: false })
  }

  // ---- 会话列表展示辅助 ----
  const fmtCompact = (n) => {
    const v = Number(n) || 0
    const trim = (x) => x.toFixed(1).replace(/\.0$/, '')
    if (v >= 1e9) return `${trim(v / 1e9)}B`
    if (v >= 1e6) return `${trim(v / 1e6)}M`
    if (v >= 1e4) return `${trim(v / 1e3)}K`
    return v.toLocaleString()
  }
  const sessionKind = (s) => {
    if (s && (s.type === 'shared' || s.scope === 'group_shared')) return 'shared'
    const scope = String((s && s.scope) || '')
    if (scope.startsWith('group_')) return 'group'
    if (scope.startsWith('private_')) return 'private'
    return 'system'
  }
  const sessionDisplayName = (s) => {
    if (!s) return ''
    if (sessionKind(s) === 'shared') return uiText('全部群聊共享上下文')
    if (s.target_name && s.target_name !== s.scope) return s.target_name
    const kind = sessionKind(s)
    if (kind === 'group') return `${uiText('群聊')} ${s.target_id || ''}`.trim()
    if (kind === 'private') return `${uiText('私聊')} ${s.target_id || ''}`.trim()
    return s.scope
  }
  const fmtSessionClock = (ts) => {
    if (!ts) return '-'
    const d = new Date(ts * 1000)
    const pad = (x) => String(x).padStart(2, '0')
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const fmtRelative = (ts) => {
    if (!ts) return '-'
    const diff = Math.max(0, Date.now() / 1000 - ts)
    if (diff < 60) return uiText('刚刚')
    if (diff < 3600) return `${Math.floor(diff / 60)} ${uiText('分钟前')}`
    if (diff < 86400) return `${Math.floor(diff / 3600)} ${uiText('小时前')}`
    if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} ${uiText('天前')}`
    return fmtSessionClock(ts).split(' ')[0]
  }
  const cacheHitPct = (s) => {
    const u = (s && s.token_usage) || {}
    const p = Number(u.prompt_tokens) || 0
    const c = Number(u.cached_tokens) || 0
    if (!p || !c) return 0
    return Math.min(100, Math.round((c / p) * 100))
  }
  const SPEAKER_TONES = [
    'bg-sky-100 text-sky-700 ring-sky-200',
    'bg-violet-100 text-violet-700 ring-violet-200',
    'bg-emerald-100 text-emerald-700 ring-emerald-200',
  ]
  const speakerTone = (i) => SPEAKER_TONES[i % SPEAKER_TONES.length]

  const getRoleLabel = (role) => {
    const map = {
      assistant: uiText('星猫'),
      user: uiText('用户'),
      note: uiText('小本本'),
      handoff: uiText('交接'),
    }
    return map[role] || role
  }

  const getRoleBadgeClass = (role) => {
    const map = {
      assistant: 'bg-teal-50 text-teal-700 border border-teal-200',
      user: 'bg-slate-100 text-slate-600 border border-slate-200',
      note: 'bg-amber-50 text-amber-700 border border-amber-200',
      handoff: 'bg-rose-50 text-rose-700 border border-rose-200',
    }
    return map[role] || 'bg-slate-100 text-slate-500 border border-slate-200'
  }

  const getScoreBadgeClass = (score) => {
    if (score >= 0.7) return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    if (score >= 0.5) return 'bg-teal-50 text-teal-700 border border-teal-200'
    return 'bg-amber-50 text-amber-700 border border-amber-200'
  }

  const getActionLabel = (act) => {
    const map = {
      ai_group_msg: uiText('AI 自主思考群消息'),
      ai_private_msg: uiText('AI 自主思考私聊'),
      send_group_msg: uiText('发送固定群消息'),
      send_private_msg: uiText('发送固定私聊'),
      auto_handoff: uiText('自动写交接文档'),
    }
    return map[act] || act
  }

  // =====================================================================
  // Circuit Breaker State & Methods (模型熔断长期记忆)
  // =====================================================================
  const cbData = reactive({
    providers: [],
    active_provider_id: '',
    models: [],
    candidate_order: [],
    primary_model: '',
    fallback_models: [],
    config: { request_timeout: 15, threshold: 2, cooldown: 300, base_url: '' },
    store_file: '',
    timestamp: 0,
  })
  const cbSelectedProviderId = ref('')
  const cbLoading = ref(false)
  const pingingModel = ref('')
  const cbConfigForm = reactive({
    request_timeout: 15,
    threshold: 2,
    cooldown: 300,
  })
  const cbConfigSaving = ref(false)

  const selectedCbProvider = computed(() => {
    const list = cbData.providers || []
    if (!list.length) {
      return {
        id: '',
        name: '当前默认配置',
        base_url: cbData.config?.base_url || '',
        is_active: true,
        enabled: true,
        timeout: cbData.config?.request_timeout || 15,
        primary_model: cbData.primary_model || '',
        fallback_models: cbData.fallback_models || [],
        candidate_order: cbData.candidate_order || [],
        models: cbData.models || [],
        healthy_count: (cbData.models || []).filter((m) => !m.is_degraded).length,
        degraded_count: (cbData.models || []).filter((m) => m.is_degraded).length,
      }
    }
    return (
      list.find((p) => p.id === cbSelectedProviderId.value) ||
      list.find((p) => p.id === cbData.active_provider_id) ||
      list[0]
    )
  })

  const fetchCircuitBreaker = async () => {
    cbLoading.value = true
    try {
      const data = await apiFetch('/api/circuit_breaker')
      cbData.providers = data.providers || []
      cbData.active_provider_id = data.active_provider_id || ''
      cbData.models = data.models || []
      cbData.candidate_order = data.candidate_order || []
      cbData.primary_model = data.primary_model || ''
      cbData.fallback_models = data.fallback_models || []
      cbData.config = data.config || {}
      cbData.store_file = data.store_file || ''
      cbData.timestamp = data.timestamp || 0

      const hasSelected = cbData.providers.some((p) => p.id === cbSelectedProviderId.value)
      if (!hasSelected) {
        cbSelectedProviderId.value = cbData.active_provider_id || cbData.providers[0]?.id || ''
      }

      cbConfigForm.request_timeout = data.config.request_timeout || 15
      cbConfigForm.threshold = data.config.threshold || 2
      cbConfigForm.cooldown = data.config.cooldown || 300
    } catch (e) {
      console.error('Failed to fetch circuit breaker:', e)
    } finally {
      cbLoading.value = false
    }
  }

  const doModelAction = async (modelName, action) => {
    try {
      await apiFetch('/api/circuit_breaker/action', {
        method: 'POST',
        body: JSON.stringify({
          model: modelName,
          action,
          provider_id: cbSelectedProviderId.value || cbData.active_provider_id || '',
        }),
      })
      showToast(`${uiText('模型 [')}${modelName}${uiText('] 操作成功！')}`)
      await fetchCircuitBreaker()
    } catch (e) {
      showToast(`${uiText('操作失败:')} ${e.message}`, 'error')
    }
  }

  const pingModel = async (modelName) => {
    pingingModel.value = modelName
    try {
      const res = await apiFetch('/api/circuit_breaker/ping', {
        method: 'POST',
        body: JSON.stringify({
          model: modelName,
          provider_id: cbSelectedProviderId.value || cbData.active_provider_id || '',
        }),
      })
      if (res.success) {
        showToast(
          `${uiText('模型 [')}${modelName}${uiText('] 探测成功！耗时:')} ${res.latency_ms}${uiText('ms | 回复:')} ${res.reply}`,
          'success',
        )
      } else {
        showToast(
          `${uiText('模型 [')}${modelName}${uiText('] 探测失败 (')}${res.latency_ms}ms): ${res.error}`,
          'error',
        )
      }
      await fetchCircuitBreaker()
    } catch (e) {
      showToast(`${uiText('探测出错:')} ${e.message}`, 'error')
    } finally {
      pingingModel.value = ''
    }
  }

  const resetAllCircuitBreakers = async () => {
    const pName = selectedCbProvider.value?.name || uiText('当前供应商')
    if (!await askConfirm(`${uiText('确定要重置【')}${pName}${uiText('】下所有模型的熔断与超时状态吗？')}`)) return
    try {
      await apiFetch('/api/circuit_breaker/reset_all', {
        method: 'POST',
        body: JSON.stringify({
          provider_id: cbSelectedProviderId.value || cbData.active_provider_id || '',
        }),
      })
      showToast(`【${pName}${uiText('】模型熔断与超时状态已重置为健康！')}`)
      await fetchCircuitBreaker()
    } catch (e) {
      showToast(`${uiText('重置失败:')} ${e.message}`, 'error')
    }
  }

  const saveCbConfig = async () => {
    cbConfigSaving.value = true
    try {
      await apiFetch('/api/circuit_breaker/config', {
        method: 'POST',
        body: JSON.stringify(cbConfigForm),
      })
      showToast(uiText('熔断与超时全局配置已保存并热重载生效！'))
      await fetchCircuitBreaker()
    } catch (e) {
      showToast(`${uiText('保存失败:')} ${e.message}`, 'error')
    } finally {
      cbConfigSaving.value = false
    }
  }

  // =====================================================================
  // Sessions & Token Metrics (会话与 Token 治理)
  // =====================================================================
  const sessionMetricsData = reactive({
    metrics: {
      llm: {
        total_requests: 0,
        total_prompt_tokens: 0,
        total_completion_tokens: 0,
        total_tokens: 0,
        total_cached_tokens: 0,
        prompt_cache_hit_ratio: 0,
        by_model: {},
        by_scope: {},
        daily: {},
      },
      embedding: {
        total_requests: 0,
        cache_hits: 0,
        cache_misses: 0,
        cache_hit_ratio: 0,
      },
      last_updated: 0,
    },
    sessions: [],
    loading: false,
  })

  const showContextModal = ref(false)
  const activeContext = reactive({
    scope: '',
    target_name: '',
    mode: 'prompt',
    turns: [],
    loading: false,
    total_messages: 0,
    prompt_count: 0,
    prompt_tokens_est: 0,
    token_usage: { total_tokens: 0, prompt_tokens: 0, completion_tokens: 0, cached_tokens: 0, requests: 0 },
  })

  const fetchSessionsAndMetrics = async () => {
    sessionMetricsData.loading = true
    try {
      const [metricsRes, sessionsRes] = await Promise.all([
        apiFetch('/api/metrics'),
        apiFetch('/api/sessions'),
      ])
      sessionMetricsData.metrics = metricsRes || sessionMetricsData.metrics
      sessionMetricsData.sessions = sessionsRes.sessions || []
      if (typeof sessionsRes?.shared_group_context === 'boolean' && !contextConfigDirty.value) {
        contextConfigForm.shared_group_context = sessionsRes.shared_group_context
      }
    } catch (e) {
      console.error('Failed to fetch sessions and metrics:', e)
    } finally {
      sessionMetricsData.loading = false
    }
  }

  const openContextModal = async (session, mode = 'prompt') => {
    activeContext.scope = session.scope
    activeContext.target_name = session.target_name || session.scope
    activeContext.mode = mode
    activeContext.turns = []
    activeContext.prompt_tokens_est = session.prompt_tokens_est || 0
    activeContext.token_usage = session.token_usage || {
      total_tokens: 0,
      prompt_tokens: 0,
      completion_tokens: 0,
      cached_tokens: 0,
      requests: 0,
    }
    activeContext.loading = true
    showContextModal.value = true
    try {
      const res = await apiFetch(`/api/sessions/${encodeURIComponent(session.scope)}/context?mode=${mode}`)
      activeContext.turns = res.turns || []
      activeContext.total_messages = res.total_messages || activeContext.turns.length
      activeContext.prompt_tokens_est = res.prompt_tokens_est || activeContext.prompt_tokens_est
      activeContext.token_usage = res.token_usage || activeContext.token_usage
      if (mode === 'prompt') activeContext.prompt_count = res.total
    } catch (e) {
      showToast(`${uiText('读取上下文失败:')} ${e.message}`, 'error')
    } finally {
      activeContext.loading = false
    }
  }

  const switchContextMode = async (newMode) => {
    if (activeContext.mode === newMode) return
    activeContext.mode = newMode
    await refreshContextTurns()
  }

  const refreshContextTurns = async () => {
    if (!activeContext.scope) return
    activeContext.loading = true
    try {
      const res = await apiFetch(
        `/api/sessions/${encodeURIComponent(activeContext.scope)}/context?mode=${activeContext.mode}`,
      )
      activeContext.turns = res.turns || []
      activeContext.total_messages = res.total_messages || activeContext.turns.length
      activeContext.prompt_tokens_est = res.prompt_tokens_est || activeContext.prompt_tokens_est
      activeContext.token_usage = res.token_usage || activeContext.token_usage
      if (activeContext.mode === 'prompt') activeContext.prompt_count = res.total
    } catch (e) {
      showToast(`${uiText('刷新失败:')} ${e.message}`, 'error')
    } finally {
      activeContext.loading = false
    }
  }

  const deleteTurn = async (turnIndex) => {
    if (!await askConfirm(`${uiText('确定要删除第')} ${turnIndex + 1} ${uiText('条上下文消息吗？')}`)) return
    try {
      await apiFetch(`/api/sessions/${encodeURIComponent(activeContext.scope)}/turns/${turnIndex}`, {
        method: 'DELETE',
      })
      showToast(uiText('该条消息已从短程上下文中删除！'))
      await refreshContextTurns()
      await fetchSessionsAndMetrics()
    } catch (e) {
      showToast(`${uiText('删除消息失败:')} ${e.message}`, 'error')
    }
  }

  const clearSessionContext = async (scope) => {
    if (!await askConfirm(`${uiText('确定要清空会话 [')}${scope}${uiText('] 的全部短程上下文吗？')}`)) return
    try {
      await apiFetch(`/api/sessions/${encodeURIComponent(scope)}`, { method: 'DELETE' })
      showToast(uiText('该会话上下文已全部清空！'))
      if (showContextModal.value && activeContext.scope === scope) {
        activeContext.turns = []
      }
      await fetchSessionsAndMetrics()
    } catch (e) {
      showToast(`${uiText('清空失败:')} ${e.message}`, 'error')
    }
  }

  const deleteSessionAndMemory = async (session) => {
    if (!session || !session.scope) return
    const label = sessionDisplayName(session)
    if (
      !await askConfirm(
        `${uiText('确定彻底删除会话 [')}${label} / ${session.scope}${uiText('] 及其全部聊天记录、交接档案与 PostgreSQL 向量记忆吗？此操作不可恢复！')}`,
      )
    )
      return
    try {
      const res = await apiFetch(`/api/sessions/${encodeURIComponent(session.scope)}?purge=true`, {
        method: 'DELETE',
      })
      showToast(res.detail || uiText('已彻底删除会话及 PostgreSQL 记忆'))
      if (showContextModal.value && activeContext.scope === session.scope) {
        showContextModal.value = false
        activeContext.turns = []
      }
      await Promise.all([fetchSessionsAndMetrics(), fetchMemoryStats()])
      delete _tabFetchedAt.traces
    } catch (e) {
      showToast(`${uiText('彻底删除失败:')} ${e.message}`, 'error')
    }
  }

  const triggerSessionHandoff = async (scope) => {
    if (
      !await askConfirm(`${uiText('确定要立即为会话 [')}${scope}${uiText('] 归档提炼交接笔记并重置短程上下文吗？')}`)
    )
      return
    try {
      showToast(uiText('正在提炼交接笔记，请稍候...'), 'info')
      await apiFetch(`/api/sessions/${encodeURIComponent(scope)}/handoff`, { method: 'POST' })
      showToast(uiText('交接笔记归档完成，短程上下文已安全释放！'))
      if (showContextModal.value && activeContext.scope === scope) {
        activeContext.turns = []
      }
      await fetchSessionsAndMetrics()
    } catch (e) {
      showToast(`${uiText('交接失败:')} ${e.message}`, 'error')
    }
  }

  const resetMetrics = async () => {
    if (!await askConfirm(uiText('确定要清零所有 Token 消耗统计与缓存命中记录吗？此操作不可逆！'))) return
    try {
      await apiFetch('/api/metrics/reset', { method: 'POST' })
      showToast(uiText('Token 与缓存统计数据已全部清零！'))
      await fetchSessionsAndMetrics()
    } catch (e) {
      showToast(`${uiText('重置统计失败:')} ${e.message}`, 'error')
    }
  }

  // =====================================================================
  // AI Execution Traces & Shared Context Window Governance (推理调用链)
  // =====================================================================
  const tracesData = reactive({
    traces: [],
    summary: {
      total_traces: 0,
      success_count: 0,
      error_count: 0,
      success_rate: 1.0,
      avg_latency_ms: 0,
      total_prompt_tokens: 0,
      total_completion_tokens: 0,
      total_cached_tokens: 0,
      total_tokens: 0,
      cache_hit_ratio: 0,
      total_tool_calls: 0,
      total_llm_calls: 0,
      handoff_count: 0,
      models: [],
    },
    context_window: {
      scope: 'group_shared',
      shared_group_context: true,
      used_tokens: 0,
      max_context_tokens: 32768,
      threshold_ratio: 0.8,
      threshold_tokens: 26214,
      usage_ratio: 0,
      usage_pct: 0,
      turn_count: 0,
      pending_since_handoff: 0,
      last_handoff_at: 0,
    },
    loading: false,
  })
  const tracesFilterStatus = ref('')
  const tracesFilterModel = ref('')
  const tracesSearchQuery = ref('')
  const expandedTraceId = ref('')
  const contextConfigForm = reactive({
    shared_group_context: true,
    max_context_tokens: 32768,
    auto_handoff_pct: 80,
  })
  const contextConfigDirty = ref(false)
  const contextConfigSaving = ref(false)
  const contextHandoffRunning = ref(false)

  const fetchTraces = async () => {
    tracesData.loading = true
    try {
      const prevDetails = new Map()
      for (const old of tracesData.traces || []) {
        if (old && old.trace_id && old.steps_loaded && Array.isArray(old.steps)) {
          prevDetails.set(old.trace_id, old)
        }
      }
      const res = await apiFetch('/api/traces?limit=25&summary=1')
      tracesData.traces = (res.traces || []).map((t) => {
        const cached = prevDetails.get(t.trace_id)
        if (cached && t.steps_loaded === false) {
          return { ...t, steps: cached.steps, traceback: cached.traceback, steps_loaded: true }
        }
        return t
      })
      if (res.summary) tracesData.summary = res.summary
      if (res.context_window) {
        tracesData.context_window = res.context_window
        if (!contextConfigDirty.value) {
          contextConfigForm.shared_group_context = Boolean(res.context_window.shared_group_context)
          contextConfigForm.max_context_tokens = Number(res.context_window.max_context_tokens || 32768)
          contextConfigForm.auto_handoff_pct = Math.round(
            Number(res.context_window.threshold_ratio || 0.8) * 100,
          )
        }
      }
    } catch (e) {
      console.error('Failed to fetch traces:', e)
    } finally {
      tracesData.loading = false
    }
  }

  const filteredTraces = computed(() => {
    let list = tracesData.traces || []
    if (tracesFilterStatus.value) {
      list = list.filter((t) => t.status === tracesFilterStatus.value)
    }
    if (tracesFilterModel.value) {
      const m = tracesFilterModel.value.toLowerCase()
      list = list.filter((t) =>
        String(t.model || '')
          .toLowerCase()
          .includes(m),
      )
    }
    if (tracesSearchQuery.value && tracesSearchQuery.value.trim()) {
      const q = tracesSearchQuery.value.trim().toLowerCase()
      list = list.filter((t) => {
        const basic = [
          t.target_name,
          t.speaker,
          t.user_text,
          t.final_reply,
          t.model,
          t.error,
          t.scope,
          t.source_scope,
        ]
          .map((x) => String(x || '').toLowerCase())
          .join(' ')
        if (basic.includes(q)) return true
        return (t.steps || []).some((s) => JSON.stringify(s).toLowerCase().includes(q))
      })
    }
    return list
  })

  const toggleTraceExpand = async (traceId) => {
    if (expandedTraceId.value === traceId) {
      expandedTraceId.value = ''
      return
    }
    expandedTraceId.value = traceId
    const target = (tracesData.traces || []).find((t) => t.trace_id === traceId)
    if (!target || target.steps_loaded || (Array.isArray(target.steps) && target.steps.length > 0)) {
      return
    }
    try {
      target._loadingSteps = true
      const detail = await apiFetch(`/api/traces/${encodeURIComponent(traceId)}`)
      if (detail && detail.trace) {
        Object.assign(target, detail.trace, { steps_loaded: true, _loadingSteps: false })
      } else {
        target._loadingSteps = false
      }
    } catch (e) {
      target._loadingSteps = false
      console.error('Failed to fetch trace detail:', e)
    }
  }

  const clearTraces = async () => {
    if (!await askConfirm(uiText('确定要清空所有历史推理调用链记录吗？'))) return
    try {
      await apiFetch('/api/traces/clear', { method: 'POST' })
      tracesData.traces = []
      expandedTraceId.value = ''
      showToast(uiText('推理调用链记录已清空'))
      await fetchTraces()
    } catch (e) {
      showToast(`${uiText('清空调用链失败:')} ${e.message}`, 'error')
    }
  }

  const saveContextWindowConfig = async () => {
    contextConfigSaving.value = true
    try {
      const res = await apiFetch('/api/traces/context/config', {
        method: 'POST',
        body: JSON.stringify({
          shared_group_context: Boolean(contextConfigForm.shared_group_context),
          max_context_tokens: Number(contextConfigForm.max_context_tokens) || 32768,
          auto_handoff_context_ratio: (Number(contextConfigForm.auto_handoff_pct) || 80) / 100,
        }),
      })
      contextConfigDirty.value = false
      if (res.context_window) tracesData.context_window = res.context_window
      showToast(res.detail || uiText('上下文策略已保存'))
    } catch (e) {
      showToast(`${uiText('保存上下文策略失败:')} ${e.message}`, 'error')
    } finally {
      contextConfigSaving.value = false
    }
  }

  const toggleSharedGroupContext = async () => {
    if (contextConfigSaving.value) return
    contextConfigForm.shared_group_context = !contextConfigForm.shared_group_context
    await saveContextWindowConfig()
    delete _tabFetchedAt.sessions_metrics
    delete _tabFetchedAt.traces
    await (currentTab.value === 'traces' ? fetchTraces() : fetchSessionsAndMetrics())
  }

  const triggerSharedContextHandoff = async () => {
    const scope = tracesData.context_window.scope || 'group_shared'
    if (!await askConfirm(`${uiText('确定立即为 [')}${scope}${uiText('] 编写交接文档并清理当前短程上下文吗？')}`))
      return
    contextHandoffRunning.value = true
    try {
      const res = await apiFetch('/api/traces/context/handoff', {
        method: 'POST',
        body: JSON.stringify({ scope }),
      })
      if (res.context_window) tracesData.context_window = res.context_window
      showToast(res.detail || uiText('已完成交接文档归档并清理上下文'))
      delete _tabFetchedAt.sessions_metrics
      delete _tabFetchedAt.traces
      await (currentTab.value === 'traces' ? fetchTraces() : fetchSessionsAndMetrics())
    } catch (e) {
      showToast(`${uiText('交接清理失败:')} ${e.message}`, 'error')
    } finally {
      contextHandoffRunning.value = false
    }
  }

  const formatJsonPretty = (val) => {
    if (val == null) return ''
    if (typeof val === 'string') {
      try {
        return JSON.stringify(JSON.parse(val), null, 2)
      } catch {
        return val
      }
    }
    try {
      return JSON.stringify(val, null, 2)
    } catch {
      return String(val)
    }
  }

  const showTraceContextConfig = ref(false)
  const showModelBreakdown = ref(false)

  const formatDuration = (ms) => {
    const n = Number(ms || 0)
    if (!n || n < 0) return '—'
    if (n < 1000) return `${Math.round(n)}ms`
    return `${(n / 1000).toFixed(1)}s`
  }

  const shortModelName = (name) => {
    const s = String(name || '').trim()
    if (!s) return ''
    return s.replace(/^models\//i, '')
  }

  const traceFinishReasonLabel = (reason) => {
    const map = {
      stop: uiText('正常完成'),
      tool_calls: uiText('调用工具'),
      length: uiText('触达长度上限'),
      content_filter: uiText('安全过滤'),
    }
    return map[String(reason || '').toLowerCase()] || reason || ''
  }

  const dshStatusLabel = (status) => {
    const map = {
      success: uiText('执行成功'),
      running: uiText('运行中'),
      timeout: uiText('执行超时'),
      unavailable: uiText('环境/密钥未就绪'),
      error: uiText('执行失败'),
    }
    return map[String(status || '').toLowerCase()] || status || uiText('未知')
  }

  const dshScopeLabel = (scope) => {
    const s = String(scope || '').trim()
    if (!s || s === 'manual') return uiText('手动下发')
    if (s === 'console_manual') return uiText('控制台测试')
    if (s === 'group_shared') return uiText('共享群聊窗口')
    if (s.startsWith('group_')) return `${uiText('群聊')} ${s.slice(6)}`
    if (s.startsWith('private_')) return `${uiText('私聊')} ${s.slice(8)}`
    return s
  }

  const taskStatusLabel = (status) => {
    const map = {
      success: uiText('上次成功'),
      failed: uiText('上次失败'),
      error: uiText('上次失败'),
      running: uiText('执行中'),
    }
    return map[String(status || '').toLowerCase()] || (status ? status : uiText('尚未执行'))
  }

  const logLevelLabel = (level) => {
    const map = {
      INFO: uiText('信息'),
      WARN: uiText('警告'),
      WARNING: uiText('警告'),
      ERROR: uiText('报错'),
      DEBUG: uiText('调试'),
    }
    return map[String(level || '').toUpperCase()] || level || uiText('日志')
  }

  const logModuleLabel = (mod) => {
    const key = String(mod || '').toLowerCase()
    const map = {
      onebot: uiText('消息收发'),
      ai_agent: uiText('智能体'),
      llm: uiText('大模型'),
      plugins: uiText('插件'),
      mcp: uiText('工具/MCP'),
      dsh: 'Harness',
      scheduler: uiText('定时任务'),
      user_profiles: uiText('群友画像'),
      providers: uiText('供应商'),
      http: uiText('控制台'),
      session: uiText('会话'),
      memory: uiText('记忆库'),
      system: uiText('系统'),
    }
    for (const [k, label] of Object.entries(map)) {
      if (key === k || key.includes(k)) return label
    }
    return mod || uiText('系统')
  }

  const sessionSubtitle = (s) => {
    if (!s) return ''
    const kind = sessionKind(s)
    if (kind === 'shared') {
      const cnt = Number(s.merged_group_count || 0)
      return cnt > 0
        ? `${uiText('已合并')} ${cnt} ${uiText('个群聊上下文')}`
        : uiText('全部群聊共用上下文窗口')
    }
    const sc = String(s.scope || '')
    if (kind === 'group') return `${uiText('群号')} ${sc.replace(/^group_/, '')}`
    if (kind === 'private') return `QQ ${sc.replace(/^private_/, '')}`
    return sc
  }

  // =====================================================================
  // DeepSeek Harness (dsh) 后台委托引擎状态与控制台
  // =====================================================================
  const dshStatus = reactive({
    ready: false,
    tool_enabled: true,
    node_installed: false,
    node_version: '',
    dsh_installed: false,
    dsh_path: '',
    dsh_version: '',
    dsh_home: '',
    profiles: [],
    workspace: '',
    credentials: { configured: false, masked_key: '', base_url: '', source: 'missing', provider_name: '' },
    running_count: 0,
    running_tasks: [],
    stats: { total_runs: 0, success_runs: 0, error_runs: 0, success_rate: 0, avg_duration_ms: 0 },
    recent_runs: [],
  })
  const dshLoading = ref(false)
  const dshChecking = ref(false)
  const dshCheckResult = ref(null)
  const dshManualTask = ref('')
  const dshManualProfile = ref('headless')
  const dshRunningManual = ref(false)
  const dshExpandedRunId = ref('')

  const fetchDshStatus = async () => {
    dshLoading.value = true
    try {
      const res = await apiFetch('/api/dsh/status')
      if (res) {
        Object.assign(dshStatus, res)
      }
    } catch (e) {
      console.error('Failed to fetch dsh status:', e)
    } finally {
      dshLoading.value = false
    }
  }

  const checkDshConfig = async () => {
    dshChecking.value = true
    dshCheckResult.value = null
    try {
      const res = await apiFetch('/api/dsh/check', { method: 'POST' })
      dshCheckResult.value = res
      showToast(
        res.ok
          ? uiText('DeepSeek Harness 自检通过')
          : `${uiText('自检未通过:')} ${res.error || uiText('请查看详情')}`,
        res.ok ? 'success' : 'error',
      )
      await fetchDshStatus()
    } catch (e) {
      showToast(`${uiText('自检失败:')} ${e.message}`, 'error')
    } finally {
      dshChecking.value = false
    }
  }

  const runDshManualTask = async () => {
    const task = dshManualTask.value.trim()
    if (!task) return showToast(uiText('请输入测试任务指令'), 'warning')
    dshRunningManual.value = true
    try {
      const res = await apiFetch('/api/dsh/run', {
        method: 'POST',
        body: JSON.stringify({ task, profile: dshManualProfile.value || 'headless' }),
      })
      showToast(
        res.ok
          ? `${uiText('任务执行成功 (')}${res.duration_ms}ms)`
          : `${uiText('执行失败:')} ${res.error || res.status}`,
        res.ok ? 'success' : 'error',
      )
      if (res.run_id) dshExpandedRunId.value = res.run_id
      await fetchDshStatus()
    } catch (e) {
      showToast(`${uiText('下发失败:')} ${e.message}`, 'error')
    } finally {
      dshRunningManual.value = false
    }
  }

  const clearDshRuns = async () => {
    if (!await askConfirm(uiText('确定要清空 DeepSeek Harness 历史委托记录吗？'))) return
    try {
      await apiFetch('/api/dsh/clear', { method: 'POST' })
      dshExpandedRunId.value = ''
      showToast(uiText('历史委托记录已清空'))
      await fetchDshStatus()
    } catch (e) {
      showToast(`${uiText('清空失败:')} ${e.message}`, 'error')
    }
  }

  const toggleDshTool = async () => {
    const next = !dshStatus.tool_enabled
    try {
      const res = await apiFetch('/api/dsh/toggle', {
        method: 'POST',
        body: JSON.stringify({ enabled: next }),
      })
      dshStatus.tool_enabled = Boolean(res.enabled)
      showToast(res.detail || (next ? uiText('已启用委托工具') : uiText('已停用委托工具')))
    } catch (e) {
      showToast(`${uiText('切换失败:')} ${e.message}`, 'error')
    }
  }

  const toggleDshRunExpand = (runId) => {
    dshExpandedRunId.value = dshExpandedRunId.value === runId ? '' : runId
  }

  // =====================================================================
  // User Profiles & Evaluation (群友身份与评价治理)
  // =====================================================================
  const usersList = ref([])
  const userStats = ref({})
  const userRoles = ref({})
  const userRoleFilter = ref('')
  const usersLoading = ref(false)
  const showEditUserModal = ref(false)
  const userDialog = ref(null)
  const keepUserButton = ref(null)
  const editingUserId = ref('')
  const editingUserProtected = ref(false)
  const userFormBusy = ref(false)
  const userFormError = ref('')
  const profileDeleteConfirm = ref(false)
  const userDefaultThresholds = ref({})
  const editingUser = reactive({
    user_id: '',
    nickname: '',
    role: 'normal',
    custom_threshold: null,
    evaluation: '',
  })

  const userEffectiveThreshold = computed(() =>
    Number(editingUser.custom_threshold ?? userDefaultThresholds.value[editingUser.role] ?? 0.15),
  )

  const fetchUsers = async () => {
    usersLoading.value = true
    try {
      const url = userRoleFilter.value
        ? `/api/users?role=${encodeURIComponent(userRoleFilter.value)}`
        : '/api/users'
      const res = await apiFetch(url)
      usersList.value = res.users || []
      userStats.value = res.stats || {}
      userRoles.value = res.roles || {}
      userDefaultThresholds.value = res.default_thresholds || {}
    } catch (e) {
      showToast(uiText('画像加载失败: ') + e.message, 'error')
    } finally {
      usersLoading.value = false
    }
  }

  const openUserModal = async (u) => {
    editingUserId.value = u ? String(u.user_id) : ''
    editingUserProtected.value = u?.role === 'master'
    profileDeleteConfirm.value = false
    userFormError.value = ''
    if (u) {
      Object.assign(editingUser, {
        user_id: u.user_id,
        nickname: u.nickname || '',
        role: u.role || 'normal',
        custom_threshold: u.custom_threshold ?? null,
        evaluation: u.evaluation || '',
      })
    } else {
      Object.assign(editingUser, {
        user_id: '',
        nickname: '',
        role: 'normal',
        custom_threshold: null,
        evaluation: '',
      })
    }
    showEditUserModal.value = true
    await nextTick()
    userDialog.value.showModal()
  }

  const closeUserModal = () => {
    if (userFormBusy.value) return
    userDialog.value?.close()
    showEditUserModal.value = false
    profileDeleteConfirm.value = false
    userFormError.value = ''
  }

  watch(profileDeleteConfirm, async (confirming) => {
    if (confirming) {
      await nextTick()
      keepUserButton.value?.focus()
    }
  })

  const saveUser = async () => {
    if (userFormBusy.value || profileDeleteConfirm.value) return
    if (!/^\d+$/.test(String(editingUser.user_id).trim())) {
      userFormError.value = uiText('请输入有效的 QQ 号码')
      return
    }
    userFormBusy.value = true
    userFormError.value = ''
    try {
      await apiFetch(`/api/users/${editingUser.user_id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingUser),
      })
      userFormBusy.value = false
      closeUserModal()
      showToast(uiText('用户画像已保存'), 'success')
      await fetchUsers()
    } catch (e) {
      userFormError.value = uiText('保存失败，请重试。') + e.message
    } finally {
      userFormBusy.value = false
    }
  }

  const deleteUser = async () => {
    if (
      userFormBusy.value ||
      !profileDeleteConfirm.value ||
      !editingUserId.value ||
      editingUserProtected.value
    )
      return
    const uid = editingUserId.value
    userFormBusy.value = true
    userFormError.value = ''
    try {
      await apiFetch(`/api/users/${uid}`, { method: 'DELETE' })
      usersList.value = usersList.value.filter((user) => String(user.user_id) !== uid)
      userFormBusy.value = false
      closeUserModal()
      showToast(uiText('用户画像已删除'), 'success')
      await fetchUsers()
    } catch (e) {
      userFormError.value = uiText('删除失败，请重试。') + e.message
    } finally {
      userFormBusy.value = false
    }
  }

  const requestDeleteUser = async (u) => {
    if (!u || u.role === 'master') return
    await openUserModal(u)
    profileDeleteConfirm.value = true
    userFormError.value = ''
  }

  const evolutionLoading = ref(false)
  const triggerProfileEvolution = async () => {
    evolutionLoading.value = true
    try {
      const res = await apiFetch('/api/users/evolve_profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time_window_hours: 48, min_message_count: 2, max_users_per_run: 10 }),
      })
      if (res.success) {
        showToast(
          `${uiText('自主进化完成: 成功提炼并更新')} ${res.evolved_count} ${uiText('位群友画像！')}`,
          'success',
        )
        fetchUsers()
      } else {
        showToast(res.error || res.message || uiText('自主进化未能更新画像'), 'warning')
      }
    } catch (e) {
      showToast(uiText('画像进化执行异常: ') + e.message, 'error')
    } finally {
      evolutionLoading.value = false
    }
  }

  // =====================================================================
  // 模型供应商管理 (Model Providers)
  // =====================================================================
  const providersLoading = ref(false)
  const activeProviderId = ref('')
  const providersList = ref([])
  const providerPresets = ref([])
  const providerFilter = ref('all')
  const providerSearch = ref('')
  const pingingProvider = reactive({})
  const fetchingProviderModels = reactive({})

  const showProviderModal = ref(false)
  const isEditProvider = ref(false)
  const providerForm = reactive({
    id: '',
    name: '',
    provider_type: 'openai_compatible',
    base_url: '',
    api_key: '',
    primary_model: '',
    fallback_models_str: '',
    available_models: [],
    timeout: 15,
    enabled: true,
    notes: '',
  })
  const providerFormCustomModel = ref(false)
  const providerFormTestResult = ref(null)
  const providerFormTesting = ref(false)
  const providerFormFetching = ref(false)

  const providerBadgeSearch = ref('')
  const providerBadgeShowAll = ref(false)
  const fallbackBadgeSearch = ref('')
  const fallbackBadgeShowAll = ref(false)

  const filteredPrimaryBadges = computed(() => {
    const list = providerForm && providerForm.available_models ? providerForm.available_models : []
    let res = list
    if (providerBadgeSearch.value.trim()) {
      const q = providerBadgeSearch.value.trim().toLowerCase()
      res = res.filter((m) => m.toLowerCase().includes(q))
    }
    if (!providerBadgeShowAll.value && res.length > 30) {
      return res.slice(0, 30)
    }
    return res
  })

  const filteredFallbackBadges = computed(() => {
    const list = providerForm && providerForm.available_models ? providerForm.available_models : []
    let res = list
    if (fallbackBadgeSearch.value.trim()) {
      const q = fallbackBadgeSearch.value.trim().toLowerCase()
      res = res.filter((m) => m.toLowerCase().includes(q))
    }
    if (!fallbackBadgeShowAll.value && res.length > 30) {
      return res.slice(0, 30)
    }
    return res
  })

  const isFallbackSelectedInForm = (modelName) => {
    if (!providerForm.fallback_models_str) return false
    const list = providerForm.fallback_models_str
      .split(/[,，\n]/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    return list.includes(modelName.trim().toLowerCase())
  }

  const toggleFallbackModelInForm = (modelName) => {
    const currentList = providerForm.fallback_models_str
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const idx = currentList.findIndex((m) => m.toLowerCase() === modelName.trim().toLowerCase())
    if (idx >= 0) {
      currentList.splice(idx, 1)
    } else {
      currentList.push(modelName.trim())
    }
    providerForm.fallback_models_str = currentList.join(', ')
  }

  // 模型选择模态框
  const showSelectModelsModal = ref(false)
  const selectedProviderForModels = ref(null)
  const modelSelectSearch = ref('')
  const tempPrimaryModel = ref('')
  const tempFallbackModels = ref([])
  const newCustomModelName = ref('')
  const savingSelectedModels = ref(false)

  const fetchProviders = async () => {
    providersLoading.value = true
    try {
      const data = await apiFetch('/api/providers')
      activeProviderId.value = data.active_provider_id
      providersList.value = data.providers || []
      providerPresets.value = data.presets || []
    } catch (e) {
    } finally {
      providersLoading.value = false
    }
  }

  const activeProvider = computed(() => {
    return providersList.value.find((p) => p.id === activeProviderId.value) || null
  })

  const filteredProviders = computed(() => {
    let list = providersList.value
    if (providerFilter.value === 'active') {
      list = list.filter((p) => p.id === activeProviderId.value)
    } else if (providerFilter.value === 'openai_compatible') {
      list = list.filter((p) => p.provider_type === 'openai_compatible')
    } else if (providerFilter.value === 'ollama') {
      list = list.filter((p) => p.provider_type === 'ollama')
    }
    if (providerSearch.value.trim()) {
      const q = providerSearch.value.trim().toLowerCase()
      list = list.filter(
        (p) =>
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.id && p.id.toLowerCase().includes(q)) ||
          (p.base_url && p.base_url.toLowerCase().includes(q)) ||
          (p.primary_model && p.primary_model.toLowerCase().includes(q)) ||
          (p.models && p.models.some((m) => m.toLowerCase().includes(q))),
      )
    }
    return list
  })

  const openAddProviderModal = () => {
    isEditProvider.value = false
    providerFormCustomModel.value = false
    providerBadgeSearch.value = ''
    providerBadgeShowAll.value = false
    fallbackBadgeSearch.value = ''
    fallbackBadgeShowAll.value = false
    providerModelSearchQuery.value = ''
    providerModelDropdownOpen.value = false
    providerForm.id = ''
    providerForm.name = ''
    providerForm.provider_type = 'openai_compatible'
    providerForm.base_url = 'https://api.openai.com/v1'
    providerForm.api_key = ''
    providerForm.primary_model = ''
    providerForm.fallback_models_str = ''
    providerForm.available_models = []
    providerForm.timeout = 15
    providerForm.enabled = true
    providerForm.notes = ''
    providerFormTestResult.value = null
    showProviderModal.value = true
  }

  const openEditProviderModal = async (prov) => {
    isEditProvider.value = true
    providerFormCustomModel.value = false
    providerBadgeSearch.value = ''
    providerBadgeShowAll.value = false
    fallbackBadgeSearch.value = ''
    fallbackBadgeShowAll.value = false
    providerModelSearchQuery.value = ''
    providerModelDropdownOpen.value = false
    providerForm.id = prov.id
    providerForm.name = prov.name
    providerForm.provider_type = prov.provider_type || 'openai_compatible'
    providerForm.base_url = prov.base_url
    providerForm.primary_model = prov.primary_model || ''
    providerForm.fallback_models_str = (prov.fallback_models || []).join(', ')
    providerForm.available_models = prov.models ? [...prov.models] : []
    if (prov.primary_model && !providerForm.available_models.includes(prov.primary_model)) {
      providerForm.available_models.unshift(prov.primary_model)
    }
    providerForm.timeout = prov.timeout || 15
    providerForm.enabled = prov.enabled !== false
    providerForm.notes = prov.notes || ''
    providerFormTestResult.value = null

    try {
      const detail = await apiFetch(`/api/providers/${prov.id}`)
      if (Array.isArray(detail.api_keys) && detail.api_keys.length > 0) {
        providerForm.api_key = detail.api_keys.join('\n')
      } else {
        providerForm.api_key = detail.api_key || ''
      }
    } catch (e) {
      providerForm.api_key = ''
    }
    showProviderModal.value = true
  }

  const applyPresetToForm = (preset) => {
    providerForm.id = preset.id
    providerForm.name = preset.name
    providerForm.provider_type = preset.provider_type
    providerForm.base_url = preset.base_url
    providerForm.primary_model = preset.primary_model || ''
    providerForm.fallback_models_str = (preset.fallback_models || []).join(', ')
    providerForm.notes = preset.notes || ''
    if (preset.api_key) providerForm.api_key = preset.api_key
    const presetModels =
      preset.models || [preset.primary_model, ...(preset.fallback_models || [])].filter(Boolean)
    providerForm.available_models = Array.from(
      new Set([...(providerForm.available_models || []), ...presetModels]),
    )
    showToast(`${uiText('已套用预设模板:')} ${preset.name}`)
  }

  const testProviderFormConnection = async () => {
    if (!providerForm.base_url) {
      showToast(uiText('请填写 Base URL'), 'error')
      return
    }
    providerFormTesting.value = true
    providerFormTestResult.value = null
    try {
      const res = await apiFetch('/api/providers/test_connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_url: providerForm.base_url,
          api_key: providerForm.api_key,
          model: providerForm.primary_model,
          timeout: providerForm.timeout || 10,
        }),
      })
      providerFormTestResult.value = res
      if (res.success) {
        if (res.models && res.models.length > 0) {
          const combined = Array.from(new Set([...(providerForm.available_models || []), ...res.models]))
          providerForm.available_models = combined
          if (!providerForm.primary_model && combined.length > 0) {
            providerForm.primary_model = combined[0]
          }
        }
        showToast(res.message, 'success')
      } else {
        showToast(res.message, 'error')
      }
    } catch (err) {
      providerFormTestResult.value = { success: false, message: err.message, latency_ms: null }
    } finally {
      providerFormTesting.value = false
    }
  }

  const fetchModelsForForm = async () => {
    if (!providerForm.base_url) {
      showToast(uiText('请先填写 Base URL'), 'error')
      return
    }
    providerFormFetching.value = true
    try {
      const res = await apiFetch('/api/providers/fetch_models_preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_url: providerForm.base_url,
          api_key: providerForm.api_key,
          timeout: providerForm.timeout || 15,
        }),
      })
      if (res.models && res.models.length > 0) {
        const combined = Array.from(new Set([...(providerForm.available_models || []), ...res.models]))
        providerForm.available_models = combined
        if (!providerForm.primary_model) {
          providerForm.primary_model = res.models[0]
        }
        showToast(`${uiText('成功获取到')} ${res.models.length} ${uiText('个可用模型！')}`)
      } else {
        showToast(uiText('未能获取到模型列表，请检查端点是否支持 GET /models'), 'warning')
      }
    } catch (e) {
    } finally {
      providerFormFetching.value = false
    }
  }

  const saveProviderForm = async () => {
    if (!providerForm.id.trim()) {
      showToast(uiText('供应商 ID 不能为空'), 'error')
      return
    }
    if (!providerForm.base_url.trim()) {
      showToast(uiText('Base URL 不能为空'), 'error')
      return
    }
    const fallbacks = providerForm.fallback_models_str
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean)

    const parsedApiKeys = Array.from(
      new Set(
        (providerForm.api_key || '')
          .split(/[\r\n,，;；]+/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    )

    const payload = {
      id: providerForm.id.trim(),
      name: providerForm.name.trim() || providerForm.id.trim(),
      provider_type: providerForm.provider_type,
      base_url: providerForm.base_url.trim(),
      api_key: parsedApiKeys[0] || '',
      api_keys: parsedApiKeys,
      primary_model: providerForm.primary_model.trim(),
      fallback_models: fallbacks,
      models: providerForm.available_models || [],
      timeout: parseInt(providerForm.timeout) || 15,
      enabled: providerForm.enabled,
      notes: providerForm.notes.trim(),
    }

    try {
      if (isEditProvider.value) {
        await apiFetch(`/api/providers/${providerForm.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        showToast(uiText('供应商配置已成功更新'))
      } else {
        await apiFetch('/api/providers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        showToast(uiText('供应商已成功创建'))
      }
      showProviderModal.value = false
      await fetchProviders()
      await fetchCircuitBreaker()
    } catch (e) {}
  }

  const activatingProviderId = ref(null)
  const activateProvider = async (prov) => {
    if (activatingProviderId.value) return // Debounce
    activatingProviderId.value = prov.id
    try {
      showToast(`${uiText('正在切换至供应商 [')}${prov.name}]...`, 'info')
      await apiFetch(`/api/providers/${prov.id}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      showToast(
        `${uiText('已成功切换当前生效供应商为 [')}${prov.name}${uiText(']，运行时热重载完成！')}`,
        'success',
      )
      await fetchProviders()
      await fetchCircuitBreaker()
    } catch (e) {
      showToast(`${uiText('切换供应商失败:')} ${e.message}`, 'error')
    } finally {
      activatingProviderId.value = null
    }
  }

  const pingProvider = async (prov) => {
    pingingProvider[prov.id] = true
    try {
      const res = await apiFetch(`/api/providers/${prov.id}/ping`, { method: 'POST' })
      if (res.success) {
        showToast(`[${prov.name}${uiText('] 连通测试成功！延迟')} ${res.latency_ms}ms`, 'success')
      } else {
        showToast(`[${prov.name}${uiText('] 测试失败:')} ${res.message}`, 'error')
      }
      await fetchProviders()
    } catch (e) {
    } finally {
      pingingProvider[prov.id] = false
    }
  }

  const pingAllProviders = async () => {
    for (const prov of providersList.value) {
      pingProvider(prov)
    }
  }

  const fetchModelsForProvider = async (prov) => {
    fetchingProviderModels[prov.id] = true
    try {
      const res = await apiFetch(`/api/providers/${prov.id}/fetch_models`, { method: 'POST' })
      showToast(
        `${uiText('从 [')}${prov.name}${uiText('] 成功获取并同步了')} ${res.models_count} ${uiText('个模型！')}`,
      )
      await fetchProviders()
    } catch (e) {
    } finally {
      fetchingProviderModels[prov.id] = false
    }
  }

  const deleteProvider = async (prov) => {
    if (prov.id === activeProviderId.value) {
      showToast(uiText('不能删除当前激活的供应商！请先切换至其他供应商'), 'error')
      return
    }
    if (!await askConfirm(`${uiText('确定要删除供应商 [')}${prov.name}] (${prov.id}${uiText(') 吗？')}`)) return
    try {
      await apiFetch(`/api/providers/${prov.id}`, { method: 'DELETE' })
      showToast(`${uiText('已删除供应商 [')}${prov.name}]`)
      await fetchProviders()
    } catch (e) {}
  }

  const openSelectModelsModal = (prov) => {
    selectedProviderForModels.value = prov
    tempPrimaryModel.value = prov.primary_model || ''
    tempFallbackModels.value = [...(prov.fallback_models || [])]
    modelSelectSearch.value = ''
    newCustomModelName.value = ''
    showSelectModelsModal.value = true
  }

  const toggleFallbackModel = (m) => {
    const idx = tempFallbackModels.value.indexOf(m)
    if (idx >= 0) {
      tempFallbackModels.value.splice(idx, 1)
    } else {
      tempFallbackModels.value.push(m)
    }
  }

  const addCustomModelToProvider = () => {
    const name = newCustomModelName.value.trim()
    if (!name) return
    if (!selectedProviderForModels.value.models.includes(name)) {
      selectedProviderForModels.value.models.unshift(name)
    }
    if (!tempPrimaryModel.value) {
      tempPrimaryModel.value = name
    }
    newCustomModelName.value = ''
    showToast(`${uiText('已添加自定义模型:')} ${name}`)
  }

  const saveSelectedModels = async () => {
    if (!selectedProviderForModels.value) return
    if (!tempPrimaryModel.value) {
      showToast(uiText('请指定主模型'), 'error')
      return
    }
    savingSelectedModels.value = true
    try {
      await apiFetch(`/api/providers/${selectedProviderForModels.value.id}/select_models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primary_model: tempPrimaryModel.value,
          fallback_models: tempFallbackModels.value,
        }),
      })
      showToast(uiText('模型设置已保存并热重载生效！'))
      showSelectModelsModal.value = false
      await fetchProviders()
      await fetchCircuitBreaker()
    } catch (e) {
    } finally {
      savingSelectedModels.value = false
    }
  }

  const quickSwitchActivePrimaryModel = async (newModel) => {
    if (!activeProvider.value || !newModel) return
    try {
      await apiFetch(`/api/providers/${activeProvider.value.id}/select_models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primary_model: newModel,
          fallback_models: activeProvider.value.fallback_models || [],
        }),
      })
      showToast(`${uiText('主模型已快速切换至 [')}${newModel}]！`)
      await fetchProviders()
      await fetchCircuitBreaker()
    } catch (e) {}
  }

  // =====================================================================
  // UI Zoom Controller (默认 1.0 原生 8pt 网格清晰渲染，支持 85%~140% 手动缩放)
  // =====================================================================
  const uiZoom = ref(1)
  const applyZoom = (val) => {
    uiZoom.value = Math.max(0.85, Math.min(1.4, val))
  }
  const changeZoom = (delta) => {
    applyZoom(uiZoom.value + delta)
  }

  const setZoom = (val) => {
    applyZoom(val)
  }

  const showLogsModal = ref(false)
  const logs = ref([])
  let logsWs = null
  const logsWsConnected = ref(false)
  const logsFilterLevel = ref('')
  const logsFilterModule = ref('')
  const logsSearchQuery = ref('')
  const logsQuickPreset = ref('all')
  const logsAutoScroll = ref(true)
  const logsContainer = ref(null)

  const applyLogsPreset = (preset) => {
    logsQuickPreset.value = preset
    if (preset === 'all') {
      logsFilterLevel.value = ''
      logsFilterModule.value = ''
      logsSearchQuery.value = ''
    } else if (preset === 'io') {
      logsFilterLevel.value = ''
      logsFilterModule.value = 'onebot'
      logsSearchQuery.value = ''
    } else if (preset === 'errors') {
      logsFilterLevel.value = 'ERROR'
      logsFilterModule.value = ''
      logsSearchQuery.value = ''
    } else if (preset === 'llm') {
      logsFilterLevel.value = ''
      logsFilterModule.value = 'llm'
      logsSearchQuery.value = ''
    }
  }

  const filteredLogs = computed(() => {
    let list = logs.value
    if (logsQuickPreset.value === 'io') {
      list = list.filter((l) => /📥|📤|❌|💬/.test(l.message || ''))
    }
    if (logsFilterLevel.value) {
      list = list.filter((l) => l.level === logsFilterLevel.value)
    }
    if (logsFilterModule.value && logsQuickPreset.value !== 'io') {
      const m = logsFilterModule.value.toLowerCase()
      list = list.filter((l) => (l.module || '').toLowerCase().includes(m))
    }
    if (logsSearchQuery.value) {
      const q = logsSearchQuery.value.trim().toLowerCase()
      list = list.filter((l) => (l.raw || l.message || '').toLowerCase().includes(q))
    }
    return list
  })

  const scrollLogsToBottom = () => {
    nextTick(() => {
      requestAnimationFrame(() => {
        const el =
          (logsContainer.value instanceof HTMLElement ? logsContainer.value : null) ||
          document.getElementById('live-logs-container')
        if (el) {
          el.scrollTop = el.scrollHeight
        }
      })
    })
  }

  const toggleLogsAutoScroll = () => {
    logsAutoScroll.value = !logsAutoScroll.value
    if (logsAutoScroll.value) {
      scrollLogsToBottom()
    }
  }

  watch([() => filteredLogs.value.length, showLogsModal], () => {
    if (showLogsModal.value && logsAutoScroll.value) {
      scrollLogsToBottom()
    }
  })

  const openLogsModal = () => {
    showLogsModal.value = true
    if (logsAutoScroll.value) {
      scrollLogsToBottom()
    }
    fetchLogsRest()
    clearInterval(logsWs)
    logsWs = setInterval(() => {
      if (!document.hidden) fetchLogsRest()
    }, 3000)
  }
  const fetchLogsRest = async () => {
    try {
      const res = await apiFetch('/api/logs?limit=100')
      logs.value = res.logs || []
      logsWsConnected.value = true
      if (logsAutoScroll.value) {
        scrollLogsToBottom()
      }
    } catch {
      logsWsConnected.value = false
    }
  }

  const closeLogsModal = () => {
    showLogsModal.value = false
    if (logsWs) {
      clearInterval(logsWs)
      logsWs = null
    }
    logsWsConnected.value = false
  }

  const clearLogs = async () => {
    const prev = logs.value
    logs.value = []
    try {
      await apiFetch('/api/logs/clear', { method: 'POST' })
      showToast(uiText('日志缓冲区已清空'), 'success')
    } catch (e) {
      logs.value = prev
      showToast(uiText('清空日志失败') + (e?.message ? `: ${e.message}` : ''), 'error')
    }
  }

  // =====================================================================
  // 关键配置与数据库一键备份 / 迁移 (Backup & Restore)
  // =====================================================================
  const showBackupModal = ref(false)
  const backupLoading = ref(false)
  const restoreLoading = ref(false)
  const backupFileInput = ref(null)

  const openBackupModal = () => {
    showBackupModal.value = true
  }

  const exportBackup = async () => {
    backupLoading.value = true
    try {
      await downloadBoard('bot/api/backup/export', 'gemini_bot_backup_' + Date.now() + '.zip')
      showToast(uiText('全量数据包打包成功，开始下载！'), 'success')
    } catch (e) {
      showToast(uiText('导出备份失败: ') + e.message, 'error')
    } finally {
      backupLoading.value = false
    }
  }

  const importBackup = async () => {
    const inputEl = backupFileInput.value
    if (!inputEl || !inputEl.files || !inputEl.files[0]) {
      showToast(uiText('请先选择要还原的 .zip 格式备份文件'), 'error')
      return
    }
    const file = inputEl.files[0]
    if (
      !await askConfirm(
        `${uiText('⚠️ 警告：还原备份将覆盖现有的配置文件与数据库记忆库！\n确认还原文件: [')}${file.name}${uiText('] 吗？')}`,
      )
    ) {
      return
    }

    restoreLoading.value = true
    try {
      const formData = new FormData()
      formData.append('file', file)

      const resp = await boardFetch('bot/api/backup/import', { method: 'POST', body: formData })

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err.detail || err.error || `HTTP ${resp.status}`)
      }

      const result = await resp.json()
      showToast(
        `${uiText('备份还原成功！恢复')} ${result.restored_files_count || 0} ${uiText('个文件，')}${result.memories_restored_count || 0} ${uiText('条记忆，单例已全部热重载')}`,
        'success',
        5000,
      )
      showBackupModal.value = false
      refreshAll()
    } catch (e) {
      showToast(uiText('备份还原失败: ') + e.message, 'error')
    } finally {
      restoreLoading.value = false
    }
  }

  // ======================================================================
  // 外置插件管理 (Plugins & Extensions)
  // ======================================================================
  const pluginsList = ref([])
  const pluginsLoading = ref(false)
  const reloadingPlugins = ref(false)
  const togglingPluginName = ref('')
  const showPluginModal = ref(false)
  const editingPlugin = ref(null)
  const savingPlugin = ref(false)
  const pluginForm = reactive({
    name: '',
    displayName: '',
    description: '',
    priority: 100,
    enable: true,
    hide: false,
    configJson: '{}',
    work_dir: '',
    max_concurrent: 2,
    download_timeout: 600,
  })

  const fetchPlugins = async () => {
    pluginsLoading.value = true
    try {
      const data = await apiFetch('/plugin_list')
      const list = []
      for (const [key, val] of Object.entries(data || {})) {
        if (key === 'ai_agent') continue
        list.push({
          name: key,
          ...val,
          config: val.config || {},
        })
      }
      pluginsList.value = list
    } catch (err) {
      console.error('Fetch plugins error:', err)
    } finally {
      pluginsLoading.value = false
    }
  }

  const toggleGlobalPluginStatus = async (p) => {
    if (togglingPluginName.value === p.name) return
    togglingPluginName.value = p.name
    const newStatus = !p.setting.enable
    try {
      const setting = { ...p.setting, enable: newStatus }
      const payload = {
        name: p.name,
        setting: setting,
        config: p.config || {},
      }
      const res = await apiFetch('/plugin_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.status) {
        p.setting.enable = newStatus
        showToast(
          `${uiText('插件')} ${p.displayName || p.name} ${newStatus ? uiText('已启用') : uiText('已禁用')}`,
          'success',
        )
      } else {
        showToast(res.message || uiText('切换失败'), 'error')
      }
    } catch (err) {
      showToast(`${uiText('操作失败:')} ${err.message}`, 'error')
    } finally {
      togglingPluginName.value = ''
    }
  }

  const openEditPluginModal = (p) => {
    editingPlugin.value = p
    pluginForm.name = p.name
    pluginForm.displayName = p.displayName || p.name
    pluginForm.description = p.description || ''
    pluginForm.priority = p.setting?.priority ?? 100
    pluginForm.enable = p.setting?.enable ?? true
    pluginForm.hide = p.setting?.hide ?? false

    const cfg = p.config || {}
    pluginForm.work_dir = cfg.work_dir || ''
    pluginForm.max_concurrent = cfg.max_concurrent ?? 2
    pluginForm.download_timeout = cfg.download_timeout ?? 600
    pluginForm.configJson = JSON.stringify(cfg, null, 2)

    showPluginModal.value = true
  }

  const savePluginConfig = async () => {
    if (!editingPlugin.value) return
    savingPlugin.value = true
    try {
      let customConfig = {}
      try {
        customConfig = JSON.parse(pluginForm.configJson || '{}')
      } catch (jsonErr) {
        customConfig = {}
      }
      if (pluginForm.name === 'jm_downloader') {
        customConfig.work_dir = pluginForm.work_dir
        customConfig.max_concurrent = Number(pluginForm.max_concurrent) || 2
        customConfig.download_timeout = Number(pluginForm.download_timeout) || 600
      }

      const setting = {
        priority: Number(pluginForm.priority) || 100,
        enable: Boolean(pluginForm.enable),
        event: editingPlugin.value.setting?.event || ['GroupMessage'],
        hide: Boolean(pluginForm.hide),
      }

      const payload = {
        name: editingPlugin.value.name,
        setting: setting,
        config: customConfig,
      }

      const res = await apiFetch('/plugin_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.status) {
        showToast(
          `${uiText('插件')} ${editingPlugin.value.displayName || editingPlugin.value.name} ${uiText('配置已保存并热生效')}`,
          'success',
        )
        showPluginModal.value = false
        await fetchPlugins()
      } else {
        showToast(res.message || uiText('保存失败'), 'error')
      }
    } catch (err) {
      showToast(`${uiText('保存失败:')} ${err.message}`, 'error')
    } finally {
      savingPlugin.value = false
    }
  }

  const reloadAllPlugins = async () => {
    reloadingPlugins.value = true
    try {
      const res = await apiFetch('/api/plugins/reload', { method: 'POST' })
      if (res.status) {
        showToast(uiText('所有外置插件已成功热重载'), 'success')
        await fetchPlugins()
      } else {
        showToast(res.message || uiText('重载失败'), 'error')
      }
    } catch (err) {
      showToast(`${uiText('重载失败:')} ${err.message}`, 'error')
    } finally {
      reloadingPlugins.value = false
    }
  }

  const refreshAll = async () => {
    loading.value = true
    try {
      // 按需刷新：清掉其余 Tab 的时间缓存，只立即拉取当前页面与顶部模型下拉所需供应商
      for (const k of Object.keys(_tabFetchedAt)) delete _tabFetchedAt[k]
      const tasks = [refreshTab(true)]
      if (currentTab.value !== 'providers' && !(providersData.providers || []).length) {
        tasks.push(fetchProviders())
      }
      await Promise.all(tasks)
    } finally {
      loading.value = false
    }
  }

  const _tabFetchedAt = Object.create(null)
  const TAB_CACHE_TTL_MS = 10000
  const refreshTab = (force = true) => {
    const tab = currentTab.value
    const now = Date.now()
    if (!force && _tabFetchedAt[tab] && now - _tabFetchedAt[tab] < TAB_CACHE_TTL_MS) {
      return Promise.resolve()
    }
    const readers = {
      overview: () => Promise.all([fetchOverview(), fetchMemoryStats()]),
      daily_stats: fetchOverview,
      memories: () => Promise.all([fetchMemoryStats(), fetchMemories(1)]),
      prompts: loadPrompts,
      tools: fetchToolsAndMcp,
      deepseek_harness: fetchDshStatus,
      plugins: fetchPlugins,
      providers: fetchProviders,
      circuit_breaker: fetchCircuitBreaker,
      sessions_metrics: fetchSessionsAndMetrics,
      traces: fetchTraces,
      users: fetchUsers,
      tasks: fetchTasks,
      records: fetchRecords,
      groups: () => Promise.all([fetchOverview(), fetchPlugins()]),
      config: () => Promise.all([loadPrompts(), fetchCircuitBreaker()]),
    }
    const fn = readers[tab]
    if (!fn) return undefined
    _tabFetchedAt[tab] = now
    return fn()
  }
  watch(currentTab, () => refreshTab(false))
  onMounted(() => {
    const controller = new AbortController()
    let pollTimer = 0
    onUnmounted(() => {
      controller.abort()
      clearInterval(logsWs)
      clearInterval(pollTimer)
      clearTimeout(toastTimer)
      if (avatarUrl.value) URL.revokeObjectURL(avatarUrl.value)
    })
    boardFetch('bot/api/bot/avatar', { signal: controller.signal })
      .then(async (res) => {
        if (res.ok) {
          const blob = await res.blob()
          if (!controller.signal.aborted) avatarUrl.value = URL.createObjectURL(blob)
        }
      })
      .catch(() => {})
    refreshTab(true)
    if (currentTab.value !== 'providers') {
      fetchProviders()
    }
    window.addEventListener(
      'click',
      (e) => {
        if (!e.target.closest('.el-select-trigger') && !e.target.closest('.el-dropdown-popper')) {
          headerModelDropdownOpen.value = false
          providerModelDropdownOpen.value = false
        }
        if (!e.target.closest('#floating-nav-container')) {
          floatingDropdownOpen.value = false
        }
        if (!e.target.closest('#whitelist-group-select')) {
          whitelistGroupDropdownOpen.value = false
        }
        if (!e.target.closest('#topbar-status-popover')) {
          statusPopoverOpen.value = false
        }
        if (!e.target.closest('#topbar-tools-popover')) {
          toolsMenuOpen.value = false
        }
        if (!e.target.closest('#topbar-quick-search')) {
          quickSearchOpen.value = false
        }
      },
      { signal: controller.signal },
    )
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!document.hidden && currentTab.value === 'overview') {
          fetchOverview()
          fetchMemoryStats()
        }
      },
      { signal: controller.signal },
    )
    let lastPollTick = Date.now()
    let cachedIntervalMs = 15000
    const syncPollInterval = () => {
      try {
        const storedPoll = parseInt(localStorage.getItem('hakimi_poll_interval') || '15000', 10)
        if (!isNaN(storedPoll) && storedPoll >= 0) cachedIntervalMs = storedPoll
      } catch {
        /* ignore */
      }
    }
    syncPollInterval()
    window.addEventListener('storage', (e) => {
      if (e.key === 'hakimi_poll_interval' || e.key === null) syncPollInterval()
    }, { signal: controller.signal })
    pollTimer = setInterval(() => {
      if (document.hidden) return // 页面不可见时彻底休眠
      if (cachedIntervalMs === 0) return
      const nowTs = Date.now()
      if (nowTs - lastPollTick < cachedIntervalMs - 200) return
      lastPollTick = nowTs
      if (
        showProviderModal.value ||
        showSelectModelsModal.value ||
        showContextModal.value ||
        showEditMemoryModal.value ||
        showAddMemoryModal.value ||
        showMcpServerModal.value ||
        showToolTestModal.value ||
        showEditUserModal.value ||
        showPluginModal.value
      ) {
        return
      }
      if (
        currentTab.value === 'overview' ||
        currentTab.value === 'plugins' ||
        currentTab.value === 'circuit_breaker' ||
        currentTab.value === 'sessions_metrics' ||
        currentTab.value === 'traces' ||
        currentTab.value === 'deepseek_harness' ||
        currentTab.value === 'users' ||
        currentTab.value === 'providers'
      ) {
        if (currentTab.value === 'overview') {
          fetchOverview()
          fetchMemoryStats()
        }
        if (currentTab.value === 'plugins') fetchPlugins()
        if (currentTab.value === 'circuit_breaker') fetchCircuitBreaker()
        if (currentTab.value === 'sessions_metrics') fetchSessionsAndMetrics()
        if (currentTab.value === 'traces') fetchTraces()
        if (currentTab.value === 'deepseek_harness') fetchDshStatus()
        if (currentTab.value === 'users') fetchUsers()
        if (currentTab.value === 'providers') fetchProviders()
      }
    }, 5000)
  })
  return {
    avatarUrl,
    refreshTab,
    currentTab,
    tabs,
    loading,
    refreshAll,
    overview,
    toast,
    // Infrastructure (Postgres, pgvector, Ollama)
    infra,
    infraLoading,
    infraActionLoading,
    infraFeedback,
    fetchInfraStatus,
    triggerInfraAction,
    showInfraModal,
    infraModalTarget,
    infraModalForm,
    infraTesting,
    infraSaving,
    infraTestResult,
    openInfraModal,
    updateOllamaModalBaseUrl,
    testInfraConnection,
    saveInfraConfig,
    onOllamaHostPortChange,
    onOllamaBaseUrlChange,
    onPgFieldChange,
    onPgDsnChange,
    // UI Zoom
    uiZoom,
    changeZoom,
    setZoom,
    // Plugins
    pluginsList,
    pluginsLoading,
    reloadingPlugins,
    togglingPluginName,
    showPluginModal,
    editingPlugin,
    savingPlugin,
    pluginForm,
    fetchPlugins,
    toggleGlobalPluginStatus,
    openEditPluginModal,
    savePluginConfig,
    reloadAllPlugins,
    // Memories
    memoryMode,
    memoryStats,
    semanticQuery,
    semanticTopK,
    semanticMinScore,
    semanticSearching,
    semanticResults,
    lastSearchQuery,
    runSemanticSearch,
    browseRole,
    browseKeyword,
    browsePage,
    browsePageSize,
    browseTotal,
    browseList,
    roleFilters,
    fetchMemories,
    deleteMemory,
    showAddMemoryModal,
    addingMemory,
    newMemory,
    saveNewMemory,
    showEditMemoryModal,
    updatingMemory,
    editingMemory,
    openEditMemoryModal,
    saveEditMemory,
    // Prompts & Config Tables
    currentPromptKey,
    promptSaving,
    prompts,
    promptTabs,
    loadPrompts,
    saveCurrentPrompt,
    saveConfig,
    configViewMode,
    configSectionTab,
    agentConfig,
    switchConfigViewMode,
    formatRawJson,
    newTriggerPrefix,
    addTriggerPrefix,
    removeTriggerPrefix,
    newWhitelistGroup,
    addWhitelistGroup,
    removeWhitelistGroup,
    whitelistGroupDropdownOpen,
    whitelistGroupSearchQuery,
    filteredWhitelistGroups,
    isWhitelistGroupSelected,
    pickWhitelistGroup,
    newMasterQQ,
    addMasterQQ,
    removeMasterQQ,
    newFallbackModel,
    addFallbackModel,
    removeFallbackModel,
    toggleConfigEvent,
    hasConfigEvent,
    onConfigProviderSelected,
    selectedConfigProvider,
    selectedConfigProviderModels,
    // Tools & MCP
    toolsSubTab,
    nativeTools,
    mcpServers,
    allMcpTools,
    pingingId,
    togglingMcpId,
    showMcpServerModal,
    editingMcpServer,
    savingMcpServer,
    mcpServerForm,
    showToolTestModal,
    toolTesting,
    toolTestResult,
    toolTestDuration,
    currentSelectedTool,
    toolTestForm,
    fetchToolsAndMcp,
    toggleNativeTool,
    toggleMcpServer,
    pingMcpServer,
    deleteMcpServer,
    openMcpServerModal,
    applyMcpPreset,
    saveMcpServer,
    openToolTestModal,
    onToolSelectChange,
    fillDefaultArgs,
    runToolTest,
    // Circuit Breaker (模型熔断长期记忆)
    cbData,
    cbSelectedProviderId,
    selectedCbProvider,
    cbLoading,
    pingingModel,
    cbConfigForm,
    cbConfigSaving,
    fetchCircuitBreaker,
    doModelAction,
    pingModel,
    resetAllCircuitBreakers,
    saveCbConfig,
    // Model Providers (大模型供应商管理与切换)
    providersLoading,
    activeProviderId,
    providersList,
    providerPresets,
    providerFilter,
    providerSearch,
    pingingProvider,
    fetchingProviderModels,
    showProviderModal,
    isEditProvider,
    providerForm,
    providerFormCustomModel,
    isFallbackSelectedInForm,
    toggleFallbackModelInForm,
    providerBadgeSearch,
    providerBadgeShowAll,
    filteredPrimaryBadges,
    fallbackBadgeSearch,
    fallbackBadgeShowAll,
    filteredFallbackBadges,
    providerFormTestResult,
    providerFormTesting,
    providerFormFetching,
    showSelectModelsModal,
    selectedProviderForModels,
    modelSelectSearch,
    tempPrimaryModel,
    tempFallbackModels,
    newCustomModelName,
    savingSelectedModels,
    fetchProviders,
    activeProvider,
    filteredProviders,
    openAddProviderModal,
    openEditProviderModal,
    applyPresetToForm,
    testProviderFormConnection,
    fetchModelsForForm,
    saveProviderForm,
    activateProvider,
    activatingProviderId,
    pingProvider,
    pingAllProviders,
    fetchModelsForProvider,
    deleteProvider,
    openSelectModelsModal,
    toggleFallbackModel,
    addCustomModelToProvider,
    saveSelectedModels,
    quickSwitchActivePrimaryModel,
    // Sessions & Token Metrics (会话与 Token 治理)
    sessionMetricsData,
    showContextModal,
    activeContext,
    showModelBreakdown,
    fetchSessionsAndMetrics,
    openContextModal,
    switchContextMode,
    refreshContextTurns,
    deleteTurn,
    clearSessionContext,
    deleteSessionAndMemory,
    triggerSessionHandoff,
    resetMetrics,
    // AI Execution Traces & Shared Context Window (推理调用链)
    tracesData,
    tracesFilterStatus,
    tracesFilterModel,
    tracesSearchQuery,
    expandedTraceId,
    showTraceContextConfig,
    contextConfigForm,
    contextConfigDirty,
    contextConfigSaving,
    contextHandoffRunning,
    fetchTraces,
    filteredTraces,
    toggleTraceExpand,
    clearTraces,
    saveContextWindowConfig,
    toggleSharedGroupContext,
    triggerSharedContextHandoff,
    formatJsonPretty,
    // DeepSeek Harness (dsh)
    dshStatus,
    dshLoading,
    dshChecking,
    dshCheckResult,
    dshManualTask,
    dshManualProfile,
    dshRunningManual,
    dshExpandedRunId,
    fetchDshStatus,
    checkDshConfig,
    runDshManualTask,
    clearDshRuns,
    toggleDshTool,
    toggleDshRunExpand,
    // User Profiles & Evaluation (群友身份与评价治理)
    usersList,
    userStats,
    userRoles,
    userRoleFilter,
    usersLoading,
    showEditUserModal,
    editingUser,
    fetchUsers,
    openUserModal,
    saveUser,
    deleteUser,
    requestDeleteUser,
    userDialog,
    keepUserButton,
    editingUserId,
    editingUserProtected,
    userFormBusy,
    userFormError,
    profileDeleteConfirm,
    userEffectiveThreshold,
    closeUserModal,
    evolutionLoading,
    triggerProfileEvolution,
    // 实时终端日志流 (Live Logs)
    showLogsModal,
    logs,
    logsWsConnected,
    logsFilterLevel,
    logsFilterModule,
    logsSearchQuery,
    logsQuickPreset,
    applyLogsPreset,
    logsAutoScroll,
    toggleLogsAutoScroll,
    logsContainer,
    filteredLogs,
    openLogsModal,
    closeLogsModal,
    clearLogs,
    // 全量备份与迁移 (Backup & Restore)
    showBackupModal,
    backupLoading,
    restoreLoading,
    backupFileInput,
    openBackupModal,
    exportBackup,
    importBackup,
    // Tasks
    tasks,
    fetchTasks,
    showTaskModal,
    editingTask,
    taskForm,
    openTaskModal,
    saveTask,
    toggleTask,
    runTaskNow,
    runningTaskId,
    deleteTask,
    // Records & Small Reminders
    botRecords,
    recordsLoading,
    recordsFilter,
    selectedRecordDetail,
    fetchRecords,
    openRecordDetail,
    closeRecordDetail,
    confirmPendingReminder,
    dismissPendingReminder,
    toggleRecordTodo,
    deleteRecordTodo,
    deleteRecordLedger,
    deleteRecordMeme,
    recordStatusBadge,
    draftTabJump,
    // Groups
    toggleGroupStatus,
    togglePluginStatus,
    aiAgentEnabled,
    pluginChips,
    // Helpers
    formatTime,
    getRoleLabel,
    getRoleBadgeClass,
    getScoreBadgeClass,
    getActionLabel,
    fmtCompact,
    formatDuration,
    shortModelName,
    traceFinishReasonLabel,
    dshStatusLabel,
    dshScopeLabel,
    taskStatusLabel,
    logLevelLabel,
    logModuleLabel,
    sessionKind,
    sessionDisplayName,
    sessionSubtitle,
    fmtSessionClock,
    fmtRelative,
    cacheHitPct,
    speakerTone,
    // Element Plus Dropdowns
    headerModelDropdownOpen,
    headerModelSearchQuery,
    filteredHeaderModels,
    providerModelDropdownOpen,
    providerModelSearchQuery,
    filteredProviderFormModels,
    // Floating Left Navigation Dropdown & Commercial Shell
    mainNavRef,
    showFloatingNav,
    floatingDropdownOpen,
    activeTabObj,
    toggleFloatingDropdown,
    selectFloatingTab,
    scrollToTop,
    navGroups,
    mobilePrimaryTabs,
    sidebarCollapsed,
    toggleSidebar,
    statusPopoverOpen,
    toolsMenuOpen,
    mobileSheetOpen,
    quickSearchOpen,
    quickSearchQuery,
    quickSearchInputRef,
    filteredQuickTargets,
    selectQuickTarget,
    jumpToMemorySearch,
    navigateToTab,
    goHome,
    hasInitialLoaded,
    systemHealthSummary,
    jmProgress,
    fetchJmProgress,
  }
}
