import { english, uiText } from '../../../i18n'
// GENERATED FILE — do not edit by hand.
// Source: src/legacy/template.html (compiled by scripts/compile-template.mjs)
// Migrated tabs excluded from legacy render: providers, circuit_breaker, prompts
import { createCommentVNode as _createCommentVNode, createElementVNode as _createElementVNode, toDisplayString as _toDisplayString, normalizeClass as _normalizeClass, createTextVNode as _createTextVNode, openBlock as _openBlock, createElementBlock as _createElementBlock, normalizeStyle as _normalizeStyle, renderList as _renderList, Fragment as _Fragment, vModelText as _vModelText, withKeys as _withKeys, withDirectives as _withDirectives, withModifiers as _withModifiers, vModelSelect as _vModelSelect, vModelCheckbox as _vModelCheckbox } from '../bridge/reactHelpers.js';


export function renderBotViews(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", { class: "space-y-6" }, [
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 1: 仪表盘与硬件总览 (Above-the-Fold Z-Pattern Hero + 4 KPI Cards) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'overview')
      ? (_openBlock(), _createElementBlock("div", {
          key: 0,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" Above-the-Fold Operational Hero Card (Z-Pattern Focal Point + Primary CTA) "),
          _createElementVNode("section", { class: "glass-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6" }, [
            _createElementVNode("div", { class: "flex items-start sm:items-center space-x-4 min-w-0" }, [
              _createElementVNode("div", { class: "relative w-12 h-12 rounded-2xl bg-slate-100 ring-1 ring-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center" }, [
                _createElementVNode("img", {
                  src: _ctx.avatarUrl || "/icons/ai-bot.png",
                  alt: uiText("双子座星猫"),
                  class: "w-full h-full object-cover",
                  onerror: "this.style.display='none'; this.nextElementSibling.style.display='flex';"
                }),
                _createElementVNode("div", {
                  style: {"display":"none"},
                  class: "w-full h-full items-center justify-center text-brand-600"
                }, [
                  _createElementVNode("i", { class: "lucide-cat text-xl" })
                ])
              ]),
              _createElementVNode("div", { class: "min-w-0" }, [
                _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                  _createElementVNode("h2", { class: "text-lg sm:text-xl font-semibold text-slate-900 tracking-tight" }, _toDisplayString(_ctx.overview.bot.connected ? (_ctx.overview.bot.info?.nickname || uiText("双子座星猫")) + uiText(" · 运行中") : uiText("双子座星猫 · 等待连接")), 1 /* TEXT */),
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium", _ctx.overview.bot.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.overview.bot.connected ? 'bg-emerald-500' : 'bg-rose-500'])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", null, _toDisplayString(_ctx.overview.bot.connected ? uiText("OneBot 已连接") : uiText("OneBot 未连接")), 1 /* TEXT */)
                  ], 2 /* CLASS */)
                ]),
                _createElementVNode("p", { class: "text-sm text-slate-500 mt-1" }, [
                  _createTextVNode(uiText(" 已启用 ")),
                  _createElementVNode("strong", { class: "font-mono font-semibold text-slate-800" }, _toDisplayString(_ctx.overview.counts.groups_enabled), 1 /* TEXT */),
                  _createTextVNode("/" + _toDisplayString(_ctx.overview.counts.groups_total) + uiText(" 个群聊治理 · "), 1 /* TEXT */),
                  _createElementVNode("strong", { class: "font-mono font-semibold text-slate-800" }, _toDisplayString(_ctx.overview.counts.tasks_enabled), 1 /* TEXT */),
                  _createTextVNode(uiText(" 个活跃定时任务 · ")),
                  _createElementVNode("strong", { class: "font-mono font-semibold text-slate-800" }, _toDisplayString(_ctx.overview.counts.memories), 1 /* TEXT */),
                  _createTextVNode(uiText(" 条向量记忆 "))
                ])
              ])
            ]),
            _createCommentVNode(" Primary & Secondary CTAs (Clear Visual Hierarchy) "),
            _createElementVNode("div", { class: "flex flex-wrap items-center gap-2 shrink-0 bot-hero-actions" }, [
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.navigateToTab('sessions_metrics')),
                class: "h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center space-x-1.5 cursor-pointer"
              }, [
                _createElementVNode("i", { class: "lucide-message-square-text text-sm text-slate-500" }),
                _createElementVNode("span", null, uiText("会话治理"))
              ], 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.navigateToTab('traces')),
                class: "h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center space-x-1.5 cursor-pointer"
              }, [
                _createElementVNode("i", { class: "lucide-activity text-sm text-slate-500" }),
                _createElementVNode("span", null, uiText("调用链"))
              ], 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.openLogsModal,
                class: "h-9 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center space-x-1.5 cursor-pointer bot-mobile-hide"
              }, [
                _createElementVNode("i", { class: "lucide-terminal text-sm text-slate-500" }),
                _createElementVNode("span", null, uiText("实时日志"))
              ], 8 /* PROPS */, ["onClick"]),
              (!_ctx.overview.bot.connected)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "flex flex-wrap items-center gap-2 bot-hero-login-pair"
                  }, [
                    _createElementVNode("a", {
                      href: "http://"+location.hostname+":8000/napcat",
                      target: "_blank",
                      rel: "noopener noreferrer",
                      class: "h-9 px-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5"
                    }, [
                      _createElementVNode("i", { class: "lucide-cat text-sm" }),
                      _createElementVNode("span", null, uiText("NapCat 扫码"))
                    ]),
                    _createElementVNode("a", {
                      href: "http://"+location.hostname+":8000/snowluma",
                      target: "_blank",
                      rel: "noopener noreferrer",
                      class: "h-9 px-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5"
                    }, [
                      _createElementVNode("i", { class: "lucide-snowflake text-sm" }),
                      _createElementVNode("span", null, uiText("SnowLuma 扫码"))
                    ])
                  ]))
                : (_openBlock(), _createElementBlock("button", {
                    key: 1,
                    type: "button",
                    onClick: $event => (_ctx.navigateToTab('memories')),
                    class: "h-9 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-2 cursor-pointer bot-hero-primary"
                  }, [
                    _createElementVNode("i", { class: "lucide-sparkles text-sm" }),
                    _createElementVNode("span", null, uiText("检索长期记忆"))
                  ], 8 /* PROPS */, ["onClick"]))
            ])
          ]),
          _createCommentVNode(" 4 Hardware & Memory KPI Cards (With Initial Skeleton State & Tabular Nums) "),
          _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 bot-kpi-grid" }, [
            _createCommentVNode(" CPU "),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-6 flex flex-col justify-between" }, [
              _createElementVNode("div", { class: "flex items-center justify-between mb-3" }, [
                _createElementVNode("span", { class: "text-xs font-semibold text-slate-500" }, uiText("CPU 利用率")),
                _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center" }, [
                  _createElementVNode("i", { class: "lucide-cpu text-base" })
                ])
              ]),
              (!_ctx.hasInitialLoaded && _ctx.loading)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-3 py-1"
                  }, [
                    _createElementVNode("div", { class: "skeleton-shimmer h-8 w-24" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-1.5 w-full" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-3 w-36" })
                  ]))
                : (_openBlock(), _createElementBlock("div", { key: 1 }, [
                    _createElementVNode("div", { class: "flex items-baseline space-x-1.5" }, [
                      _createElementVNode("span", { class: "text-3xl font-bold font-mono tracking-tight text-slate-900" }, _toDisplayString(_ctx.overview.hardware.cpu_percent), 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-sm font-medium text-slate-400" }, "%")
                    ]),
                    _createElementVNode("div", { class: "w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden" }, [
                      _createElementVNode("div", {
                        class: "bg-brand-600 h-full rounded-full transition-all duration-300",
                        style: _normalizeStyle({ width: _ctx.overview.hardware.cpu_percent + '%' })
                      }, null, 4 /* STYLE */)
                    ]),
                    _createElementVNode("p", { class: "text-xs text-slate-500 mt-3 truncate bot-mobile-hide" }, _toDisplayString(_ctx.overview.hardware.platform || uiText("正在读取主机信息")), 1 /* TEXT */)
                  ]))
            ]),
            _createCommentVNode(" Memory "),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-6 flex flex-col justify-between" }, [
              _createElementVNode("div", { class: "flex items-center justify-between mb-3" }, [
                _createElementVNode("span", { class: "text-xs font-semibold text-slate-500" }, uiText("系统物理内存")),
                _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center" }, [
                  _createElementVNode("i", { class: "lucide-memory-stick text-base" })
                ])
              ]),
              (!_ctx.hasInitialLoaded && _ctx.loading)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-3 py-1"
                  }, [
                    _createElementVNode("div", { class: "skeleton-shimmer h-8 w-24" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-1.5 w-full" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-3 w-36" })
                  ]))
                : (_openBlock(), _createElementBlock("div", { key: 1 }, [
                    _createElementVNode("div", { class: "flex items-baseline space-x-1.5" }, [
                      _createElementVNode("span", { class: "text-3xl font-bold font-mono tracking-tight text-slate-900" }, _toDisplayString(_ctx.overview.hardware.memory_percent), 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-sm font-medium text-slate-400" }, "%")
                    ]),
                    _createElementVNode("div", { class: "w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden" }, [
                      _createElementVNode("div", {
                        class: "bg-sky-500 h-full rounded-full transition-all duration-300",
                        style: _normalizeStyle({ width: _ctx.overview.hardware.memory_percent + '%' })
                      }, null, 4 /* STYLE */)
                    ]),
                    _createElementVNode("p", { class: "text-xs text-slate-500 font-mono mt-3" }, uiText("剩余 ") + _toDisplayString(_ctx.overview.hardware.memory_free_gb) + uiText(" GB / 共 ") + _toDisplayString(_ctx.overview.hardware.memory_total_gb) + " GB", 1 /* TEXT */)
                  ]))
            ]),
            _createCommentVNode(" GPU "),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-6 flex flex-col justify-between" }, [
              _createElementVNode("div", { class: "flex items-center justify-between mb-3" }, [
                _createElementVNode("span", { class: "text-xs font-semibold text-slate-500" }, uiText("NVIDIA GPU 显存")),
                _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center" }, [
                  _createElementVNode("i", { class: "lucide-zap text-base" })
                ])
              ]),
              (!_ctx.hasInitialLoaded && _ctx.loading)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-3 py-1"
                  }, [
                    _createElementVNode("div", { class: "skeleton-shimmer h-8 w-24" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-1.5 w-full" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-3 w-36" })
                  ]))
                : (_openBlock(), _createElementBlock("div", { key: 1 }, [
                    _createElementVNode("div", { class: "flex items-baseline space-x-1.5" }, [
                      _createElementVNode("span", { class: "text-3xl font-bold font-mono tracking-tight text-slate-900" }, _toDisplayString(_ctx.overview.hardware.gpu_vram_percent), 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-sm font-medium text-slate-400" }, "%"),
                      _createElementVNode("span", { class: "text-xs font-mono text-slate-500 ml-auto" }, uiText("算力 ") + _toDisplayString(_ctx.overview.hardware.gpu_util_percent) + "%", 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "w-full bg-slate-100 h-1.5 rounded-full mt-4 overflow-hidden" }, [
                      _createElementVNode("div", {
                        class: "bg-emerald-500 h-full rounded-full transition-all duration-300",
                        style: _normalizeStyle({ width: _ctx.overview.hardware.gpu_vram_percent + '%' })
                      }, null, 4 /* STYLE */)
                    ]),
                    _createElementVNode("p", { class: "text-xs text-slate-500 mt-3 truncate" }, _toDisplayString(_ctx.overview.hardware.gpu_name || uiText("未检测到独立 GPU")), 1 /* TEXT */)
                  ]))
            ]),
            _createCommentVNode(" Memories Total "),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-6 flex flex-col justify-between" }, [
              _createElementVNode("div", { class: "flex items-center justify-between mb-3" }, [
                _createElementVNode("span", { class: "text-xs font-semibold text-slate-500" }, uiText("长期向量记忆库")),
                _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center" }, [
                  _createElementVNode("i", { class: "lucide-brain text-base" })
                ])
              ]),
              (!_ctx.hasInitialLoaded && _ctx.loading)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-3 py-1"
                  }, [
                    _createElementVNode("div", { class: "skeleton-shimmer h-8 w-28" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-5 w-40" }),
                    _createElementVNode("div", { class: "skeleton-shimmer h-3 w-32" })
                  ]))
                : (_openBlock(), _createElementBlock("div", { key: 1 }, [
                    _createElementVNode("div", { class: "flex items-baseline space-x-1.5" }, [
                      _createElementVNode("span", { class: "text-3xl font-bold font-mono tracking-tight text-slate-900" }, _toDisplayString(_ctx.overview.counts.memories), 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-sm font-medium text-slate-400" }, uiText("条"))
                    ]),
                    _createElementVNode("div", { class: "flex flex-wrap items-center gap-1.5 mt-3.5 text-[11px] bot-mobile-hide" }, [
                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono" }, "bge-m3"),
                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono" }, "1024D"),
                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-medium" }, "HNSW")
                    ]),
                    _createElementVNode("p", { class: "text-xs text-slate-500 mt-2.5 bot-mobile-hide" }, uiText("支持语义检索与小本本动态同步"))
                  ]))
            ])
          ]),
          _createCommentVNode(" JM Download & Upload Progress "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-4 sm:p-6 space-y-3" }, [
            _createElementVNode("div", {
              class: _normalizeClass(["flex items-center justify-between gap-2 bot-nowrap", (_ctx.jmProgress.active.length > 0 || _ctx.jmProgress.recent.length > 0) ? "border-b border-slate-200/70 pb-3" : ""])
            }, [
              _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                _createElementVNode("h3", { class: "text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2 min-w-0" }, [
                  _createElementVNode("i", { class: "lucide-download text-brand-600 shrink-0" }),
                  _createElementVNode("span", { class: "truncate" }, uiText("JM 下载进度")),
                  (_ctx.jmProgress.active.length > 0)
                    ? (_openBlock(), _createElementBlock("span", {
                        key: 0,
                        class: "text-xs px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 font-semibold shrink-0"
                      }, _toDisplayString(_ctx.jmProgress.active.length) + uiText(" 进行中"), 1 /* TEXT */))
                    : (_ctx.jmProgress.recent.length === 0)
                      ? (_openBlock(), _createElementBlock("span", {
                          key: 1,
                          class: "text-xs font-normal text-slate-400 shrink-0"
                        }, uiText("· 空闲")))
                      : _createCommentVNode("v-if", true)
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mobile-hide" }, uiText("实时展示本子图片抓取、流式 PDF 合成与 QQ 群文件上传状态（#jm进度 也可在群内查询）"))
              ]),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.fetchJmProgress,
                disabled: _ctx.jmProgress.loading,
                "aria-label": uiText("刷新 JM 进度"),
                title: uiText("刷新 JM 进度"),
                class: "text-xs px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition flex items-center gap-1.5 cursor-pointer shrink-0"
              }, [
                _createElementVNode("i", {
                  class: _normalizeClass(["lucide-refresh-cw text-xs", { 'animate-spin': _ctx.jmProgress.loading }])
                }, null, 2 /* CLASS */),
                _createElementVNode("span", { class: "bot-mobile-hide" }, uiText("刷新进度"))
              ], 8 /* PROPS */, ["onClick", "disabled"])
            ], 2 /* CLASS */),
            (_ctx.jmProgress.active.length === 0 && _ctx.jmProgress.recent.length === 0)
              ? _createCommentVNode("v-if", true)
              : (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "space-y-3"
                }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.jmProgress.active, (item) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: "act-" + item.jm_id,
                      class: "p-3.5 rounded-xl bg-brand-50/50 border border-brand-200/70 space-y-2"
                    }, [
                      _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
                        _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                          _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-brand-600 text-white text-xs font-mono font-semibold" }, "#" + _toDisplayString(item.jm_id), 1 /* TEXT */),
                          _createElementVNode("span", { class: "text-xs font-semibold text-slate-800 truncate" }, _toDisplayString(item.title || uiText("正在获取本子信息...")), 1 /* TEXT */)
                        ]),
                        _createElementVNode("div", { class: "flex items-center gap-2 text-xs font-mono shrink-0" }, [
                          _createElementVNode("span", { class: "px-2 py-0.5 rounded-full bg-white text-brand-700 border border-brand-200 font-semibold" }, _toDisplayString(item.stage_label || item.stage), 1 /* TEXT */),
                          (item.total_images > 0)
                            ? (_openBlock(), _createElementBlock("span", { key: 0, class: "text-slate-600" }, _toDisplayString(item.done_images) + "/" + _toDisplayString(item.total_images) + uiText(" 张"), 1 /* TEXT */))
                            : (item.file_size > 0)
                              ? (_openBlock(), _createElementBlock("span", { key: 1, class: "text-slate-600" }, _toDisplayString((item.file_size / 1048576).toFixed(1)) + " MB", 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                          _createElementVNode("span", { class: "font-bold text-brand-700" }, _toDisplayString(item.percent || 0) + "%", 1 /* TEXT */)
                        ])
                      ]),
                      _createElementVNode("div", { class: "w-full bg-white/80 h-2 rounded-full overflow-hidden border border-brand-100" }, [
                        _createElementVNode("div", {
                          class: "bg-brand-600 h-full rounded-full transition-all duration-300",
                          style: _normalizeStyle({ width: (item.percent || 0) + '%' })
                        }, null, 4 /* STYLE */)
                      ])
                    ]))
                  }), 128 /* KEYED_FRAGMENT */)),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.jmProgress.recent.slice(0, 5), (item) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: "rec-" + item.jm_id + "-" + (item.finished_at || 0),
                      class: "flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs bot-jm-recent-item"
                    }, [
                      _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                        _createElementVNode("span", { class: "px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-mono" }, "#" + _toDisplayString(item.jm_id), 1 /* TEXT */),
                        _createElementVNode("span", { class: "text-slate-700 font-medium truncate" }, _toDisplayString(item.title || uiText("未命名本子")), 1 /* TEXT */)
                      ]),
                      _createElementVNode("div", { class: "flex items-center gap-2 font-mono shrink-0" }, [
                        (item.file_size > 0)
                          ? (_openBlock(), _createElementBlock("span", { key: 0, class: "text-slate-500" }, _toDisplayString((item.file_size / 1048576).toFixed(1)) + " MB", 1 /* TEXT */))
                          : _createCommentVNode("v-if", true),
                        _createElementVNode("span", { class: "text-slate-400" }, _toDisplayString(item.elapsed_sec || 0) + "s", 1 /* TEXT */),
                        _createElementVNode("span", {
                          class: _normalizeClass(["px-2 py-0.5 rounded-full font-semibold", item.stage === 'done' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'])
                        }, _toDisplayString(item.stage_label || item.stage), 3 /* TEXT, CLASS */)
                      ])
                    ]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
          ]),
          _createCommentVNode(" ====================================================================== "),
          _createCommentVNode(" 底层核心服务状态 (PostgreSQL / pgvector / Ollama) "),
          _createCommentVNode(" ====================================================================== "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-4 bot-infra-section" }, [
            _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4" }, [
              _createElementVNode("div", null, [
                _createElementVNode("h3", { class: "text-sm sm:text-base font-bold text-slate-800 flex items-center space-x-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-server text-teal-600" }),
                  _createElementVNode("span", null, uiText("基础设施状态")),
                  _createElementVNode("span", { class: "text-xs px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-medium bot-mobile-hide" }, "PostgreSQL · pgvector · Ollama")
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mobile-hide" }, uiText(" 为 AI 智能体提供可靠的关系型存储、1024 维 HNSW 高维向量索引与本地快速嵌入模型服务 "))
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-2 bot-infra-actions" }, [
                _createElementVNode("button", {
                  onClick: $event => (_ctx.triggerInfraAction('ping')),
                  disabled: _ctx.infraLoading,
                  class: "text-xs px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition flex items-center space-x-1.5 cursor-pointer shadow-xs"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-bolt text-amber-500", { 'fa-spin': _ctx.infraLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, uiText("全链路测速"))
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  onClick: _ctx.fetchInfraStatus,
                  disabled: _ctx.infraLoading,
                  class: "text-xs px-3.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 font-medium transition flex items-center space-x-1.5 cursor-pointer shadow-xs"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-rotate text-teal-600", { 'fa-spin': _ctx.infraLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, uiText("刷新状态"))
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ])
            ]),
            _createCommentVNode(" 3 Service Cards Grid "),
            _createElementVNode("div", { class: "grid grid-cols-1 lg:grid-cols-3 gap-5 bot-infra-grid" }, [
              _createCommentVNode(" 1. PostgreSQL 关系型数据库 "),
              _createElementVNode("div", { class: "soft-card rounded-xl p-5 flex flex-col justify-between border-slate-200/90 shadow-xs hover:border-sky-300 transition bot-infra-card" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mb-3" }, [
                    _createElementVNode("div", { class: "flex items-center space-x-2.5 min-w-0" }, [
                      _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-base shadow-xs shrink-0" }, [
                        _createElementVNode("i", { class: "fa-solid fa-database" })
                      ]),
                      _createElementVNode("div", { class: "min-w-0" }, [
                        _createElementVNode("h4", { class: "text-sm font-bold text-slate-800" }, "PostgreSQL"),
                        _createElementVNode("span", { class: "text-[11px] text-slate-600 font-semibold font-mono truncate block" }, _toDisplayString(_ctx.infra.postgres.host) + ":" + _toDisplayString(_ctx.infra.postgres.port), 1 /* TEXT */)
                      ])
                    ]),
                    _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0" }, [
                      _createElementVNode("button", {
                        onClick: $event => (_ctx.openInfraModal('postgres')),
                        class: "px-2 py-0.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border border-slate-200 hover:border-sky-300 transition flex items-center space-x-1 cursor-pointer bot-infra-cfg-btn",
                        title: uiText("配置 PostgreSQL IP、端口、账号、密码")
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-gear text-[11px]" }),
                        _createElementVNode("span", null, uiText("配置连接"))
                      ], 8 /* PROPS */, ["onClick"]),
                      _createElementVNode("span", {
                        class: _normalizeClass(["px-2.5 py-1 rounded-full text-xs font-medium flex items-center space-x-1.5", _ctx.infra.postgres.status === 'running' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'])
                      }, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.infra.postgres.status === 'running' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'])
                        }, null, 2 /* CLASS */),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infra.postgres.status === 'running' ? uiText("运行中") : uiText("未就绪")), 1 /* TEXT */)
                      ], 2 /* CLASS */)
                    ])
                  ]),
                  _createElementVNode("div", { class: "space-y-2 text-xs text-slate-600 mt-4 bot-infra-kv" }, [
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("引擎版本")),
                      _createElementVNode("span", { class: "font-mono font-medium text-slate-700" }, _toDisplayString(_ctx.infra.postgres.version || 'PostgreSQL 17'), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("数据库 / 用户")),
                      _createElementVNode("span", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.infra.postgres.database) + " / " + _toDisplayString(_ctx.infra.postgres.user), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("数据库体积")),
                      _createElementVNode("span", { class: "font-mono font-bold text-teal-700" }, _toDisplayString(_ctx.infra.postgres.db_size || '-'), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("当前活跃连接")),
                      _createElementVNode("span", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.infra.postgres.connections) + uiText(" 个连接"), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("本地查询延迟")),
                      _createElementVNode("span", {
                        class: _normalizeClass(["font-mono font-medium", _ctx.infra.postgres.latency_ms && _ctx.infra.postgres.latency_ms < 50 ? 'text-emerald-600' : 'text-amber-600'])
                      }, _toDisplayString(_ctx.infra.postgres.latency_ms !== null ? _ctx.infra.postgres.latency_ms + ' ms' : '-'), 3 /* TEXT, CLASS */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("启动时间")),
                      _createElementVNode("span", { class: "font-mono text-[11px] text-slate-500" }, _toDisplayString(_ctx.infra.postgres.uptime || '-'), 1 /* TEXT */)
                    ])
                  ])
                ]),
                _createElementVNode("div", { class: "pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-xs bot-infra-foot" }, [
                  _createElementVNode("span", {
                    class: "text-[11px] text-slate-600 font-medium truncate max-w-[150px] bot-infra-path",
                    title: _ctx.infra.postgres.data_dir
                  }, _toDisplayString(_ctx.infra.postgres.data_dir ? _ctx.infra.postgres.data_dir.split('\\').slice(-2).join('\\') : 'pgsql\\data'), 9 /* TEXT, PROPS */, ["title"]),
                  (_ctx.infra.postgres.status !== 'running')
                    ? (_openBlock(), _createElementBlock("button", {
                        key: 0,
                        onClick: $event => (_ctx.triggerInfraAction('start_postgres')),
                        disabled: _ctx.infraActionLoading['start_postgres'],
                        class: _normalizeClass(["px-3 py-1.5 rounded-lg text-white font-medium shadow-xs transition flex items-center space-x-1.5 cursor-pointer", _ctx.infraActionLoading['start_postgres'] ? 'bg-teal-400 cursor-not-allowed opacity-80' : 'bg-teal-600 hover:bg-teal-500'])
                      }, [
                        (_ctx.infraActionLoading['start_postgres'])
                          ? (_openBlock(), _createElementBlock("i", {
                              key: 0,
                              class: "fa-solid fa-circle-notch fa-spin text-xs"
                            }))
                          : (_openBlock(), _createElementBlock("i", {
                              key: 1,
                              class: "fa-solid fa-play text-[10px]"
                            })),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infraActionLoading['start_postgres'] ? uiText("正在启动...") : uiText("启动服务")), 1 /* TEXT */)
                      ], 10 /* CLASS, PROPS */, ["onClick", "disabled"]))
                    : (_openBlock(), _createElementBlock("button", {
                        key: 1,
                        onClick: $event => (_ctx.triggerInfraAction('ping')),
                        disabled: _ctx.infraActionLoading['ping'],
                        class: _normalizeClass(["px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.infraActionLoading['ping'] ? 'cursor-not-allowed opacity-75' : ''])
                      }, [
                        _createElementVNode("i", {
                          class: _normalizeClass(["fa-solid fa-rotate text-xs", { 'fa-spin': _ctx.infraActionLoading['ping'] }])
                        }, null, 2 /* CLASS */),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infraActionLoading['ping'] ? uiText("校验中...") : uiText("连接校验")), 1 /* TEXT */)
                      ], 10 /* CLASS, PROPS */, ["onClick", "disabled"]))
                ]),
                _createCommentVNode(" 就地反馈横条 "),
                (_ctx.infraFeedback.postgres)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: _normalizeClass(["mt-2.5 p-2 rounded-lg text-xs flex items-center justify-between transition-all duration-300", {
                     'bg-amber-50 text-amber-800 border border-amber-200': _ctx.infraFeedback.postgres.type === 'loading',
                     'bg-emerald-50 text-emerald-800 border border-emerald-200': _ctx.infraFeedback.postgres.type === 'success',
                     'bg-rose-50 text-rose-800 border border-rose-200': _ctx.infraFeedback.postgres.type === 'error'
                   }])
                    }, [
                      _createElementVNode("div", { class: "flex items-center space-x-1.5 truncate" }, [
                        (_ctx.infraFeedback.postgres.type === 'loading')
                          ? (_openBlock(), _createElementBlock("i", {
                              key: 0,
                              class: "fa-solid fa-circle-notch fa-spin text-amber-600"
                            }))
                          : (_ctx.infraFeedback.postgres.type === 'success')
                            ? (_openBlock(), _createElementBlock("i", {
                                key: 1,
                                class: "fa-solid fa-circle-check text-emerald-600"
                              }))
                            : (_openBlock(), _createElementBlock("i", {
                                key: 2,
                                class: "fa-solid fa-circle-xmark text-rose-600"
                              })),
                        _createElementVNode("span", { class: "font-medium truncate" }, _toDisplayString(_ctx.infraFeedback.postgres.message), 1 /* TEXT */)
                      ]),
                      (_ctx.infraFeedback.postgres.type !== 'loading')
                        ? (_openBlock(), _createElementBlock("button", {
                            key: 0,
                            onClick: $event => (_ctx.infraFeedback.postgres = null),
                            class: "text-slate-400 hover:text-slate-600 text-xs ml-2 cursor-pointer leading-none"
                          }, "×", 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ], 2 /* CLASS */))
                  : _createCommentVNode("v-if", true)
              ]),
              _createCommentVNode(" 2. pgvector 向量扩展与索引 "),
              _createElementVNode("div", { class: "soft-card rounded-xl p-5 flex flex-col justify-between border-slate-200/90 shadow-xs hover:border-indigo-300 transition bot-infra-card" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "flex items-center justify-between mb-3" }, [
                    _createElementVNode("div", { class: "flex items-center space-x-2.5" }, [
                      _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-base shadow-xs" }, [
                        _createElementVNode("i", { class: "fa-solid fa-cubes-stacked" })
                      ]),
                      _createElementVNode("div", null, [
                        _createElementVNode("h4", { class: "text-sm font-bold text-slate-800" }, uiText("pgvector 扩展")),
                        _createElementVNode("span", { class: "text-[11px] text-indigo-600 font-mono font-medium" }, "v" + _toDisplayString(_ctx.infra.pgvector.extension_version || '0.8.7'), 1 /* TEXT */)
                      ])
                    ]),
                    _createElementVNode("span", {
                      class: _normalizeClass(["px-2.5 py-1 rounded-full text-xs font-medium flex items-center space-x-1.5", _ctx.infra.pgvector.status === 'ready' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'])
                    }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.infra.pgvector.status === 'ready' ? 'bg-emerald-500' : 'bg-amber-500'])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", null, _toDisplayString(_ctx.infra.pgvector.status === 'ready' ? uiText("扩展就绪") : uiText("未挂载")), 1 /* TEXT */)
                    ], 2 /* CLASS */)
                  ]),
                  _createElementVNode("div", { class: "space-y-2 text-xs text-slate-600 mt-4 bot-infra-kv" }, [
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("记忆向量表")),
                      _createElementVNode("span", { class: "font-mono font-medium text-slate-700" }, _toDisplayString(_ctx.infra.pgvector.table), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("向量维度")),
                      _createElementVNode("span", { class: "font-mono font-bold text-indigo-700" }, _toDisplayString(_ctx.infra.pgvector.dimension) + uiText(" 维 (Float4)"), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("相似度度量")),
                      _createElementVNode("span", { class: "font-mono text-slate-700 text-[11px]" }, _toDisplayString(_ctx.infra.pgvector.metric), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("高维索引机制")),
                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono font-bold text-[11px]" }, _toDisplayString(_ctx.infra.pgvector.has_hnsw_index ? uiText("HNSW 索引已启用") : uiText("B-Tree 索引")), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("已索引记忆总数")),
                      _createElementVNode("span", { class: "font-mono font-extrabold text-slate-800 text-sm" }, _toDisplayString(_ctx.infra.pgvector.count) + uiText(" 条"), 1 /* TEXT */)
                    ])
                  ]),
                  _createCommentVNode(" 索引列表 "),
                  _createElementVNode("div", { class: "mt-3 p-2 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] space-y-1 bot-infra-sublist" }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.infra.pgvector.indexes, (idx) => {
                      return (_openBlock(), _createElementBlock("div", {
                        key: idx.name,
                        class: "flex items-center justify-between"
                      }, [
                        _createElementVNode("span", { class: "font-mono text-slate-600 truncate max-w-[150px]" }, _toDisplayString(idx.name), 1 /* TEXT */),
                        _createElementVNode("span", {
                          class: _normalizeClass(["px-1.5 py-0.2 rounded text-[10px] font-mono", idx.type === 'HNSW' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'])
                        }, _toDisplayString(idx.type), 3 /* TEXT, CLASS */)
                      ]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ])
                ]),
                _createElementVNode("div", { class: "pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-xs bot-infra-foot" }, [
                  _createElementVNode("span", { class: "text-[11px] text-slate-600 font-medium bot-infra-path" }, [
                    _createElementVNode("i", { class: "fa-solid fa-circle-check text-emerald-500 mr-1" }),
                    _createTextVNode(uiText("长期记忆检索生效中"))
                  ]),
                  _createElementVNode("button", {
                    onClick: $event => (_ctx.currentTab = 'memories'),
                    class: "text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
                  }, uiText(" 检索记忆库 → "), 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createCommentVNode(" 3. Ollama 嵌入服务 "),
              _createElementVNode("div", { class: "soft-card rounded-xl p-5 flex flex-col justify-between border-slate-200/90 shadow-xs hover:border-amber-300 transition bot-infra-card" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mb-3" }, [
                    _createElementVNode("div", { class: "flex items-center space-x-2.5 min-w-0" }, [
                      _createElementVNode("div", { class: "w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-base shadow-xs shrink-0" }, [
                        _createElementVNode("i", { class: "fa-solid fa-brain" })
                      ]),
                      _createElementVNode("div", { class: "min-w-0" }, [
                        _createElementVNode("h4", { class: "text-sm font-bold text-slate-800" }, _toDisplayString((_ctx.infra.ollama.kind === 'openai' || _ctx.infra.ollama.kind === 'remote') ? uiText("云端向量服务 (OpenAI 兼容)") : uiText("Ollama 服务")), 1 /* TEXT */),
                        _createElementVNode("span", { class: "text-[11px] text-slate-600 font-semibold font-mono truncate block" }, _toDisplayString(_ctx.infra.ollama.base_url), 1 /* TEXT */)
                      ])
                    ]),
                    _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0" }, [
                      _createElementVNode("button", {
                        onClick: $event => (_ctx.openInfraModal('ollama')),
                        class: "px-2 py-0.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-700 border border-slate-200 hover:border-amber-300 transition flex items-center space-x-1 cursor-pointer bot-infra-cfg-btn",
                        title: uiText("配置 Ollama IP、端口、账号、密码")
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-gear text-[11px]" }),
                        _createElementVNode("span", null, uiText("配置连接"))
                      ], 8 /* PROPS */, ["onClick"]),
                      _createElementVNode("span", {
                        class: _normalizeClass(["px-2.5 py-1 rounded-full text-xs font-medium flex items-center space-x-1.5", _ctx.infra.ollama.status === 'running' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'])
                      }, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.infra.ollama.status === 'running' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'])
                        }, null, 2 /* CLASS */),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infra.ollama.status === 'running' ? uiText("运行中") : uiText("已离线")), 1 /* TEXT */)
                      ], 2 /* CLASS */)
                    ])
                  ]),
                  _createElementVNode("div", { class: "space-y-2 text-xs text-slate-600 mt-4 bot-infra-kv" }, [
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("服务版本")),
                      _createElementVNode("span", { class: "font-mono text-slate-700" }, _toDisplayString((_ctx.infra.ollama.kind === 'openai' || _ctx.infra.ollama.kind === 'remote') ? (_ctx.infra.ollama.version || uiText("云端 API")) : ('v' + (_ctx.infra.ollama.version || '0.40'))), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("当前嵌入模型")),
                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono font-bold" }, _toDisplayString(_ctx.infra.ollama.current_model) + " (" + _toDisplayString(_ctx.infra.ollama.dimension) + "D) ", 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("网络探测延迟")),
                      _createElementVNode("span", {
                        class: _normalizeClass(["font-mono font-medium", _ctx.infra.ollama.latency_ms && _ctx.infra.ollama.latency_ms < 50 ? 'text-emerald-600' : 'text-amber-600'])
                      }, _toDisplayString(_ctx.infra.ollama.latency_ms !== null ? _ctx.infra.ollama.latency_ms + ' ms' : '-'), 3 /* TEXT, CLASS */)
                    ]),
                    _createElementVNode("div", { class: "flex justify-between items-center py-1 border-b border-slate-100 bot-infra-row-secondary" }, [
                      _createElementVNode("span", { class: "text-slate-600 font-medium" }, uiText("模型存储目录")),
                      _createElementVNode("span", {
                        class: "font-mono text-[11px] text-slate-600 truncate max-w-[150px]",
                        title: _ctx.infra.ollama.models_dir
                      }, _toDisplayString(_ctx.infra.ollama.models_dir || uiText("系统默认")), 9 /* TEXT, PROPS */, ["title"])
                    ])
                  ]),
                  _createCommentVNode(" 本地已安装模型列表 "),
                  _createElementVNode("div", { class: "mt-3 bot-infra-sublist" }, [
                    _createElementVNode("div", { class: "flex items-center justify-between text-[11px] text-slate-500 mb-1.5" }, [
                      _createElementVNode("span", null, uiText("本地模型清单 (") + _toDisplayString(_ctx.infra.ollama.installed_models.length) + ")", 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-[10px] text-slate-600 font-medium" }, uiText("自动拉起常驻"))
                    ]),
                    _createElementVNode("div", { class: "max-h-24 overflow-y-auto space-y-1 pr-1" }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.infra.ollama.installed_models, (m) => {
                        return (_openBlock(), _createElementBlock("div", {
                          key: m.name,
                          class: "flex items-center justify-between p-1.5 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px]"
                        }, [
                          _createElementVNode("span", {
                            class: _normalizeClass(["font-mono font-medium truncate max-w-[120px]", m.name.includes(_ctx.infra.ollama.current_model) ? 'text-indigo-700 font-bold' : 'text-slate-700'])
                          }, _toDisplayString(m.name), 3 /* TEXT, CLASS */),
                          _createElementVNode("div", { class: "flex items-center space-x-1.5 font-mono text-[11px] text-slate-600 font-medium" }, [
                            (m.parameter_size)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 0,
                                  class: "px-1 bg-slate-200/70 rounded"
                                }, _toDisplayString(m.parameter_size), 1 /* TEXT */))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("span", null, _toDisplayString(m.size), 1 /* TEXT */)
                          ])
                        ]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ])
                  ])
                ]),
                _createElementVNode("div", { class: "pt-3 border-t border-slate-100 mt-3 flex items-center justify-between text-xs bot-infra-foot" }, [
                  _createElementVNode("span", {
                    class: "text-[11px] text-slate-600 font-medium truncate max-w-[140px] bot-infra-path",
                    title: _ctx.infra.ollama.binary_path
                  }, _toDisplayString(_ctx.infra.ollama.binary_path ? _ctx.infra.ollama.binary_path.split('\\').pop() : 'ollama.exe'), 9 /* TEXT, PROPS */, ["title"]),
                  (_ctx.infra.ollama.status !== 'running')
                    ? (_openBlock(), _createElementBlock("button", {
                        key: 0,
                        onClick: $event => (_ctx.triggerInfraAction('start_ollama')),
                        disabled: _ctx.infraActionLoading['start_ollama'],
                        class: _normalizeClass(["px-3 py-1.5 rounded-lg text-white font-medium shadow-xs transition flex items-center space-x-1.5 cursor-pointer", _ctx.infraActionLoading['start_ollama'] ? 'bg-amber-400 cursor-not-allowed opacity-80' : 'bg-amber-600 hover:bg-amber-500'])
                      }, [
                        (_ctx.infraActionLoading['start_ollama'])
                          ? (_openBlock(), _createElementBlock("i", {
                              key: 0,
                              class: "fa-solid fa-circle-notch fa-spin text-xs"
                            }))
                          : (_openBlock(), _createElementBlock("i", {
                              key: 1,
                              class: "fa-solid fa-play text-[10px]"
                            })),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infraActionLoading['start_ollama'] ? uiText("正在启动...") : uiText("启动 Ollama")), 1 /* TEXT */)
                      ], 10 /* CLASS, PROPS */, ["onClick", "disabled"]))
                    : (_openBlock(), _createElementBlock("button", {
                        key: 1,
                        onClick: $event => (_ctx.triggerInfraAction('ping')),
                        disabled: _ctx.infraActionLoading['ping'],
                        class: _normalizeClass(["px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.infraActionLoading['ping'] ? 'cursor-not-allowed opacity-75' : ''])
                      }, [
                        _createElementVNode("i", {
                          class: _normalizeClass(["fa-solid fa-rotate text-xs", { 'fa-spin': _ctx.infraActionLoading['ping'] }])
                        }, null, 2 /* CLASS */),
                        _createElementVNode("span", null, _toDisplayString(_ctx.infraActionLoading['ping'] ? uiText("自检中...") : uiText("模型自检")), 1 /* TEXT */)
                      ], 10 /* CLASS, PROPS */, ["onClick", "disabled"]))
                ]),
                _createCommentVNode(" 就地反馈横条 "),
                (_ctx.infraFeedback.ollama)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: _normalizeClass(["mt-2.5 p-2 rounded-lg text-xs flex items-center justify-between transition-all duration-300", {
                     'bg-amber-50 text-amber-800 border border-amber-200': _ctx.infraFeedback.ollama.type === 'loading',
                     'bg-emerald-50 text-emerald-800 border border-emerald-200': _ctx.infraFeedback.ollama.type === 'success',
                     'bg-rose-50 text-rose-800 border border-rose-200': _ctx.infraFeedback.ollama.type === 'error'
                   }])
                    }, [
                      _createElementVNode("div", { class: "flex items-center space-x-1.5 truncate" }, [
                        (_ctx.infraFeedback.ollama.type === 'loading')
                          ? (_openBlock(), _createElementBlock("i", {
                              key: 0,
                              class: "fa-solid fa-circle-notch fa-spin text-amber-600"
                            }))
                          : (_ctx.infraFeedback.ollama.type === 'success')
                            ? (_openBlock(), _createElementBlock("i", {
                                key: 1,
                                class: "fa-solid fa-circle-check text-emerald-600"
                              }))
                            : (_openBlock(), _createElementBlock("i", {
                                key: 2,
                                class: "fa-solid fa-circle-xmark text-rose-600"
                              })),
                        _createElementVNode("span", { class: "font-medium truncate" }, _toDisplayString(_ctx.infraFeedback.ollama.message), 1 /* TEXT */)
                      ]),
                      (_ctx.infraFeedback.ollama.type !== 'loading')
                        ? (_openBlock(), _createElementBlock("button", {
                            key: 0,
                            onClick: $event => (_ctx.infraFeedback.ollama = null),
                            class: "text-slate-400 hover:text-slate-600 text-xs ml-2 cursor-pointer leading-none"
                          }, "×", 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ], 2 /* CLASS */))
                  : _createCommentVNode("v-if", true)
              ])
            ])
          ]),
          _createCommentVNode(" Bot & Groups Status Grid "),
          _createElementVNode("div", { class: "grid grid-cols-1 lg:grid-cols-3 gap-6" }, [
            _createCommentVNode(" Bot Info Card "),
            _createElementVNode("div", { class: "glass-card rounded-2xl p-6 flex flex-col justify-between bot-mobile-hide" }, [
              _createElementVNode("div", null, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-4" }, [
                  _createElementVNode("h3", { class: "text-sm font-bold text-slate-800 flex items-center space-x-2" }, [
                    _createElementVNode("i", { class: "fa-solid fa-robot text-teal-600" }),
                    _createElementVNode("span", null, uiText("机器人登录状态 (OneBot)"))
                  ]),
                  _createElementVNode("span", {
                    class: _normalizeClass(["px-2.5 py-1 rounded-full text-xs font-medium", _ctx.overview.bot.connected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'])
                  }, _toDisplayString(_ctx.overview.bot.connected ? uiText("WebSocket 已连接") : uiText("未连接 / 离线")), 3 /* TEXT, CLASS */)
                ]),
                (_ctx.overview.bot.info)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: "space-y-3 mt-4"
                    }, [
                      _createElementVNode("div", { class: "flex items-center space-x-4 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80" }, [
                        _createElementVNode("img", {
                          src: _ctx.avatarUrl || "/icons/ai-bot.png",
                          class: "w-12 h-12 rounded-full border border-teal-200 shadow-xs"
                        }, null, 8 /* PROPS */, ["src"]),
                        _createElementVNode("div", null, [
                          _createElementVNode("h4", { class: "text-base font-bold text-slate-800" }, _toDisplayString(_ctx.overview.bot.info.nickname), 1 /* TEXT */),
                          _createElementVNode("p", { class: "text-xs text-slate-500 font-mono" }, "QQ: " + _toDisplayString(_ctx.overview.bot.info.user_id), 1 /* TEXT */)
                        ])
                      ]),
                      _createElementVNode("div", { class: "grid grid-cols-2 gap-3 text-xs text-slate-600" }, [
                        _createElementVNode("div", { class: "p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/80" }, [
                          _createElementVNode("span", { class: "text-slate-600 font-medium block mb-0.5" }, uiText("群聊治理")),
                          _createElementVNode("span", { class: "font-bold font-mono text-teal-700 text-sm" }, _toDisplayString(_ctx.overview.counts.groups_enabled), 1 /* TEXT */),
                          _createElementVNode("span", { class: "text-slate-600 font-medium" }, " / " + _toDisplayString(_ctx.overview.counts.groups_total) + uiText(" 群开启"), 1 /* TEXT */)
                        ]),
                        _createElementVNode("div", { class: "p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/80" }, [
                          _createElementVNode("span", { class: "text-slate-600 font-medium block mb-0.5" }, uiText("定时任务")),
                          _createElementVNode("span", { class: "font-bold font-mono text-indigo-600 text-sm" }, _toDisplayString(_ctx.overview.counts.tasks_enabled), 1 /* TEXT */),
                          _createElementVNode("span", { class: "text-slate-600 font-medium" }, " / " + _toDisplayString(_ctx.overview.counts.tasks_total) + uiText(" 活跃"), 1 /* TEXT */)
                        ])
                      ])
                    ]))
                  : (_openBlock(), _createElementBlock("div", {
                      key: 1,
                      class: "text-center py-5 text-slate-500 font-medium text-xs space-y-2.5"
                    }, [
                      _createElementVNode("div", { class: "w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#879dfb] via-[#c084fc] to-[#fcd1fb] p-[2px] shadow-sm hover:scale-105 transition-transform duration-300" }, [
                        _createElementVNode("img", {
                          src: _ctx.avatarUrl || "/icons/ai-bot.png",
                          alt: uiText("双子座星猫"),
                          class: "w-full h-full object-cover rounded-[13px]",
                          onerror: "this.parentElement.style.display='none'"
                        })
                      ]),
                      _createElementVNode("p", null, uiText("正在等待 OneBot 服务连接 (ws://127.0.0.1:3001)...")),
                      _createElementVNode("div", { class: "pt-2 flex flex-wrap justify-center gap-2" }, [
                        _createElementVNode("a", {
                          href: "http://"+location.hostname+":8000/snowluma",
                          target: "_blank",
                          rel: "noopener noreferrer",
                          class: "inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-medium shadow-xs transition-all"
                        }, [
                          _createElementVNode("i", { class: "fa-solid fa-snowflake mr-1" }),
                          _createElementVNode("span", null, uiText("进入 SnowLuma 扫码登录"))
                        ]),
                        _createElementVNode("a", {
                          href: "http://"+location.hostname+":8000/napcat",
                          target: "_blank",
                          rel: "noopener noreferrer",
                          class: "inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-medium shadow-xs transition-all"
                        }, [
                          _createElementVNode("i", { class: "fa-solid fa-cat mr-1" }),
                          _createElementVNode("span", null, uiText("进入 NapCat 扫码登录"))
                        ])
                      ])
                    ]))
              ]),
              _createElementVNode("div", { class: "pt-4 border-t border-slate-200/70 mt-4 text-[11px] text-slate-600 font-medium flex justify-between items-center" }, [
                _createElementVNode("span", null, uiText("管理服务端口: 8000")),
                _createElementVNode("span", { class: "text-teal-700 font-medium" }, [
                  _createElementVNode("i", { class: "fa-solid fa-shield-check mr-1" }),
                  _createTextVNode(uiText("安全密钥已验证"))
                ])
              ])
            ]),
            _createCommentVNode(" Memory Stats Breakdown "),
            _createElementVNode("div", { class: "glass-card rounded-2xl p-6 lg:col-span-2 bot-memory-card" }, [
              _createElementVNode("h3", { class: "text-sm font-bold text-slate-800 mb-4 flex items-center space-x-2" }, [
                _createElementVNode("i", { class: "fa-solid fa-chart-pie text-indigo-500" }),
                _createElementVNode("span", null, uiText("长期记忆库分布与构成"))
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5" }, [
                _createElementVNode("div", { class: "p-3 rounded-xl bg-teal-50/70 border border-teal-100/90" }, [
                  _createElementVNode("span", { class: "text-xs text-slate-600 font-medium block mb-0.5 truncate" }, uiText("星猫回复")),
                  _createElementVNode("span", { class: "text-lg sm:text-xl font-bold font-mono text-teal-800" }, _toDisplayString(_ctx.memoryStats.roles?.assistant || 0), 1 /* TEXT */)
                ]),
                _createElementVNode("div", { class: "p-3 rounded-xl bg-slate-50/80 border border-slate-200/80" }, [
                  _createElementVNode("span", { class: "text-xs text-slate-600 font-medium block mb-0.5 truncate" }, uiText("用户发言")),
                  _createElementVNode("span", { class: "text-lg sm:text-xl font-bold font-mono text-slate-700" }, _toDisplayString(_ctx.memoryStats.roles?.user || 0), 1 /* TEXT */)
                ]),
                _createElementVNode("div", { class: "p-3 rounded-xl bg-amber-50/70 border border-amber-100/90" }, [
                  _createElementVNode("span", { class: "text-xs text-slate-600 font-medium block mb-0.5 truncate" }, uiText("小本本 / 指正")),
                  _createElementVNode("span", { class: "text-lg sm:text-xl font-bold font-mono text-amber-800" }, _toDisplayString((_ctx.memoryStats.roles?.note || 0) + (_ctx.memoryStats.roles?.correction || 0)), 1 /* TEXT */)
                ]),
                _createElementVNode("div", { class: "p-3 rounded-xl bg-rose-50/70 border border-rose-100/90" }, [
                  _createElementVNode("span", { class: "text-xs text-slate-600 font-medium block mb-0.5 truncate" }, uiText("交接归档")),
                  _createElementVNode("span", { class: "text-lg sm:text-xl font-bold font-mono text-rose-800" }, _toDisplayString(_ctx.memoryStats.roles?.handoff || 0), 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("h4", { class: "text-xs font-bold text-slate-700 mb-2" }, uiText("活跃会话排行")),
              _createElementVNode("div", { class: "space-y-1.5" }, [
                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.memoryStats.top_scopes || []).slice(0, 5), (scope) => {
                  return (_openBlock(), _createElementBlock("div", {
                    key: scope.scope,
                    class: "flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs bot-top-scope bot-nowrap"
                  }, [
                    _createElementVNode("span", { class: "font-mono text-slate-700 flex items-center gap-2 min-w-0 flex-1" }, [
                      _createElementVNode("i", { class: "fa-solid fa-comments text-slate-400 shrink-0" }),
                      _createElementVNode("span", { class: "truncate" }, _toDisplayString(scope.scope), 1 /* TEXT */)
                    ]),
                    _createElementVNode("span", { class: "px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/70 font-mono font-bold shrink-0" }, _toDisplayString(scope.count) + uiText(" 条"), 1 /* TEXT */)
                  ]))
                }), 128 /* KEYED_FRAGMENT */)),
                (!_ctx.memoryStats.top_scopes || _ctx.memoryStats.top_scopes.length === 0)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: "text-xs text-slate-600 font-medium py-3 text-center"
                    }, uiText(" 暂无会话记忆数据 ")))
                  : _createCommentVNode("v-if", true)
              ])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 2: 长期记忆检索库 (Memory Explorer) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'memories')
      ? (_openBlock(), _createElementBlock("div", {
          key: 1,
          class: "space-y-4 ui-tab-enter bot-memories-view"
        }, [
          _createCommentVNode(" Search & Control Header "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-4" }, [
            _createElementVNode("div", { class: "flex flex-col md:flex-row md:items-center justify-between gap-4" }, [
              _createElementVNode("div", null, [
                _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center space-x-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-brain text-brand-600" }),
                  _createElementVNode("span", null, uiText("长期记忆检索库"))
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mem-desc" }, uiText("基于 PostgreSQL 向量引擎的语义检索库，支持自然语言联想召回与人工增删校对")),
                _createElementVNode("div", { class: "flex flex-wrap items-center gap-2 mt-2.5 bot-mem-infra" }, [
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border", _ctx.infra.postgres.status === 'running' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80' : 'bg-rose-50 text-rose-700 border-rose-200'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.infra.postgres.status === 'running' ? 'bg-emerald-500' : 'bg-rose-500'])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", null, "PostgreSQL " + _toDisplayString(_ctx.infra.postgres.db_size || ''), 1 /* TEXT */)
                  ], 2 /* CLASS */),
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono border", _ctx.infra.pgvector.status === 'ready' ? 'bg-brand-50 text-brand-700 border-brand-200/80' : 'bg-amber-50 text-amber-700 border-amber-200'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-cube text-[10px]" }),
                    _createElementVNode("span", null, "pgvector " + _toDisplayString(_ctx.infra.pgvector.has_hnsw_index ? uiText("HNSW 加速") : uiText("顺序扫描")), 1 /* TEXT */)
                  ], 2 /* CLASS */),
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono border", _ctx.infra.ollama.status === 'running' ? 'bg-slate-50 text-slate-700 border-slate-200' : 'bg-rose-50 text-rose-700 border-rose-200'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-microchip text-[10px]" }),
                    _createElementVNode("span", null, _toDisplayString((_ctx.infra.ollama.kind === 'openai' || _ctx.infra.ollama.kind === 'remote') ? uiText("云端向量") : uiText("向量模型")) + " " + _toDisplayString(_ctx.infra.ollama.current_model) + "（" + _toDisplayString(_ctx.infra.ollama.latency_ms !== null ? _ctx.infra.ollama.latency_ms + 'ms' : uiText("离线")) + "）", 1 /* TEXT */)
                  ], 2 /* CLASS */)
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-2 shrink-0 bot-mem-head-actions" }, [
                _createCommentVNode(" Mode Switcher "),
                _createElementVNode("div", { class: "p-0.5 rounded-xl bg-slate-100 border border-slate-200/80 flex text-xs bot-mem-modes" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.memoryMode = 'semantic'),
                    class: _normalizeClass(["px-3 py-1.5 rounded-lg transition cursor-pointer", _ctx.memoryMode === 'semantic' ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-500 hover:text-slate-800'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-wand-magic-sparkles mr-1" }),
                    _createTextVNode(uiText("语义检索 "))
                  ], 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.memoryMode = 'browse'),
                    class: _normalizeClass(["px-3 py-1.5 rounded-lg transition cursor-pointer", _ctx.memoryMode === 'browse' ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-500 hover:text-slate-800'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-table-list mr-1" }),
                    _createTextVNode(uiText("全部记录 "))
                  ], 10 /* CLASS, PROPS */, ["onClick"])
                ]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showAddMemoryModal = true),
                  class: "h-9 text-xs px-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold flex items-center space-x-1.5 shadow-xs transition cursor-pointer bot-mem-add-btn"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-plus" }),
                  _createElementVNode("span", null, uiText("手动添加记忆"))
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" Semantic Search Form "),
            (_ctx.memoryMode === 'semantic')
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "space-y-3 pt-2"
                }, [
                  _createElementVNode("div", { class: "flex flex-col sm:flex-row gap-3" }, [
                    _createElementVNode("div", { class: "relative flex-1" }, [
                      _createElementVNode("i", { class: "fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-sm" }),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.semanticQuery) = $event),
                        onKeyup: _withKeys(_ctx.runSemanticSearch, ["enter"]),
                        type: "search",
                        enterkeyhint: "search",
                        placeholder: uiText("输入自然语言问题或关键词，例如：之前聊过的群规、喜欢吃什么..."),
                        class: "w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm focus:outline-none soft-focus shadow-2xs"
                      }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                        [_vModelText, _ctx.semanticQuery]
                      ])
                    ]),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: _ctx.runSemanticSearch,
                      disabled: _ctx.semanticSearching,
                      class: "px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm flex items-center justify-center space-x-2 shadow-xs transition cursor-pointer bot-mem-search-btn"
                    }, [
                      _createElementVNode("i", {
                        class: _normalizeClass(["fa-solid fa-bolt", { 'fa-spin': _ctx.semanticSearching }])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", null, uiText("语义召回"))
                    ], 8 /* PROPS */, ["onClick", "disabled"])
                  ]),
                  _createCommentVNode(" Sliders & Filters "),
                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1 bot-mem-sliders" }, [
                    _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                      _createElementVNode("span", null, uiText("召回条数：")),
                      _withDirectives(_createElementVNode("input", {
                        type: "range",
                        min: "1",
                        max: "20",
                        "onUpdate:modelValue": $event => ((_ctx.semanticTopK) = $event),
                        class: "accent-indigo-600 cursor-pointer w-24"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [
                          _vModelText,
                          _ctx.semanticTopK,
                          void 0,
                          { number: true }
                        ]
                      ]),
                      _createElementVNode("span", { class: "font-mono text-brand-700 font-bold" }, _toDisplayString(_ctx.semanticTopK), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                      _createElementVNode("span", null, uiText("相关度阈值：")),
                      _withDirectives(_createElementVNode("input", {
                        type: "range",
                        min: "0",
                        max: "0.8",
                        step: "0.05",
                        "onUpdate:modelValue": $event => ((_ctx.semanticMinScore) = $event),
                        class: "accent-indigo-600 cursor-pointer w-24"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [
                          _vModelText,
                          _ctx.semanticMinScore,
                          void 0,
                          { number: true }
                        ]
                      ]),
                      _createElementVNode("span", { class: "font-mono text-brand-700 font-bold" }, _toDisplayString(_ctx.semanticMinScore), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "text-slate-500 bot-mem-score-hint" }, [
                      _createElementVNode("i", { class: "fa-solid fa-circle-info mr-1 text-brand-500" }),
                      _createTextVNode(uiText("评分 ≥ 0.45 通常表示高度相关 "))
                    ])
                  ])
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Browse / Filter Form "),
            (_ctx.memoryMode === 'browse')
              ? (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "space-y-2.5 pt-2"
                }, [
                  _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center gap-2.5" }, [
                    _createCommentVNode(" Role filter "),
                    _createElementVNode("div", { class: "flex items-center gap-1 p-0.5 bg-slate-100 rounded-xl border border-slate-200/80 text-xs flex-nowrap overflow-x-auto bot-no-scrollbar max-w-full" }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.roleFilters, (r) => {
                        return (_openBlock(), _createElementBlock("button", {
                          type: "button",
                          key: r.key,
                          onClick: $event => {_ctx.browseRole = r.key; _ctx.fetchMemories(1)},
                          class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer shrink-0 whitespace-nowrap", _ctx.browseRole === r.key ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-500 hover:text-slate-800'])
                        }, _toDisplayString(r.label), 11 /* TEXT, CLASS, PROPS */, ["onClick"]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]),
                    _createCommentVNode(" Keyword input + Filter button on 1 row "),
                    _createElementVNode("div", { class: "flex items-center gap-2 flex-1 min-w-0 bot-nowrap" }, [
                      _createElementVNode("div", { class: "relative flex-1 min-w-0" }, [
                        _withDirectives(_createElementVNode("input", {
                          "onUpdate:modelValue": $event => ((_ctx.browseKeyword) = $event),
                          onKeyup: _withKeys($event => (_ctx.fetchMemories(1)), ["enter"]),
                          type: "text",
                          placeholder: uiText("按关键词筛选记忆正文..."),
                          class: "w-full h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs focus:outline-none soft-focus"
                        }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                          [_vModelText, _ctx.browseKeyword]
                        ])
                      ]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.fetchMemories(1)),
                        "aria-label": uiText("筛选记忆"),
                        class: "h-8 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 shadow-2xs cursor-pointer shrink-0"
                      }, uiText("筛选"), 8 /* PROPS */, ["onClick"])
                    ])
                  ])
                ]))
              : _createCommentVNode("v-if", true)
          ]),
          _createCommentVNode(" Semantic Search Results "),
          (_ctx.memoryMode === 'semantic')
            ? (_openBlock(), _createElementBlock("div", {
                key: 0,
                class: "space-y-4"
              }, [
                _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500 px-1" }, [
                  _createElementVNode("span", null, [
                    _createTextVNode(uiText("召回结果：共找到 ")),
                    _createElementVNode("strong", { class: "text-teal-700 font-mono" }, _toDisplayString(_ctx.semanticResults.length), 1 /* TEXT */),
                    _createTextVNode(uiText(" 条高相似度记忆"))
                  ]),
                  (_ctx.lastSearchQuery)
                    ? (_openBlock(), _createElementBlock("span", { key: 0 }, uiText("检索词：“") + _toDisplayString(_ctx.lastSearchQuery) + "”", 1 /* TEXT */))
                    : _createCommentVNode("v-if", true)
                ]),
                (_ctx.semanticResults.length === 0)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: "glass-card rounded-2xl p-12 text-center text-slate-600 font-medium text-sm"
                    }, [
                      _createElementVNode("i", { class: "fa-solid fa-magnifying-glass text-3xl mb-3 block text-slate-400" }),
                      _createTextVNode(" " + _toDisplayString(_ctx.semanticSearching ? uiText("正在调用 Ollama bge-m3 生成向量并在 pgvector 库中检索...") : uiText("暂无符合相似度阈值的记忆条目，试着调整检索词或降低阈值")), 1 /* TEXT */)
                    ]))
                  : _createCommentVNode("v-if", true),
                _createElementVNode("div", { class: "grid grid-cols-1 gap-3" }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.semanticResults, (item) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: item.id,
                      class: "glass-card rounded-2xl p-3.5 sm:p-4 transition hover:border-teal-300 space-y-2"
                    }, [
                      _createElementVNode("div", { class: "space-y-1 text-xs" }, [
                        _createElementVNode("div", { class: "flex items-center justify-between gap-2 bot-nowrap" }, [
                          _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0 flex-1 bot-nowrap" }, [
                            _createElementVNode("span", {
                              class: _normalizeClass(["px-1.5 py-0.5 rounded-md font-mono font-bold text-[11px] shrink-0", _ctx.getScoreBadgeClass(item.score)])
                            }, _toDisplayString(item.score), 3 /* TEXT, CLASS */),
                            _createElementVNode("span", {
                              class: _normalizeClass(["px-1.5 py-0.5 rounded-md text-[11px] font-medium shrink-0", _ctx.getRoleBadgeClass(item.role)])
                            }, _toDisplayString(_ctx.getRoleLabel(item.role)), 3 /* TEXT, CLASS */),
                            _createElementVNode("span", { class: "text-slate-700 font-semibold truncate" }, _toDisplayString(item.speaker || uiText("未知")), 1 /* TEXT */)
                          ]),
                          _createElementVNode("div", { class: "flex items-center gap-1 shrink-0 bot-nowrap" }, [
                            _createElementVNode("button", {
                              type: "button",
                              onClick: $event => (_ctx.openEditMemoryModal(item)),
                              class: "w-7 h-7 rounded-lg text-teal-600 hover:bg-teal-50 transition flex items-center justify-center cursor-pointer",
                              title: uiText("修改记忆"),
                              "aria-label": uiText("修改记忆")
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-pen-to-square text-xs" })
                            ], 8 /* PROPS */, ["onClick"]),
                            _createElementVNode("button", {
                              type: "button",
                              onClick: $event => (_ctx.deleteMemory(item.id)),
                              class: "w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-50 transition flex items-center justify-center cursor-pointer",
                              title: uiText("删除记忆"),
                              "aria-label": uiText("删除记忆")
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-trash-can text-xs" })
                            ], 8 /* PROPS */, ["onClick"])
                          ])
                        ]),
                        _createElementVNode("div", { class: "flex items-center justify-between gap-2 text-[11px] text-slate-500 font-mono bot-nowrap" }, [
                          _createElementVNode("span", { class: "truncate" }, _toDisplayString(item.scope), 1 /* TEXT */),
                          _createElementVNode("span", { class: "shrink-0" }, _toDisplayString(_ctx.formatTime(item.created_at)), 1 /* TEXT */)
                        ])
                      ]),
                      _createElementVNode("div", { class: "text-[13px] sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-sans bg-slate-50/70 p-3 rounded-xl border border-slate-200/70" }, _toDisplayString(item.text), 1 /* TEXT */)
                    ]))
                  }), 128 /* KEYED_FRAGMENT */))
                ])
              ]))
            : _createCommentVNode("v-if", true),
          _createCommentVNode(" Browse Table Results "),
          (_ctx.memoryMode === 'browse')
            ? (_openBlock(), _createElementBlock("div", {
                key: 1,
                class: "glass-card rounded-2xl overflow-hidden"
              }, [
                _createElementVNode("div", { class: "overflow-x-auto" }, [
                  _createElementVNode("table", { class: "w-full text-left border-collapse text-xs bot-memory-table" }, [
                    _createElementVNode("thead", null, [
                      _createElementVNode("tr", { class: "bg-slate-50/90 border-b border-slate-200 text-slate-700 font-semibold" }, [
                        _createElementVNode("th", { class: "p-3.5 w-16 text-center" }, "ID"),
                        _createElementVNode("th", { class: "p-3.5 w-24" }, uiText("角色类别")),
                        _createElementVNode("th", { class: "p-3.5 w-28" }, uiText("发言者")),
                        _createElementVNode("th", { class: "p-3.5 w-32" }, uiText("会话作用域")),
                        _createElementVNode("th", { class: "p-3.5" }, uiText("记忆记录内容")),
                        _createElementVNode("th", { class: "p-3.5 w-36 text-center" }, uiText("生成时间")),
                        _createElementVNode("th", { class: "p-3.5 w-16 text-center" }, uiText("操作"))
                      ])
                    ]),
                    _createElementVNode("tbody", { class: "divide-y divide-slate-100" }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.browseList, (item) => {
                        return (_openBlock(), _createElementBlock("tr", {
                          key: item.id,
                          class: "hover:bg-slate-50/70 transition"
                        }, [
                          _createElementVNode("td", { class: "p-3.5 text-center font-mono text-slate-600 font-medium" }, "#" + _toDisplayString(item.id), 1 /* TEXT */),
                          _createElementVNode("td", { class: "p-3.5" }, [
                            _createElementVNode("span", {
                              class: _normalizeClass(["px-2 py-0.5 rounded-lg text-[11px] font-medium", _ctx.getRoleBadgeClass(item.role)])
                            }, _toDisplayString(_ctx.getRoleLabel(item.role)), 3 /* TEXT, CLASS */)
                          ]),
                          _createElementVNode("td", { class: "p-3.5 text-slate-700 font-medium truncate max-w-[100px]" }, _toDisplayString(item.speaker), 1 /* TEXT */),
                          _createElementVNode("td", { class: "p-3.5 font-mono text-slate-500 truncate max-w-[120px]" }, _toDisplayString(item.scope), 1 /* TEXT */),
                          _createElementVNode("td", { class: "p-3.5 text-slate-700 max-w-md" }, [
                            _createElementVNode("p", { class: "line-clamp-2 hover:line-clamp-none transition-all" }, _toDisplayString(item.text), 1 /* TEXT */)
                          ]),
                          _createElementVNode("td", { class: "p-3.5 text-center font-mono text-slate-600 font-medium whitespace-nowrap" }, _toDisplayString(_ctx.formatTime(item.created_at)), 1 /* TEXT */),
                          _createElementVNode("td", { class: "p-3.5 text-center whitespace-nowrap" }, [
                            _createElementVNode("button", {
                              onClick: $event => (_ctx.openEditMemoryModal(item)),
                              class: "text-teal-600 hover:text-teal-800 mr-2 transition",
                              title: uiText("修改记忆")
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-pen-to-square" })
                            ], 8 /* PROPS */, ["onClick"]),
                            _createElementVNode("button", {
                              onClick: $event => (_ctx.deleteMemory(item.id)),
                              class: "text-rose-500 hover:text-rose-700 transition",
                              title: uiText("删除记忆")
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-trash-can" })
                            ], 8 /* PROPS */, ["onClick"])
                          ])
                        ]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      (_ctx.browseList.length === 0)
                        ? (_openBlock(), _createElementBlock("tr", { key: 0 }, [
                            _createElementVNode("td", {
                              colspan: "7",
                              class: "p-12 text-center text-slate-600 font-medium"
                            }, uiText("暂无记忆条目"))
                          ]))
                        : _createCommentVNode("v-if", true)
                    ])
                  ])
                ]),
                _createCommentVNode(" Pagination "),
                _createElementVNode("div", { class: "p-3 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600 bot-nowrap" }, [
                  _createElementVNode("span", { class: "font-mono truncate" }, _toDisplayString(_ctx.browsePage) + "/" + _toDisplayString(Math.ceil(_ctx.browseTotal / _ctx.browsePageSize) || 1) + uiText(" 页 · ") + _toDisplayString(_ctx.browseTotal) + uiText(" 条"), 1 /* TEXT */),
                  _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                    _createElementVNode("button", {
                      type: "button",
                      onClick: $event => (_ctx.fetchMemories(_ctx.browsePage - 1)),
                      disabled: _ctx.browsePage <= 1,
                      class: "px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    }, uiText("上一页"), 8 /* PROPS */, ["onClick", "disabled"]),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: $event => (_ctx.fetchMemories(_ctx.browsePage + 1)),
                      disabled: _ctx.browsePage >= Math.ceil(_ctx.browseTotal / _ctx.browsePageSize),
                      class: "px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    }, uiText("下一页"), 8 /* PROPS */, ["onClick", "disabled"])
                  ])
                ])
              ]))
            : _createCommentVNode("v-if", true)
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 3: 人设提示词与小本本 (Prompts & Notes Editor) "),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 4: 工具与 MCP 协议中心 (Tools & MCP Center) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'tools')
      ? (_openBlock(), _createElementBlock("div", {
          key: 2,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" Header Card "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-4" }, [
            _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-4" }, [
              _createElementVNode("div", null, [
                _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center space-x-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-screwdriver-wrench text-brand-600" }),
                  _createElementVNode("span", null, uiText("工具与 MCP 协议中心"))
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1" }, uiText("统一管理内置原生工具与外部 MCP 协议服务，支持开关启停与在线试运行调试。"))
              ]),
              _createElementVNode("div", { class: "bot-tools-actions flex flex-wrap items-center gap-2 shrink-0" }, [
                _createCommentVNode(" Sub-tab switcher "),
                _createElementVNode("div", { class: "bot-tools-subtabs p-0.5 rounded-xl bg-slate-100 border border-slate-200/80 flex text-xs" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.toolsSubTab = 'mcp'),
                    class: _normalizeClass(["px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap flex items-center justify-center", _ctx.toolsSubTab === 'mcp' ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-500 hover:text-slate-800'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-network-wired mr-1 shrink-0" }),
                    _createElementVNode("span", null, uiText("MCP 服务 (") + _toDisplayString(_ctx.mcpServers.length) + ")", 1 /* TEXT */)
                  ], 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.toolsSubTab = 'native'),
                    class: _normalizeClass(["px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap flex items-center justify-center", _ctx.toolsSubTab === 'native' ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-500 hover:text-slate-800'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-cube mr-1 shrink-0" }),
                    _createElementVNode("span", null, uiText("内置工具 (") + _toDisplayString(_ctx.nativeTools.length) + ")", 1 /* TEXT */)
                  ], 10 /* CLASS, PROPS */, ["onClick"])
                ]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.openToolTestModal()),
                  class: "h-9 text-xs px-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition flex items-center justify-center space-x-1.5 cursor-pointer whitespace-nowrap"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-play text-brand-600 text-[10px]" }),
                  _createElementVNode("span", null, uiText("在线调试"))
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.openMcpServerModal(null)),
                  class: "h-9 text-xs px-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs transition flex items-center justify-center space-x-1.5 cursor-pointer whitespace-nowrap"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-plus" }),
                  _createElementVNode("span", null, uiText("新增 MCP 服务"))
                ], 8 /* PROPS */, ["onClick"])
              ])
            ])
          ]),
          _createCommentVNode(" VIEW 1: MCP Servers Panel "),
          (_ctx.toolsSubTab === 'mcp')
            ? (_openBlock(), _createElementBlock("div", {
                key: 0,
                class: "space-y-4"
              }, [
                _createElementVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 gap-4" }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.mcpServers, (s) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: s.id,
                      class: "p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition"
                    }, [
                      _createElementVNode("div", null, [
                        _createCommentVNode(" Top bar "),
                        _createElementVNode("div", { class: "bot-mcp-top flex items-start justify-between gap-3" }, [
                          _createElementVNode("div", { class: "min-w-0 flex-1 space-y-1.5" }, [
                            _createElementVNode("h4", { class: "text-sm sm:text-base font-bold text-slate-800 leading-snug break-words" }, _toDisplayString(s.name), 1 /* TEXT */),
                            _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                              _createElementVNode("span", {
                                class: _normalizeClass(["text-[10px] px-2 py-0.5 rounded-full font-mono uppercase font-bold shrink-0", s.type === 'stdio' ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'])
                              }, _toDisplayString(s.type), 3 /* TEXT, CLASS */),
                              _createElementVNode("p", { class: "text-xs font-mono text-slate-600 font-medium truncate" }, "ID: " + _toDisplayString(s.id), 1 /* TEXT */)
                            ])
                          ]),
                          _createCommentVNode(" Switch Toggle "),
                          _createElementVNode("div", { class: "flex items-center space-x-2 shrink-0 pt-0.5" }, [
                            _createElementVNode("span", {
                              class: _normalizeClass(["w-2 h-2 rounded-full shrink-0", s.connected && s.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'])
                            }, null, 2 /* CLASS */),
                            _createElementVNode("button", {
                              onClick: $event => (_ctx.toggleMcpServer(s)),
                              disabled: _ctx.togglingMcpId === s.id,
                              class: _normalizeClass(["w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0", [s.enabled ? 'bg-teal-600' : 'bg-slate-200', _ctx.togglingMcpId === s.id ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer']])
                            }, [
                              _createElementVNode("div", {
                                class: _normalizeClass(["w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform flex items-center justify-center", s.enabled ? 'translate-x-6' : 'translate-x-0'])
                              }, [
                                (_ctx.togglingMcpId === s.id)
                                  ? (_openBlock(), _createElementBlock("i", {
                                      key: 0,
                                      class: "fa-solid fa-circle-notch fa-spin text-[8px] text-teal-600"
                                    }))
                                  : _createCommentVNode("v-if", true)
                              ], 2 /* CLASS */)
                            ], 10 /* CLASS, PROPS */, ["onClick", "disabled"])
                          ])
                        ]),
                        _createCommentVNode(" Description & Command/URL "),
                        _createElementVNode("p", { class: "text-xs text-slate-500 mt-2" }, _toDisplayString(s.description || uiText("暂无描述")), 1 /* TEXT */),
                        _createElementVNode("div", { class: "mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600 truncate" }, [
                          _createElementVNode("span", { class: "text-slate-500 font-bold mr-1" }, "$"),
                          (s.type === 'stdio')
                            ? (_openBlock(), _createElementBlock("span", { key: 0 }, _toDisplayString(s.command) + " " + _toDisplayString((s.args || []).join(' ')), 1 /* TEXT */))
                            : (_openBlock(), _createElementBlock("span", { key: 1 }, _toDisplayString(s.url), 1 /* TEXT */))
                        ]),
                        _createCommentVNode(" Discovered Tools Pill list "),
                        _createElementVNode("div", { class: "mt-3 space-y-1.5" }, [
                          _createElementVNode("div", { class: "text-[11px] font-semibold text-slate-600 flex items-center justify-between" }, [
                            _createElementVNode("span", null, uiText("已注册 MCP 工具 (") + _toDisplayString((s.tools || []).length) + ")", 1 /* TEXT */),
                            _createElementVNode("span", { class: "text-[10px] text-teal-600 font-medium" }, uiText("点击工具直接调试"))
                          ]),
                          _createElementVNode("div", { class: "flex flex-wrap gap-1.5" }, [
                            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((s.tools || []), (t) => {
                              return (_openBlock(), _createElementBlock("button", {
                                key: t.name,
                                onClick: $event => (_ctx.openToolTestModal(t.name, s.id)),
                                title: t.description,
                                class: "px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/90 text-[11px] font-mono flex items-center space-x-1 transition cursor-pointer"
                              }, [
                                _createElementVNode("i", { class: "fa-solid fa-wrench text-[9px] text-teal-600" }),
                                _createElementVNode("span", null, _toDisplayString(t.name), 1 /* TEXT */)
                              ], 8 /* PROPS */, ["onClick", "title"]))
                            }), 128 /* KEYED_FRAGMENT */)),
                            (!s.tools || s.tools.length === 0)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 0,
                                  class: "text-xs text-slate-500 font-medium py-1"
                                }, _toDisplayString(s.connected ? uiText("该服务未导出任何工具") : uiText("服务未连接，点击下方“测试连接”启动")), 1 /* TEXT */))
                              : _createCommentVNode("v-if", true)
                          ])
                        ]),
                        _createCommentVNode(" Error alert if any "),
                        (s.last_error)
                          ? (_openBlock(), _createElementBlock("div", {
                              key: 0,
                              class: "mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center space-x-2"
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-triangle-exclamation text-rose-500" }),
                              _createElementVNode("span", { class: "truncate" }, _toDisplayString(s.last_error), 1 /* TEXT */)
                            ]))
                          : _createCommentVNode("v-if", true)
                      ]),
                      _createCommentVNode(" Footer Buttons "),
                      _createElementVNode("div", { class: "pt-3 border-t border-slate-100 flex items-center justify-between text-xs" }, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["text-[11px]", s.connected ? 'text-emerald-700 font-medium' : 'text-slate-500 font-medium'])
                        }, uiText(" 状态: ") + _toDisplayString(s.connected ? uiText("● 已就绪") : uiText("○ 未连接")), 3 /* TEXT, CLASS */),
                        _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                          _createElementVNode("button", {
                            onClick: $event => (_ctx.pingMcpServer(s)),
                            disabled: _ctx.pingingId === s.id,
                            class: "px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs transition flex items-center space-x-1 cursor-pointer"
                          }, [
                            _createElementVNode("i", {
                              class: _normalizeClass(["fa-solid fa-rotate", { 'fa-spin': _ctx.pingingId === s.id }])
                            }, null, 2 /* CLASS */),
                            _createElementVNode("span", null, uiText("测试连接"))
                          ], 8 /* PROPS */, ["onClick", "disabled"]),
                          _createElementVNode("button", {
                            onClick: $event => (_ctx.openMcpServerModal(s)),
                            class: "px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs transition cursor-pointer"
                          }, [
                            _createElementVNode("i", { class: "fa-solid fa-pen-to-square" })
                          ], 8 /* PROPS */, ["onClick"]),
                          _createElementVNode("button", {
                            onClick: $event => (_ctx.deleteMcpServer(s.id)),
                            class: "px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 transition cursor-pointer"
                          }, [
                            _createElementVNode("i", { class: "fa-solid fa-trash-can" })
                          ], 8 /* PROPS */, ["onClick"])
                        ])
                      ])
                    ]))
                  }), 128 /* KEYED_FRAGMENT */)),
                  (_ctx.mcpServers.length === 0)
                    ? (_openBlock(), _createElementBlock("div", {
                        key: 0,
                        class: "col-span-2 text-center py-12 text-slate-600 font-medium"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-network-wired text-3xl mb-3 block text-slate-400" }),
                        _createTextVNode(uiText(" 暂无配置 MCP 服务，点击右上角“新建 MCP 服务”添加 "))
                      ]))
                    : _createCommentVNode("v-if", true)
                ])
              ]))
            : _createCommentVNode("v-if", true),
          _createCommentVNode(" VIEW 2: Native Tools Panel "),
          (_ctx.toolsSubTab === 'native')
            ? (_openBlock(), _createElementBlock("div", {
                key: 1,
                class: "space-y-4"
              }, [
                _createElementVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.nativeTools, (t) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: t.name,
                      class: "p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-3 hover:shadow-md transition"
                    }, [
                      _createElementVNode("div", null, [
                        _createElementVNode("div", { class: "flex items-start justify-between gap-3" }, [
                          _createElementVNode("div", { class: "min-w-0 flex-1 space-y-1.5" }, [
                            _createElementVNode("div", { class: "flex items-center space-x-2 min-w-0" }, [
                              _createElementVNode("h4", { class: "text-sm font-bold text-slate-800 font-mono leading-snug break-all sm:break-words" }, _toDisplayString(t.name), 1 /* TEXT */)
                            ]),
                            _createElementVNode("span", { class: "inline-block text-[10px] px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium" }, _toDisplayString(t.category), 1 /* TEXT */)
                          ]),
                          _createCommentVNode(" Switch Toggle "),
                          _createElementVNode("button", {
                            onClick: $event => (_ctx.toggleNativeTool(t)),
                            class: _normalizeClass(["w-11 h-5 rounded-full transition-colors relative p-0.5 shrink-0 mt-0.5 cursor-pointer", t.enabled ? 'bg-teal-600' : 'bg-slate-200'])
                          }, [
                            _createElementVNode("div", {
                              class: _normalizeClass(["w-4 h-4 rounded-full bg-white shadow-xs transition-transform transform", t.enabled ? 'translate-x-6' : 'translate-x-0'])
                            }, null, 2 /* CLASS */)
                          ], 10 /* CLASS, PROPS */, ["onClick"])
                        ]),
                        _createElementVNode("p", { class: "text-xs text-slate-500 mt-2.5 leading-relaxed" }, _toDisplayString(t.description), 1 /* TEXT */)
                      ]),
                      _createElementVNode("div", { class: "pt-3 border-t border-slate-100 flex items-center justify-between text-xs" }, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["text-[11px]", t.enabled ? 'text-teal-700 font-medium' : 'text-slate-500 font-medium'])
                        }, _toDisplayString(t.enabled ? uiText("已启用 (AI可见)") : uiText("已停用")), 3 /* TEXT, CLASS */),
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openToolTestModal(t.name)),
                          class: "px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 transition flex items-center space-x-1 cursor-pointer"
                        }, [
                          _createElementVNode("i", { class: "fa-solid fa-play text-[9px] text-teal-600" }),
                          _createElementVNode("span", null, uiText("试运行"))
                        ], 8 /* PROPS */, ["onClick"])
                      ])
                    ]))
                  }), 128 /* KEYED_FRAGMENT */))
                ])
              ]))
            : _createCommentVNode("v-if", true)
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 外置插件与功能扩展 (Plugins & Extensions) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'plugins')
      ? (_openBlock(), _createElementBlock("div", {
          key: 3,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" Header Banner & Action Bar "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6" }, [
            _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-4" }, [
              _createElementVNode("div", null, [
                _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                  _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center space-x-2" }, [
                    _createElementVNode("i", { class: "fa-solid fa-puzzle-piece text-brand-600" }),
                    _createElementVNode("span", null, uiText("外置插件管理"))
                  ]),
                  _createElementVNode("span", { class: "text-[11px] px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-medium" }, uiText(" 热插拔 "))
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1" }, uiText(" 纳管外置扩展插件，支持在线热启停、群级权限控制与参数持久化。 "))
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-2 shrink-0" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.fetchPlugins,
                  disabled: _ctx.pluginsLoading,
                  class: "h-9 text-xs px-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition flex items-center space-x-1.5 cursor-pointer"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-rotate text-slate-500", { 'fa-spin': _ctx.pluginsLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, uiText("刷新插件"))
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.reloadAllPlugins,
                  disabled: _ctx.reloadingPlugins,
                  class: "h-9 text-xs px-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-bolt text-amber-300", { 'fa-spin': _ctx.reloadingPlugins }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.reloadingPlugins ? uiText("热重载中...") : uiText("全局热重载")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ])
            ])
          ]),
          _createCommentVNode(" Metric Stat Cards "),
          _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-4" }, [
            _createElementVNode("div", { class: "soft-card rounded-2xl p-4 flex items-center space-x-4 border border-slate-200/80 shadow-xs" }, [
              _createElementVNode("div", { class: "w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-xl shrink-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-puzzle-piece" })
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("p", { class: "text-xs text-slate-500 font-medium" }, uiText("已纳管外置插件")),
                _createElementVNode("p", { class: "text-2xl font-extrabold font-mono text-slate-800" }, [
                  _createTextVNode(_toDisplayString(_ctx.pluginsList.length) + " ", 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-xs font-normal text-slate-400" }, english ? "" : "个")
                ])
              ])
            ]),
            _createElementVNode("div", { class: "soft-card rounded-2xl p-4 flex items-center space-x-4 border border-slate-200/80 shadow-xs" }, [
              _createElementVNode("div", { class: "w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shrink-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-circle-check" })
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("p", { class: "text-xs text-slate-500 font-medium" }, uiText("运行中插件")),
                _createElementVNode("p", { class: "text-2xl font-extrabold font-mono text-emerald-700" }, [
                  _createTextVNode(_toDisplayString(_ctx.pluginsList.filter(p => p.setting?.enable).length) + " ", 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-xs font-normal text-slate-400" }, english ? "" : "个")
                ])
              ])
            ]),
            _createElementVNode("div", { class: "soft-card rounded-2xl p-4 flex items-center space-x-4 border border-slate-200/80 shadow-xs" }, [
              _createElementVNode("div", { class: "w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl shrink-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-sliders" })
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("p", { class: "text-xs text-slate-500 font-medium" }, uiText("包含自定义业务配置")),
                _createElementVNode("p", { class: "text-2xl font-extrabold font-mono text-indigo-700" }, [
                  _createTextVNode(_toDisplayString(_ctx.pluginsList.filter(p => Object.keys(p.config || {}).length > 0).length) + " ", 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-xs font-normal text-slate-400" }, english ? "" : "个")
                ])
              ])
            ])
          ]),
          _createCommentVNode(" Plugins Grid "),
          (_ctx.pluginsLoading && _ctx.pluginsList.length === 0)
            ? (_openBlock(), _createElementBlock("div", {
                key: 0,
                class: "p-12 text-center text-slate-400"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-circle-notch fa-spin text-2xl mb-2 text-teal-600" }),
                _createElementVNode("p", { class: "text-xs" }, uiText("正在扫描并加载外置插件列表..."))
              ]))
            : (_ctx.pluginsList.length === 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "p-12 text-center text-slate-400 glass-card rounded-2xl"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-inbox text-3xl mb-2 text-slate-300" }),
                  _createElementVNode("p", { class: "text-sm font-medium text-slate-600" }, uiText("未扫描到任何外置插件")),
                  _createElementVNode("p", { class: "text-xs text-slate-400 mt-1" }, uiText("可将外置插件放置于 Plugins/ 目录下，并点击右上角“刷新插件”"))
                ]))
              : (_openBlock(), _createElementBlock("div", {
                  key: 2,
                  class: "grid grid-cols-1 lg:grid-cols-2 gap-5"
                }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.pluginsList, (p) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: p.name,
                      class: "glass-card rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
                    }, [
                      _createElementVNode("div", { class: "space-y-3" }, [
                        _createCommentVNode(" Top bar: Icon, Name, Switch "),
                        _createElementVNode("div", { class: "flex items-start justify-between" }, [
                          _createElementVNode("div", { class: "flex items-center space-x-3" }, [
                            _createElementVNode("div", { class: "w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-white flex items-center justify-center text-lg shadow-xs shrink-0" }, [
                              _createElementVNode("i", { class: "fa-solid fa-puzzle-piece" })
                            ]),
                            _createElementVNode("div", null, [
                              _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                                _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, _toDisplayString(p.displayName || p.name), 1 /* TEXT */),
                                _createElementVNode("span", { class: "text-[10px] px-2 py-0.5 rounded-full font-mono bg-slate-100 text-slate-600 border border-slate-200" }, " v" + _toDisplayString(p.version || '1.0.0'), 1 /* TEXT */)
                              ]),
                              _createElementVNode("p", { class: "text-xs font-mono text-slate-400 mt-0.5" }, uiText("标识: ") + _toDisplayString(p.name) + uiText(" · 作者: ") + _toDisplayString(p.author || uiText("未知")), 1 /* TEXT */)
                            ])
                          ]),
                          _createCommentVNode(" Enable / Disable Toggle Switch "),
                          _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                            _createElementVNode("span", {
                              class: _normalizeClass(["w-2 h-2 rounded-full", p.setting?.enable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'])
                            }, null, 2 /* CLASS */),
                            _createElementVNode("button", {
                              onClick: $event => (_ctx.toggleGlobalPluginStatus(p)),
                              disabled: _ctx.togglingPluginName === p.name,
                              class: _normalizeClass(["w-12 h-6 rounded-full transition-colors relative p-0.5", [p.setting?.enable ? 'bg-teal-600' : 'bg-slate-200', _ctx.togglingPluginName === p.name ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer']]),
                              title: p.setting?.enable ? uiText("点击禁用该插件") : uiText("点击启用该插件")
                            }, [
                              _createElementVNode("div", {
                                class: _normalizeClass(["w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform flex items-center justify-center", p.setting?.enable ? 'translate-x-6' : 'translate-x-0'])
                              }, [
                                (_ctx.togglingPluginName === p.name)
                                  ? (_openBlock(), _createElementBlock("i", {
                                      key: 0,
                                      class: "fa-solid fa-circle-notch fa-spin text-[8px] text-teal-600"
                                    }))
                                  : _createCommentVNode("v-if", true)
                              ], 2 /* CLASS */)
                            ], 10 /* CLASS, PROPS */, ["onClick", "disabled", "title"])
                          ])
                        ]),
                        _createCommentVNode(" Description "),
                        _createElementVNode("p", { class: "text-xs text-slate-600 leading-relaxed" }, _toDisplayString(p.description || uiText("暂无描述信息")), 1 /* TEXT */),
                        _createCommentVNode(" Tags / Metadata pills "),
                        _createElementVNode("div", { class: "flex flex-wrap gap-2 text-[11px] pt-1" }, [
                          _createElementVNode("span", { class: "px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80 font-medium" }, [
                            _createElementVNode("i", { class: "fa-solid fa-arrow-down-1-9 mr-1" }),
                            _createTextVNode(uiText("优先级: ") + _toDisplayString(p.setting?.priority ?? 100), 1 /* TEXT */)
                          ]),
                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((p.setting?.event || []), (ev) => {
                            return (_openBlock(), _createElementBlock("span", {
                              key: ev,
                              class: "px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-medium font-mono"
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-bolt mr-1 text-[10px]" }),
                              _createTextVNode(_toDisplayString(ev), 1 /* TEXT */)
                            ]))
                          }), 128 /* KEYED_FRAGMENT */)),
                          (p.setting?.hide)
                            ? (_openBlock(), _createElementBlock("span", {
                                key: 0,
                                class: "px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-medium"
                              }, uiText(" 菜单隐藏 ")))
                            : _createCommentVNode("v-if", true)
                        ]),
                        _createCommentVNode(" Custom Business Config Section "),
                        _createElementVNode("div", { class: "mt-3 p-3 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs space-y-2" }, [
                          _createElementVNode("div", { class: "flex items-center justify-between text-slate-700 font-semibold text-[11px]" }, [
                            _createElementVNode("span", { class: "flex items-center space-x-1.5 text-teal-700" }, [
                              _createElementVNode("i", { class: "fa-solid fa-sliders" }),
                              _createElementVNode("span", null, uiText("业务运行配置 (Config)"))
                            ]),
                            _createElementVNode("button", {
                              onClick: $event => (_ctx.openEditPluginModal(p)),
                              class: "text-teal-600 hover:text-teal-700 font-medium flex items-center space-x-1 cursor-pointer"
                            }, [
                              _createElementVNode("i", { class: "fa-solid fa-pen-to-square text-[10px]" }),
                              _createElementVNode("span", null, uiText("修改参数"))
                            ], 8 /* PROPS */, ["onClick"])
                          ]),
                          _createCommentVNode(" Custom Parameters Specific Presentation "),
                          (p.name === 'jm_downloader')
                            ? (_openBlock(), _createElementBlock("div", {
                                key: 0,
                                class: "grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]"
                              }, [
                                _createElementVNode("div", { class: "p-2 rounded-lg bg-white border border-slate-200/70 sm:col-span-2" }, [
                                  _createElementVNode("span", { class: "text-slate-400 block text-[10px]" }, uiText("下载工作目录 (work_dir)")),
                                  _createElementVNode("span", { class: "text-slate-800 font-medium break-all" }, _toDisplayString(p.config?.work_dir || uiText("自动探测")), 1 /* TEXT */)
                                ]),
                                _createElementVNode("div", { class: "p-2 rounded-lg bg-white border border-slate-200/70" }, [
                                  _createElementVNode("span", { class: "text-slate-400 block text-[10px]" }, uiText("最大并发数 (max_concurrent)")),
                                  _createElementVNode("span", { class: "text-slate-800 font-medium" }, _toDisplayString(p.config?.max_concurrent ?? 2) + uiText(" 任务"), 1 /* TEXT */)
                                ]),
                                _createElementVNode("div", { class: "p-2 rounded-lg bg-white border border-slate-200/70" }, [
                                  _createElementVNode("span", { class: "text-slate-400 block text-[10px]" }, uiText("下载超时时间 (download_timeout)")),
                                  _createElementVNode("span", { class: "text-slate-800 font-medium" }, _toDisplayString(p.config?.download_timeout ?? 600) + uiText(" 秒"), 1 /* TEXT */)
                                ])
                              ]))
                            : (p.config && Object.keys(p.config).length > 0)
                              ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                                  _createCommentVNode(" Generic JSON View for Other Plugins "),
                                  _createElementVNode("div", { class: "p-2 rounded-lg bg-white border border-slate-200/70 font-mono text-[11px] text-slate-700 break-all" }, [
                                    _createElementVNode("pre", { class: "whitespace-pre-wrap" }, _toDisplayString(JSON.stringify(p.config, null, 2)), 1 /* TEXT */)
                                  ])
                                ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                              : (_openBlock(), _createElementBlock("div", {
                                  key: 2,
                                  class: "text-slate-400 text-[11px] italic py-1"
                                }, uiText(" 该插件无需额外业务参数，默认配置即可直接运行。 ")))
                        ])
                      ]),
                      _createCommentVNode(" Card Bottom Action Bar "),
                      _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-2 border-t border-slate-100" }, [
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openEditPluginModal(p)),
                          class: "text-xs px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs transition flex items-center space-x-1.5 cursor-pointer"
                        }, [
                          _createElementVNode("i", { class: "fa-solid fa-gear text-teal-600" }),
                          _createElementVNode("span", null, uiText("配置参数"))
                        ], 8 /* PROPS */, ["onClick"])
                      ])
                    ]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 大模型熔断与健康管理 (Circuit Breaker & Health Center) "),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 会话与 Token 治理 (Sessions & Token Governance) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'sessions_metrics')
      ? (_openBlock(), _createElementBlock("div", {
          key: 4,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" 1. 顶部概览与 4 项核心指标 "),
          _createElementVNode("div", { class: "space-y-5" }, [
            _createElementVNode("div", { class: "glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-2 bot-nowrap" }, [
              _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                  _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center gap-2 truncate" }, [
                    _createElementVNode("i", { class: "fa-solid fa-comments-dollar text-brand-600 shrink-0" }),
                    _createElementVNode("span", { class: "truncate" }, uiText("会话与 Token"))
                  ]),
                  _createElementVNode("span", { class: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 bot-mobile-hide shrink-0" }, [
                    _createElementVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-emerald-500" }),
                    _createTextVNode(uiText(" 持久化 "))
                  ])
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mobile-hide" }, uiText(" 统一管理各群聊与私聊的短期对话记忆、上下文归档交接，以及模型 Token 与缓存节省明细。 "))
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => {_ctx.fetchSessionsAndMetrics(); _ctx.fetchTraces()},
                  disabled: _ctx.sessionMetricsData.loading,
                  title: uiText("刷新数据"),
                  "aria-label": uiText("刷新数据"),
                  class: "h-8 px-2.5 sm:px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-medium transition inline-flex items-center gap-1.5 cursor-pointer bot-mobile-hide"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-arrows-rotate text-[11px]", { 'fa-spin': _ctx.sessionMetricsData.loading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, uiText("刷新"))
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.resetMetrics,
                  title: uiText("清零统计"),
                  "aria-label": uiText("清零统计"),
                  class: "h-8 px-2.5 sm:px-3 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-500 hover:text-rose-600 text-xs font-medium transition inline-flex items-center gap-1.5 cursor-pointer"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-rotate-left text-[11px]" }),
                  _createElementVNode("span", null, uiText("清零"))
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" 4 KPI Cards (与系统总览保持同一套洁净商业风格) "),
            _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" }, [
              _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-5 flex flex-col justify-between" }, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-2" }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-500" }, uiText("累计 Token 消耗")),
                  _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center" }, [
                    _createElementVNode("i", { class: "fa-solid fa-coins text-sm" })
                  ])
                ]),
                _createElementVNode("div", { class: "flex items-baseline gap-1.5 tabular-nums my-1" }, [
                  _createElementVNode("span", {
                    class: "text-2xl font-bold font-mono text-slate-900",
                    title: (_ctx.sessionMetricsData.metrics.llm.total_tokens || 0).toLocaleString() + ' tokens'
                  }, _toDisplayString(_ctx.fmtCompact(_ctx.sessionMetricsData.metrics.llm.total_tokens || 0)), 9 /* TEXT, PROPS */, ["title"]),
                  _createElementVNode("span", { class: "text-xs text-slate-400" }, "tokens")
                ]),
                _createElementVNode("div", { class: "mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums" }, [
                  _createElementVNode("span", null, [
                    _createTextVNode(uiText("输入 ")),
                    _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.fmtCompact(_ctx.sessionMetricsData.metrics.llm.total_prompt_tokens || 0)), 1 /* TEXT */)
                  ]),
                  _createElementVNode("span", null, [
                    _createTextVNode(uiText("输出 ")),
                    _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.fmtCompact(_ctx.sessionMetricsData.metrics.llm.total_completion_tokens || 0)), 1 /* TEXT */)
                  ])
                ])
              ]),
              _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-5 flex flex-col justify-between" }, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-2" }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-500" }, uiText("对话缓存命中率")),
                  _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center" }, [
                    _createElementVNode("i", { class: "fa-solid fa-bolt text-sm" })
                  ])
                ]),
                _createElementVNode("div", { class: "flex items-baseline gap-2 tabular-nums my-1 bot-nowrap" }, [
                  _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(((_ctx.sessionMetricsData.metrics.llm.prompt_cache_hit_ratio || 0) * 100).toFixed(1)) + "%", 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-[11px] text-emerald-700 font-medium bot-mobile-hide" }, uiText("KV-Cache 省流"))
                ]),
                _createElementVNode("div", { class: "mt-2 space-y-1.5" }, [
                  _createElementVNode("div", { class: "w-full bg-slate-100 rounded-full h-1.5 overflow-hidden" }, [
                    _createElementVNode("div", {
                      class: "bg-emerald-500 h-1.5 rounded-full transition-all duration-500",
                      style: _normalizeStyle({ width: Math.min(100, (_ctx.sessionMetricsData.metrics.llm.prompt_cache_hit_ratio || 0) * 100) + '%' })
                    }, null, 4 /* STYLE */)
                  ]),
                  _createElementVNode("p", { class: "text-[11px] text-slate-500 tabular-nums" }, uiText("已省 ") + _toDisplayString(_ctx.fmtCompact(_ctx.sessionMetricsData.metrics.llm.total_cached_tokens || 0)) + " tokens", 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-5 flex flex-col justify-between" }, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-2" }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-500" }, uiText("语义记忆缓存命中")),
                  _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center" }, [
                    _createElementVNode("i", { class: "fa-solid fa-network-wired text-sm" })
                  ])
                ]),
                _createElementVNode("div", { class: "flex items-baseline gap-2 tabular-nums my-1 bot-nowrap" }, [
                  _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(((_ctx.sessionMetricsData.metrics.embedding.cache_hit_ratio || 0) * 100).toFixed(1)) + "%", 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-[11px] text-brand-600 font-medium bot-mobile-hide" }, uiText("向量复用加速"))
                ]),
                _createElementVNode("div", { class: "mt-2 space-y-1.5" }, [
                  _createElementVNode("div", { class: "w-full bg-slate-100 rounded-full h-1.5 overflow-hidden" }, [
                    _createElementVNode("div", {
                      class: "bg-brand-600 h-1.5 rounded-full transition-all duration-500",
                      style: _normalizeStyle({ width: Math.min(100, (_ctx.sessionMetricsData.metrics.embedding.cache_hit_ratio || 0) * 100) + '%' })
                    }, null, 4 /* STYLE */)
                  ]),
                  _createElementVNode("p", { class: "text-[11px] text-slate-500 tabular-nums" }, uiText(" 命中 ") + _toDisplayString((_ctx.sessionMetricsData.metrics.embedding.cache_hits || 0).toLocaleString()) + uiText(" · 未命中 ") + _toDisplayString((_ctx.sessionMetricsData.metrics.embedding.cache_misses || 0).toLocaleString()), 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-5 flex flex-col justify-between" }, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-2" }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-500" }, uiText("活跃会话数")),
                  _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center" }, [
                    _createElementVNode("i", { class: "fa-solid fa-comments text-sm" })
                  ])
                ]),
                _createElementVNode("div", { class: "flex items-baseline gap-1.5 tabular-nums my-1" }, [
                  _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(_ctx.sessionMetricsData.sessions.length), 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-xs text-slate-400" }, uiText("个窗口"))
                ]),
                _createElementVNode("div", { class: "mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums" }, [
                  _createElementVNode("span", null, [
                    _createTextVNode(uiText("总调用 ")),
                    _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString((_ctx.sessionMetricsData.metrics.llm.total_requests || 0).toLocaleString()), 1 /* TEXT */),
                    _createTextVNode((english ? "" : " 次"))
                  ]),
                  _createElementVNode("span", { class: "text-brand-600 font-medium" }, _toDisplayString(_ctx.contextConfigForm.shared_group_context ? uiText("群聊共用") : uiText("分群独立")), 1 /* TEXT */)
                ])
              ])
            ])
          ]),
          _createCommentVNode(" 2. 会话列表与短程上下文治理（置顶到核心首屏区域） "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6" }, [
            _createElementVNode("div", { class: "flex flex-wrap items-start justify-between gap-3 mb-5" }, [
              _createElementVNode("div", { class: "min-w-0" }, [
                _createElementVNode("h3", { class: "text-sm font-semibold text-slate-900 flex items-center gap-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-list-check text-brand-600" }),
                  _createElementVNode("span", null, uiText("活跃会话与上下文治理")),
                  _createElementVNode("span", { class: "px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold tabular-nums" }, _toDisplayString(_ctx.sessionMetricsData.sessions.length), 1 /* TEXT */)
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mobile-hide" }, uiText("点击任意会话行可查看并剔除单条对话轮次；右侧支持仅重置短程上下文，或彻底清理会话及 PostgreSQL 长期记忆。"))
              ]),
              _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto shrink-0" }, [
                _createCommentVNode(" 共用群聊上下文滑动开关 "),
                _createElementVNode("label", {
                  title: _ctx.contextConfigForm.shared_group_context ? uiText("当前：所有群聊共用一个上下文窗口（点击切换为各群独立）") : uiText("当前：各群聊独立上下文窗口（点击切换为所有群聊共用）"),
                  class: "inline-flex items-center justify-between sm:justify-start gap-2 h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-slate-100/80 transition cursor-pointer select-none bot-nowrap"
                }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-600" }, uiText("共用群聊上下文")),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.toggleSharedGroupContext,
                    disabled: _ctx.contextConfigSaving,
                    role: "switch",
                    "aria-checked": _ctx.contextConfigForm.shared_group_context,
                    class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50 shrink-0", _ctx.contextConfigForm.shared_group_context ? 'bg-brand-600' : 'bg-slate-300'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200", _ctx.contextConfigForm.shared_group_context ? 'translate-x-4' : 'translate-x-0.5'])
                    }, null, 2 /* CLASS */)
                  ], 10 /* CLASS, PROPS */, ["onClick", "disabled", "aria-checked"])
                ], 8 /* PROPS */, ["title"]),
                _createElementVNode("span", { class: "hidden sm:inline-block w-px h-4 bg-slate-200 mx-0.5" }),
                _createElementVNode("div", { class: "grid grid-cols-2 sm:inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 gap-0.5 shadow-2xs bot-nowrap" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.triggerSharedContextHandoff,
                    disabled: _ctx.contextHandoffRunning || _ctx.tracesData.context_window.turn_count === 0,
                    title: uiText("让 AI 总结交接文档后释放当前共享上下文"),
                    class: "h-7 px-2.5 rounded-md text-xs font-medium transition flex items-center justify-center gap-1.5 text-brand-700 hover:bg-brand-50 disabled:text-slate-400 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                  }, [
                    _createElementVNode("i", {
                      class: _normalizeClass(["fa-solid fa-file-export text-[11px]", { 'fa-spin': _ctx.contextHandoffRunning }])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", null, _toDisplayString(_ctx.contextHandoffRunning ? uiText("归档中...") : uiText("记录交接")), 1 /* TEXT */)
                  ], 8 /* PROPS */, ["onClick", "disabled"]),
                  _createElementVNode("span", { class: "hidden sm:inline-block w-px h-3.5 bg-slate-200" }),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.clearSessionContext(_ctx.tracesData.context_window.scope || 'group_shared')),
                    disabled: _ctx.tracesData.context_window.turn_count === 0,
                    title: uiText("仅清空当前共享短程上下文，不影响 PostgreSQL 长期记忆"),
                    class: "h-7 px-2.5 rounded-md text-xs font-medium transition flex items-center justify-center gap-1.5 text-amber-700 hover:bg-amber-50 disabled:text-slate-400 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-rotate-left text-[11px]" }),
                    _createElementVNode("span", null, uiText("清空上下文"))
                  ], 8 /* PROPS */, ["onClick", "disabled"])
                ])
              ])
            ]),
            _createCommentVNode(" Empty State "),
            (_ctx.sessionMetricsData.sessions.length === 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "flex flex-col items-center justify-center py-14 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 text-slate-500"
                }, [
                  _createElementVNode("div", { class: "w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-xs" }, [
                    _createElementVNode("i", { class: "fa-regular fa-comments text-xl text-slate-400" })
                  ]),
                  _createElementVNode("p", { class: "text-xs font-medium text-slate-600" }, uiText("暂无活跃会话")),
                  _createElementVNode("p", { class: "text-[11px] text-slate-400 mt-1" }, uiText("机器人在群聊或私聊中产生交互后，会话将自动出现在这里。"))
                ]))
              : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                  _createCommentVNode(" Session Table "),
                  _createElementVNode("div", { class: "overflow-x-auto -mx-2 px-2" }, [
                    _createElementVNode("table", { class: "w-full min-w-[960px] text-left border-separate border-spacing-0 text-xs bot-session-table" }, [
                      _createElementVNode("thead", null, [
                        _createElementVNode("tr", { class: "text-[11px] tracking-wide text-slate-500" }, [
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 first:rounded-l-lg first:border-l w-[22%]" }, uiText("会话")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 whitespace-nowrap w-[14%]" }, uiText("短程上下文")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 whitespace-nowrap w-[15%]" }, uiText("Token 消耗")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 whitespace-nowrap w-[11%]" }, uiText("参与成员")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 w-[22%]" }, uiText("最新发言")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-slate-200 whitespace-nowrap w-[8%]" }, uiText("最后活跃")),
                          _createElementVNode("th", { class: "sticky top-0 bg-slate-50/90 backdrop-blur py-2.5 px-3 font-semibold border-y border-r border-slate-200 rounded-r-lg text-right whitespace-nowrap w-[8%]" }, uiText("操作"))
                        ])
                      ]),
                      _createElementVNode("tbody", null, [
                        (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.sessionMetricsData.sessions, (s) => {
                          return (_openBlock(), _createElementBlock("tr", {
                            key: s.scope,
                            onClick: $event => (_ctx.openContextModal(s)),
                            class: "group cursor-pointer transition-colors hover:bg-brand-50/35"
                          }, [
                            _createCommentVNode(" 会话 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle" }, [
                              _createElementVNode("div", { class: "flex items-center gap-2.5 min-w-0" }, [
                                _createElementVNode("div", {
                                  class: _normalizeClass(["w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 ring-1", _ctx.sessionKind(s) === 'shared' ? 'bg-brand-50 text-brand-600 ring-brand-200' : (_ctx.sessionKind(s) === 'group' ? 'bg-sky-50 text-sky-600 ring-sky-100' : (_ctx.sessionKind(s) === 'private' ? 'bg-violet-50 text-violet-600 ring-violet-100' : 'bg-slate-100 text-slate-500 ring-slate-200'))])
                                }, [
                                  _createElementVNode("i", {
                                    class: _normalizeClass(_ctx.sessionKind(s) === 'shared' ? 'fa-solid fa-layer-group' : (_ctx.sessionKind(s) === 'group' ? 'fa-solid fa-users' : (_ctx.sessionKind(s) === 'private' ? 'fa-solid fa-user' : 'fa-solid fa-gear')))
                                  }, null, 2 /* CLASS */)
                                ], 2 /* CLASS */),
                                _createElementVNode("div", { class: "min-w-0" }, [
                                  _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0" }, [
                                    _createElementVNode("span", {
                                      class: "font-semibold text-slate-800 truncate max-w-[165px]",
                                      title: _ctx.sessionDisplayName(s)
                                    }, _toDisplayString(_ctx.sessionDisplayName(s)), 9 /* TEXT, PROPS */, ["title"]),
                                    _createElementVNode("span", {
                                      class: _normalizeClass(["shrink-0 px-1.5 py-px rounded text-[10px] font-medium", _ctx.sessionKind(s) === 'shared' ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80' : (_ctx.sessionKind(s) === 'group' ? 'bg-sky-50 text-sky-700' : (_ctx.sessionKind(s) === 'private' ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-600'))])
                                    }, _toDisplayString(_ctx.sessionKind(s) === 'shared' ? uiText("共享窗口") : (_ctx.sessionKind(s) === 'group' ? uiText("群聊") : (_ctx.sessionKind(s) === 'private' ? uiText("私聊") : uiText("系统来源")))), 3 /* TEXT, CLASS */)
                                  ]),
                                  _createElementVNode("p", {
                                    class: "text-[11px] text-slate-400 truncate max-w-[205px]",
                                    title: uiText("内部标识: ") + s.scope
                                  }, _toDisplayString(_ctx.sessionSubtitle(s)), 9 /* TEXT, PROPS */, ["title"])
                                ])
                              ])
                            ]),
                            _createCommentVNode(" 上下文状态 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle" }, [
                              _createElementVNode("div", { class: "flex items-center gap-1.5 whitespace-nowrap" }, [
                                _createElementVNode("span", {
                                  class: _normalizeClass(["inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] font-semibold tabular-nums", s.turn_count > 0 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70' : 'bg-slate-100 text-slate-400'])
                                }, [
                                  _createElementVNode("span", {
                                    class: _normalizeClass(["w-1.5 h-1.5 rounded-full", s.turn_count > 0 ? 'bg-emerald-500' : 'bg-slate-300'])
                                  }, null, 2 /* CLASS */),
                                  _createTextVNode(" " + _toDisplayString(s.turn_count) + uiText(" 轮对话 "), 1 /* TEXT */)
                                ], 2 /* CLASS */),
                                (s.pending_since_handoff > 0)
                                  ? (_openBlock(), _createElementBlock("span", {
                                      key: 0,
                                      class: "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] font-semibold tabular-nums bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
                                      title: uiText("自上次交接归档后新增的对话轮次")
                                    }, _toDisplayString(s.pending_since_handoff) + uiText(" 待交接 "), 1 /* TEXT */))
                                  : _createCommentVNode("v-if", true)
                              ]),
                              _createElementVNode("div", { class: "mt-1 flex items-center gap-2 text-[10.5px] text-slate-400 whitespace-nowrap tabular-nums" }, [
                                _createElementVNode("span", {
                                  class: "inline-flex items-center gap-1",
                                  title: uiText("历史全量归档消息数")
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-box-archive text-[9px]" }),
                                  _createTextVNode(_toDisplayString((s.total_messages || s.turn_count || 0).toLocaleString()) + uiText(" 条存档 "), 1 /* TEXT */)
                                ]),
                                (s.prompt_tokens_est > 0)
                                  ? (_openBlock(), _createElementBlock("span", {
                                      key: 0,
                                      class: "inline-flex items-center gap-0.5 text-amber-600",
                                      title: uiText("当前上下文预估占用 Token")
                                    }, [
                                      _createElementVNode("i", { class: "fa-solid fa-bolt text-[9px]" }),
                                      _createTextVNode("~" + _toDisplayString(_ctx.fmtCompact(s.prompt_tokens_est)), 1 /* TEXT */)
                                    ]))
                                  : _createCommentVNode("v-if", true)
                              ])
                            ]),
                            _createCommentVNode(" Token 消耗 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle whitespace-nowrap tabular-nums" }, [
                              _createElementVNode("div", { class: "flex items-baseline gap-1.5" }, [
                                _createElementVNode("span", {
                                  class: "text-[13px] font-bold text-slate-800",
                                  title: ((s.token_usage && s.token_usage.total_tokens) || 0).toLocaleString() + ' tokens'
                                }, _toDisplayString(_ctx.fmtCompact((s.token_usage && s.token_usage.total_tokens) || 0)), 9 /* TEXT, PROPS */, ["title"]),
                                _createElementVNode("span", { class: "text-[10px] px-1.5 py-px rounded bg-slate-100 text-slate-500 font-medium" }, _toDisplayString(((s.token_usage && s.token_usage.requests) || 0).toLocaleString()) + (english ? " " : " 次 "), 1 /* TEXT */)
                              ]),
                              _createElementVNode("div", { class: "mt-1 flex items-center gap-1.5 text-[10.5px] text-slate-400" }, [
                                _createElementVNode("span", { title: uiText("输入 Tokens") }, uiText("入 ") + _toDisplayString(_ctx.fmtCompact((s.token_usage && s.token_usage.prompt_tokens) || 0)), 1 /* TEXT */),
                                _createElementVNode("span", { class: "text-slate-300" }, "·"),
                                _createElementVNode("span", { title: uiText("输出 Tokens") }, uiText("出 ") + _toDisplayString(_ctx.fmtCompact((s.token_usage && s.token_usage.completion_tokens) || 0)), 1 /* TEXT */),
                                (_ctx.cacheHitPct(s) > 0)
                                  ? (_openBlock(), _createElementBlock("span", {
                                      key: 0,
                                      class: "inline-flex items-center gap-0.5 text-emerald-600 font-semibold",
                                      title: uiText("缓存命中 ") + ((s.token_usage && s.token_usage.cached_tokens) || 0).toLocaleString() + ' tokens'
                                    }, [
                                      _createElementVNode("i", { class: "fa-solid fa-bolt text-[9px]" }),
                                      _createTextVNode(_toDisplayString(_ctx.cacheHitPct(s)) + "% ", 1 /* TEXT */)
                                    ], 8 /* PROPS */, ["title"]))
                                  : _createCommentVNode("v-if", true)
                              ])
                            ]),
                            _createCommentVNode(" 参与成员 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle" }, [
                              (s.speakers && s.speakers.length)
                                ? (_openBlock(), _createElementBlock("div", {
                                    key: 0,
                                    class: "flex items-center",
                                    title: s.speakers.join('、')
                                  }, [
                                    _createElementVNode("div", { class: "flex -space-x-1.5" }, [
                                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(s.speakers.slice(0, 3), (spk, i) => {
                                        return (_openBlock(), _createElementBlock("span", {
                                          key: spk,
                                          class: _normalizeClass(["w-6 h-6 rounded-full ring-2 ring-white flex items-center justify-center text-[10px] font-bold", _ctx.speakerTone(i)])
                                        }, _toDisplayString(String(spk).slice(0, 1)), 3 /* TEXT, CLASS */))
                                      }), 128 /* KEYED_FRAGMENT */))
                                    ]),
                                    (s.speakers.length > 3)
                                      ? (_openBlock(), _createElementBlock("span", {
                                          key: 0,
                                          class: "ml-1.5 text-[10.5px] font-medium text-slate-500 tabular-nums"
                                        }, "+" + _toDisplayString(s.speakers.length - 3), 1 /* TEXT */))
                                      : (s.speakers.length === 1)
                                        ? (_openBlock(), _createElementBlock("span", {
                                            key: 1,
                                            class: "ml-1.5 text-[11px] text-slate-600 truncate max-w-[72px]"
                                          }, _toDisplayString(s.speakers[0]), 1 /* TEXT */))
                                        : _createCommentVNode("v-if", true)
                                  ], 8 /* PROPS */, ["title"]))
                                : (_openBlock(), _createElementBlock("span", {
                                    key: 1,
                                    class: "text-[11px] text-slate-300"
                                  }, "—"))
                            ]),
                            _createCommentVNode(" 最新发言 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle" }, [
                              (s.preview)
                                ? (_openBlock(), _createElementBlock("p", {
                                    key: 0,
                                    class: "text-slate-600 leading-relaxed line-clamp-2 break-all max-w-[340px]",
                                    title: s.preview
                                  }, _toDisplayString(s.preview), 9 /* TEXT, PROPS */, ["title"]))
                                : (_openBlock(), _createElementBlock("p", {
                                    key: 1,
                                    class: "text-slate-300 italic"
                                  }, uiText("暂无消息")))
                            ]),
                            _createCommentVNode(" 最后活跃 "),
                            _createElementVNode("td", {
                              class: "py-3.5 px-3 border-b border-slate-100 align-middle whitespace-nowrap",
                              title: s.last_active_str
                            }, [
                              _createElementVNode("p", { class: "text-[11.5px] font-medium text-slate-700" }, _toDisplayString(_ctx.fmtRelative(s.last_active)), 1 /* TEXT */),
                              _createElementVNode("p", { class: "font-mono text-[10.5px] text-slate-400 tabular-nums" }, _toDisplayString(_ctx.fmtSessionClock(s.last_active)), 1 /* TEXT */)
                            ], 8 /* PROPS */, ["title"]),
                            _createCommentVNode(" 操作 "),
                            _createElementVNode("td", { class: "py-3.5 px-3 border-b border-slate-100 align-middle text-right" }, [
                              _createElementVNode("div", { class: "inline-flex items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-0.5 opacity-85 group-hover:opacity-100 group-hover:bg-white transition" }, [
                                _createElementVNode("button", {
                                  type: "button",
                                  onClick: _withModifiers($event => (_ctx.openContextModal(s)), ["stop"]),
                                  title: uiText("查看并编辑对话轮次"),
                                  class: "w-7 h-7 rounded-md flex items-center justify-center text-slate-600 hover:bg-brand-50 hover:text-brand-700 transition cursor-pointer"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-message-dots text-[12px]" })
                                ], 8 /* PROPS */, ["onClick"]),
                                _createElementVNode("button", {
                                  type: "button",
                                  onClick: _withModifiers($event => (_ctx.triggerSessionHandoff(s.scope)), ["stop"]),
                                  disabled: s.turn_count === 0,
                                  title: uiText("归纳交接笔记并释放短程上下文"),
                                  class: "w-7 h-7 rounded-md flex items-center justify-center text-brand-600 hover:bg-brand-50 hover:text-brand-700 transition disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-file-export text-[12px]" })
                                ], 8 /* PROPS */, ["onClick", "disabled"]),
                                _createElementVNode("button", {
                                  type: "button",
                                  onClick: _withModifiers($event => (_ctx.clearSessionContext(s.scope)), ["stop"]),
                                  title: uiText("仅清空短程上下文（保留长期记忆）"),
                                  class: "w-7 h-7 rounded-md flex items-center justify-center text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-rotate-left text-[12px]" })
                                ], 8 /* PROPS */, ["onClick"]),
                                _createElementVNode("span", { class: "w-px h-3.5 bg-slate-200 mx-0.5" }),
                                _createElementVNode("button", {
                                  type: "button",
                                  onClick: _withModifiers($event => (_ctx.deleteSessionAndMemory(s)), ["stop"]),
                                  title: uiText("高危：彻底删除该会话、聊天归档与 PostgreSQL 向量记忆（不可恢复）"),
                                  class: "w-7 h-7 rounded-md flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-trash-can text-[12px]" })
                                ], 8 /* PROPS */, ["onClick"])
                              ])
                            ])
                          ], 8 /* PROPS */, ["onClick"]))
                        }), 128 /* KEYED_FRAGMENT */))
                      ])
                    ])
                  ])
                ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
          ]),
          _createCommentVNode(" 3. 按模型细分消耗（默认折叠，按需展开，不挤占会话治理首屏空间） "),
          (Object.keys(_ctx.sessionMetricsData.metrics.llm.by_model || {}).length > 0)
            ? (_openBlock(), _createElementBlock("div", {
                key: 0,
                class: "glass-card rounded-2xl overflow-hidden"
              }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showModelBreakdown = !_ctx.showModelBreakdown),
                  class: "w-full px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition cursor-pointer text-left bot-nowrap"
                }, [
                  _createElementVNode("div", { class: "flex items-center gap-2 min-w-0 flex-1 bot-nowrap" }, [
                    _createElementVNode("i", { class: "fa-solid fa-server text-brand-600 text-sm shrink-0" }),
                    _createElementVNode("span", { class: "text-sm font-semibold text-slate-800 truncate" }, uiText("各模型消耗明细")),
                    _createElementVNode("span", { class: "px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium tabular-nums shrink-0" }, _toDisplayString(Object.keys(_ctx.sessionMetricsData.metrics.llm.by_model || {}).length), 1 /* TEXT */)
                  ]),
                  _createElementVNode("div", { class: "flex items-center gap-1.5 text-xs text-slate-500 shrink-0 bot-nowrap" }, [
                    _createElementVNode("span", { class: "bot-mobile-hide" }, _toDisplayString(_ctx.showModelBreakdown ? uiText("收起") : uiText("展开")), 1 /* TEXT */),
                    _createElementVNode("i", {
                      class: _normalizeClass(["fa-solid fa-chevron-down text-[11px] transition-transform duration-200", { 'rotate-180 text-brand-600': _ctx.showModelBreakdown }])
                    }, null, 2 /* CLASS */)
                  ])
                ], 8 /* PROPS */, ["onClick"]),
                (_ctx.showModelBreakdown)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 0,
                      class: "px-6 pb-6 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.sessionMetricsData.metrics.llm.by_model, (mInfo, mName) => {
                        return (_openBlock(), _createElementBlock("div", {
                          key: mName,
                          class: "p-4 rounded-xl bg-slate-50/60 border border-slate-200/70 hover:bg-white hover:shadow-xs transition"
                        }, [
                          _createElementVNode("div", { class: "flex items-center justify-between gap-2 mb-2.5" }, [
                            _createElementVNode("span", {
                              class: "font-semibold font-mono text-xs text-slate-800 truncate",
                              title: mName
                            }, _toDisplayString(_ctx.shortModelName(mName)), 9 /* TEXT, PROPS */, ["title"]),
                            _createElementVNode("span", { class: "text-[10.5px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 font-mono shrink-0" }, _toDisplayString(mInfo.requests) + (english ? " " : " 次 "), 1 /* TEXT */)
                          ]),
                          _createElementVNode("div", { class: "space-y-1.5 text-xs tabular-nums" }, [
                            _createElementVNode("div", { class: "flex justify-between text-slate-600" }, [
                              _createElementVNode("span", null, uiText("累计消耗")),
                              _createElementVNode("span", { class: "font-mono font-bold text-slate-800" }, _toDisplayString(_ctx.fmtCompact(mInfo.total_tokens || 0)) + " tokens", 1 /* TEXT */)
                            ]),
                            _createElementVNode("div", { class: "flex justify-between text-slate-500 text-[11px]" }, [
                              _createElementVNode("span", null, uiText("输入 / 输出")),
                              _createElementVNode("span", { class: "font-mono" }, _toDisplayString(_ctx.fmtCompact(mInfo.prompt_tokens || 0)) + " / " + _toDisplayString(_ctx.fmtCompact(mInfo.completion_tokens || 0)), 1 /* TEXT */)
                            ]),
                            _createElementVNode("div", { class: "pt-2 border-t border-slate-200/60" }, [
                              _createElementVNode("div", { class: "flex justify-between text-[11px] mb-1" }, [
                                _createElementVNode("span", { class: "text-emerald-700 font-medium" }, uiText("缓存命中率")),
                                _createElementVNode("span", { class: "font-mono font-semibold text-emerald-700" }, _toDisplayString(((mInfo.cache_hit_ratio || 0) * 100).toFixed(1)) + "% (" + _toDisplayString(_ctx.fmtCompact(mInfo.cached_tokens || 0)) + ")", 1 /* TEXT */)
                              ]),
                              _createElementVNode("div", { class: "w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden" }, [
                                _createElementVNode("div", {
                                  class: "bg-emerald-500 h-1.5 rounded-full",
                                  style: _normalizeStyle({ width: Math.min(100, (mInfo.cache_hit_ratio || 0) * 100) + '%' })
                                }, null, 4 /* STYLE */)
                              ])
                            ])
                          ])
                        ]))
                      }), 128 /* KEYED_FRAGMENT */))
                    ]))
                  : _createCommentVNode("v-if", true)
              ]))
            : _createCommentVNode("v-if", true)
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 4.4: DeepSeek Harness (dsh) 后台自主引擎控制台                       "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'deepseek_harness')
      ? (_openBlock(), _createElementBlock("div", {
          key: 5,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" 1. 状态总览与操作栏 "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-5" }, [
            _createElementVNode("div", { class: "flex flex-wrap items-start justify-between gap-4" }, [
              _createElementVNode("div", { class: "min-w-0" }, [
                _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                  _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center gap-2" }, [
                    _createElementVNode("i", { class: "fa-solid fa-terminal text-brand-600" }),
                    _createElementVNode("span", null, uiText("DeepSeek Harness 自主委托引擎"))
                  ]),
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold", _ctx.dshStatus.ready ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80' : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.dshStatus.ready ? 'bg-emerald-500' : 'bg-amber-500'])
                    }, null, 2 /* CLASS */),
                    _createTextVNode(" " + _toDisplayString(_ctx.dshStatus.ready ? uiText("运行就绪") : (!_ctx.dshStatus.dsh_installed ? uiText("未检测到 dsh 运行时") : uiText("等待配置 API 密钥"))), 1 /* TEXT */)
                  ], 2 /* CLASS */),
                  (_ctx.dshStatus.running_count > 0)
                    ? (_openBlock(), _createElementBlock("span", {
                        key: 0,
                        class: "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-brand-50 text-brand-700 ring-1 ring-brand-200"
                      }, [
                        _createElementVNode("span", { class: "w-1.5 h-1.5 rounded-full bg-brand-600 animate-ping" }),
                        _createTextVNode(uiText(" 执行中 ") + _toDisplayString(_ctx.dshStatus.running_count) + uiText(" 项 "), 1 /* TEXT */)
                      ]))
                    : _createCommentVNode("v-if", true)
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 bot-mobile-hide" }, [
                  _createTextVNode(uiText(" 日常闲聊继续走原生极速链路；当群聊或私聊涉及复杂代码分析、脚本排查、文件处理时，Bot 会自动委托给沙箱内的 ")),
                  _createElementVNode("code", { class: "px-1 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]" }, "dsh"),
                  _createTextVNode(uiText(" 引擎完成并返回摘要。 "))
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap w-full sm:w-auto" }, [
                _createElementVNode("label", {
                  class: "inline-flex items-center justify-between sm:justify-start gap-2 h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-slate-100/80 transition cursor-pointer select-none flex-1 sm:flex-none bot-nowrap",
                  title: uiText("控制对话机器人是否允许主动调用 DeepSeek Harness 工具")
                }, [
                  _createElementVNode("span", { class: "text-xs font-medium text-slate-600 truncate" }, uiText("允许委托")),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.toggleDshTool,
                    role: "switch",
                    "aria-checked": _ctx.dshStatus.tool_enabled,
                    class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0", _ctx.dshStatus.tool_enabled ? 'bg-brand-600' : 'bg-slate-300'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200", _ctx.dshStatus.tool_enabled ? 'translate-x-4' : 'translate-x-0.5'])
                    }, null, 2 /* CLASS */)
                  ], 10 /* CLASS, PROPS */, ["onClick", "aria-checked"])
                ]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.checkDshConfig,
                  disabled: _ctx.dshChecking,
                  class: "h-8 px-2.5 sm:px-3 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-shield-check text-[11px]", { 'fa-spin': _ctx.dshChecking }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.dshChecking ? uiText("自检中...") : uiText("自检")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.fetchDshStatus,
                  title: uiText("刷新引擎状态"),
                  "aria-label": uiText("刷新引擎状态"),
                  class: "w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-arrows-rotate text-xs", { 'fa-spin': _ctx.dshLoading }])
                  }, null, 2 /* CLASS */)
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" 未就绪排查引导条 "),
            (!_ctx.dshStatus.ready)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900"
                }, [
                  _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                    _createElementVNode("i", { class: "fa-solid fa-triangle-exclamation text-amber-600 shrink-0" }),
                    (!_ctx.dshStatus.dsh_installed)
                      ? (_openBlock(), _createElementBlock("span", { key: 0 }, [
                          _createTextVNode(uiText("当前运行环境未找到 ")),
                          _createElementVNode("code", { class: "font-mono font-semibold" }, "dsh"),
                          _createTextVNode(uiText(" 命令，请确认容器已构建 Node.js 24+ 与 ")),
                          _createElementVNode("code", { class: "font-mono" }, "@deepseek-ai/dsh"),
                          _createTextVNode("。")
                        ]))
                      : (_openBlock(), _createElementBlock("span", { key: 1 }, [
                          _createTextVNode(uiText("未检测到可用的 DeepSeek API 密钥。请在环境变量配置 ")),
                          _createElementVNode("code", { class: "font-mono" }, "DEEPSEEK_API_KEY"),
                          _createTextVNode(uiText("，或在「模型供应商」中启用兼容供应商。"))
                        ]))
                  ]),
                  (_ctx.dshStatus.dsh_installed && !_ctx.dshStatus.credentials.configured)
                    ? (_openBlock(), _createElementBlock("button", {
                        key: 0,
                        type: "button",
                        onClick: $event => (_ctx.navigateToTab('providers')),
                        class: "h-7 px-3 rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-semibold transition shrink-0 cursor-pointer"
                      }, uiText(" 前往配置供应商 "), 8 /* PROPS */, ["onClick"]))
                    : _createCommentVNode("v-if", true)
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" 4 个核心状态指标卡 "),
            _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5" }, [
              _createElementVNode("div", { class: "rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5" }, [
                _createElementVNode("div", { class: "text-[11px] font-medium text-slate-500 flex items-center justify-between" }, [
                  _createElementVNode("span", null, uiText("运行环境")),
                  _createElementVNode("span", {
                    class: _normalizeClass(["inline-flex items-center gap-1 text-[10.5px] font-semibold", _ctx.dshStatus.dsh_installed ? 'text-emerald-600' : 'text-rose-600'])
                  }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["w-1.5 h-1.5 rounded-full", _ctx.dshStatus.dsh_installed ? 'bg-emerald-500' : 'bg-rose-500'])
                    }, null, 2 /* CLASS */),
                    _createTextVNode(" " + _toDisplayString(_ctx.dshStatus.dsh_installed ? uiText("已安装") : uiText("缺失")), 1 /* TEXT */)
                  ], 2 /* CLASS */)
                ]),
                _createElementVNode("div", {
                  class: "text-sm font-bold text-slate-900 font-mono truncate",
                  title: _ctx.dshStatus.dsh_path
                }, _toDisplayString(_ctx.dshStatus.dsh_installed ? ('dsh ' + (_ctx.dshStatus.dsh_version === 'installed' ? uiText("就绪") : _ctx.dshStatus.dsh_version)) : uiText("未检测到 dsh")), 9 /* TEXT, PROPS */, ["title"]),
                _createElementVNode("div", {
                  class: "text-[11px] text-slate-400 truncate",
                  title: _ctx.dshStatus.dsh_path
                }, " Node " + _toDisplayString(_ctx.dshStatus.node_version || uiText("未安装")), 9 /* TEXT, PROPS */, ["title"])
              ]),
              _createElementVNode("div", { class: "rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5" }, [
                _createElementVNode("div", { class: "text-[11px] font-medium text-slate-500 flex items-center justify-between" }, [
                  _createElementVNode("span", null, uiText("API 凭据来源")),
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-key text-[11px]", _ctx.dshStatus.credentials.configured ? 'text-emerald-600' : 'text-amber-500'])
                  }, null, 2 /* CLASS */)
                ]),
                _createElementVNode("div", { class: "text-sm font-bold text-slate-900 truncate" }, _toDisplayString(_ctx.dshStatus.credentials.configured ? (_ctx.dshStatus.credentials.provider_name || uiText("已配置密钥")) : uiText("尚未配置密钥")), 1 /* TEXT */),
                _createElementVNode("div", {
                  class: "text-[11px] text-slate-400 font-mono truncate",
                  title: _ctx.dshStatus.credentials.base_url
                }, _toDisplayString(_ctx.dshStatus.credentials.configured ? _ctx.dshStatus.credentials.masked_key : uiText("环境变量或模型供应商均无密钥")), 9 /* TEXT, PROPS */, ["title"])
              ]),
              _createElementVNode("div", { class: "rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5" }, [
                _createElementVNode("div", { class: "text-[11px] font-medium text-slate-500 flex items-center justify-between" }, [
                  _createElementVNode("span", null, uiText("沙箱目录与模式")),
                  _createElementVNode("i", { class: "fa-solid fa-hard-drive text-[11px] text-slate-400" })
                ]),
                _createElementVNode("div", {
                  class: "text-sm font-bold text-slate-900 truncate",
                  title: _ctx.dshStatus.workspace
                }, _toDisplayString((_ctx.dshStatus.workspace || 'workspace').split(/[\\/]/).pop() || 'workspace'), 9 /* TEXT, PROPS */, ["title"]),
                _createElementVNode("div", {
                  class: "text-[11px] text-slate-400 truncate",
                  title: 'Profiles: ' + (_ctx.dshStatus.profiles || []).join(', ')
                }, uiText(" 模式：") + _toDisplayString((_ctx.dshStatus.profiles && _ctx.dshStatus.profiles.length) ? _ctx.dshStatus.profiles.join(' · ') : uiText("headless (按需初始化)")), 9 /* TEXT, PROPS */, ["title"])
              ]),
              _createElementVNode("div", { class: "rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5" }, [
                _createElementVNode("div", { class: "text-[11px] font-medium text-slate-500 flex items-center justify-between" }, [
                  _createElementVNode("span", null, uiText("累计委托统计")),
                  _createElementVNode("i", { class: "fa-solid fa-chart-pie text-[11px] text-brand-500" })
                ]),
                _createElementVNode("div", { class: "text-sm font-bold text-slate-900 tabular-nums" }, [
                  _createTextVNode(_toDisplayString(_ctx.dshStatus.stats.total_runs) + (english ? " " : " 次 "), 1 /* TEXT */),
                  _createElementVNode("span", { class: "text-xs font-semibold text-emerald-600 ml-1" }, _toDisplayString(_ctx.dshStatus.stats.success_rate) + uiText("% 成功"), 1 /* TEXT */)
                ]),
                _createElementVNode("div", { class: "text-[11px] text-slate-400 tabular-nums" }, uiText(" 均耗 ") + _toDisplayString(_ctx.formatDuration(_ctx.dshStatus.stats.avg_duration_ms)) + uiText(" · 失败 ") + _toDisplayString(_ctx.dshStatus.stats.error_runs) + (english ? " " : " 次 "), 1 /* TEXT */)
              ])
            ]),
            _createCommentVNode(" 自检结果面板 "),
            (_ctx.dshCheckResult)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: _normalizeClass(["rounded-xl border p-4 space-y-2.5", _ctx.dshCheckResult.ok ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'])
                }, [
                  _createElementVNode("div", { class: "flex items-center justify-between text-xs font-semibold" }, [
                    _createElementVNode("span", {
                      class: _normalizeClass(["flex items-center gap-1.5", _ctx.dshCheckResult.ok ? 'text-emerald-700' : 'text-rose-700'])
                    }, [
                      _createElementVNode("i", {
                        class: _normalizeClass(["fa-solid", _ctx.dshCheckResult.ok ? 'fa-circle-check' : 'fa-circle-xmark'])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", null, _toDisplayString(_ctx.dshCheckResult.ok ? uiText("运行时自检通过") : uiText("运行时自检未通过（退出码 ") + _ctx.dshCheckResult.exit_code + '）') + " · " + _toDisplayString(_ctx.formatDuration(_ctx.dshCheckResult.duration_ms)), 1 /* TEXT */)
                    ], 2 /* CLASS */),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: $event => (_ctx.dshCheckResult = null),
                      class: "text-slate-400 hover:text-slate-600 cursor-pointer",
                      title: uiText("关闭自检输出")
                    }, [
                      _createElementVNode("i", { class: "fa-solid fa-xmark" })
                    ], 8 /* PROPS */, ["onClick"])
                  ]),
                  (_ctx.dshCheckResult.error)
                    ? (_openBlock(), _createElementBlock("pre", {
                        key: 0,
                        class: "text-[11px] font-mono text-rose-700 whitespace-pre-wrap break-all bg-white/90 rounded-lg p-3 border border-rose-200/70"
                      }, _toDisplayString(_ctx.dshCheckResult.error), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true),
                  (_ctx.dshCheckResult.output)
                    ? (_openBlock(), _createElementBlock("pre", {
                        key: 1,
                        class: "text-[11px] font-mono text-slate-700 whitespace-pre-wrap break-all max-h-56 overflow-y-auto bg-white/90 rounded-lg p-3 border border-slate-200/70"
                      }, _toDisplayString(_ctx.dshCheckResult.output), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true)
                ], 2 /* CLASS */))
              : _createCommentVNode("v-if", true)
          ]),
          _createCommentVNode(" 2. 运维主区：可折叠在线测试委托 + 运行中队列（空闲时自动收起） "),
          _createElementVNode("div", { class: "space-y-3" }, [
            (_ctx.dshStatus.running_tasks && _ctx.dshStatus.running_tasks.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "glass-card rounded-2xl p-4 space-y-2.5 border-brand-200"
                }, [
                  _createElementVNode("div", { class: "flex items-center justify-between" }, [
                    _createElementVNode("h4", { class: "text-sm font-semibold text-slate-800 flex items-center gap-1.5" }, [
                      _createElementVNode("i", { class: "fa-solid fa-bolt text-amber-500 text-xs" }),
                      _createElementVNode("span", null, uiText("正在执行"))
                    ]),
                    _createElementVNode("span", { class: "px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-brand-50 text-brand-700" }, _toDisplayString(_ctx.dshStatus.running_count) + uiText(" 项"), 1 /* TEXT */)
                  ]),
                  _createElementVNode("div", { class: "space-y-2 max-h-40 overflow-y-auto" }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.dshStatus.running_tasks, (rt) => {
                      return (_openBlock(), _createElementBlock("div", {
                        key: rt.run_id,
                        class: "p-3 rounded-xl border border-brand-200 bg-brand-50/50 space-y-1"
                      }, [
                        _createElementVNode("div", { class: "flex items-center justify-between text-[11px] font-semibold text-brand-700" }, [
                          _createElementVNode("span", null, _toDisplayString(_ctx.dshScopeLabel(rt.scope)), 1 /* TEXT */),
                          _createElementVNode("span", { class: "font-mono text-[10px] text-brand-500" }, _toDisplayString(rt.profile), 1 /* TEXT */)
                        ]),
                        _createElementVNode("p", { class: "text-xs text-slate-700 line-clamp-2" }, _toDisplayString(rt.task), 1 /* TEXT */)
                      ]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ])
                ]))
              : _createCommentVNode("v-if", true),
            _createElementVNode("details", { class: "glass-card rounded-2xl p-4" }, [
              _createElementVNode("summary", { class: "flex items-center justify-between gap-2 cursor-pointer select-none bot-nowrap" }, [
                _createElementVNode("h4", { class: "text-sm font-semibold text-slate-800 flex items-center gap-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-play text-brand-600 text-xs" }),
                  _createElementVNode("span", null, uiText("在线测试委托"))
                ]),
                _createElementVNode("span", { class: "text-xs text-brand-600 font-medium shrink-0" }, uiText("展开 / 收起"))
              ]),
              _createElementVNode("div", { class: "mt-3 space-y-3" }, [
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.dshManualTask) = $event),
                  rows: "3",
                  placeholder: uiText("输入希望 DeepSeek Harness 执行的任务，例如：检查 workspace 目录下的文件结构并给出简短汇总"),
                  class: "w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed focus:bg-white focus:outline-none soft-focus"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.dshManualTask]
                ]),
                _createElementVNode("div", { class: "flex items-center justify-between gap-2 bot-nowrap" }, [
                  _createElementVNode("div", { class: "flex items-center gap-1.5 text-xs text-slate-500 min-w-0" }, [
                    _createElementVNode("span", { class: "shrink-0" }, uiText("模式")),
                    _withDirectives(_createElementVNode("input", {
                      "onUpdate:modelValue": $event => ((_ctx.dshManualProfile) = $event),
                      type: "text",
                      title: uiText("dsh --profile 参数，默认 headless"),
                      class: "w-24 h-8 px-2 rounded-lg border border-slate-200 bg-white font-mono text-xs text-slate-700 focus:outline-none soft-focus"
                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                      [_vModelText, _ctx.dshManualProfile]
                    ])
                  ]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.runDshManualTask,
                    disabled: _ctx.dshRunningManual || !_ctx.dshManualTask.trim(),
                    class: "h-8 px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-xs shrink-0"
                  }, [
                    _createElementVNode("i", {
                      class: _normalizeClass(["fa-solid text-[10px]", _ctx.dshRunningManual ? 'fa-circle-notch fa-spin' : 'fa-play'])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", null, _toDisplayString(_ctx.dshRunningManual ? uiText("执行中...") : uiText("下发测试")), 1 /* TEXT */)
                  ], 8 /* PROPS */, ["onClick", "disabled"])
                ])
              ])
            ])
          ]),
          _createCommentVNode(" 3. 最近委托执行历史 "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-4" }, [
            _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
              _createElementVNode("div", null, [
                _createElementVNode("h4", { class: "text-sm font-semibold text-slate-900 flex items-center gap-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-clock text-slate-500" }),
                  _createElementVNode("span", null, uiText("委托执行历史")),
                  _createElementVNode("span", { class: "px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold tabular-nums" }, _toDisplayString((_ctx.dshStatus.recent_runs || []).length), 1 /* TEXT */)
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-400 mt-0.5" }, uiText("点击任意记录展开查看完整任务指令、输出结果与错误堆栈"))
              ]),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.clearDshRuns,
                disabled: !_ctx.dshStatus.recent_runs || _ctx.dshStatus.recent_runs.length === 0,
                class: "h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500 text-xs font-medium transition disabled:opacity-40 cursor-pointer inline-flex items-center gap-1.5"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-trash-can text-[11px]" }),
                _createElementVNode("span", null, uiText("清空历史"))
              ], 8 /* PROPS */, ["onClick", "disabled"])
            ]),
            (!_ctx.dshStatus.recent_runs || _ctx.dshStatus.recent_runs.length === 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/40"
                }, uiText(" 暂无委托执行记录，可在上方输入任务测试或等待群聊中触发复杂任务委托。 ")))
              : (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "space-y-2"
                }, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.dshStatus.recent_runs, (run) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: run.run_id,
                      class: "rounded-xl border border-slate-200/80 bg-white overflow-hidden transition hover:border-slate-300/80"
                    }, [
                      _createElementVNode("div", {
                        onClick: $event => (_ctx.toggleDshRunExpand(run.run_id)),
                        class: "px-4 py-3 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition"
                      }, [
                        _createElementVNode("div", { class: "flex items-center gap-2.5 min-w-0 flex-1" }, [
                          _createElementVNode("span", {
                            class: _normalizeClass(["px-2 py-0.5 rounded-md text-[10.5px] font-semibold shrink-0", run.status === 'success' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70' : (run.status === 'running' ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/70' : (run.status === 'unavailable' ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/70' : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70'))])
                          }, _toDisplayString(_ctx.dshStatusLabel(run.status)), 3 /* TEXT, CLASS */),
                          _createElementVNode("span", { class: "px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10.5px] font-medium shrink-0" }, _toDisplayString(_ctx.dshScopeLabel(run.scope)), 1 /* TEXT */),
                          _createElementVNode("span", {
                            class: "text-xs font-medium text-slate-800 truncate",
                            title: run.task
                          }, _toDisplayString(run.task), 9 /* TEXT, PROPS */, ["title"])
                        ]),
                        _createElementVNode("div", { class: "flex items-center gap-2.5 text-[11px] text-slate-400 shrink-0 tabular-nums" }, [
                          _createElementVNode("span", { class: "px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200/70 text-slate-500 font-mono text-[10.5px]" }, _toDisplayString(_ctx.formatDuration(run.duration_ms)), 1 /* TEXT */),
                          _createElementVNode("span", null, _toDisplayString(_ctx.formatTime(run.started_at)), 1 /* TEXT */),
                          _createElementVNode("i", {
                            class: _normalizeClass(["fa-solid fa-chevron-down text-[10px] transition-transform duration-200", { 'rotate-180 text-brand-600': _ctx.dshExpandedRunId === run.run_id }])
                          }, null, 2 /* CLASS */)
                        ])
                      ], 8 /* PROPS */, ["onClick"]),
                      (_ctx.dshExpandedRunId === run.run_id)
                        ? (_openBlock(), _createElementBlock("div", {
                            key: 0,
                            class: "px-4 pb-4 pt-3 border-t border-slate-100 bg-slate-50/60 space-y-3"
                          }, [
                            _createElementVNode("div", { class: "flex flex-wrap items-center gap-3 text-[11px] text-slate-500" }, [
                              _createElementVNode("span", null, [
                                _createTextVNode(uiText("来源：")),
                                _createElementVNode("strong", { class: "text-slate-700" }, _toDisplayString(_ctx.dshScopeLabel(run.scope)), 1 /* TEXT */),
                                _createTextVNode("（" + _toDisplayString(run.speaker || uiText("系统来源")) + "）", 1 /* TEXT */)
                              ]),
                              _createElementVNode("span", null, [
                                _createTextVNode(uiText("模式：")),
                                _createElementVNode("code", { class: "font-mono text-slate-700" }, _toDisplayString(run.profile), 1 /* TEXT */)
                              ]),
                              _createElementVNode("span", { class: "font-mono text-slate-400" }, "ID: " + _toDisplayString(run.run_id), 1 /* TEXT */)
                            ]),
                            _createElementVNode("div", null, [
                              _createElementVNode("div", { class: "text-[11px] font-semibold text-slate-500 mb-1" }, uiText("任务指令")),
                              _createElementVNode("pre", { class: "text-xs text-slate-800 whitespace-pre-wrap break-words bg-white p-3 rounded-lg border border-slate-200/70 leading-relaxed" }, _toDisplayString(run.task), 1 /* TEXT */)
                            ]),
                            (run.error)
                              ? (_openBlock(), _createElementBlock("div", { key: 0 }, [
                                  _createElementVNode("div", { class: "text-[11px] font-semibold text-rose-600 mb-1" }, uiText("异常详情（退出码 ") + _toDisplayString(run.exit_code ?? '—') + "）", 1 /* TEXT */),
                                  _createElementVNode("pre", { class: "text-[11px] font-mono text-rose-700 whitespace-pre-wrap break-all bg-rose-50/70 p-3 rounded-lg border border-rose-200/70" }, _toDisplayString(run.error), 1 /* TEXT */)
                                ]))
                              : _createCommentVNode("v-if", true),
                            (run.output_preview)
                              ? (_openBlock(), _createElementBlock("div", { key: 1 }, [
                                  _createElementVNode("div", { class: "text-[11px] font-semibold text-slate-500 mb-1" }, uiText("执行输出")),
                                  _createElementVNode("pre", { class: "text-[11px] font-mono text-slate-100 whitespace-pre-wrap break-words max-h-64 overflow-y-auto bg-slate-900 p-3 rounded-lg border border-slate-800 leading-relaxed" }, _toDisplayString(run.output_preview), 1 /* TEXT */)
                                ]))
                              : _createCommentVNode("v-if", true)
                          ]))
                        : _createCommentVNode("v-if", true)
                    ]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 4.5: 推理调用链与共享上下文治理 (Execution Traces & Context Guard) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'traces')
      ? (_openBlock(), _createElementBlock("div", {
          key: 6,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createCommentVNode(" 1. 精简上下文水位监测条（低频策略配置折叠收纳） "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-5 space-y-4" }, [
            _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-3" }, [
              _createElementVNode("div", { class: "flex flex-wrap items-center gap-2.5 min-w-0" }, [
                _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0" }, [
                  _createElementVNode("i", { class: "fa-solid fa-layer-group text-sm" })
                ]),
                _createElementVNode("div", { class: "min-w-0" }, [
                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                    _createElementVNode("h3", { class: "text-sm font-semibold text-slate-900" }, uiText("上下文窗口水位与自动交接")),
                    _createElementVNode("span", {
                      class: _normalizeClass(["px-2 py-0.5 rounded-full text-[10.5px] font-semibold", _ctx.tracesData.context_window.shared_group_context ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80' : 'bg-slate-100 text-slate-600'])
                    }, _toDisplayString(_ctx.tracesData.context_window.shared_group_context ? uiText("全群共享上下文") : uiText("分群独立上下文")), 3 /* TEXT, CLASS */)
                  ]),
                  _createElementVNode("p", { class: "text-[11.5px] text-slate-500 mt-0.5 tabular-nums" }, [
                    _createTextVNode(uiText(" 当前占用 ")),
                    _createElementVNode("strong", { class: "font-mono text-slate-800" }, _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.context_window.used_tokens || 0)), 1 /* TEXT */),
                    _createTextVNode(" / " + _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.context_window.max_context_tokens || 32768)) + " tokens (" + _toDisplayString(_ctx.tracesData.context_window.turn_count || 0) + uiText(" 轮) · 自动交接阈值 "), 1 /* TEXT */),
                    _createElementVNode("strong", { class: "text-amber-700" }, _toDisplayString(Math.round((_ctx.tracesData.context_window.threshold_ratio || 0.8) * 100)) + "%", 1 /* TEXT */),
                  ])
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap w-full sm:w-auto" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showTraceContextConfig = !_ctx.showTraceContextConfig),
                  class: _normalizeClass(["h-8 px-2.5 rounded-lg border text-xs font-medium transition inline-flex items-center justify-center gap-1 cursor-pointer flex-1 sm:flex-none", _ctx.showTraceContextConfig ? 'bg-brand-50 text-brand-700 border-brand-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'])
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-sliders text-[11px]" }),
                  _createElementVNode("span", null, uiText("策略")),
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-chevron-down text-[9px] transition-transform duration-200", { 'rotate-180': _ctx.showTraceContextConfig }])
                  }, null, 2 /* CLASS */)
                ], 10 /* CLASS, PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.triggerSharedContextHandoff,
                  disabled: _ctx.contextHandoffRunning || _ctx.tracesData.context_window.turn_count === 0,
                  class: "h-8 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition inline-flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex-1 sm:flex-none"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-file-export text-[11px]", { 'fa-spin': _ctx.contextHandoffRunning }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.contextHandoffRunning ? uiText("交接中...") : uiText("立即交接")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.fetchTraces,
                  title: uiText("刷新调用链与水位"),
                  "aria-label": uiText("刷新调用链与水位"),
                  class: "w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-arrows-rotate text-xs", { 'fa-spin': _ctx.tracesData.loading }])
                  }, null, 2 /* CLASS */)
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" 紧凑水位进度条 "),
            _createElementVNode("div", { class: "space-y-1.5" }, [
              _createElementVNode("div", { class: "relative h-2.5 rounded-full bg-slate-100 overflow-hidden" }, [
                _createElementVNode("div", {
                  class: _normalizeClass(["h-full rounded-full transition-all duration-300", (_ctx.tracesData.context_window.usage_pct || 0) >= Math.round((_ctx.tracesData.context_window.threshold_ratio || 0.8) * 100) ? 'bg-rose-500' : ((_ctx.tracesData.context_window.usage_pct || 0) >= 60 ? 'bg-amber-500' : 'bg-brand-600')]),
                  style: _normalizeStyle({ width: Math.min(100, Math.max(2, _ctx.tracesData.context_window.usage_pct || 0)) + '%' })
                }, null, 6 /* CLASS, STYLE */),
                _createElementVNode("div", {
                  class: "absolute top-0 bottom-0 w-0.5 bg-rose-500/80",
                  style: _normalizeStyle({ left: Math.min(98, Math.max(20, Math.round((_ctx.tracesData.context_window.threshold_ratio || 0.8) * 100))) + '%' }),
                  title: uiText("自动交接清理警戒线")
                }, null, 4 /* STYLE */)
              ]),
              _createElementVNode("div", { class: "flex items-center justify-between text-[11px] text-slate-400 tabular-nums" }, [
                _createElementVNode("span", null, [
                  _createTextVNode(uiText("水位占比 ")),
                  _createElementVNode("strong", {
                    class: _normalizeClass(["font-mono", (_ctx.tracesData.context_window.usage_pct || 0) >= Math.round((_ctx.tracesData.context_window.threshold_ratio || 0.8) * 100) ? 'text-rose-600' : 'text-slate-700'])
                  }, _toDisplayString(_ctx.tracesData.context_window.usage_pct || 0) + "%", 3 /* TEXT, CLASS */)
                ]),
                _createElementVNode("span", null, uiText("警戒红线 ") + _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.context_window.threshold_tokens || 0)) + " tokens (" + _toDisplayString(Math.round((_ctx.tracesData.context_window.threshold_ratio || 0.8) * 100)) + "%)", 1 /* TEXT */)
              ])
            ]),
            _createCommentVNode(" 可折叠低频策略配置抽屉 "),
            (_ctx.showTraceContextConfig)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "pt-3 border-t border-slate-100 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 text-xs"
                }, [
                  _createElementVNode("label", { class: "col-span-2 sm:col-span-1 inline-flex items-center justify-between sm:justify-start gap-2 h-8 px-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer select-none bot-nowrap" }, [
                    _createElementVNode("span", { class: "font-medium text-slate-700" }, uiText("全群共用上下文")),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: $event => {_ctx.contextConfigForm.shared_group_context = !_ctx.contextConfigForm.shared_group_context; _ctx.contextConfigDirty = true},
                      role: "switch",
                      "aria-checked": _ctx.contextConfigForm.shared_group_context,
                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0", _ctx.contextConfigForm.shared_group_context ? 'bg-brand-600' : 'bg-slate-300'])
                    }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200", _ctx.contextConfigForm.shared_group_context ? 'translate-x-4' : 'translate-x-0.5'])
                      }, null, 2 /* CLASS */)
                    ], 10 /* CLASS, PROPS */, ["onClick", "aria-checked"])
                  ]),
                  _createElementVNode("div", { class: "inline-flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg bg-white border border-slate-200 bot-nowrap" }, [
                    _createElementVNode("span", { class: "text-slate-500 shrink-0" }, uiText("窗口")),
                    _withDirectives(_createElementVNode("input", {
                      type: "number",
                      min: "2048",
                      max: "2000000",
                      step: "1024",
                      "onUpdate:modelValue": $event => ((_ctx.contextConfigForm.max_context_tokens) = $event),
                      onInput: $event => (_ctx.contextConfigDirty = true),
                      class: "w-20 px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                      [
                        _vModelText,
                        _ctx.contextConfigForm.max_context_tokens,
                        void 0,
                        { number: true }
                      ]
                    ])
                  ]),
                  _createElementVNode("div", { class: "inline-flex items-center justify-between gap-1.5 h-8 px-2.5 rounded-lg bg-white border border-slate-200 bot-nowrap" }, [
                    _createElementVNode("span", { class: "text-slate-500 shrink-0" }, uiText("阈值%")),
                    _withDirectives(_createElementVNode("input", {
                      type: "number",
                      min: "20",
                      max: "95",
                      step: "5",
                      "onUpdate:modelValue": $event => ((_ctx.contextConfigForm.auto_handoff_pct) = $event),
                      onInput: $event => (_ctx.contextConfigDirty = true),
                      class: "w-14 px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 focus:outline-none focus:border-brand-500"
                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                      [
                        _vModelText,
                        _ctx.contextConfigForm.auto_handoff_pct,
                        void 0,
                        { number: true }
                      ]
                    ])
                  ]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.saveContextWindowConfig,
                    disabled: _ctx.contextConfigSaving,
                    class: "col-span-2 sm:col-span-1 h-8 px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer disabled:opacity-50"
                  }, _toDisplayString(_ctx.contextConfigSaving ? uiText("保存中...") : uiText("保存策略")), 9 /* TEXT, PROPS */, ["onClick", "disabled"])
                ]))
              : _createCommentVNode("v-if", true)
          ]),
          _createCommentVNode(" 2. 调用链汇总 KPI 栏 "),
          _createElementVNode("div", { class: "grid grid-cols-2 lg:grid-cols-4 gap-4" }, [
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-4" }, [
              _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500" }, [
                _createElementVNode("span", null, uiText("对话调用链")),
                _createElementVNode("i", { class: "lucide-activity text-brand-600" })
              ]),
              _createElementVNode("div", { class: "mt-2 flex flex-wrap items-baseline gap-2 tabular-nums" }, [
                _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(_ctx.tracesData.summary.total_traces || 0), 1 /* TEXT */),
                _createElementVNode("span", { class: "text-[11px] font-medium text-emerald-600" }, uiText("成功 ") + _toDisplayString(_ctx.tracesData.summary.success_count || 0), 1 /* TEXT */),
                ((_ctx.tracesData.summary.cancelled_count || 0) > 0)
                  ? (_openBlock(), _createElementBlock("span", {
                      key: 0,
                      class: "text-[11px] font-medium text-slate-500"
                    }, uiText("已打断 ") + _toDisplayString(_ctx.tracesData.summary.cancelled_count), 1 /* TEXT */))
                  : _createCommentVNode("v-if", true),
                ((_ctx.tracesData.summary.error_count || 0) > 0)
                  ? (_openBlock(), _createElementBlock("span", {
                      key: 1,
                      class: "text-[11px] font-semibold text-rose-600"
                    }, uiText("报错 ") + _toDisplayString(_ctx.tracesData.summary.error_count), 1 /* TEXT */))
                  : _createCommentVNode("v-if", true)
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-400 mt-1 tabular-nums" }, uiText("模型推理总计 ") + _toDisplayString(_ctx.tracesData.summary.total_llm_calls || 0) + (english ? "" : " 次"), 1 /* TEXT */)
            ]),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-4" }, [
              _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500" }, [
                _createElementVNode("span", null, uiText("调用链 Token 消耗")),
                _createElementVNode("i", { class: "fa-solid fa-coins text-amber-500" })
              ]),
              _createElementVNode("div", { class: "mt-2 flex items-baseline gap-1.5 tabular-nums" }, [
                _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.summary.total_tokens || 0)), 1 /* TEXT */),
                _createElementVNode("span", { class: "text-[11px] text-slate-400" }, "tokens")
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-500 mt-1 tabular-nums" }, [
                _createTextVNode(uiText(" 入 ") + _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.summary.total_prompt_tokens || 0)) + uiText(" · 出 ") + _toDisplayString(_ctx.fmtCompact(_ctx.tracesData.summary.total_completion_tokens || 0)) + " ", 1 /* TEXT */),
                ((_ctx.tracesData.summary.cache_hit_ratio || 0) > 0)
                  ? (_openBlock(), _createElementBlock("span", {
                      key: 0,
                      class: "text-emerald-700 font-semibold ml-1"
                    }, "⚡" + _toDisplayString(Math.round(_ctx.tracesData.summary.cache_hit_ratio * 100)) + "%", 1 /* TEXT */))
                  : _createCommentVNode("v-if", true)
              ])
            ]),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-4" }, [
              _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500" }, [
                _createElementVNode("span", null, uiText("平均响应耗时")),
                _createElementVNode("i", { class: "fa-solid fa-bolt text-emerald-600" })
              ]),
              _createElementVNode("div", { class: "mt-2 flex items-baseline gap-1 tabular-nums" }, [
                _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(_ctx.formatDuration(_ctx.tracesData.summary.avg_latency_ms || 0)), 1 /* TEXT */)
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-400 mt-1" }, uiText("含多轮思考与工具并发耗时"))
            ]),
            _createElementVNode("div", { class: "glass-card kpi-card rounded-2xl p-4" }, [
              _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500" }, [
                _createElementVNode("span", null, uiText("工具调用与自动交接")),
                _createElementVNode("i", { class: "fa-solid fa-wrench text-violet-600" })
              ]),
              _createElementVNode("div", { class: "mt-2 flex items-baseline gap-2 tabular-nums" }, [
                _createElementVNode("span", { class: "text-2xl font-bold font-mono text-slate-900" }, _toDisplayString(_ctx.tracesData.summary.total_tool_calls || 0), 1 /* TEXT */),
                _createElementVNode("span", { class: "text-[11px] text-slate-500" }, uiText("次工具"))
              ]),
              _createElementVNode("p", { class: "text-[11px] text-amber-700 mt-1 tabular-nums" }, uiText("已触发自动交接 ") + _toDisplayString(_ctx.tracesData.summary.handoff_count || 0) + (english ? "" : " 次"), 1 /* TEXT */)
            ])
          ]),
          _createCommentVNode(" 3. 调用链明细时间线列表（默认全部收起） "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-4" }, [
            _createElementVNode("div", { class: "bot-trace-header" }, [
              _createElementVNode("div", { class: "bot-trace-header__title" }, [
                _createElementVNode("h3", { class: "text-sm font-semibold text-slate-900 flex items-center gap-2" }, [
                  _createElementVNode("i", { class: "fa-solid fa-brain text-brand-600" }),
                  _createElementVNode("span", null, uiText("模型推理调用链")),
                  _createElementVNode("span", { class: "px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold tabular-nums" }, _toDisplayString(_ctx.filteredTraces.length), 1 /* TEXT */)
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-0.5 bot-mobile-hide" }, uiText("点击任意对话展开查看思考过程、工具入参与输出、自动交接及最终投递分段。"))
              ]),
              _createElementVNode("div", { class: "bot-trace-filters" }, [
                _createElementVNode("div", { class: "inline-flex items-center p-0.5 rounded-xl bg-slate-100 text-[11px] font-medium bot-trace-tabs" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.tracesFilterStatus = ''),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.tracesFilterStatus === '' ? 'bg-white text-brand-700 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText("全部"), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.tracesFilterStatus = 'success'),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.tracesFilterStatus === 'success' ? 'bg-white text-emerald-700 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText("成功"), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.tracesFilterStatus = 'cancelled'),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.tracesFilterStatus === 'cancelled' ? 'bg-white text-slate-700 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText("已打断"), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.tracesFilterStatus = 'error'),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.tracesFilterStatus === 'error' ? 'bg-white text-rose-700 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText("报错"), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.tracesFilterStatus = 'timeout'),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.tracesFilterStatus === 'timeout' ? 'bg-white text-amber-700 font-semibold shadow-2xs' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText("超时"), 10 /* CLASS, PROPS */, ["onClick"])
                ]),
                _createElementVNode("div", { class: "bot-trace-controls" }, [
                  _withDirectives(_createElementVNode("select", {
                    "onUpdate:modelValue": $event => ((_ctx.tracesFilterModel) = $event),
                    class: "bot-trace-model"
                  }, [
                    _createElementVNode("option", { value: "" }, uiText("全部模型")),
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.tracesData.summary.models || []), (m) => {
                      return (_openBlock(), _createElementBlock("option", {
                        key: m,
                        value: m
                      }, _toDisplayString(_ctx.shortModelName(m)), 9 /* TEXT, PROPS */, ["value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelSelect, _ctx.tracesFilterModel]
                  ]),
                  _createElementVNode("div", { class: "relative bot-trace-search" }, [
                    _createElementVNode("i", { class: "lucide-search text-xs text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
                    _withDirectives(_createElementVNode("input", {
                      "onUpdate:modelValue": $event => ((_ctx.tracesSearchQuery) = $event),
                      type: "text",
                      placeholder: uiText("搜索群名、发言、思考或报错..."),
                      class: "w-full h-8 pl-8 pr-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs focus:outline-none soft-focus placeholder-slate-400 shadow-2xs"
                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                      [_vModelText, _ctx.tracesSearchQuery]
                    ])
                  ]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.clearTraces,
                    title: uiText("清空调用链"),
                    class: "bot-trace-clear h-8 px-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 text-xs flex items-center gap-1 transition cursor-pointer"
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-trash-can text-[11px]" }),
                    _createElementVNode("span", null, uiText("清空"))
                  ], 8 /* PROPS */, ["onClick"])
                ])
              ])
            ]),
            _createCommentVNode(" Empty State "),
            (_ctx.filteredTraces.length === 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "flex flex-col items-center justify-center py-14 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 text-slate-500"
                }, [
                  _createElementVNode("div", { class: "w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-xs" }, [
                    _createElementVNode("i", { class: "lucide-activity text-xl text-slate-400" })
                  ]),
                  _createElementVNode("p", { class: "text-xs font-medium text-slate-600" }, uiText("暂无匹配的推理调用链记录")),
                  _createElementVNode("p", { class: "text-[11px] text-slate-400 mt-1" }, uiText("在群聊或私聊中与 Bot 互动后，完整的模型思考、工具调用与 Token 明细将实时记录在这里。"))
                ]))
              : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                  _createCommentVNode(" Trace Cards "),
                  _createElementVNode("div", { class: "space-y-2 bot-trace-list" }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.filteredTraces, (tr) => {
                      return (_openBlock(), _createElementBlock("div", {
                        key: tr.trace_id,
                        class: _normalizeClass(["rounded-xl border overflow-hidden transition", [
                   _ctx.expandedTraceId === tr.trace_id ? 'border-brand-300 shadow-sm bg-white' : 'border-slate-200/80 hover:border-slate-300/80',
                   tr.status === 'cancelled' && _ctx.expandedTraceId !== tr.trace_id ? 'bg-slate-50/70 opacity-75 hover:opacity-100' : 'bg-white'
                 ]])
                      }, [
                        _createCommentVNode(" Summary Row "),
                        _createElementVNode("div", {
                          onClick: $event => (_ctx.toggleTraceExpand(tr.trace_id)),
                          class: "px-4 py-3 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/70 transition bot-trace-summary"
                        }, [
                          _createElementVNode("div", { class: "flex items-center gap-2.5 min-w-0 flex-1" }, [
                            _createElementVNode("span", {
                              class: _normalizeClass(["px-2 py-0.5 rounded-md text-[10.5px] font-semibold whitespace-nowrap shrink-0", {
                          'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80': tr.status === 'success',
                          'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80': tr.status === 'error',
                          'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80': tr.status === 'timeout',
                          'bg-slate-100 text-slate-600 ring-1 ring-slate-200': tr.status === 'cancelled',
                          'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80': tr.status === 'running',
                        }])
                            }, _toDisplayString(tr.status === 'success' ? uiText("成功") : (tr.status === 'error' ? uiText("报错") : (tr.status === 'timeout' ? uiText("超时") : (tr.status === 'cancelled' ? uiText("已打断") : uiText("运行中"))))), 3 /* TEXT, CLASS */),
                            _createElementVNode("span", {
                              class: "font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums shrink-0",
                              title: tr.datetime
                            }, _toDisplayString(tr.time_str), 9 /* TEXT, PROPS */, ["title"]),
                            _createElementVNode("span", {
                              class: "px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10.5px] font-medium whitespace-nowrap shrink-0 max-w-[130px] truncate",
                              title: uiText("来源: ") + tr.source_scope
                            }, _toDisplayString(tr.target_name || _ctx.dshScopeLabel(tr.source_scope)), 9 /* TEXT, PROPS */, ["title"]),
                            _createElementVNode("span", { class: "text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0" }, _toDisplayString(tr.speaker), 1 /* TEXT */),
                            _createElementVNode("span", {
                              class: "text-xs text-slate-600 truncate min-w-0 flex-1",
                              title: tr.user_text
                            }, _toDisplayString(tr.user_text), 9 /* TEXT, PROPS */, ["title"])
                          ]),
                          _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 text-[11px] tabular-nums whitespace-nowrap" }, [
                            (tr.status === 'cancelled')
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 0,
                                  class: "hidden sm:inline-flex px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 text-[10.5px]",
                                  title: uiText("群聊连续发言时，旧轮次会被新消息打断并合并到下一轮处理")
                                }, uiText("已合并至下一轮")))
                              : _createCommentVNode("v-if", true),
                            (tr.model)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 1,
                                  class: "px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 font-mono text-[10.5px] max-w-[165px] truncate",
                                  title: tr.model
                                }, _toDisplayString(_ctx.shortModelName(tr.model)), 9 /* TEXT, PROPS */, ["title"]))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("span", { class: "px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono min-w-[48px] text-center" }, _toDisplayString(_ctx.formatDuration(tr.total_latency_ms || 0)), 1 /* TEXT */),
                            _createElementVNode("span", {
                              class: _normalizeClass(["px-1.5 py-0.5 rounded font-mono min-w-[58px] text-center", (tr.total_tokens || 0) > 0 ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-400']),
                              title: uiText("输入 ") + (tr.prompt_tokens || 0) + uiText(" · 输出 ") + (tr.completion_tokens || 0) + uiText(" · 缓存 ") + (tr.cached_tokens || 0)
                            }, _toDisplayString(_ctx.fmtCompact(tr.total_tokens || 0)) + " tok ", 11 /* TEXT, CLASS, PROPS */, ["title"]),
                            ((tr.tool_calls_count || 0) > 0)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 2,
                                  class: "px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 font-semibold"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-wrench text-[9px] mr-0.5" }),
                                  _createTextVNode(_toDisplayString(tr.tool_calls_count), 1 /* TEXT */)
                                ]))
                              : _createCommentVNode("v-if", true),
                            (tr.handoff_triggered)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 3,
                                  class: "px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold",
                                  title: uiText("本轮触发了 80% 上下文自动交接归档")
                                }, uiText(" 80% 交接 ")))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("i", {
                              class: _normalizeClass(["fa-solid fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200 ml-1", { 'rotate-180 text-brand-600': _ctx.expandedTraceId === tr.trace_id }])
                            }, null, 2 /* CLASS */)
                          ])
                        ], 8 /* PROPS */, ["onClick"]),
                        _createCommentVNode(" Expanded Timeline "),
                        (_ctx.expandedTraceId === tr.trace_id)
                          ? (_openBlock(), _createElementBlock("div", {
                              key: 0,
                              class: "px-5 py-4 bg-slate-50/70 border-t border-slate-200/80 space-y-3.5 text-xs bot-trace-detail"
                            }, [
                              _createElementVNode("div", { class: "bot-trace-sheet-head hidden items-center justify-between gap-2 pb-2.5 mb-1 border-b border-slate-200 sticky top-0 z-10 bot-nowrap" }, [
                                _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0 flex-1 bot-nowrap" }, [
                                  _createElementVNode("span", { class: "text-sm font-bold text-slate-900 truncate" }, _toDisplayString(tr.speaker || uiText("调用链详情")), 1 /* TEXT */),
                                  _createElementVNode("span", { class: "font-mono text-[11px] text-slate-500 shrink-0" }, _toDisplayString(tr.time_str), 1 /* TEXT */)
                                ]),
                                _createElementVNode("button", {
                                  type: "button",
                                  onClick: _withModifiers($event => (_ctx.toggleTraceExpand(tr.trace_id)), ["stop"]),
                                  "aria-label": uiText("关闭调用链详情"),
                                  class: "w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                                }, [
                                  _createElementVNode("i", { class: "fa-solid fa-xmark text-sm" })
                                ], 8 /* PROPS */, ["onClick"])
                              ]),
                              _createCommentVNode(" Context & Input Meta "),
                              _createElementVNode("div", { class: "p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-2" }, [
                                _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                                    _createElementVNode("span", { class: "font-semibold text-slate-800" }, uiText("触发消息")),
                                    _createElementVNode("span", {
                                      class: "px-1.5 py-px rounded bg-slate-100 text-slate-600 text-[10.5px]",
                                      title: tr.scope
                                    }, _toDisplayString(_ctx.dshScopeLabel(tr.scope)), 9 /* TEXT, PROPS */, ["title"]),
                                    (tr.source_scope && tr.source_scope !== tr.scope)
                                      ? (_openBlock(), _createElementBlock("span", {
                                          key: 0,
                                          class: "px-1.5 py-px rounded bg-sky-50 text-sky-700 text-[10.5px]",
                                          title: tr.source_scope
                                        }, uiText("来自 ") + _toDisplayString(tr.target_name || _ctx.dshScopeLabel(tr.source_scope)), 9 /* TEXT, PROPS */, ["title"]))
                                      : _createCommentVNode("v-if", true),
                                    _createElementVNode("span", {
                                      class: "font-mono text-slate-400 text-[10px]",
                                      title: 'Trace ID: ' + tr.trace_id
                                    }, "#" + _toDisplayString(String(tr.trace_id || '').slice(0, 8)), 9 /* TEXT, PROPS */, ["title"])
                                  ]),
                                  (tr.context_usage && tr.context_usage.max_tokens)
                                    ? (_openBlock(), _createElementBlock("div", {
                                        key: 0,
                                        class: "font-mono text-[10.5px] text-slate-500 tabular-nums"
                                      }, uiText(" 上下文水位 ") + _toDisplayString(_ctx.fmtCompact(tr.context_usage.used_tokens || 0)) + " / " + _toDisplayString(_ctx.fmtCompact(tr.context_usage.max_tokens || 0)) + " (" + _toDisplayString(Math.round((tr.context_usage.ratio || 0) * 1000) / 10) + "%) ", 1 /* TEXT */))
                                    : _createCommentVNode("v-if", true)
                                ]),
                                _createElementVNode("p", { class: "text-slate-800 whitespace-pre-wrap break-words leading-relaxed" }, _toDisplayString(tr.user_text), 1 /* TEXT */)
                              ]),
                              _createCommentVNode(" Chronological Execution Steps "),
                              _createElementVNode("div", { class: "space-y-2.5 pl-3.5 border-l-2 border-brand-200" }, [
                                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((tr.steps || []), (step, sidx) => {
                                  return (_openBlock(), _createElementBlock("div", {
                                    key: sidx,
                                    class: "rounded-xl bg-white border border-slate-200/80 p-3.5 space-y-2.5 shadow-2xs"
                                  }, [
                                    _createCommentVNode(" LLM Step "),
                                    (step.type === 'llm_call')
                                      ? (_openBlock(), _createElementBlock("div", {
                                          key: 0,
                                          class: "space-y-2.5"
                                        }, [
                                          _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
                                            _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                                              _createElementVNode("span", { class: "px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-brand-50 text-brand-700 ring-1 ring-brand-200/80" }, uiText(" 步骤 ") + _toDisplayString(step.seq || (sidx + 1)) + uiText(" · 模型推理 "), 1 /* TEXT */),
                                              _createElementVNode("span", {
                                                class: "font-mono font-semibold text-slate-800",
                                                title: step.model
                                              }, _toDisplayString(_ctx.shortModelName(step.model)), 9 /* TEXT, PROPS */, ["title"]),
                                              _createElementVNode("span", { class: "text-[11px] font-mono text-slate-500 tabular-nums" }, _toDisplayString(_ctx.formatDuration(step.latency_ms || 0)), 1 /* TEXT */),
                                              (step.finish_reason)
                                                ? (_openBlock(), _createElementBlock("span", {
                                                    key: 0,
                                                    class: "text-[10.5px] px-1.5 py-px rounded bg-slate-100 text-slate-600",
                                                    title: step.finish_reason
                                                  }, _toDisplayString(_ctx.traceFinishReasonLabel(step.finish_reason)), 9 /* TEXT, PROPS */, ["title"]))
                                                : _createCommentVNode("v-if", true)
                                            ]),
                                            _createElementVNode("div", { class: "flex items-center gap-2 text-[11px] text-slate-500 tabular-nums" }, [
                                              _createElementVNode("span", null, _toDisplayString(step.messages_count || 0) + uiText(" 条消息 · ") + _toDisplayString(step.tools_count || 0) + uiText(" 个工具"), 1 /* TEXT */),
                                              (step.status === 'success')
                                                ? (_openBlock(), _createElementBlock("span", {
                                                    key: 0,
                                                    class: "font-mono text-slate-700"
                                                  }, [
                                                    _createTextVNode(uiText(" 入 ") + _toDisplayString(_ctx.fmtCompact(step.prompt_tokens || 0)) + uiText(" · 出 ") + _toDisplayString(_ctx.fmtCompact(step.completion_tokens || 0)) + " ", 1 /* TEXT */),
                                                    ((step.cached_tokens || 0) > 0)
                                                      ? (_openBlock(), _createElementBlock("span", {
                                                          key: 0,
                                                          class: "text-emerald-700 font-semibold"
                                                        }, "· ⚡" + _toDisplayString(_ctx.fmtCompact(step.cached_tokens)), 1 /* TEXT */))
                                                      : _createCommentVNode("v-if", true)
                                                  ]))
                                                : _createCommentVNode("v-if", true)
                                            ])
                                          ]),
                                          _createCommentVNode(" Thinking / Reasoning "),
                                          (step.reasoning)
                                            ? (_openBlock(), _createElementBlock("div", {
                                                key: 0,
                                                class: "p-3 rounded-lg bg-violet-50/70 border border-violet-200/80 space-y-1.5"
                                              }, [
                                                _createElementVNode("div", { class: "text-[11px] font-semibold text-violet-700 flex items-center gap-1.5" }, [
                                                  _createElementVNode("i", { class: "fa-solid fa-brain text-[10px]" }),
                                                  _createElementVNode("span", null, uiText("模型思考过程"))
                                                ]),
                                                _createElementVNode("pre", { class: "text-[11.5px] font-mono text-violet-950/90 whitespace-pre-wrap break-words max-h-52 overflow-y-auto leading-relaxed" }, _toDisplayString(step.reasoning), 1 /* TEXT */)
                                              ]))
                                            : _createCommentVNode("v-if", true),
                                          _createCommentVNode(" Generated Text "),
                                          (step.content)
                                            ? (_openBlock(), _createElementBlock("div", {
                                                key: 1,
                                                class: "p-3 rounded-lg bg-slate-50 border border-slate-200/70"
                                              }, [
                                                _createElementVNode("div", { class: "text-[10.5px] font-semibold text-slate-400 mb-1" }, uiText("模型回复正文")),
                                                _createElementVNode("div", { class: "text-slate-800 whitespace-pre-wrap break-words leading-relaxed" }, _toDisplayString(step.content), 1 /* TEXT */)
                                              ]))
                                            : _createCommentVNode("v-if", true),
                                          _createCommentVNode(" Tool Call Requests "),
                                          (step.tool_calls && step.tool_calls.length)
                                            ? (_openBlock(), _createElementBlock("div", {
                                                key: 2,
                                                class: "space-y-1.5"
                                              }, [
                                                _createElementVNode("div", { class: "text-[11px] font-semibold text-brand-700" }, uiText("调用工具（") + _toDisplayString(step.tool_calls.length) + uiText(" 项）"), 1 /* TEXT */),
                                                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(step.tool_calls, (tc, tci) => {
                                                  return (_openBlock(), _createElementBlock("div", {
                                                    key: tci,
                                                    class: "p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px]"
                                                  }, [
                                                    _createElementVNode("span", { class: "font-bold text-indigo-300" }, _toDisplayString(tc.name), 1 /* TEXT */),
                                                    _createElementVNode("pre", { class: "mt-1 text-slate-200 whitespace-pre-wrap break-all" }, _toDisplayString(_ctx.formatJsonPretty(tc.arguments)), 1 /* TEXT */)
                                                  ]))
                                                }), 128 /* KEYED_FRAGMENT */))
                                              ]))
                                            : _createCommentVNode("v-if", true),
                                          _createCommentVNode(" LLM Error "),
                                          (step.error)
                                            ? (_openBlock(), _createElementBlock("div", {
                                                key: 3,
                                                class: "p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[11px]"
                                              }, [
                                                _createElementVNode("div", null, [
                                                  _createElementVNode("strong", null, uiText("调用异常：")),
                                                  _createTextVNode(_toDisplayString(step.error), 1 /* TEXT */)
                                                ]),
                                                (step.base_url)
                                                  ? (_openBlock(), _createElementBlock("div", {
                                                      key: 0,
                                                      class: "text-[10.5px] text-rose-500 mt-1"
                                                    }, uiText("接口地址：") + _toDisplayString(step.base_url), 1 /* TEXT */))
                                                  : _createCommentVNode("v-if", true)
                                              ]))
                                            : _createCommentVNode("v-if", true)
                                        ]))
                                      : (step.type === 'tool_call')
                                        ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                                            _createCommentVNode(" Tool Execution Step "),
                                            _createElementVNode("div", { class: "space-y-2.5" }, [
                                              _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
                                                _createElementVNode("div", { class: "flex items-center gap-2" }, [
                                                  _createElementVNode("span", {
                                                    class: _normalizeClass(["px-2 py-0.5 rounded-md text-[10.5px] font-semibold", step.status === 'success' ? 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/80' : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80'])
                                                  }, uiText(" 步骤 ") + _toDisplayString(step.seq || (sidx + 1)) + uiText(" · 工具执行 "), 3 /* TEXT, CLASS */),
                                                  _createElementVNode("span", { class: "font-mono font-bold text-slate-800" }, _toDisplayString(step.tool_name), 1 /* TEXT */),
                                                  _createElementVNode("span", { class: "text-[11px] font-mono text-slate-500 tabular-nums" }, _toDisplayString(_ctx.formatDuration(step.latency_ms || 0)), 1 /* TEXT */)
                                                ]),
                                                _createElementVNode("span", {
                                                  class: _normalizeClass(["text-[11px] font-semibold", step.status === 'success' ? 'text-emerald-600' : 'text-rose-600'])
                                                }, _toDisplayString(step.status === 'success' ? uiText("执行成功") : uiText("执行异常")), 3 /* TEXT, CLASS */)
                                              ]),
                                              _createElementVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 gap-2.5" }, [
                                                _createElementVNode("div", { class: "p-2.5 rounded-lg bg-slate-50 border border-slate-200/70" }, [
                                                  _createElementVNode("div", { class: "text-[10.5px] font-semibold text-slate-500 mb-1" }, uiText("传入参数")),
                                                  _createElementVNode("pre", { class: "font-mono text-[11px] text-slate-700 whitespace-pre-wrap break-all max-h-44 overflow-y-auto" }, _toDisplayString(_ctx.formatJsonPretty(step.args)), 1 /* TEXT */)
                                                ]),
                                                _createElementVNode("div", {
                                                  class: _normalizeClass(["p-2.5 rounded-lg border", step.status === 'success' ? 'bg-emerald-50/40 border-emerald-200/70' : 'bg-rose-50/50 border-rose-200'])
                                                }, [
                                                  _createElementVNode("div", {
                                                    class: _normalizeClass(["text-[10.5px] font-semibold mb-1", step.status === 'success' ? 'text-emerald-700' : 'text-rose-700'])
                                                  }, _toDisplayString(step.status === 'success' ? uiText("返回结果") : uiText("异常信息")), 3 /* TEXT, CLASS */),
                                                  _createElementVNode("pre", {
                                                    class: _normalizeClass(["font-mono text-[11px] whitespace-pre-wrap break-words max-h-44 overflow-y-auto", step.status === 'success' ? 'text-slate-800' : 'text-rose-700'])
                                                  }, _toDisplayString(step.status === 'success' ? (step.output || uiText("(无输出)")) : (step.error + (step.traceback ? '\n' + step.traceback : ''))), 3 /* TEXT, CLASS */)
                                                ], 2 /* CLASS */)
                                              ])
                                            ])
                                          ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                                        : (step.type === 'model_switch')
                                          ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                                              _createCommentVNode(" Model Switch / Fallback Step "),
                                              _createElementVNode("div", { class: "space-y-1.5" }, [
                                                _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
                                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-2" }, [
                                                    _createElementVNode("span", { class: "px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 text-amber-800 ring-1 ring-amber-200/80" }, uiText(" 步骤 ") + _toDisplayString(step.seq || (sidx + 1)) + uiText(" · 切换备选模型 "), 1 /* TEXT */),
                                                    _createElementVNode("span", {
                                                      class: "font-mono text-xs text-slate-500 line-through decoration-rose-400/70",
                                                      title: step.from_model
                                                    }, _toDisplayString(_ctx.shortModelName(step.from_model)), 9 /* TEXT, PROPS */, ["title"]),
                                                    _createElementVNode("i", { class: "fa-solid fa-arrow-right text-[10px] text-amber-600" }),
                                                    _createElementVNode("span", {
                                                      class: "font-mono text-xs font-semibold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded",
                                                      title: step.to_model
                                                    }, _toDisplayString(_ctx.shortModelName(step.to_model)), 9 /* TEXT, PROPS */, ["title"])
                                                  ]),
                                                  _createElementVNode("span", { class: "text-[11px] text-amber-700 font-medium" }, uiText("自动降级重试"))
                                                ]),
                                                (step.reason)
                                                  ? (_openBlock(), _createElementBlock("div", {
                                                      key: 0,
                                                      class: "text-[11px] font-mono text-slate-600 bg-amber-50/50 border border-amber-200/60 rounded-lg px-2.5 py-1.5 break-words"
                                                    }, uiText(" 切换原因：") + _toDisplayString(step.reason), 1 /* TEXT */))
                                                  : _createCommentVNode("v-if", true)
                                              ])
                                            ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                                          : (step.type === 'auto_handoff')
                                            ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                                                _createCommentVNode(" Auto Handoff Step "),
                                                _createElementVNode("div", { class: "space-y-2" }, [
                                                  _createElementVNode("div", { class: "flex flex-wrap items-center justify-between gap-2" }, [
                                                    _createElementVNode("span", { class: "px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-100 text-amber-900 ring-1 ring-amber-300" }, uiText(" 步骤 ") + _toDisplayString(step.seq || (sidx + 1)) + uiText(" · 上下文自动交接归档 "), 1 /* TEXT */),
                                                    _createElementVNode("span", { class: "font-mono text-[11px] text-amber-800 tabular-nums" }, uiText(" 水位 ") + _toDisplayString(step.ratio_pct) + uiText("% · 已释放 ") + _toDisplayString(step.cleared_turns || 0) + uiText(" 轮对话 "), 1 /* TEXT */)
                                                  ]),
                                                  (step.handoff_file)
                                                    ? (_openBlock(), _createElementBlock("div", {
                                                        key: 0,
                                                        class: "text-[11px] text-slate-500 font-mono"
                                                      }, uiText("交接档案：") + _toDisplayString(step.handoff_file), 1 /* TEXT */))
                                                    : _createCommentVNode("v-if", true),
                                                  _createElementVNode("div", { class: "p-3 rounded-lg bg-amber-50/60 border border-amber-200/80 text-slate-800 whitespace-pre-wrap leading-relaxed" }, _toDisplayString(step.summary), 1 /* TEXT */)
                                                ])
                                              ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                                            : (step.type === 'delivery')
                                              ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
                                                  _createCommentVNode(" Delivery Step "),
                                                  _createElementVNode("div", { class: "space-y-2" }, [
                                                    _createElementVNode("div", { class: "flex items-center gap-2" }, [
                                                      _createElementVNode("span", { class: "px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80" }, uiText(" 步骤 ") + _toDisplayString(step.seq || (sidx + 1)) + uiText(" · 最终发送至 QQ "), 1 /* TEXT */),
                                                      _createElementVNode("span", { class: "text-[11px] text-slate-500" }, uiText("共 ") + _toDisplayString((step.segments || []).length) + uiText(" 条消息分段"), 1 /* TEXT */)
                                                    ]),
                                                    _createElementVNode("div", { class: "space-y-1.5" }, [
                                                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((step.segments || []), (seg, segi) => {
                                                        return (_openBlock(), _createElementBlock("div", {
                                                          key: segi,
                                                          class: "px-3 py-2 rounded-lg bg-emerald-50/50 border border-emerald-200/70 text-slate-800 whitespace-pre-wrap break-words leading-relaxed"
                                                        }, [
                                                          _createElementVNode("span", { class: "text-[10.5px] font-mono text-emerald-600 mr-1.5" }, "#" + _toDisplayString(segi + 1), 1 /* TEXT */),
                                                          _createTextVNode(_toDisplayString(seg), 1 /* TEXT */)
                                                        ]))
                                                      }), 128 /* KEYED_FRAGMENT */))
                                                    ])
                                                  ])
                                                ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                                              : _createCommentVNode("v-if", true)
                                  ]))
                                }), 128 /* KEYED_FRAGMENT */))
                              ]),
                              _createCommentVNode(" Top-level Error / Interrupt Reason "),
                              (tr.error)
                                ? (_openBlock(), _createElementBlock("div", {
                                    key: 0,
                                    class: _normalizeClass(["p-3.5 rounded-xl border text-xs space-y-1.5", tr.status === 'cancelled' ? 'bg-slate-50 border-slate-200/90 text-slate-600' : 'bg-rose-50 border-rose-200 text-rose-800'])
                                  }, [
                                    _createElementVNode("div", { class: "font-semibold flex items-center gap-1.5" }, [
                                      _createElementVNode("i", {
                                        class: _normalizeClass(["fa-solid", tr.status === 'cancelled' ? 'fa-circle-info text-slate-500' : 'fa-circle-exclamation text-rose-600'])
                                      }, null, 2 /* CLASS */),
                                      _createElementVNode("span", null, _toDisplayString(tr.status === 'cancelled' ? uiText("防抖合并 · 已打断") : uiText("报错原因")), 1 /* TEXT */)
                                    ]),
                                    _createElementVNode("p", { class: "font-mono text-[11.5px] whitespace-pre-wrap break-words leading-relaxed" }, _toDisplayString(tr.error), 1 /* TEXT */),
                                    (tr.status === 'cancelled')
                                      ? (_openBlock(), _createElementBlock("p", {
                                          key: 0,
                                          class: "text-[11px] text-slate-500 leading-relaxed"
                                        }, uiText("群聊连续发言时，Bot 会自动取消尚未完成的旧轮次推理，将新消息合并到下一轮一并思考，不属于异常报错。")))
                                      : _createCommentVNode("v-if", true)
                                  ], 2 /* CLASS */))
                                : _createCommentVNode("v-if", true),
                              _createCommentVNode(" Full Traceback if top-level error "),
                              (tr.traceback)
                                ? (_openBlock(), _createElementBlock("pre", {
                                    key: 1,
                                    class: "p-3.5 rounded-xl bg-slate-900 text-rose-200 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed"
                                  }, _toDisplayString(tr.traceback), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true)
                            ]))
                          : _createCommentVNode("v-if", true)
                      ], 2 /* CLASS */))
                    }), 128 /* KEYED_FRAGMENT */))
                  ])
                ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 5: 定时任务管理 (Scheduled Tasks) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'tasks')
      ? (_openBlock(), _createElementBlock("div", {
          key: 7,
          class: "space-y-4 ui-tab-enter"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl p-4 sm:p-5" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 mb-3 bot-nowrap" }, [
              _createElementVNode("div", { class: "min-w-0 flex-1 flex items-center gap-2" }, [
                _createElementVNode("i", { class: "fa-solid fa-clock text-brand-600 shrink-0 text-sm" }),
                _createElementVNode("h2", { class: "text-sm sm:text-base font-semibold text-slate-900 truncate" }, uiText("定时任务")),
                _createElementVNode("span", { class: "text-[11px] font-mono text-slate-500 shrink-0" }, _toDisplayString(_ctx.tasks.length) + " 项", 1 /* TEXT */)
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.draftTabJump('records')),
                  title: "查看小提醒与记录",
                  class: "h-7 text-xs px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-medium flex items-center gap-1 transition cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-book-bookmark text-[10px] text-brand-600" }),
                  _createElementVNode("span", null, "小记录")
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.openTaskModal(null)),
                  class: "h-7 text-xs px-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs flex items-center gap-1 transition cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-plus text-[10px]" }),
                  _createElementVNode("span", null, "新建")
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" Compact Task Rows "),
            _createElementVNode("div", { class: "bot-tasks-compact" }, [
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.tasks, (task) => {
                return (_openBlock(), _createElementBlock("div", {
                  key: task.id,
                  onClick: $event => (_ctx.openTaskModal(task)),
                  role: "button",
                  tabindex: "0",
                  title: "点击查看详情与编辑",
                  class: "bot-task-row"
                }, [
                  _createElementVNode("div", { class: "bot-task-row-main min-w-0 flex-1" }, [
                    _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0" }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["bot-task-dot shrink-0", !task.enabled ? 'is-off' : (task.last_status === 'failed' ? 'is-err' : 'is-on')])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", { class: "text-[13px] font-semibold text-slate-800 truncate" }, _toDisplayString(task.name), 1 /* TEXT */),
                      (task.schedule_type === 'once')
                        ? (_openBlock(), _createElementBlock("span", {
                            key: 0,
                            class: "bot-task-chip shrink-0"
                          }, "提醒"))
                        : _createCommentVNode("v-if", true)
                    ]),
                    _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(
                      (task.schedule_type === 'daily' ? `每天 ${task.schedule_value}` : (task.schedule_type === 'once' ? `一次 ${task.schedule_value}` : `每 ${task.schedule_value}s`))
                      + (task.target_id ? ` · ${task.target_id}` : '')
                      + (task.enabled && task.next_run ? ` · 下次 ${_ctx.formatTime(task.next_run)}` : (task.enabled ? '' : ' · 已停用'))
                    ), 1 /* TEXT */)
                  ]),
                  _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                    _createElementVNode("button", {
                      type: "button",
                      role: "switch",
                      "aria-checked": Boolean(task.enabled),
                      "aria-label": task.enabled ? uiText("停用任务") : uiText("启用任务"),
                      onClick: _withModifiers($event => (_ctx.toggleTask(task.id)), ["stop"]),
                      class: _normalizeClass(["bot-mini-switch", task.enabled ? 'bg-brand-600' : 'bg-slate-300'])
                    }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["bot-mini-switch-knob", task.enabled ? 'is-on' : ''])
                      }, null, 2 /* CLASS */)
                    ], 10 /* CLASS, PROPS */, ["onClick", "aria-checked"]),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: _withModifiers($event => (_ctx.runTaskNow(task.id)), ["stop"]),
                      disabled: _ctx.runningTaskId === task.id,
                      title: uiText("立即运行"),
                      "aria-label": uiText("立即运行"),
                      class: _normalizeClass(["bot-icon-btn text-amber-600 bg-amber-50 hover:bg-amber-100 border-amber-200/80", _ctx.runningTaskId === task.id ? 'opacity-60 cursor-not-allowed' : ''])
                    }, [
                      _createElementVNode("i", {
                        class: _normalizeClass(["fa-solid text-[10px]", _ctx.runningTaskId === task.id ? 'fa-circle-notch fa-spin' : 'fa-play'])
                      }, null, 2 /* CLASS */)
                    ], 10 /* CLASS, PROPS */, ["onClick", "disabled"]),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: _withModifiers($event => (_ctx.deleteTask(task.id)), ["stop"]),
                      title: uiText("删除任务"),
                      "aria-label": uiText("删除任务"),
                      class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80"
                    }, [
                      _createElementVNode("i", { class: "fa-solid fa-trash-can text-[10px]" })
                    ], 8 /* PROPS */, ["onClick"])
                  ])
                ], 8 /* PROPS */, ["onClick"]))
              }), 128 /* KEYED_FRAGMENT */)),
              (_ctx.tasks.length === 0)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "text-center py-8 text-xs text-slate-500"
                  }, "暂无定时任务，点右上角「新建」添加"))
                : _createCommentVNode("v-if", true)
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: BOT 小记录与提醒 (Reminders / Todos / Ledgers / Memes / Drafts) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'records')
      ? (_openBlock(), _createElementBlock("div", {
          key: 11,
          class: "space-y-4 ui-tab-enter"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl p-4 sm:p-5 space-y-3" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 bot-nowrap" }, [
              _createElementVNode("div", { class: "min-w-0 flex-1 flex items-center gap-2" }, [
                _createElementVNode("i", { class: "fa-solid fa-book-bookmark text-brand-600 shrink-0 text-sm" }),
                _createElementVNode("h2", { class: "text-sm sm:text-base font-semibold text-slate-900 truncate" }, "小记录与提醒")
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.draftTabJump('tasks')),
                  class: "h-7 text-xs px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-clock text-[10px] text-teal-600" }),
                  _createElementVNode("span", null, "定时任务")
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.fetchRecords,
                  title: "刷新记录",
                  "aria-label": "刷新记录",
                  class: "bot-icon-btn h-7 w-7 text-slate-600 bg-white border-slate-200 hover:bg-slate-50"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-rotate-right text-[10px]", _ctx.recordsLoading ? 'fa-spin' : ''])
                  }, null, 2 /* CLASS */)
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" Filter pills "),
            _createElementVNode("div", { class: "bot-record-pills" }, [
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList([
                { id: 'all', label: '全部', count: (_ctx.botRecords.counts.pending_reminders + _ctx.botRecords.counts.once_reminders + _ctx.botRecords.todos.length + _ctx.botRecords.ledgers.length + _ctx.botRecords.memes.length + _ctx.botRecords.qzone_drafts.length) },
                { id: 'reminders', label: '提醒', count: (_ctx.botRecords.counts.pending_reminders + _ctx.botRecords.counts.once_reminders) },
                { id: 'todos', label: '待办', count: _ctx.botRecords.todos.length },
                { id: 'ledgers', label: '记账', count: _ctx.botRecords.ledgers.length },
                { id: 'memes', label: '群梗', count: _ctx.botRecords.memes.length },
                { id: 'drafts', label: '草稿', count: _ctx.botRecords.qzone_drafts.length }
              ], (fp) => {
                return (_openBlock(), _createElementBlock("button", {
                  key: fp.id,
                  type: "button",
                  onClick: $event => (_ctx.recordsFilter = fp.id),
                  class: _normalizeClass(["bot-record-pill", _ctx.recordsFilter === fp.id ? 'is-active' : ''])
                }, [
                  _createElementVNode("span", null, _toDisplayString(fp.label), 1 /* TEXT */),
                  _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(fp.count), 1 /* TEXT */)
                ], 10 /* CLASS, PROPS */, ["onClick"]))
              }), 128 /* KEYED_FRAGMENT */))
            ]),
            _createCommentVNode(" Section: Pending Reminders "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'reminders') && _ctx.botRecords.pending_reminders.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "待确认小提醒"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.pending_reminders, (pr) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: pr.scope + '_' + (pr.created_ts || 0),
                      onClick: $event => (_ctx.openRecordDetail({ type: '待确认小提醒', title: pr.title, time: pr.remind_at_str || '待补充日期', content: pr.source_text || pr.title, extra: pr.scope })),
                      class: "bot-record-row is-warn"
                    }, [
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: "text-[12.5px] font-semibold text-slate-800 truncate" }, _toDisplayString(pr.title), 1 /* TEXT */),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(pr.remind_at_str ? `建议 ${pr.remind_at_str}` : '未定日期 · 需在 QQ 补充'))
                      ]),
                      _createElementVNode("div", { class: "flex items-center gap-1 shrink-0 bot-nowrap" }, [
                        (pr.has_time && pr.remind_at_str)
                          ? (_openBlock(), _createElementBlock("button", {
                              key: 0,
                              type: "button",
                              onClick: _withModifiers($event => (_ctx.confirmPendingReminder(pr)), ["stop"]),
                              class: "h-6 px-2 rounded-md text-[11px] font-medium bg-brand-600 text-white hover:bg-brand-700 cursor-pointer"
                            }, "设定", 8 /* PROPS */, ["onClick"]))
                          : _createCommentVNode("v-if", true),
                        _createElementVNode("button", {
                          type: "button",
                          onClick: _withModifiers($event => (_ctx.dismissPendingReminder(pr.scope)), ["stop"]),
                          title: "忽略",
                          "aria-label": "忽略",
                          class: "bot-icon-btn text-slate-500 bg-slate-100 hover:bg-slate-200 border-slate-200"
                        }, [
                          _createElementVNode("i", { class: "fa-solid fa-xmark text-[10px]" })
                        ], 8 /* PROPS */, ["onClick"])
                      ])
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Section: One-shot Scheduled Reminders "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'reminders') && _ctx.botRecords.once_reminders.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "已设定一次性提醒"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.once_reminders, (rm) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: rm.id,
                      onClick: $event => (_ctx.openTaskModal(rm)),
                      class: "bot-record-row"
                    }, [
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0" }, [
                          _createElementVNode("span", { class: _normalizeClass(["bot-task-dot shrink-0", rm.enabled ? 'is-on' : 'is-off']) }, null, 2 /* CLASS */),
                          _createElementVNode("span", { class: "text-[12.5px] font-semibold text-slate-800 truncate" }, _toDisplayString(rm.name), 1 /* TEXT */)
                        ]),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(`${rm.schedule_value || ''}` + (rm.enabled ? ` · 待触发` : ' · 已结束')), 1 /* TEXT */)
                      ]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: _withModifiers($event => (_ctx.deleteTask(rm.id).then(() => _ctx.fetchRecords())), ["stop"]),
                        title: "删除提醒",
                        "aria-label": "删除提醒",
                        class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80 shrink-0"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-trash-can text-[10px]" })
                      ], 8 /* PROPS */, ["onClick"])
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Section: Todos "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'todos') && _ctx.botRecords.todos.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 2,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "待办清单"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.todos, (td) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: td.user_id + '_' + td.id,
                      onClick: $event => (_ctx.openRecordDetail({ type: '待办事项', title: td.title, time: td.due || td.created_at || '', content: td.title, extra: `用户 ${td.user_id} · ${td.done ? '已完成' : '未完成'}` })),
                      class: "bot-record-row"
                    }, [
                      _createElementVNode("button", {
                        type: "button",
                        onClick: _withModifiers($event => (_ctx.toggleRecordTodo(td)), ["stop"]),
                        title: td.done ? "标为未完成" : "标为已完成",
                        class: _normalizeClass(["w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer", td.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-300'])
                      }, [
                        (td.done) ? (_openBlock(), _createElementBlock("i", { key: 0, class: "fa-solid fa-check text-[9px]" })) : _createCommentVNode("v-if", true)
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: _normalizeClass(["text-[12.5px] font-medium truncate", td.done ? 'line-through text-slate-400' : 'text-slate-800']) }, _toDisplayString(td.title), 3 /* TEXT, CLASS */),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString((td.due ? `截止 ${td.due}` : (td.created_at || ''))), 1 /* TEXT */)
                      ]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: _withModifiers($event => (_ctx.deleteRecordTodo(td)), ["stop"]),
                        title: "删除待办",
                        "aria-label": "删除待办",
                        class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80 shrink-0"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-trash-can text-[10px]" })
                      ], 8 /* PROPS */, ["onClick"])
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Section: Ledgers "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'ledgers') && _ctx.botRecords.ledgers.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 3,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "随手记账"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.ledgers, (lg) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: lg.user_id + '_' + lg.id,
                      onClick: $event => (_ctx.openRecordDetail({ type: '记账记录', title: `${lg.category || '消费'} · ¥${lg.amount}`, time: lg.date || lg.created_at || '', content: lg.note || '无备注', extra: `用户 ${lg.user_id}` })),
                      class: "bot-record-row"
                    }, [
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: "text-[12.5px] font-medium text-slate-800 truncate" }, _toDisplayString(lg.note || lg.category || '消费'), 1 /* TEXT */),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(`${lg.category || '-'} · ${lg.date || lg.created_at || ''}`), 1 /* TEXT */)
                      ]),
                      _createElementVNode("span", { class: "text-xs font-mono font-semibold text-rose-600 shrink-0" }, "¥" + _toDisplayString(lg.amount), 1 /* TEXT */),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: _withModifiers($event => (_ctx.deleteRecordLedger(lg)), ["stop"]),
                        title: "删除账单",
                        "aria-label": "删除账单",
                        class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80 shrink-0"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-trash-can text-[10px]" })
                      ], 8 /* PROPS */, ["onClick"])
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Section: Memes "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'memes') && _ctx.botRecords.memes.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 4,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "群梗百科"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.memes, (mm) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: mm.bucket + '_' + mm.key,
                      onClick: $event => (_ctx.openRecordDetail({ type: '群梗百科', title: mm.term, time: mm.updated_at || '', content: mm.meaning, extra: `${mm.bucket}${mm.author ? ' · ' + mm.author + '记' : ''}` })),
                      class: "bot-record-row"
                    }, [
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: "text-[12.5px] font-semibold text-slate-800 truncate" }, _toDisplayString(mm.term), 1 /* TEXT */),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(mm.meaning), 1 /* TEXT */)
                      ]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: _withModifiers($event => (_ctx.deleteRecordMeme(mm)), ["stop"]),
                        title: "删除群梗",
                        "aria-label": "删除群梗",
                        class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80 shrink-0"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-trash-can text-[10px]" })
                      ], 8 /* PROPS */, ["onClick"])
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Section: Qzone Drafts "),
            ((_ctx.recordsFilter === 'all' || _ctx.recordsFilter === 'drafts') && _ctx.botRecords.qzone_drafts.length > 0)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 5,
                  class: "space-y-1.5"
                }, [
                  _createElementVNode("div", { class: "bot-rec-sec-title" }, "QQ 空间草稿记录"),
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.botRecords.qzone_drafts, (qd) => {
                    return (_openBlock(), _createElementBlock("div", {
                      key: qd.id,
                      onClick: $event => (_ctx.openRecordDetail({ type: `说说草稿 · ${_ctx.recordStatusBadge(qd.status)}`, title: qd.author || qd.id, time: qd.published_at || qd.created_at || '', content: qd.content, extra: `ID ${qd.id}${qd.images_count ? ' · 附图 ' + qd.images_count + ' 张' : ''}` })),
                      class: "bot-record-row"
                    }, [
                      _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                        _createElementVNode("div", { class: "text-[12.5px] text-slate-800 truncate" }, _toDisplayString(qd.content), 1 /* TEXT */),
                        _createElementVNode("div", { class: "bot-task-meta truncate" }, _toDisplayString(`${qd.created_at || ''}${qd.images_count ? ' · 附图' + qd.images_count : ''}`), 1 /* TEXT */)
                      ]),
                      _createElementVNode("span", {
                        class: _normalizeClass(["bot-task-chip shrink-0", qd.status === 'pending' ? 'is-amber' : (qd.status === 'published' ? 'is-green' : '')])
                      }, _toDisplayString(_ctx.recordStatusBadge(qd.status)), 3 /* TEXT, CLASS */)
                    ], 8 /* PROPS */, ["onClick"]))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Empty state "),
            ((_ctx.recordsFilter === 'all' && (_ctx.botRecords.pending_reminders.length + _ctx.botRecords.once_reminders.length + _ctx.botRecords.todos.length + _ctx.botRecords.ledgers.length + _ctx.botRecords.memes.length + _ctx.botRecords.qzone_drafts.length) === 0)
              || (_ctx.recordsFilter === 'reminders' && (_ctx.botRecords.pending_reminders.length + _ctx.botRecords.once_reminders.length) === 0)
              || (_ctx.recordsFilter === 'todos' && _ctx.botRecords.todos.length === 0)
              || (_ctx.recordsFilter === 'ledgers' && _ctx.botRecords.ledgers.length === 0)
              || (_ctx.recordsFilter === 'memes' && _ctx.botRecords.memes.length === 0)
              || (_ctx.recordsFilter === 'drafts' && _ctx.botRecords.qzone_drafts.length === 0))
              ? (_openBlock(), _createElementBlock("div", {
                  key: 6,
                  class: "text-center py-8 text-xs text-slate-500"
                }, "暂无此类记录 · 在 QQ 里提到过期时间/待办/记账/记梗会自动收录到这里"))
              : _createCommentVNode("v-if", true)
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB 5: 群控与插件治理 (Groups & Plugins) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'groups')
      ? (_openBlock(), _createElementBlock("div", {
          key: 8,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6" }, [
            _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 mb-1 flex items-center space-x-2" }, [
              _createElementVNode("i", { class: "fa-solid fa-people-group text-brand-600" }),
              _createElementVNode("span", null, uiText("QQ 群控与插件开关"))
            ]),
            _createElementVNode("p", { class: "text-xs text-slate-500 mb-3 bot-mobile-hide" }, uiText("控制各个群聊的机器人总闸与独立插件启停")),
            _createElementVNode("div", { class: "mb-6 flex items-start space-x-2 rounded-xl bg-brand-50/70 border border-brand-200/70 px-3.5 py-2.5 text-[11.5px] text-slate-700 leading-relaxed bot-mobile-hide" }, [
              _createElementVNode("i", { class: "fa-solid fa-circle-info text-brand-600 mt-0.5 shrink-0" }),
              _createElementVNode("span", null, [
                _createElementVNode("strong", {class:"block mb-1"}, uiText("群总开关")),
                _createTextVNode(uiText("关闭后该群完全静默（AI 主服务与全部外置插件均不响应）；下方可按群独立控制 AI 主服务或单项插件。 "))
              ])
            ]),
            _createElementVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 gap-4" }, [
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.overview.groups, (g) => {
                return (_openBlock(), _createElementBlock("div", {
                  key: g.group_id,
                  class: "p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-3 hover:shadow-md transition bot-group-card"
                }, [
                  _createCommentVNode(" Group Top Header "),
                  _createElementVNode("div", { class: "flex items-center justify-between gap-2 bot-nowrap" }, [
                    _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                      _createElementVNode("h4", { class: "text-sm sm:text-base font-bold text-slate-800 truncate" }, _toDisplayString(g.group_name), 1 /* TEXT */),
                      _createElementVNode("p", { class: "text-xs text-slate-500 font-mono truncate" }, _toDisplayString(g.group_id), 1 /* TEXT */)
                    ]),
                    _createElementVNode("button", {
                      onClick: $event => (_ctx.toggleGroupStatus(g)),
                      type: "button",
                      role: "switch",
                      "aria-checked": Boolean(g.status?.enable),
                      "aria-label": g.status?.enable ? uiText("关闭该群总开关") : uiText("启用该群总开关"),
                      title: g.status?.enable ? uiText("点击关闭该群的 AI 与全部插件响应") : uiText("点击启用该群的机器人响应"),
                      class: _normalizeClass(["w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0", g.status?.enable ? 'bg-emerald-600' : 'bg-slate-200'])
                    }, [
                      _createElementVNode("div", {
                        class: _normalizeClass(["w-5 h-5 rounded-full bg-white shadow-xs transition-transform transform", g.status?.enable ? 'translate-x-5' : 'translate-x-0'])
                      }, null, 2 /* CLASS */)
                    ], 10 /* CLASS, PROPS */, ["onClick", "title", "aria-checked"])
                  ]),
                  _createCommentVNode(" AI 星猫主服务独立开关（群总开关仍是总闸） "),
                  _createElementVNode("button", {
                    onClick: _withModifiers($event => (_ctx.togglePluginStatus(g, 'ai_agent')), ["stop"]),
                    type: "button",
                    disabled: !g.status?.enable,
                    title: !g.status?.enable ? uiText("请先启用该群") : (_ctx.aiAgentEnabled(g) ? uiText("点击关闭该群的 AI 星猫主服务") : uiText("点击开启该群的 AI 星猫主服务")),
                    class: _normalizeClass(["w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs border transition shadow-xs cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-70 bot-nowrap", _ctx.aiAgentEnabled(g) ? 'bg-teal-50/80 border-teal-200/70 text-teal-900' : 'bg-slate-50 border-slate-200 text-slate-500'])
                  }, [
                    _createElementVNode("span", { class: "flex items-center gap-1.5 font-medium truncate" }, [
                      _createElementVNode("i", { class: "fa-solid fa-cat shrink-0" }),
                      _createElementVNode("span", { class: "truncate" }, uiText("AI 星猫主服务"))
                    ]),
                    _createElementVNode("span", { class: "flex items-center gap-1 font-bold shrink-0" }, [
                      _createElementVNode("i", {
                        class: _normalizeClass(["fa-solid text-sm", _ctx.aiAgentEnabled(g) ? 'fa-toggle-on text-teal-600' : 'fa-toggle-off text-slate-400'])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", null, _toDisplayString(!g.status?.enable ? uiText("已静默") : (_ctx.aiAgentEnabled(g) ? uiText("已开启") : uiText("已关闭"))), 1 /* TEXT */)
                    ])
                  ], 10 /* CLASS, PROPS */, ["onClick", "disabled", "title"]),
                  _createCommentVNode(" Individual Plugins Control Area (Collapsible on mobile) "),
                  _createElementVNode("details", { class: "pt-2.5 border-t border-slate-100 bot-group-plugins" }, [
                    _createElementVNode("summary", { class: "text-[11px] font-semibold text-slate-600 flex items-center justify-between gap-2 cursor-pointer select-none bot-nowrap" }, [
                      _createElementVNode("span", { class: "flex items-center gap-1.5" }, [
                        _createElementVNode("i", { class: "fa-solid fa-puzzle-piece text-teal-600 text-xs" }),
                        _createElementVNode("span", null, uiText("群内插件 (") + _toDisplayString(_ctx.pluginChips(g).filter(([, en]) => en).length) + "/" + _toDisplayString(_ctx.pluginChips(g).length) + ")", 1 /* TEXT */)
                      ]),
                      _createElementVNode("span", { class: "text-[11px] text-brand-600 font-medium" }, uiText("展开 / 收起"))
                    ]),
                    _createElementVNode("div", { class: "flex flex-wrap gap-2 bot-group-chips mt-2" }, [
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.pluginChips(g), ([pName, enable]) => {
                        return (_openBlock(), _createElementBlock("button", {
                          key: pName,
                          onClick: _withModifiers($event => (_ctx.togglePluginStatus(g, pName)), ["stop"]),
                          type: "button",
                          title: enable ? `${uiText("点击关闭【")}${pName}${uiText("】插件")}` : `${uiText("点击开启【")}${pName}${uiText("】插件")}`,
                          class: _normalizeClass(["px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 flex items-center space-x-2 border shadow-xs cursor-pointer select-none", enable ? 'bg-teal-50 hover:bg-teal-100 text-teal-800 border-teal-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-300 font-medium'])
                        }, [
                          _createElementVNode("i", {
                            class: _normalizeClass(["fa-solid", enable ? 'fa-toggle-on text-teal-600 text-sm' : 'fa-toggle-off text-slate-500 text-sm'])
                          }, null, 2 /* CLASS */),
                          _createElementVNode("span", { class: "font-mono font-medium" }, _toDisplayString(pName), 1 /* TEXT */),
                          _createElementVNode("span", {
                            class: _normalizeClass(["text-[10px] px-1.5 py-0.2 rounded-md font-bold", enable ? 'bg-teal-200/60 text-teal-900' : 'bg-slate-200 text-slate-600'])
                          }, _toDisplayString(enable ? uiText("已开启") : uiText("已关闭")), 3 /* TEXT, CLASS */)
                        ], 10 /* CLASS, PROPS */, ["onClick", "title"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      (_ctx.pluginChips(g).length === 0)
                        ? (_openBlock(), _createElementBlock("span", {
                            key: 0,
                            class: "text-xs text-slate-600 font-medium py-1"
                          }, uiText(" 暂未检测到分配的插件 ")))
                        : _createCommentVNode("v-if", true)
                    ])
                  ])
                ]))
              }), 128 /* KEYED_FRAGMENT */))
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 核心配置 (config.json) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'config')
      ? (_openBlock(), _createElementBlock("div", {
          key: 9,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6 space-y-5" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 pb-3 border-b border-slate-100 bot-nowrap" }, [
              _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                _createElementVNode("h2", { class: "text-base font-semibold text-slate-900 flex items-center gap-2 truncate" }, [
                  _createElementVNode("i", { class: "lucide-settings text-brand-600 shrink-0" }),
                  _createElementVNode("span", { class: "truncate" }, uiText("核心配置"))
                ]),
                _createElementVNode("p", { class: "text-xs text-slate-500 mt-0.5 bot-mobile-hide" }, uiText("集中管理大模型引擎、触发白名单、用户画像、记忆向量库、回复与沙箱工作区配置，保存后实时热重载生效。"))
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.loadPrompts,
                  title: uiText("重新载入"),
                  "aria-label": uiText("重新载入"),
                  class: "h-8 px-2.5 sm:px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                }, [
                  _createElementVNode("i", { class: "lucide-rotate-ccw text-xs" }),
                  _createElementVNode("span", { class: "bot-mobile-hide" }, uiText("重载"))
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.saveConfig,
                  disabled: _ctx.promptSaving,
                  class: "h-8 px-3 sm:px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["lucide-save text-xs", { 'animate-spin': _ctx.promptSaving }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.promptSaving ? uiText("保存中...") : uiText("保存")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ])
            ]),
            _createElementVNode("div", { class: "space-y-3" }, [
              _createCommentVNode(" Mode Switcher Bar "),
              _createElementVNode("div", { class: "flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 bot-nowrap" }, [
                _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0 flex-1" }, [
                  _createElementVNode("i", { class: "fa-solid fa-sliders text-teal-600 text-xs shrink-0" }),
                  _createElementVNode("span", { class: "text-xs font-semibold text-slate-700 truncate" }, uiText("config.json")),
                  _createElementVNode("span", { class: "text-[11px] text-slate-500 ml-1 hidden sm:inline truncate" }, uiText("修改后点击保存即可热重载生效"))
                ]),
                _createElementVNode("div", { class: "flex items-center gap-1 shrink-0 bot-nowrap" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.switchConfigViewMode('table')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer", _ctx.configViewMode === 'table' ? 'bg-brand-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-table-list text-[11px]" }),
                    _createElementVNode("span", null, uiText("表单"))
                  ], 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.switchConfigViewMode('json')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer", _ctx.configViewMode === 'json' ? 'bg-brand-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'])
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-code text-[11px]" }),
                    _createElementVNode("span", null, "JSON")
                  ], 10 /* CLASS, PROPS */, ["onClick"]),
                  (_ctx.configViewMode === 'json')
                    ? (_openBlock(), _createElementBlock("button", {
                        key: 0,
                        type: "button",
                        onClick: _ctx.formatRawJson,
                        class: "px-2 py-1 rounded-lg text-xs bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 transition cursor-pointer",
                        title: uiText("格式化 JSON"),
                        "aria-label": uiText("格式化 JSON")
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-wand-magic-sparkles" })
                      ], 8 /* PROPS */, ["onClick"]))
                    : _createCommentVNode("v-if", true)
                ])
              ]),
              _createCommentVNode(" Table Mode View "),
              (_ctx.configViewMode === 'table')
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-4"
                  }, [
                    _createCommentVNode(" Category Sub-tabs "),
                    _createElementVNode("div", { class: "bot-config-tabs flex flex-wrap gap-2 text-xs border-b border-slate-200/80 pb-3" }, [
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'ai'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'ai' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-brain" }),
                        _createElementVNode("span", null, uiText("大模型引擎"))
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'trigger'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'trigger' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-bolt" }),
                        _createElementVNode("span", null, uiText("触发与白名单"))
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'profiles'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'profiles' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-crown" }),
                        _createElementVNode("span", null, uiText("用户画像与阈值"))
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'memory'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'memory' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-database" }),
                        _createElementVNode("span", null, uiText("记忆与向量库"))
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'reply'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'reply' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-comments" }),
                        _createElementVNode("span", null, uiText("回复与打断"))
                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => (_ctx.configSectionTab = 'basic'),
                        class: _normalizeClass(["px-3 py-1.5 rounded-xl font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.configSectionTab === 'basic' ? 'bg-brand-600 text-white font-semibold shadow-xs' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'])
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-cube" }),
                        _createElementVNode("span", null, uiText("基础与工作区"))
                      ], 10 /* CLASS, PROPS */, ["onClick"])
                    ]),
                    _createCommentVNode(" Tab 1: AI Engine Table "),
                    (_ctx.configSectionTab === 'ai')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 0,
                          class: "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                        }, [
                          _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                            _createElementVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold" }, [
                              _createElementVNode("tr", null, [
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                              ])
                            ]),
                            _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("当前活跃模型供应商")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("选择底层大模型 API 供应商"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.provider_id"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _withDirectives(_createElementVNode("select", {
                                    "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.provider_id) = $event),
                                    onChange: _ctx.onConfigProviderSelected,
                                    class: "w-full max-w-md p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs focus:bg-white focus:outline-none soft-focus"
                                  }, [
                                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.providersList, (p) => {
                                      return (_openBlock(), _createElementBlock("option", {
                                        key: p.id,
                                        value: p.id
                                      }, _toDisplayString(p.name) + " (" + _toDisplayString(p.id) + ") - " + _toDisplayString(p.provider_type), 9 /* TEXT, PROPS */, ["value"]))
                                    }), 128 /* KEYED_FRAGMENT */))
                                  ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                                    [_vModelSelect, _ctx.agentConfig.ai.provider_id]
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("主选模型 (Primary Model)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("主力调用的模型名称，支持下拉选择或手动输入"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.model"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md" }, [
                                    (_ctx.selectedConfigProviderModels.length > 0)
                                      ? _withDirectives((_openBlock(), _createElementBlock("select", {
                                          key: 0,
                                          "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.model) = $event),
                                          class: "w-1/2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs focus:bg-white focus:outline-none soft-focus"
                                        }, [
                                          _createElementVNode("option", { value: "" }, uiText("-- 从该供应商点选 --")),
                                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.selectedConfigProviderModels, (m) => {
                                            return (_openBlock(), _createElementBlock("option", {
                                              key: m,
                                              value: m
                                            }, _toDisplayString(m), 9 /* TEXT, PROPS */, ["value"]))
                                          }), 128 /* KEYED_FRAGMENT */))
                                        ], 8 /* PROPS */, ["onUpdate:modelValue"])), [
                                          [_vModelSelect, _ctx.agentConfig.ai.model]
                                        ])
                                      : _createCommentVNode("v-if", true),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.model) = $event),
                                      type: "text",
                                      placeholder: uiText("自定义输入模型名"),
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs focus:bg-white focus:outline-none soft-focus"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.ai.model]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("备选兜底模型列表")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("当主模型熔断/超时时，自动按顺序递补调用的备用模型"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.fallback_models"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap gap-1.5 max-w-xl" }, [
                                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.agentConfig.ai.fallback_models || []), (m, idx) => {
                                      return (_openBlock(), _createElementBlock("span", {
                                        key: 'fb_'+idx,
                                        class: "inline-flex items-center px-2 py-1 rounded-lg text-xs font-mono bg-indigo-50 text-indigo-800 border border-indigo-200"
                                      }, [
                                        _createElementVNode("span", { class: "truncate max-w-[240px]" }, _toDisplayString(m), 1 /* TEXT */),
                                        _createElementVNode("button", {
                                          type: "button",
                                          onClick: $event => (_ctx.removeFallbackModel(idx)),
                                          class: "ml-1.5 text-indigo-400 hover:text-rose-600 cursor-pointer"
                                        }, [
                                          _createElementVNode("i", { class: "fa-solid fa-xmark text-xs" })
                                        ], 8 /* PROPS */, ["onClick"])
                                      ]))
                                    }), 128 /* KEYED_FRAGMENT */))
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md pt-1" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.newFallbackModel) = $event),
                                      onKeyup: _withKeys($event => (_ctx.addFallbackModel()), ["enter"]),
                                      type: "text",
                                      placeholder: uiText("输入备用模型名回车添加..."),
                                      class: "flex-1 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono focus:bg-white focus:outline-none soft-focus"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                                      [_vModelText, _ctx.newFallbackModel]
                                    ]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.addFallbackModel()),
                                      class: "px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-medium text-xs hover:bg-indigo-500 cursor-pointer"
                                    }, uiText(" 添加 "), 8 /* PROPS */, ["onClick"])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("采样温度 (Temperature)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("越高回复越灵动活泼（0.8~1.0），越低越严谨稳定（0.2~0.5）"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.temperature"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-3 max-w-md" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.temperature) = $event),
                                      type: "range",
                                      min: "0",
                                      max: "2",
                                      step: "0.05",
                                      class: "flex-1 accent-teal-600 cursor-pointer"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.ai.temperature,
                                        void 0,
                                        { number: true }
                                      ]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.temperature) = $event),
                                      type: "number",
                                      min: "0",
                                      max: "2",
                                      step: "0.05",
                                      class: "w-20 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.ai.temperature,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("单次最大生成 Token")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("限制模型一次回复的最大输出 Token 长度"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.max_tokens"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md" }, [
                                    _withDirectives(_createElementVNode("select", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.max_tokens) = $event),
                                      class: "p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, [
                                      _createElementVNode("option", { value: 1024 }, uiText("1024 (短回复)")),
                                      _createElementVNode("option", { value: 2048 }, uiText("2048 (适中)")),
                                      _createElementVNode("option", { value: 4096 }, uiText("4096 (标准推荐)")),
                                      _createElementVNode("option", { value: 8192 }, uiText("8192 (长文本)")),
                                      _createElementVNode("option", { value: 16384 }, uiText("16384 (超长推理)"))
                                    ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelSelect,
                                        _ctx.agentConfig.ai.max_tokens,
                                        void 0,
                                        { number: true }
                                      ]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.max_tokens) = $event),
                                      type: "number",
                                      step: "256",
                                      min: "256",
                                      max: "65536",
                                      class: "w-24 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.ai.max_tokens,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("请求超时与熔断保护")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("请求超时时间 (秒)、连续失败熔断阈值 (次)、冷却时长 (秒)"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.request_timeout / circuit_breaker"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-2 max-w-md" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("超时:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.request_timeout) = $event),
                                        type: "number",
                                        min: "5",
                                        max: "180",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.ai.request_timeout,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("熔断阈值:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.circuit_breaker_threshold) = $event),
                                        type: "number",
                                        min: "1",
                                        max: "10",
                                        class: "w-14 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.ai.circuit_breaker_threshold,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, english ? "" : "次")
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("冷却:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.circuit_breaker_cooldown) = $event),
                                        type: "number",
                                        min: "10",
                                        max: "3600",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.ai.circuit_breaker_cooldown,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("消息最大生存周期 (TTL)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("等待处理的最长排队时间，超时则安全丢弃防止积压堆叠"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "ai.message_max_lifetime"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-xs" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.ai.message_max_lifetime) = $event),
                                      type: "number",
                                      step: "1",
                                      min: "5",
                                      max: "120",
                                      class: "w-24 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.ai.message_max_lifetime,
                                        void 0,
                                        { number: true }
                                      ]
                                    ]),
                                    _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createCommentVNode(" Tab 2: Trigger Rules Table "),
                    (_ctx.configSectionTab === 'trigger')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 1,
                          class: "overflow-visible rounded-xl border border-slate-200 bg-white shadow-xs"
                        }, [
                          _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                            _createElementVNode("thead", { class: "overflow-hidden rounded-t-xl bg-slate-50 text-slate-700 font-bold" }, [
                              _createElementVNode("tr", null, [
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                              ])
                            ]),
                            _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("唤醒前缀列表 (Prefixes)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("以这些词开头的消息会触发机器人响应"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "trigger.prefixes"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap gap-1.5 max-w-xl" }, [
                                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.agentConfig.trigger.prefixes || []), (pfx, idx) => {
                                      return (_openBlock(), _createElementBlock("span", {
                                        key: 'pfx_'+idx,
                                        class: "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono bg-teal-50 text-teal-800 border border-teal-200"
                                      }, [
                                        _createElementVNode("span", null, _toDisplayString(pfx), 1 /* TEXT */),
                                        _createElementVNode("button", {
                                          type: "button",
                                          onClick: $event => (_ctx.removeTriggerPrefix(idx)),
                                          class: "ml-1.5 text-teal-500 hover:text-rose-600 cursor-pointer"
                                        }, [
                                          _createElementVNode("i", { class: "fa-solid fa-xmark text-xs" })
                                        ], 8 /* PROPS */, ["onClick"])
                                      ]))
                                    }), 128 /* KEYED_FRAGMENT */))
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md pt-1" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.newTriggerPrefix) = $event),
                                      onKeyup: _withKeys($event => (_ctx.addTriggerPrefix()), ["enter"]),
                                      type: "text",
                                      placeholder: uiText("输入前缀按回车添加..."),
                                      class: "flex-1 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                                      [_vModelText, _ctx.newTriggerPrefix]
                                    ]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.addTriggerPrefix()),
                                      class: "px-2.5 py-1.5 rounded-lg bg-teal-600 text-white font-medium text-xs hover:bg-teal-500 cursor-pointer"
                                    }, uiText(" 添加 "), 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1 pl-2 border-l border-slate-200" }, [
                                      _createElementVNode("span", { class: "text-[10px] text-slate-400" }, uiText("快捷:")),
                                      (_openBlock(), _createElementBlock(_Fragment, null, _renderList([uiText("哈基米"), 'ai', 'AI', uiText("星猫")], (tag) => {
                                        return _createElementVNode("button", {
                                          key: 'tag_'+tag,
                                          type: "button",
                                          onClick: $event => (_ctx.addTriggerPrefix(tag)),
                                          class: "px-1.5 py-0.5 rounded text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                                        }, " +" + _toDisplayString(tag), 9 /* TEXT, PROPS */, ["onClick"])
                                      }), 64 /* STABLE_FRAGMENT */))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("触发与响应行为模式")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("私聊免前缀、群聊 @ 机器人、全消息环境感知主动插话"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "trigger.reply_without_prefix / at_reply"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2.5" }, [
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.trigger.reply_without_prefix_in_private = !_ctx.agentConfig.trigger.reply_without_prefix_in_private),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.trigger.reply_without_prefix_in_private ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.trigger.reply_without_prefix_in_private ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("私聊无需前缀直接回复 (好友私聊免唤醒)"))
                                  ]),
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.trigger.at_reply_in_group = !_ctx.agentConfig.trigger.at_reply_in_group),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.trigger.at_reply_in_group ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.trigger.at_reply_in_group ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("群聊 @ 机器人直接回复"))
                                  ]),
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.trigger.reply_to_all_group_messages = !_ctx.agentConfig.trigger.reply_to_all_group_messages),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.trigger.reply_to_all_group_messages ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.trigger.reply_to_all_group_messages ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("群聊全量消息环境感知 (结合好感度欲望阈值主动搭话)"))
                                  ]),
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.trigger.reply_on_poke = !_ctx.agentConfig.trigger.reply_on_poke),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.trigger.reply_on_poke ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.trigger.reply_on_poke ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("双击头像戳一戳响应 (根据亲密度与连击触发傲娇/撒娇/炸毛互动)"))
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-4 pt-1" }, [
                                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        type: "checkbox",
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.trigger.group_ignore_self) = $event),
                                        class: "rounded accent-teal-600"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [_vModelCheckbox, _ctx.agentConfig.trigger.group_ignore_self]
                                      ]),
                                      _createElementVNode("span", { class: "text-[11px] text-slate-600" }, uiText("忽略自身消息 (防死循环)"))
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        type: "checkbox",
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.trigger.group_ignore_commands) = $event),
                                        class: "rounded accent-teal-600"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [_vModelCheckbox, _ctx.agentConfig.trigger.group_ignore_commands]
                                      ]),
                                      _createElementVNode("span", { class: "text-[11px] text-slate-600" }, uiText("忽略 # 指令"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("触发字符门槛与群发言频控")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("防无意义单字符误唤醒、限制每分钟最大发言次数防封禁"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "trigger.group_min_chars / max_replies"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-4 max-w-md" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("最小字数:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.trigger.group_min_chars) = $event),
                                        type: "number",
                                        min: "1",
                                        max: "20",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.trigger.group_min_chars,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("字符"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("每分钟上限:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.trigger.max_replies_per_minute) = $event),
                                        type: "number",
                                        min: "1",
                                        max: "60",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.trigger.max_replies_per_minute,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("次/分"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("群白名单限制 (Group Whitelist)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("开启后机器人仅在白名单指定的群内发言响应"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "trigger.whitelist_only / group_whitelist"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "max-w-2xl space-y-3" }, [
                                    _createCommentVNode(" 开关与状态 "),
                                    _createElementVNode("div", { class: "flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2" }, [
                                      _createElementVNode("div", { class: "flex min-w-0 items-center gap-2.5" }, [
                                        _createElementVNode("button", {
                                          type: "button",
                                          onClick: $event => (_ctx.agentConfig.trigger.whitelist_only = !_ctx.agentConfig.trigger.whitelist_only),
                                          class: _normalizeClass(["relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.trigger.whitelist_only ? 'bg-teal-600' : 'bg-slate-300'])
                                        }, [
                                          _createElementVNode("span", {
                                            class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.trigger.whitelist_only ? 'translate-x-4' : 'translate-x-0.5'])
                                          }, null, 2 /* CLASS */)
                                        ], 10 /* CLASS, PROPS */, ["onClick"]),
                                        _createElementVNode("div", { class: "min-w-0" }, [
                                          _createElementVNode("div", {
                                            class: _normalizeClass(["text-xs font-semibold", _ctx.agentConfig.trigger.whitelist_only ? 'text-teal-700' : 'text-slate-600'])
                                          }, _toDisplayString(_ctx.agentConfig.trigger.whitelist_only ? uiText("仅限白名单群响应") : uiText("全群响应模式")), 3 /* TEXT, CLASS */),
                                          _createElementVNode("div", { class: "truncate text-[11px] text-slate-500" }, uiText("开启后仅在下列群内发言，其他群保持静默"))
                                        ])
                                      ]),
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", _ctx.agentConfig.trigger.whitelist_only ? 'bg-teal-50 text-teal-700 ring-1 ring-teal-200' : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200'])
                                      }, _toDisplayString(_ctx.agentConfig.trigger.whitelist_only ? uiText("已开启") : uiText("未启用")), 3 /* TEXT, CLASS */)
                                    ]),
                                    _createCommentVNode(" 已添加的群 "),
                                    _createElementVNode("div", { class: "rounded-xl border border-slate-200 bg-white p-3" }, [
                                      _createElementVNode("div", { class: "mb-2 flex items-center justify-between" }, [
                                        _createElementVNode("span", { class: "text-[11px] font-medium text-slate-500" }, uiText("已添加群")),
                                        _createElementVNode("span", { class: "rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-500" }, _toDisplayString((_ctx.agentConfig.trigger.group_whitelist || []).length), 1 /* TEXT */)
                                      ]),
                                      ((_ctx.agentConfig.trigger.group_whitelist || []).length)
                                        ? (_openBlock(), _createElementBlock("div", {
                                            key: 0,
                                            class: "flex flex-wrap gap-1.5"
                                          }, [
                                            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.agentConfig.trigger.group_whitelist || []), (gid, idx) => {
                                              return (_openBlock(), _createElementBlock("span", {
                                                key: 'gw_'+idx,
                                                class: "inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-mono text-indigo-700"
                                              }, [
                                                _createElementVNode("span", null, _toDisplayString(gid), 1 /* TEXT */),
                                                _createElementVNode("button", {
                                                  type: "button",
                                                  onClick: $event => (_ctx.removeWhitelistGroup(idx)),
                                                  class: "text-indigo-400 transition hover:text-rose-600 cursor-pointer",
                                                  title: uiText("移除")
                                                }, [
                                                  _createElementVNode("i", { class: "fa-solid fa-xmark text-[10px]" })
                                                ], 8 /* PROPS */, ["onClick"])
                                              ]))
                                            }), 128 /* KEYED_FRAGMENT */))
                                          ]))
                                        : (_openBlock(), _createElementBlock("div", {
                                            key: 1,
                                            class: "rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-400"
                                          }, uiText(" 还没有白名单群，可在下方添加 ")))
                                    ]),
                                    _createCommentVNode(" 添加控件 "),
                                    _createElementVNode("div", { class: "flex flex-col gap-2 sm:flex-row" }, [
                                      _createElementVNode("div", { class: "flex min-w-0 flex-1 items-center gap-2" }, [
                                        _withDirectives(_createElementVNode("input", {
                                          "onUpdate:modelValue": $event => ((_ctx.newWhitelistGroup) = $event),
                                          onKeyup: _withKeys($event => (_ctx.addWhitelistGroup()), ["enter"]),
                                          type: "number",
                                          placeholder: uiText("输入 QQ 群号后回车"),
                                          class: "h-8 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-mono text-slate-700 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/15"
                                        }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                                          [_vModelText, _ctx.newWhitelistGroup]
                                        ]),
                                        _createElementVNode("button", {
                                          type: "button",
                                          onClick: $event => (_ctx.addWhitelistGroup()),
                                          class: "h-8 shrink-0 whitespace-nowrap rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white transition hover:bg-indigo-500 cursor-pointer"
                                        }, uiText(" 添加 "), 8 /* PROPS */, ["onClick"])
                                      ]),
                                      _createCommentVNode(" Element Plus 风格下拉选择 "),
                                      _createElementVNode("div", {
                                        id: "whitelist-group-select",
                                        class: "relative el-select-trigger w-full shrink-0 sm:w-64"
                                      }, [
                                        _createElementVNode("button", {
                                          type: "button",
                                          onClick: _withModifiers($event => (_ctx.whitelistGroupDropdownOpen = !_ctx.whitelistGroupDropdownOpen), ["stop"]),
                                          class: _normalizeClass(["flex h-8 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-xs text-slate-600 transition cursor-pointer", _ctx.whitelistGroupDropdownOpen ? 'border-indigo-500 ring-2 ring-indigo-500/15' : 'border-slate-200 hover:border-slate-300'])
                                        }, [
                                          _createElementVNode("span", { class: "truncate" }, uiText("从已加入群选择…")),
                                          _createElementVNode("i", {
                                            class: _normalizeClass(["fa-solid fa-chevron-down shrink-0 text-[10px] text-slate-400 transition-transform duration-200", { 'rotate-180': _ctx.whitelistGroupDropdownOpen }])
                                          }, null, 2 /* CLASS */)
                                        ], 10 /* CLASS, PROPS */, ["onClick"]),
                                        (_ctx.whitelistGroupDropdownOpen)
                                          ? (_openBlock(), _createElementBlock("div", {
                                              key: 0,
                                              class: "el-dropdown-popper",
                                              style: {"min-width":"260px"}
                                            }, [
                                              _createElementVNode("div", { class: "border-b border-slate-100 p-1.5" }, [
                                                _withDirectives(_createElementVNode("input", {
                                                  "onUpdate:modelValue": $event => ((_ctx.whitelistGroupSearchQuery) = $event),
                                                  onClick: _withModifiers(() => {}, ["stop"]),
                                                  type: "text",
                                                  placeholder: uiText("搜索群名或群号..."),
                                                  class: "w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 focus:border-indigo-400 focus:bg-white focus:outline-none"
                                                }, null, 8 /* PROPS */, ["onUpdate:modelValue", "onClick"]), [
                                                  [_vModelText, _ctx.whitelistGroupSearchQuery]
                                                ])
                                              ]),
                                              _createElementVNode("div", { class: "max-h-56 overflow-y-auto" }, [
                                                (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.filteredWhitelistGroups, (g) => {
                                                  return (_openBlock(), _createElementBlock("button", {
                                                    key: g.group_id,
                                                    type: "button",
                                                    onClick: _withModifiers($event => (_ctx.pickWhitelistGroup(g.group_id)), ["stop"]),
                                                    class: _normalizeClass(["el-dropdown-item w-full text-left", { 'is-selected': _ctx.isWhitelistGroupSelected(g.group_id) }])
                                                  }, [
                                                    _createElementVNode("span", { class: "min-w-0 truncate" }, [
                                                      _createElementVNode("span", { class: "font-medium" }, _toDisplayString(g.group_name || uiText("未命名群")), 1 /* TEXT */),
                                                      _createElementVNode("span", { class: "ml-1 font-mono text-[11px] text-slate-400" }, _toDisplayString(g.group_id), 1 /* TEXT */)
                                                    ]),
                                                    (_ctx.isWhitelistGroupSelected(g.group_id))
                                                      ? (_openBlock(), _createElementBlock("i", {
                                                          key: 0,
                                                          class: "fa-solid fa-check ml-2 shrink-0 text-xs text-indigo-600"
                                                        }))
                                                      : _createCommentVNode("v-if", true)
                                                  ], 10 /* CLASS, PROPS */, ["onClick"]))
                                                }), 128 /* KEYED_FRAGMENT */)),
                                                (_ctx.filteredWhitelistGroups.length === 0)
                                                  ? (_openBlock(), _createElementBlock("div", {
                                                      key: 0,
                                                      class: "px-3 py-6 text-center text-xs text-slate-400"
                                                    }, uiText(" 没有匹配的群 ")))
                                                  : _createCommentVNode("v-if", true)
                                              ])
                                            ]))
                                          : _createCommentVNode("v-if", true)
                                      ])
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createCommentVNode(" Tab 3: User Profiles & Thresholds Table "),
                    (_ctx.configSectionTab === 'profiles')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 2,
                          class: "space-y-4"
                        }, [
                          _createElementVNode("div", { class: "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs" }, [
                            _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                              _createElementVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold" }, [
                                _createElementVNode("tr", null, [
                                  _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                  _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                  _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                                ])
                              ]),
                              _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                                _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                  _createElementVNode("td", { class: "py-3 px-4" }, [
                                    _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("用户画像系统与机器人识别")),
                                    _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("跟踪用户好感度、角色标签，自动识别并降权群内其他机器人"))
                                  ]),
                                  _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "user_profiles.enable / auto_detect_bots"),
                                  _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                    _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.agentConfig.user_profiles.enable = !_ctx.agentConfig.user_profiles.enable),
                                        class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.user_profiles.enable ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.user_profiles.enable ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                                      _createElementVNode("span", { class: "text-xs" }, uiText("启用多用户画像档案与好感度记忆系统"))
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.agentConfig.user_profiles.auto_detect_bots = !_ctx.agentConfig.user_profiles.auto_detect_bots),
                                        class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.user_profiles.auto_detect_bots ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.user_profiles.auto_detect_bots ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                                      _createElementVNode("span", { class: "text-xs" }, uiText("自动识别群内其他机器人并标记降权 (防止双 Bot 互聊对轰)"))
                                    ])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                  _createElementVNode("td", { class: "py-3 px-4" }, [
                                    _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("专属主人 QQ 列表 (Master QQ)")),
                                    _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("拥有最高信任与管理权限的核心指令发起者"))
                                  ]),
                                  _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "user_profiles.master_qq_list"),
                                  _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                    _createElementVNode("div", { class: "flex flex-wrap gap-1.5 max-w-xl" }, [
                                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList((_ctx.agentConfig.user_profiles.master_qq_list || []), (qq, idx) => {
                                        return (_openBlock(), _createElementBlock("span", {
                                          key: 'mqq_'+idx,
                                          class: "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono bg-purple-50 text-purple-800 border border-purple-200 font-bold"
                                        }, [
                                          _createElementVNode("i", { class: "fa-solid fa-crown text-[10px] mr-1 text-purple-600" }),
                                          _createElementVNode("span", null, _toDisplayString(qq), 1 /* TEXT */),
                                          _createElementVNode("button", {
                                            type: "button",
                                            onClick: $event => (_ctx.removeMasterQQ(idx)),
                                            class: "ml-1.5 text-purple-400 hover:text-rose-600 cursor-pointer"
                                          }, [
                                            _createElementVNode("i", { class: "fa-solid fa-xmark text-xs" })
                                          ], 8 /* PROPS */, ["onClick"])
                                        ]))
                                      }), 128 /* KEYED_FRAGMENT */))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md pt-1" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.newMasterQQ) = $event),
                                        onKeyup: _withKeys($event => (_ctx.addMasterQQ()), ["enter"]),
                                        type: "text",
                                        placeholder: uiText("输入主人 QQ 号回车添加..."),
                                        class: "flex-1 p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono focus:bg-white focus:outline-none"
                                      }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onKeyup"]), [
                                        [_vModelText, _ctx.newMasterQQ]
                                      ]),
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.addMasterQQ()),
                                        class: "px-2.5 py-1.5 rounded-lg bg-purple-600 text-white font-medium text-xs hover:bg-purple-500 cursor-pointer"
                                      }, uiText(" 添加主人 "), 8 /* PROPS */, ["onClick"])
                                    ])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "bot-rw-row hover:bg-slate-50/80 transition" }, [
                                  _createElementVNode("td", { class: "py-3 px-4" }, [
                                    _createElementVNode("div", { class: "bot-rw-head" }, [
                                      _createElementVNode("div", { class: "min-w-0" }, [
                                        _createElementVNode("div", { class: "font-bold text-slate-800 whitespace-nowrap" }, "自动回复设置"),
                                        _createElementVNode("div", { class: "text-[11px] text-slate-500 truncate" }, "阈值、搭话概率与热聊窗口")
                                      ]),
                                      _createElementVNode("button", {
                                        type: "button",
                                        "aria-label": "启用自动回复判断",
                                        title: "启用自动回复判断",
                                        onClick: $event => (_ctx.agentConfig.reply_worthiness.enable = !_ctx.agentConfig.reply_worthiness.enable),
                                        class: _normalizeClass(["bot-rw-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.reply_worthiness.enable ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.reply_worthiness.enable ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"])
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "reply_worthiness.*"),
                                  _createElementVNode("td", { class: "py-3 px-4" }, [
                                    _createElementVNode("div", { class: "bot-rw-grid" }, [
                                      _createElementVNode("div", { class: "bot-rw-item" }, [
                                        _createElementVNode("span", { class: "bot-rw-label" }, "基础阈值"),
                                        _withDirectives(_createElementVNode("input", {
                                          "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply_worthiness.threshold) = $event),
                                          type: "number",
                                          step: "0.05",
                                          min: "0",
                                          max: "1",
                                          class: "bot-rw-input"
                                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                          [
                                            _vModelText,
                                            _ctx.agentConfig.reply_worthiness.threshold,
                                            void 0,
                                            { number: true }
                                          ]
                                        ])
                                      ]),
                                      _createElementVNode("div", { class: "bot-rw-item" }, [
                                        _createElementVNode("span", { class: "bot-rw-label" }, "搭话概率"),
                                        _withDirectives(_createElementVNode("input", {
                                          "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply_worthiness.ambient_reply_probability) = $event),
                                          type: "number",
                                          step: "0.01",
                                          min: "0",
                                          max: "1",
                                          class: "bot-rw-input"
                                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                          [
                                            _vModelText,
                                            _ctx.agentConfig.reply_worthiness.ambient_reply_probability,
                                            void 0,
                                            { number: true }
                                          ]
                                        ])
                                      ]),
                                      _createElementVNode("div", { class: "bot-rw-item" }, [
                                        _createElementVNode("span", { class: "bot-rw-label" }, "热聊加权"),
                                        _withDirectives(_createElementVNode("input", {
                                          "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply_worthiness.recent_conversation_boost) = $event),
                                          type: "number",
                                          step: "0.05",
                                          min: "0",
                                          max: "1",
                                          class: "bot-rw-input"
                                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                          [
                                            _vModelText,
                                            _ctx.agentConfig.reply_worthiness.recent_conversation_boost,
                                            void 0,
                                            { number: true }
                                          ]
                                        ])
                                      ]),
                                      _createElementVNode("div", { class: "bot-rw-item" }, [
                                        _createElementVNode("span", { class: "bot-rw-label" }, "热聊秒数"),
                                        _withDirectives(_createElementVNode("input", {
                                          "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply_worthiness.recent_conversation_window) = $event),
                                          type: "number",
                                          step: "10",
                                          min: "10",
                                          max: "600",
                                          class: "bot-rw-input"
                                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                          [
                                            _vModelText,
                                            _ctx.agentConfig.reply_worthiness.recent_conversation_window,
                                            void 0,
                                            { number: true }
                                          ]
                                        ])
                                      ])
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ]),
                          _createCommentVNode(" Dedicated Fillable Thresholds Table "),
                          _createElementVNode("div", { class: "bot-threshold-card overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs" }, [
                            _createElementVNode("div", { class: "bot-threshold-header px-3.5 py-2.5 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between gap-2" }, [
                              _createElementVNode("div", { class: "flex items-center space-x-1.5 min-w-0" }, [
                                _createElementVNode("i", { class: "fa-solid fa-table text-teal-600 text-xs shrink-0" }),
                                _createElementVNode("span", { class: "text-xs font-bold text-slate-800 whitespace-nowrap" }, "角色默认阈值")
                              ]),
                              _createElementVNode("span", { class: "text-[11px] text-slate-500 whitespace-nowrap shrink-0" }, "0–1 越小越易回")
                            ]),
                            _createElementVNode("table", { class: "bot-config-table bot-threshold-table min-w-full divide-y divide-slate-200 text-xs" }, [
                              _createElementVNode("thead", { class: "bg-slate-50 text-slate-600 font-bold" }, [
                                _createElementVNode("tr", null, [
                                  _createElementVNode("th", { class: "py-2 px-4 text-left" }, "角色"),
                                  _createElementVNode("th", { class: "py-2 px-4 text-left" }, "说明"),
                                  _createElementVNode("th", { class: "py-2 px-4 text-left w-36" }, "阈值"),
                                  _createElementVNode("th", { class: "py-2 px-4 text-left w-40" }, "预设")
                                ])
                              ]),
                              _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                                _createElementVNode("tr", { class: "bot-threshold-row hover:bg-purple-50/40 transition" }, [
                                  _createElementVNode("td", { class: "bot-th-role py-2.5 px-4 font-bold text-purple-800 flex items-center space-x-1.5" }, [
                                    _createElementVNode("i", { class: "fa-solid fa-crown text-purple-600" }),
                                    _createElementVNode("span", null, "主人")
                                  ]),
                                  _createElementVNode("td", { class: "py-2.5 px-4 text-slate-500" }, "最高优先级，必回"),
                                  _createElementVNode("td", { class: "bot-th-input-cell py-2.5 px-4" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.user_profiles.default_thresholds.master) = $event),
                                      type: "number",
                                      step: "0.05",
                                      min: "0",
                                      max: "1",
                                      class: "bot-th-input text-purple-800"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.user_profiles.default_thresholds.master,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "bot-th-presets py-2.5 px-4" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.master = 0.0),
                                      class: "bot-th-pill bg-purple-100 text-purple-800 hover:bg-purple-200"
                                    }, "0.00", 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.master = 0.05),
                                      class: "bot-th-pill bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }, "0.05", 8 /* PROPS */, ["onClick"])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "bot-threshold-row hover:bg-amber-50/40 transition" }, [
                                  _createElementVNode("td", { class: "bot-th-role py-2.5 px-4 font-bold text-amber-800 flex items-center space-x-1.5" }, [
                                    _createElementVNode("i", { class: "fa-solid fa-star text-amber-500" }),
                                    _createElementVNode("span", null, "VIP")
                                  ]),
                                  _createElementVNode("td", { class: "py-2.5 px-4 text-slate-500" }, "核心群友，优先回复"),
                                  _createElementVNode("td", { class: "bot-th-input-cell py-2.5 px-4" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.user_profiles.default_thresholds.vip) = $event),
                                      type: "number",
                                      step: "0.05",
                                      min: "0",
                                      max: "1",
                                      class: "bot-th-input text-amber-800"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.user_profiles.default_thresholds.vip,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "bot-th-presets py-2.5 px-4" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.vip = 0.05),
                                      class: "bot-th-pill bg-amber-100 text-amber-800 hover:bg-amber-200"
                                    }, "0.05", 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.vip = 0.10),
                                      class: "bot-th-pill bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }, "0.10", 8 /* PROPS */, ["onClick"])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "bot-threshold-row hover:bg-emerald-50/40 transition" }, [
                                  _createElementVNode("td", { class: "bot-th-role py-2.5 px-4 font-bold text-emerald-800 flex items-center space-x-1.5" }, [
                                    _createElementVNode("i", { class: "fa-solid fa-user text-emerald-600" }),
                                    _createElementVNode("span", null, "普通")
                                  ]),
                                  _createElementVNode("td", { class: "py-2.5 px-4 text-slate-500" }, "日常正常交流频率"),
                                  _createElementVNode("td", { class: "bot-th-input-cell py-2.5 px-4" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.user_profiles.default_thresholds.normal) = $event),
                                      type: "number",
                                      step: "0.05",
                                      min: "0",
                                      max: "1",
                                      class: "bot-th-input text-emerald-800"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.user_profiles.default_thresholds.normal,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "bot-th-presets py-2.5 px-4" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.normal = 0.15),
                                      class: "bot-th-pill bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    }, "0.15", 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.normal = 0.20),
                                      class: "bot-th-pill bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }, "0.20", 8 /* PROPS */, ["onClick"])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "bot-threshold-row hover:bg-orange-50/40 transition" }, [
                                  _createElementVNode("td", { class: "bot-th-role py-2.5 px-4 font-bold text-orange-800 flex items-center space-x-1.5" }, [
                                    _createElementVNode("i", { class: "fa-solid fa-volume-high text-orange-500" }),
                                    _createElementVNode("span", null, "话痨")
                                  ]),
                                  _createElementVNode("td", { class: "py-2.5 px-4 text-slate-500" }, "刷屏灌水，适度克制"),
                                  _createElementVNode("td", { class: "bot-th-input-cell py-2.5 px-4" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.user_profiles.default_thresholds.noisy) = $event),
                                      type: "number",
                                      step: "0.05",
                                      min: "0",
                                      max: "1",
                                      class: "bot-th-input text-orange-800"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.user_profiles.default_thresholds.noisy,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "bot-th-presets py-2.5 px-4" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.noisy = 0.50),
                                      class: "bot-th-pill bg-orange-100 text-orange-800 hover:bg-orange-200"
                                    }, "0.50", 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.noisy = 0.60),
                                      class: "bot-th-pill bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }, "0.60", 8 /* PROPS */, ["onClick"])
                                  ])
                                ]),
                                _createElementVNode("tr", { class: "bot-threshold-row hover:bg-gray-100/60 transition" }, [
                                  _createElementVNode("td", { class: "bot-th-role py-2.5 px-4 font-bold text-gray-700 flex items-center space-x-1.5" }, [
                                    _createElementVNode("i", { class: "fa-solid fa-robot text-gray-500" }),
                                    _createElementVNode("span", null, "机器人")
                                  ]),
                                  _createElementVNode("td", { class: "py-2.5 px-4 text-slate-500" }, "防套娃，极少回应"),
                                  _createElementVNode("td", { class: "bot-th-input-cell py-2.5 px-4" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.user_profiles.default_thresholds.bot) = $event),
                                      type: "number",
                                      step: "0.05",
                                      min: "0",
                                      max: "1",
                                      class: "bot-th-input text-gray-700"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.user_profiles.default_thresholds.bot,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("td", { class: "bot-th-presets py-2.5 px-4" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.bot = 0.95),
                                      class: "bot-th-pill bg-gray-200 text-gray-800 hover:bg-gray-300"
                                    }, "0.95", 8 /* PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.user_profiles.default_thresholds.bot = 1.0),
                                      class: "bot-th-pill bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }, "1.00", 8 /* PROPS */, ["onClick"])
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createCommentVNode(" Tab 4: Memory & Vector Store Table "),
                    (_ctx.configSectionTab === 'memory')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 3,
                          class: "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                        }, [
                          _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                            _createElementVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold" }, [
                              _createElementVNode("tr", null, [
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                              ])
                            ]),
                            _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("嵌入向量计算引擎 (Embedder Kind)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("将记忆文本转换为稠密特征向量的服务提供方"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "memory_embedder.kind"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _withDirectives(_createElementVNode("select", {
                                    "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.kind) = $event),
                                    class: "w-full max-w-md p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs focus:bg-white focus:outline-none"
                                  }, [
                                    _createElementVNode("option", { value: "ollama" }, uiText("ollama (本地 Ollama 服务，推荐)")),
                                    _createElementVNode("option", { value: "local" }, uiText("local (内置本地模型推理)")),
                                    _createElementVNode("option", { value: "openai" }, uiText("openai (OpenAI 兼容云端嵌入接口)"))
                                  ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                    [_vModelSelect, _ctx.agentConfig.memory_embedder.kind]
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("嵌入模型与向量维度 (Dimension)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("模型标识与特征维度 (须与模型本身和数据库表定义一致)"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "memory_embedder.model / dimension"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-md" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.model) = $event),
                                      type: "text",
                                      placeholder: uiText("例如: bge-m3"),
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.memory_embedder.model]
                                    ]),
                                    _withDirectives(_createElementVNode("select", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.dimension) = $event),
                                      class: "w-36 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, [
                                      _createElementVNode("option", { value: 1024 }, uiText("1024 维 (bge-m3 推荐)")),
                                      _createElementVNode("option", { value: 768 }, uiText("768 维")),
                                      _createElementVNode("option", { value: 1536 }, uiText("1536 维 (OpenAI)")),
                                      _createElementVNode("option", { value: 384 }, uiText("384 维 (MiniLM)"))
                                    ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [
                                        _vModelSelect,
                                        _ctx.agentConfig.memory_embedder.dimension,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("嵌入接口地址与认证 (Ollama / Embedder)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("Ollama 服务监听 IP、端口、鉴权账号密码与完整 Base URL"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "memory_embedder.host / port / auth"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.host) = $event),
                                      onInput: _ctx.onOllamaHostPortChange,
                                      type: "text",
                                      placeholder: "IP: 127.0.0.1",
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.memory_embedder.host]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.port) = $event),
                                      onInput: _ctx.onOllamaHostPortChange,
                                      type: "number",
                                      placeholder: uiText("端口: 11434"),
                                      class: "w-28 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.memory_embedder.port,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.user) = $event),
                                      type: "text",
                                      placeholder: uiText("账号 (可选，如反向代理认证)"),
                                      class: "w-1/2 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.memory_embedder.user]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.password) = $event),
                                      type: "password",
                                      placeholder: uiText("密码 / Token (可选)"),
                                      class: "w-1/2 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.memory_embedder.password]
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory_embedder.base_url) = $event),
                                      onInput: _ctx.onOllamaBaseUrlChange,
                                      type: "text",
                                      placeholder: uiText("完整 Base URL: http://127.0.0.1:11434"),
                                      class: "w-full p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.memory_embedder.base_url]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("长期向量存储数据库 (Vector Store)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("PostgreSQL + pgvector 数据库 IP、端口、账号、密码、库名与连接串"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "vector_store.host / port / user / dsn"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-lg" }, [
                                    _withDirectives(_createElementVNode("select", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.kind) = $event),
                                      class: "w-1/2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, [
                                      _createElementVNode("option", { value: "pgvector" }, uiText("pgvector (PostgreSQL 向量插件，推荐)")),
                                      _createElementVNode("option", { value: "memory" }, uiText("memory (纯内存临时模式)")),
                                      _createElementVNode("option", { value: "sqlite" }, uiText("sqlite (SQLite 本地文件模式)"))
                                    ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelSelect, _ctx.agentConfig.vector_store.kind]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.table) = $event),
                                      type: "text",
                                      placeholder: uiText("表名: agent_memories"),
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.table]
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.host) = $event),
                                      onInput: _ctx.onPgFieldChange,
                                      type: "text",
                                      placeholder: uiText("数据库 IP: 127.0.0.1"),
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.host]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.port) = $event),
                                      onInput: _ctx.onPgFieldChange,
                                      type: "number",
                                      placeholder: uiText("端口: 5432"),
                                      class: "w-28 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [
                                        _vModelText,
                                        _ctx.agentConfig.vector_store.port,
                                        void 0,
                                        { number: true }
                                      ]
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "flex items-center space-x-2 max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.user) = $event),
                                      onInput: _ctx.onPgFieldChange,
                                      type: "text",
                                      placeholder: uiText("用户名: postgres"),
                                      class: "w-1/3 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.user]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.password) = $event),
                                      onInput: _ctx.onPgFieldChange,
                                      type: "password",
                                      placeholder: uiText("密码 (本地为空)"),
                                      class: "w-1/3 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.password]
                                    ]),
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.database) = $event),
                                      onInput: _ctx.onPgFieldChange,
                                      type: "text",
                                      placeholder: uiText("数据库: postgres"),
                                      class: "w-1/3 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.database]
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "max-w-lg" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.vector_store.dsn) = $event),
                                      onInput: _ctx.onPgDsnChange,
                                      type: "text",
                                      placeholder: uiText("完整数据库连接串 (DSN)"),
                                      class: "w-full p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] focus:bg-white focus:outline-none"
                                    }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                                      [_vModelText, _ctx.agentConfig.vector_store.dsn]
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("基础设施进程自动守护启动")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("机器人启动时是否自动拉起 Ollama 与内置 PostgreSQL"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "memory_embedder.auto_start / vector_store.auto_start"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.memory_embedder.auto_start = !_ctx.agentConfig.memory_embedder.auto_start),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.memory_embedder.auto_start ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.memory_embedder.auto_start ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("自动拉起本地 Ollama 服务"))
                                  ]),
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.vector_store.auto_start = !_ctx.agentConfig.vector_store.auto_start),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.vector_store.auto_start ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.vector_store.auto_start ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs" }, uiText("自动启动内置 PostgreSQL + pgvector 数据库"))
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("记忆召回与隔离策略")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("短程记忆轮数、长期召回 Top K、相似度阈值与会话空间隔离"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "memory.short_term_limit / long_term_top_k"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-3 max-w-xl" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("短程轮数:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory.short_term_limit) = $event),
                                        type: "number",
                                        min: "5",
                                        max: "100",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.memory.short_term_limit,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("轮"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("长期检索 Top K:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory.long_term_top_k) = $event),
                                        type: "number",
                                        min: "1",
                                        max: "20",
                                        class: "w-14 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.memory.long_term_top_k,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("条"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("相似度门槛:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.memory.min_score) = $event),
                                        type: "number",
                                        step: "0.05",
                                        min: "0",
                                        max: "1",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.memory.min_score,
                                          void 0,
                                          { number: true }
                                        ]
                                      ])
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "pt-1" }, [
                                    _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.agentConfig.memory.isolate_scope = !_ctx.agentConfig.memory.isolate_scope),
                                        class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.memory.isolate_scope ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.memory.isolate_scope ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                                      _createElementVNode("span", { class: "text-xs" }, uiText("物理隔离群与私聊记忆空间 (区分各群及私聊记忆互不串通)"))
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createCommentVNode(" Tab 5: Reply Strategy Table "),
                    (_ctx.configSectionTab === 'reply')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 4,
                          class: "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                        }, [
                          _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                            _createElementVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold" }, [
                              _createElementVNode("tr", null, [
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                              ])
                            ]),
                            _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("追问打断与消息合流 (Interrupt)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("群友连续追问时，自动打断已发起的推理并合流多条内容一次性回答"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "interrupt.enable / window_seconds"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.interrupt.enable = !_ctx.agentConfig.interrupt.enable),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.interrupt.enable ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.interrupt.enable ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs font-semibold" }, uiText("开启追问合流机制"))
                                  ]),
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-3 pt-1 max-w-lg" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("等待窗口:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.interrupt.window_seconds) = $event),
                                        type: "number",
                                        step: "0.5",
                                        min: "1",
                                        max: "20",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.interrupt.window_seconds,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("防抖延迟:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.interrupt.debounce_seconds) = $event),
                                        type: "number",
                                        step: "0.2",
                                        min: "0.5",
                                        max: "5",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.interrupt.debounce_seconds,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("最多打断:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.interrupt.max_interrupts) = $event),
                                        type: "number",
                                        min: "1",
                                        max: "10",
                                        class: "w-14 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.interrupt.max_interrupts,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, english ? "" : "次")
                                    ])
                                  ]),
                                  _createElementVNode("div", { class: "pt-1" }, [
                                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        type: "checkbox",
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.interrupt.filter_low_value_followups) = $event),
                                        class: "rounded accent-teal-600"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [_vModelCheckbox, _ctx.agentConfig.interrupt.filter_low_value_followups]
                                      ]),
                                      _createElementVNode("span", { class: "text-[11px] text-slate-600" }, uiText("过滤“哈哈/666/哦”等低价值附和追问 (不中断正在进行的推理)"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("多段消息拆分与打字节奏 (Reply Segments)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("模拟真人打字分段发送消息，防止单条长篇大论影响阅读体验"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "reply.max_segments / segment_chars"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-3 max-w-xl" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("最多分段:")),
                                      _withDirectives(_createElementVNode("select", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply.max_segments) = $event),
                                        class: "p-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, [
                                        _createElementVNode("option", { value: 1 }, uiText("1 段 (不分段)")),
                                        _createElementVNode("option", { value: 2 }, uiText("2 段")),
                                        _createElementVNode("option", { value: 3 }, uiText("3 段 (推荐)")),
                                        _createElementVNode("option", { value: 4 }, uiText("4 段")),
                                        _createElementVNode("option", { value: 5 }, uiText("5 段"))
                                      ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelSelect,
                                          _ctx.agentConfig.reply.max_segments,
                                          void 0,
                                          { number: true }
                                        ]
                                      ])
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("闲聊单段:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply.segment_max_chars) = $event),
                                        type: "number",
                                        step: "5",
                                        min: "10",
                                        max: "100",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.reply.segment_max_chars,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("字"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("代码技术段:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.reply.segment_tech_max_chars) = $event),
                                        type: "number",
                                        step: "10",
                                        min: "40",
                                        max: "300",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.reply.segment_tech_max_chars,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("字"))
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createCommentVNode(" Tab 6: Basic & Workspace Table "),
                    (_ctx.configSectionTab === 'basic')
                      ? (_openBlock(), _createElementBlock("div", {
                          key: 5,
                          class: "overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                        }, [
                          _createElementVNode("table", { class: "bot-config-table min-w-full divide-y divide-slate-200 text-xs" }, [
                            _createElementVNode("thead", { class: "bg-slate-50 text-slate-700 font-bold" }, [
                              _createElementVNode("tr", null, [
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/3" }, uiText("配置项与功能说明")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left w-1/4" }, uiText("参数键 (Key)")),
                                _createElementVNode("th", { class: "py-2.5 px-4 text-left" }, uiText("配置值 (列表选择框 / 表单填入)"))
                              ])
                            ]),
                            _createElementVNode("tbody", { class: "divide-y divide-slate-100 text-slate-700" }, [
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("插件标识与展现名称")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("插件系统唯一代号与在群内展示的机器人代号昵称"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "name / display_name / setting.enable"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-3 max-w-md" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.display_name) = $event),
                                      type: "text",
                                      placeholder: uiText("赛博哈基米"),
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.display_name]
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer shrink-0" }, [
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.agentConfig.setting.enable = !_ctx.agentConfig.setting.enable),
                                        class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.setting.enable ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.setting.enable ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                                      _createElementVNode("span", { class: "text-xs font-semibold" }, _toDisplayString(_ctx.agentConfig.setting.enable ? uiText("插件已启用") : uiText("插件已停用")), 1 /* TEXT */)
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("响应事件类型列表 (Event Types)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("指定机器人接管处理的 OneBot 事件类型"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "setting.event"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-3" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.toggleConfigEvent('GroupMessage')),
                                      class: _normalizeClass(["px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.hasConfigEvent('GroupMessage') ? 'bg-teal-50 text-teal-800 border-teal-300 shadow-xs font-bold' : 'bg-white text-slate-600 border-slate-200'])
                                    }, [
                                      _createElementVNode("i", {
                                        class: _normalizeClass(["fa-solid", _ctx.hasConfigEvent('GroupMessage') ? 'fa-square-check text-teal-600' : 'fa-square text-slate-400'])
                                      }, null, 2 /* CLASS */),
                                      _createElementVNode("span", null, uiText("GroupMessage (群消息)"))
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.toggleConfigEvent('FriendMessage')),
                                      class: _normalizeClass(["px-3 py-1.5 rounded-xl border text-xs font-medium transition flex items-center space-x-1.5 cursor-pointer", _ctx.hasConfigEvent('FriendMessage') ? 'bg-teal-50 text-teal-800 border-teal-300 shadow-xs font-bold' : 'bg-white text-slate-600 border-slate-200'])
                                    }, [
                                      _createElementVNode("i", {
                                        class: _normalizeClass(["fa-solid", _ctx.hasConfigEvent('FriendMessage') ? 'fa-square-check text-teal-600' : 'fa-square text-slate-400'])
                                      }, null, 2 /* CLASS */),
                                      _createElementVNode("span", null, uiText("FriendMessage (好友私聊)"))
                                    ], 10 /* CLASS, PROPS */, ["onClick"])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("事件优先级与开发者调试设置")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("消息分发优先级（数字越小越先响应）、Debug 日志与耗时报警"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "setting.priority / developer_setting"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-4 max-w-lg" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("优先级:")),
                                      _withDirectives(_createElementVNode("select", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.setting.priority) = $event),
                                        class: "p-1.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, [
                                        _createElementVNode("option", { value: 1 }, uiText("1 (最高优先)")),
                                        _createElementVNode("option", { value: 3 }, uiText("3 (较高)")),
                                        _createElementVNode("option", { value: 5 }, uiText("5 (默认标准)")),
                                        _createElementVNode("option", { value: 8 }, uiText("8 (较低)")),
                                        _createElementVNode("option", { value: 10 }, uiText("10 (末尾保底)"))
                                      ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelSelect,
                                          _ctx.agentConfig.setting.priority,
                                          void 0,
                                          { number: true }
                                        ]
                                      ])
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-1.5 cursor-pointer" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        type: "checkbox",
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.developer_setting.debug) = $event),
                                        class: "rounded accent-teal-600"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [_vModelCheckbox, _ctx.agentConfig.developer_setting.debug]
                                      ]),
                                      _createElementVNode("span", { class: "text-xs text-slate-600" }, uiText("Debug 详细日志"))
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-1.5 cursor-pointer" }, [
                                      _withDirectives(_createElementVNode("input", {
                                        type: "checkbox",
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.developer_setting.countRuntime) = $event),
                                        class: "rounded accent-teal-600"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [_vModelCheckbox, _ctx.agentConfig.developer_setting.countRuntime]
                                      ]),
                                      _createElementVNode("span", { class: "text-xs text-slate-600" }, uiText("运行时耗时统计"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("文件工具与沙箱工作区 (Workspace)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("AI 读写本地文件的受控根目录与权限控制"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "workspace.root / allow_write"),
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "flex items-center space-x-3 max-w-md" }, [
                                    _withDirectives(_createElementVNode("input", {
                                      "onUpdate:modelValue": $event => ((_ctx.agentConfig.workspace.root) = $event),
                                      type: "text",
                                      placeholder: "workspace",
                                      class: "flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                      [_vModelText, _ctx.agentConfig.workspace.root]
                                    ]),
                                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                                      _createElementVNode("button", {
                                        type: "button",
                                        onClick: $event => (_ctx.agentConfig.workspace.allow_write = !_ctx.agentConfig.workspace.allow_write),
                                        class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.workspace.allow_write ? 'bg-teal-600' : 'bg-slate-300'])
                                      }, [
                                        _createElementVNode("span", {
                                          class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.workspace.allow_write ? 'translate-x-4' : 'translate-x-0.5'])
                                        }, null, 2 /* CLASS */)
                                      ], 10 /* CLASS, PROPS */, ["onClick"]),
                                      _createElementVNode("span", { class: "text-xs" }, uiText("允许写文件"))
                                    ])
                                  ])
                                ])
                              ]),
                              _createElementVNode("tr", { class: "hover:bg-slate-50/80 transition" }, [
                                _createElementVNode("td", { class: "py-3 px-4" }, [
                                  _createElementVNode("div", { class: "font-bold text-slate-800" }, uiText("交接笔记自动归纳 (Handoff Notes)")),
                                  _createElementVNode("div", { class: "text-[11px] text-slate-500" }, uiText("长时间对话后或闲置时，自动归纳重点写入小本本 note.md 供后续会话继承"))
                                ]),
                                _createElementVNode("td", { class: "py-3 px-4 font-mono text-[11px] text-slate-500" }, "handoff.enable / idle_seconds"),
                                _createElementVNode("td", { class: "py-3 px-4 space-y-2" }, [
                                  _createElementVNode("label", { class: "flex items-center space-x-2.5 cursor-pointer" }, [
                                    _createElementVNode("button", {
                                      type: "button",
                                      onClick: $event => (_ctx.agentConfig.handoff.enable = !_ctx.agentConfig.handoff.enable),
                                      class: _normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer", _ctx.agentConfig.handoff.enable ? 'bg-teal-600' : 'bg-slate-300'])
                                    }, [
                                      _createElementVNode("span", {
                                        class: _normalizeClass(["inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200", _ctx.agentConfig.handoff.enable ? 'translate-x-4' : 'translate-x-0.5'])
                                      }, null, 2 /* CLASS */)
                                    ], 10 /* CLASS, PROPS */, ["onClick"]),
                                    _createElementVNode("span", { class: "text-xs font-semibold" }, uiText("启用交接笔记自动归纳"))
                                  ]),
                                  _createElementVNode("div", { class: "flex flex-wrap items-center gap-3 pt-1 max-w-lg" }, [
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("闲置时长:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.handoff.idle_seconds) = $event),
                                        type: "number",
                                        step: "30",
                                        min: "60",
                                        max: "3600",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.handoff.idle_seconds,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("秒"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("最少消息:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.handoff.min_messages) = $event),
                                        type: "number",
                                        min: "2",
                                        max: "20",
                                        class: "w-14 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.handoff.min_messages,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("条"))
                                    ]),
                                    _createElementVNode("div", { class: "flex items-center space-x-1" }, [
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("里程碑归纳:")),
                                      _withDirectives(_createElementVNode("input", {
                                        "onUpdate:modelValue": $event => ((_ctx.agentConfig.handoff.auto_milestone_messages) = $event),
                                        type: "number",
                                        min: "10",
                                        max: "100",
                                        class: "w-16 p-1.5 text-center rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs"
                                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                                        [
                                          _vModelText,
                                          _ctx.agentConfig.handoff.auto_milestone_messages,
                                          void 0,
                                          { number: true }
                                        ]
                                      ]),
                                      _createElementVNode("span", { class: "text-slate-500" }, uiText("条"))
                                    ])
                                  ])
                                ])
                              ])
                            ])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true)
                  ]))
                : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                    _createCommentVNode(" JSON Raw Mode View "),
                    _createElementVNode("div", { class: "relative" }, [
                      _createElementVNode("div", { class: "absolute top-3 right-3 text-[11px] text-slate-500 font-mono bg-slate-100/90 px-2 py-0.5 rounded-lg border border-slate-200" }, uiText(" JSON 语法 ")),
                      _withDirectives(_createElementVNode("textarea", {
                        "onUpdate:modelValue": $event => ((_ctx.prompts['config']) = $event),
                        rows: "22",
                        placeholder: uiText("加载配置中..."),
                        class: "w-full p-4 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono text-sm leading-relaxed focus:outline-none soft-focus shadow-xs resize-y"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.prompts['config']]
                      ])
                    ])
                  ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */)),
              _createElementVNode("div", { class: "flex items-center justify-between text-xs text-slate-500 pt-1" }, [
                (_ctx.configViewMode === 'table')
                  ? (_openBlock(), _createElementBlock("span", { key: 0 }, [
                      _createTextVNode(uiText(" 当前模式：")),
                      _createElementVNode("strong", { class: "font-mono text-teal-700" }, uiText("结构化表格模式")),
                      _createTextVNode(uiText("（共 6 个核心配置域） "))
                    ]))
                  : (_openBlock(), _createElementBlock("span", { key: 1 }, [
                      _createTextVNode(uiText(" 当前字数：")),
                      _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString((_ctx.prompts['config'] || '').length), 1 /* TEXT */),
                      _createTextVNode(uiText(" 字符 "))
                    ])),
                _createElementVNode("span", { class: "bot-mobile-hide" }, uiText("保存时将同时同步写入 config.json 并调用 ConfigStore.reload()"))
              ])
            ])
          ]),
          _createCommentVNode(" Circuit Breaker Global Config Card "),
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 mb-3" }, [
              _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-sliders text-brand-600 shrink-0" }),
                _createElementVNode("h3", { class: "text-sm font-semibold text-slate-900 truncate" }, uiText("熔断与降级全局配置"))
              ]),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.saveCbConfig,
                disabled: _ctx.cbConfigSaving,
                class: "h-7 px-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
              }, [
                _createElementVNode("i", {
                  class: _normalizeClass(["lucide-save text-[11px]", { 'animate-spin': _ctx.cbConfigSaving }])
                }, null, 2 /* CLASS */),
                _createElementVNode("span", null, _toDisplayString(_ctx.cbConfigSaving ? uiText("保存中...") : uiText("保存配置")), 1 /* TEXT */)
              ], 8 /* PROPS */, ["onClick", "disabled"])
            ]),
            _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-2.5" }, [
              _createElementVNode("label", { class: "flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1" }, [
                _createElementVNode("span", { class: "text-xs font-medium text-slate-700 shrink-0" }, uiText("超时 (秒)")),
                _withDirectives(_createElementVNode("input", {
                  "onUpdate:modelValue": $event => ((_ctx.cbConfigForm.request_timeout) = $event),
                  type: "number",
                  min: "3",
                  max: "60",
                  step: "1",
                  class: "w-28 sm:w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-mono text-xs focus:outline-none soft-focus"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.cbConfigForm.request_timeout, void 0, { number: true }]
                ])
              ]),
              _createElementVNode("label", { class: "flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1" }, [
                _createElementVNode("span", { class: "text-xs font-medium text-slate-700 shrink-0" }, uiText("阈值 (次)")),
                _withDirectives(_createElementVNode("input", {
                  "onUpdate:modelValue": $event => ((_ctx.cbConfigForm.threshold) = $event),
                  type: "number",
                  min: "1",
                  max: "10",
                  step: "1",
                  class: "w-28 sm:w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-mono text-xs focus:outline-none soft-focus"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.cbConfigForm.threshold, void 0, { number: true }]
                ])
              ]),
              _createElementVNode("label", { class: "flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1" }, [
                _createElementVNode("span", { class: "text-xs font-medium text-slate-700 shrink-0" }, uiText("冷却 (秒)")),
                _withDirectives(_createElementVNode("input", {
                  "onUpdate:modelValue": $event => ((_ctx.cbConfigForm.cooldown) = $event),
                  type: "number",
                  min: "30",
                  max: "3600",
                  step: "30",
                  class: "w-28 sm:w-full h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 font-mono text-xs focus:outline-none soft-focus"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.cbConfigForm.cooldown, void 0, { number: true }]
                ])
              ])
            ]),
            _createElementVNode("div", { class: "mt-2.5 pt-2 border-t border-slate-100 text-[11px] text-slate-400 font-mono truncate bot-mobile-hide" }, _toDisplayString((_ctx.cbData && _ctx.cbData.store_file) || '-'), 1 /* TEXT */)
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 群友身份区分与个性化评价治理 (User Profiles & Evaluation) "),
    _createCommentVNode(" ====================================================================== "),
    (_ctx.currentTab === 'users')
      ? (_openBlock(), _createElementBlock("div", {
          key: 10,
          class: "space-y-6 ui-tab-enter"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl p-6" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 mb-3" }, [
              _createElementVNode("div", { class: "flex items-center gap-2 min-w-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-users-gear text-brand-600 shrink-0" }),
                _createElementVNode("h2", { class: "text-sm sm:text-base font-semibold text-slate-900 truncate" }, uiText("群友身份与画像"))
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.triggerProfileEvolution,
                  disabled: _ctx.evolutionLoading,
                  class: "h-7 px-2.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer",
                  title: uiText("复盘近期群聊记录，自动提炼群友画像与偏好")
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-wand-magic-sparkles text-[11px]", { 'animate-spin': _ctx.evolutionLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.evolutionLoading ? uiText("提炼中") : uiText("AI 进化")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.openUserModal(null)),
                  class: "h-7 px-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                }, [
                  _createElementVNode("i", {
                    class: "fa-solid fa-user-plus text-[11px]",
                    "aria-hidden": "true"
                  }),
                  _createElementVNode("span", null, uiText("添加"))
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.fetchUsers,
                  title: uiText("刷新用户列表"),
                  "aria-label": uiText("刷新用户列表"),
                  class: "w-7 h-7 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs transition flex items-center justify-center shadow-2xs cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-rotate-right text-[11px]", { 'animate-spin': _ctx.usersLoading }])
                  }, null, 2 /* CLASS */)
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" Unified Compact Role Filter Pills "),
            _createElementVNode("div", { class: "bot-record-pills mb-3" }, [
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = ''; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === '' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", null, uiText("全部")),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.total_users || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = 'master'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === 'master' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-purple-500" }),
                _createElementVNode("span", null, uiText("主人")),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.masters_count || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = 'vip'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === 'vip' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-amber-500" }),
                _createElementVNode("span", null, "VIP"),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.vip_count || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = 'normal'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === 'normal' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-emerald-500" }),
                _createElementVNode("span", null, uiText("普通")),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.normal_count || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = 'noisy'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === 'noisy' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-orange-500" }),
                _createElementVNode("span", null, uiText("高阈值")),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.noisy_count || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = 'bot'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill", _ctx.userRoleFilter === 'bot' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-slate-500" }),
                _createElementVNode("span", null, uiText("机器人")),
                _createElementVNode("span", { class: "bot-record-pill-cnt" }, _toDisplayString(_ctx.userStats.bot_count || 0), 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => {_ctx.userRoleFilter = _ctx.userRoleFilter === 'blocked' ? '' : 'blocked'; _ctx.fetchUsers()},
                class: _normalizeClass(["bot-record-pill sm:ml-auto", _ctx.userRoleFilter === 'blocked' ? 'is-active' : ''])
              }, [
                _createElementVNode("span", { class: "bot-user-dot bg-rose-500" }),
                _createElementVNode("span", null, uiText("黑名单"))
              ], 10 /* CLASS, PROPS */, ["onClick"])
            ]),
            _createCommentVNode(" Compact Users List Grid "),
            _createElementVNode("div", { class: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2" }, [
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.usersList, (u) => {
                return (_openBlock(), _createElementBlock("div", {
                  key: u.user_id,
                  onClick: $event => (_ctx.openUserModal(u)),
                  class: "bot-user-card"
                }, [
                  _createElementVNode("div", { class: "flex items-center justify-between gap-2 min-w-0" }, [
                    _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0 flex-1" }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["bot-user-dot", {
                          'bg-purple-500': u.role === 'master',
                          'bg-amber-500': u.role === 'vip',
                          'bg-emerald-500': u.role === 'normal',
                          'bg-orange-500': u.role === 'noisy',
                          'bg-slate-400': u.role === 'bot',
                          'bg-rose-500': u.role === 'blocked'
                        }])
                      }, null, 2 /* CLASS */),
                      _createElementVNode("span", {
                        class: "text-[13px] font-semibold text-slate-800 truncate",
                        title: u.nickname
                      }, _toDisplayString(u.nickname || uiText("未命名群友")), 9 /* TEXT, PROPS */, ["title"]),
                      (u.role === 'master')
                        ? (_openBlock(), _createElementBlock("i", {
                            key: 0,
                            class: "fa-solid fa-crown text-[10px] text-purple-600 shrink-0",
                            title: uiText("专属唯一主人")
                          }))
                        : (u.role === 'bot')
                          ? (_openBlock(), _createElementBlock("i", {
                              key: 1,
                              class: "fa-solid fa-robot text-[10px] text-slate-500 shrink-0",
                              title: uiText("群内机器人")
                            }))
                          : _createCommentVNode("v-if", true),
                      _createElementVNode("span", {
                        class: "text-[10.5px] font-mono text-slate-400 shrink-0 hidden sm:inline",
                        title: "QQ: " + u.user_id
                      }, _toDisplayString(u.user_id), 9 /* TEXT, PROPS */, ["title"])
                    ]),
                    _createElementVNode("div", { class: "flex items-center gap-1 shrink-0" }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["text-[10px] px-1.5 py-0.5 rounded-full font-semibold border whitespace-nowrap", {
                          'bg-purple-50 text-purple-700 border-purple-200': u.role === 'master',
                          'bg-amber-50 text-amber-700 border-amber-200': u.role === 'vip',
                          'bg-emerald-50 text-emerald-700 border-emerald-200': u.role === 'normal',
                          'bg-orange-50 text-orange-700 border-orange-200': u.role === 'noisy',
                          'bg-slate-100 text-slate-600 border-slate-200': u.role === 'bot',
                          'bg-rose-50 text-rose-700 border-rose-200': u.role === 'blocked'
                        }])
                      }, _toDisplayString(u.role_name), 3 /* TEXT, CLASS */),
                      (u.role !== 'master')
                        ? (_openBlock(), _createElementBlock("button", {
                            key: 0,
                            type: "button",
                            onClick: $event => { $event.stopPropagation(); _ctx.requestDeleteUser(u) },
                            title: uiText("删除用户"),
                            "aria-label": uiText("删除用户"),
                            class: "bot-icon-btn text-rose-600 bg-rose-50 hover:bg-rose-100 border-rose-200/80"
                          }, [
                            _createElementVNode("i", { class: "fa-regular fa-trash-can text-[11px]" })
                          ], 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true),
                      _createElementVNode("button", {
                        type: "button",
                        onClick: $event => { $event.stopPropagation(); _ctx.openUserModal(u) },
                        title: uiText("编辑档案"),
                        "aria-label": uiText("编辑档案"),
                        class: "bot-icon-btn text-teal-700 bg-teal-50 hover:bg-teal-100 border-teal-200/80"
                      }, [
                        _createElementVNode("i", { class: "fa-solid fa-pen-to-square text-[11px]" })
                      ], 8 /* PROPS */, ["onClick"])
                    ])
                  ]),
                  _createElementVNode("div", { class: "bot-user-meta" }, [
                    _createElementVNode("span", { class: "sm:hidden" }, "QQ " + _toDisplayString(u.user_id), 1 /* TEXT */),
                    _createElementVNode("span", {
                      class: _normalizeClass(["font-semibold", u.effective_threshold <= 0.05 ? 'text-purple-700' : (u.effective_threshold >= 0.50 ? 'text-orange-700' : 'text-emerald-700')]),
                      title: u.custom_threshold !== null ? uiText("自定义阈值") : uiText("默认阈值")
                    }, uiText("阈值 ") + _toDisplayString(u.effective_threshold) + (u.custom_threshold !== null ? "*" : ""), 3 /* TEXT, CLASS */),
                    _createElementVNode("span", null, uiText("亲密 ") + _toDisplayString(u.intimacy), 1 /* TEXT */),
                    _createElementVNode("span", null, uiText("互动 ") + _toDisplayString(u.interaction_count), 1 /* TEXT */)
                  ]),
                  _createElementVNode("p", {
                    class: "text-[11.5px] text-slate-600 truncate leading-snug",
                    title: u.evaluation || uiText("暂无评价备注")
                  }, _toDisplayString(u.evaluation || uiText("暂无评价备注")), 9 /* TEXT, PROPS */, ["title"])
                ], 8 /* PROPS */, ["onClick"]))
              }), 128 /* KEYED_FRAGMENT */)),
              (!_ctx.usersLoading && _ctx.usersList.length === 0)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "col-span-full text-center py-8 text-slate-500 text-xs font-medium"
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-user-slash text-2xl mb-2 block text-slate-400" }),
                    _createTextVNode(uiText(" 暂无匹配的用户画像档案 "))
                  ]))
                : _createCommentVNode("v-if", true)
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" TAB: 模型供应商管理 (Model Providers) "),
    _createCommentVNode(" ====================================================================== ")
  ]))
}


export function renderBotDialogs(_ctx, _cache) {
  return (_openBlock(), _createElementBlock("div", { class: "contents" }, [
    _createCommentVNode(" ====================================================================== "),
    _createCommentVNode(" Real-time Live Logs Terminal Modal (Bright & Clean Theme) "),
    (_ctx.showLogsModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card bg-white/95 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col border border-slate-200/90 shadow-2xl overflow-hidden bot-logs-modal" }, [
            _createCommentVNode(" Modal Header "),
            _createElementVNode("div", { class: "px-5 py-3.5 bg-slate-50/90 border-b border-slate-200/80 space-y-3 bot-logs-head" }, [
              _createElementVNode("div", { class: "flex items-start sm:items-center justify-between gap-3" }, [
                _createElementVNode("div", { class: "flex items-center space-x-3 min-w-0" }, [
                  _createElementVNode("span", { class: "p-2 rounded-xl bg-brand-50 text-brand-600 border border-brand-200/60 shadow-2xs shrink-0" }, [
                    _createElementVNode("i", { class: "fa-solid fa-terminal text-base" })
                  ]),
                  _createElementVNode("div", { class: "min-w-0" }, [
                    _createElementVNode("h3", { class: "text-sm font-semibold text-slate-900 flex flex-wrap items-center gap-2" }, [
                      _createElementVNode("span", null, uiText("终端实时日志流")),
                      _createElementVNode("span", {
                        class: _normalizeClass(["inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium", _ctx.logsWsConnected ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80' : 'bg-amber-50 text-amber-700 border border-amber-200/80'])
                      }, [
                        _createElementVNode("span", {
                          class: _normalizeClass(["w-1.5 h-1.5 mr-1.5 rounded-full", _ctx.logsWsConnected ? 'bg-emerald-500' : 'bg-amber-400'])
                        }, null, 2 /* CLASS */),
                        _createTextVNode(" " + _toDisplayString(_ctx.logsWsConnected ? uiText("实时推送中") : uiText("轮询模式")), 1 /* TEXT */)
                      ], 2 /* CLASS */)
                    ]),
                    _createElementVNode("p", { class: "text-[11px] text-slate-500 truncate" }, uiText("按模块与级别实时排查收发消息、模型调用与系统报错"))
                  ])
                ]),
                _createCommentVNode(" Top-Right Controls "),
                _createElementVNode("div", { class: "flex items-center space-x-2 shrink-0" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.toggleLogsAutoScroll,
                    class: _normalizeClass([_ctx.logsAutoScroll ? 'bg-brand-50 text-brand-700 border-brand-200 font-semibold' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50', "h-8 px-2.5 rounded-xl border text-xs flex items-center space-x-1.5 cursor-pointer transition shadow-2xs"]),
                    title: _ctx.logsAutoScroll ? uiText("自动跟随最新日志（点击暂停）") : uiText("已暂停滚屏（点击恢复并跳至最新）")
                  }, [
                    _createElementVNode("i", {
                      class: _normalizeClass(["fa-solid fa-arrows-down-to-line", _ctx.logsAutoScroll ? 'text-brand-600' : 'text-slate-400'])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", { class: "hidden sm:inline" }, _toDisplayString(_ctx.logsAutoScroll ? uiText("自动滚屏中") : uiText("滚屏已暂停")), 1 /* TEXT */)
                  ], 10 /* CLASS, PROPS */, ["onClick", "title"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.clearLogs,
                    class: "h-8 px-2.5 rounded-xl bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 text-xs flex items-center space-x-1 transition cursor-pointer shadow-2xs",
                    title: uiText("清空日志缓冲区")
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-trash-can text-[11px]" }),
                    _createElementVNode("span", { class: "hidden md:inline" }, uiText("清空"))
                  ], 8 /* PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: _ctx.closeLogsModal,
                    class: "w-8 h-8 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 flex items-center justify-center transition cursor-pointer shadow-2xs",
                    title: uiText("关闭日志窗口"),
                    "aria-label": uiText("关闭日志窗口")
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-xmark text-sm" })
                  ], 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createCommentVNode(" Filter Toolbar "),
              _createElementVNode("div", { class: "bot-logs-filters flex flex-wrap items-center gap-2" }, [
                _createCommentVNode(" Quick Preset Pills "),
                _createElementVNode("div", { class: "inline-flex items-center p-0.5 rounded-xl bg-white border border-slate-200 text-[11px] font-medium shadow-2xs" }, [
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.applyLogsPreset('all')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.logsQuickPreset === 'all' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText(" 全部 "), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.applyLogsPreset('io')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.logsQuickPreset === 'io' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText(" 收发消息 "), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.applyLogsPreset('llm')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.logsQuickPreset === 'llm' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-600 hover:text-slate-900'])
                  }, uiText(" 大模型 "), 10 /* CLASS, PROPS */, ["onClick"]),
                  _createElementVNode("button", {
                    type: "button",
                    onClick: $event => (_ctx.applyLogsPreset('errors')),
                    class: _normalizeClass(["px-2.5 py-1 rounded-lg transition cursor-pointer", _ctx.logsQuickPreset === 'errors' ? 'bg-rose-600 text-white font-semibold' : 'text-rose-600 hover:bg-rose-50'])
                  }, uiText(" 仅报错 "), 10 /* CLASS, PROPS */, ["onClick"])
                ]),
                _createCommentVNode(" Level Filter "),
                _withDirectives(_createElementVNode("select", {
                  "onUpdate:modelValue": $event => ((_ctx.logsFilterLevel) = $event),
                  onChange: $event => (_ctx.logsQuickPreset = 'custom'),
                  class: "bot-logs-select min-w-[104px]"
                }, [
                  _createElementVNode("option", { value: "" }, uiText("全部级别")),
                  _createElementVNode("option", { value: "INFO" }, uiText("信息 (INFO)")),
                  _createElementVNode("option", { value: "WARN" }, uiText("警告 (WARN)")),
                  _createElementVNode("option", { value: "ERROR" }, uiText("报错 (ERROR)")),
                  _createElementVNode("option", { value: "DEBUG" }, uiText("调试 (DEBUG)"))
                ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                  [_vModelSelect, _ctx.logsFilterLevel]
                ]),
                _createCommentVNode(" Module Filter "),
                _withDirectives(_createElementVNode("select", {
                  "onUpdate:modelValue": $event => ((_ctx.logsFilterModule) = $event),
                  onChange: $event => (_ctx.logsQuickPreset = 'custom'),
                  class: "bot-logs-select min-w-[128px]"
                }, [
                  _createElementVNode("option", { value: "" }, uiText("全部模块")),
                  _createElementVNode("option", { value: "onebot" }, uiText("消息收发 (onebot)")),
                  _createElementVNode("option", { value: "ai_agent" }, uiText("智能体 (ai_agent)")),
                  _createElementVNode("option", { value: "llm" }, uiText("大模型 (llm)")),
                  _createElementVNode("option", { value: "dsh" }, "Harness (dsh)"),
                  _createElementVNode("option", { value: "plugins" }, uiText("外置插件 (plugins)")),
                  _createElementVNode("option", { value: "mcp" }, uiText("工具/MCP (mcp)")),
                  _createElementVNode("option", { value: "scheduler" }, uiText("定时任务 (scheduler)")),
                  _createElementVNode("option", { value: "user_profiles" }, uiText("群友画像 (profiles)")),
                  _createElementVNode("option", { value: "providers" }, uiText("供应商 (providers)")),
                  _createElementVNode("option", { value: "http" }, uiText("控制台接口 (http)")),
                  _createElementVNode("option", { value: "session" }, uiText("会话管理 (session)")),
                  _createElementVNode("option", { value: "memory" }, uiText("记忆库 (memory)")),
                  _createElementVNode("option", { value: "system" }, uiText("核心系统 (system)"))
                ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                  [_vModelSelect, _ctx.logsFilterModule]
                ]),
                _createCommentVNode(" Search Filter "),
                _createElementVNode("div", { class: "bot-logs-search relative flex-1 min-w-[160px]" }, [
                  _createElementVNode("i", { class: "lucide-search text-xs text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.logsSearchQuery) = $event),
                    type: "text",
                    placeholder: uiText("搜索群名、昵称、消息正文或报错关键词..."),
                    class: "w-full h-8 pl-8 pr-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs focus:outline-none soft-focus placeholder-slate-400 shadow-2xs"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.logsSearchQuery]
                  ])
                ])
              ])
            ]),
            _createCommentVNode(" Clean Bright Console View "),
            _createElementVNode("div", {
              id: "live-logs-container",
              ref: "logsContainer",
              class: "flex-1 p-4 bg-[#f8fafc] border-y border-slate-200/70 overflow-y-auto font-mono text-[12px] leading-relaxed space-y-1.5 select-text"
            }, [
              (_ctx.filteredLogs.length === 0)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "text-slate-400 text-center py-16"
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-terminal text-3xl mb-2 opacity-40" }),
                    _createElementVNode("p", { class: "text-xs" }, uiText("暂无符合当前筛选条件的日志输出"))
                  ]))
                : _createCommentVNode("v-if", true),
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.filteredLogs, (log) => {
                return (_openBlock(), _createElementBlock("div", {
                  key: log.id,
                  class: _normalizeClass(["py-1.5 px-2.5 rounded-lg transition-colors border-l-2", {
                 'bg-rose-50/60 border-l-rose-500 hover:bg-rose-50': log.level === 'ERROR',
                 'bg-amber-50/40 border-l-amber-400 hover:bg-amber-50/70': log.level === 'WARN',
                 'border-l-transparent hover:bg-white hover:shadow-2xs': log.level !== 'ERROR' && log.level !== 'WARN',
               }])
                }, [
                  _createElementVNode("div", { class: "flex items-start gap-2" }, [
                    _createElementVNode("span", {
                      class: "text-slate-400 select-none text-[11px] font-mono whitespace-nowrap pt-0.5 tabular-nums shrink-0",
                      title: log.datetime
                    }, _toDisplayString(log.time_str), 9 /* TEXT, PROPS */, ["title"]),
                    _createElementVNode("span", {
                      class: _normalizeClass(["px-1.5 py-0.5 rounded-md text-[10px] font-semibold select-none whitespace-nowrap shrink-0", {
                      'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80': log.level === 'INFO',
                      'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80': log.level === 'WARN',
                      'bg-rose-100 text-rose-700 ring-1 ring-rose-300 font-bold': log.level === 'ERROR',
                      'bg-slate-100 text-slate-500': log.level === 'DEBUG',
                    }]),
                      title: log.level
                    }, _toDisplayString(_ctx.logLevelLabel(log.level)), 11 /* TEXT, CLASS, PROPS */, ["title"]),
                    _createElementVNode("span", {
                      class: "px-1.5 py-0.5 rounded bg-brand-50/70 text-brand-700 text-[10.5px] font-medium select-none whitespace-nowrap shrink-0",
                      title: uiText("原始模块: ") + log.module
                    }, _toDisplayString(_ctx.logModuleLabel(log.module)), 9 /* TEXT, PROPS */, ["title"]),
                    _createElementVNode("span", {
                      class: _normalizeClass(["break-words whitespace-pre-wrap pt-0.5 flex-1 font-sans text-[12.5px]", {
                      'text-slate-800': log.level === 'INFO',
                      'text-amber-900 font-medium': log.level === 'WARN',
                      'text-rose-800 font-semibold': log.level === 'ERROR',
                      'text-slate-500 font-mono text-[11.5px]': log.level === 'DEBUG',
                    }])
                    }, _toDisplayString(log.headline || log.message), 3 /* TEXT, CLASS */)
                  ]),
                  (log.detail)
                    ? (_openBlock(), _createElementBlock("pre", {
                        key: 0,
                        class: "mt-2 ml-4 sm:ml-[130px] p-3 rounded-lg bg-slate-900 text-rose-200 text-[11px] leading-relaxed overflow-x-auto whitespace-pre-wrap border border-slate-800"
                      }, _toDisplayString(log.detail), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true)
                ], 2 /* CLASS */))
              }), 128 /* KEYED_FRAGMENT */))
            ], 512 /* NEED_PATCH */),
            _createCommentVNode(" Terminal Footer "),
            _createElementVNode("div", { class: "px-5 py-2.5 bg-slate-50 border-t border-slate-200/80 text-[11px] text-slate-500 flex flex-wrap justify-between items-center gap-2" }, [
              _createElementVNode("div", null, [
                _createTextVNode(uiText("共缓存 ")),
                _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.logs.length), 1 /* TEXT */),
                _createTextVNode(uiText(" 条 · 当前展示 ")),
                _createElementVNode("strong", { class: "font-mono text-slate-700" }, _toDisplayString(_ctx.filteredLogs.length), 1 /* TEXT */),
                _createTextVNode(uiText(" 条 · 落盘文件 ")),
                _createElementVNode("code", { class: "text-[10.5px] bg-slate-200/70 px-1.5 py-0.5 rounded" }, "Cache/logs/bot.log")
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-3 text-slate-400" }, [
                _createElementVNode("span", null, uiText("心跳包已静默降噪"))
              ])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" System Backup & Restore Modal "),
    (_ctx.showBackupModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-xl w-full p-6 space-y-5 border border-indigo-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between pb-3 border-b border-slate-200" }, [
              _createElementVNode("div", { class: "flex items-center space-x-3 text-indigo-600" }, [
                _createElementVNode("span", { class: "p-2 rounded-xl bg-indigo-50 text-indigo-600" }, [
                  _createElementVNode("i", { class: "fa-solid fa-box-archive text-lg" })
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, uiText("关键配置与数据库一键备份 / 迁移")),
                  _createElementVNode("p", { class: "text-xs text-slate-500" }, uiText("全量导出与一键还原 pgvector 记忆、供应商、群友画像与调度任务"))
                ])
              ]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.showBackupModal = false),
                "aria-label": uiText("关闭备份弹窗"),
                class: "text-slate-400 hover:text-slate-600 p-1 shrink-0 cursor-pointer"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-lg" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createCommentVNode(" Export Section "),
            _createElementVNode("div", { class: "p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 space-y-2.5" }, [
              _createElementVNode("div", { class: "flex items-center justify-between gap-2 bot-nowrap" }, [
                _createElementVNode("div", { class: "flex items-center gap-2 text-slate-800 font-bold text-xs min-w-0 truncate" }, [
                  _createElementVNode("i", { class: "fa-solid fa-cloud-arrow-down text-teal-600 shrink-0" }),
                  _createElementVNode("span", { class: "truncate" }, uiText("导出全量备份 (.zip)"))
                ]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.exportBackup,
                  disabled: _ctx.backupLoading,
                  class: "px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-download", { 'animate-spin': _ctx.backupLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.backupLoading ? uiText("打包中...") : uiText("下载备份")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-500 leading-relaxed" }, [
                _createTextVNode(uiText(" 数据包包含：PostgreSQL 向量记忆库 (")),
                _createElementVNode("code", { class: "text-teal-700" }, "agent_memories.json + .sql"),
                _createTextVNode(uiText(")、大模型供应商配置、群友画像、定时调度、会话持久化与聊天历史归档，可用于跨服务器无缝迁移。 "))
              ])
            ]),
            _createCommentVNode(" Import / Restore Section "),
            _createElementVNode("div", { class: "p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-3" }, [
              _createElementVNode("div", { class: "flex items-center space-x-2 text-slate-800 font-bold text-xs" }, [
                _createElementVNode("i", { class: "fa-solid fa-cloud-arrow-up text-indigo-600" }),
                _createElementVNode("span", null, uiText("一键无缝还原全量备份"))
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-600 leading-relaxed" }, [
                _createTextVNode(uiText(" 请选择之前导出的 ")),
                _createElementVNode("code", { class: "px-1 py-0.5 rounded bg-indigo-100/70 text-indigo-800 font-mono" }, ".zip"),
                _createTextVNode(uiText(" 备份文件。系统将自动解析元数据、覆盖还原所有配置、同步 pgvector 向量库并热重载所有后台运行组件。 "))
              ]),
              _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center gap-2" }, [
                _createElementVNode("input", {
                  type: "file",
                  ref: "backupFileInput",
                  accept: ".zip",
                  class: "block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer min-w-0"
                }, null, 512 /* NEED_PATCH */),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.importBackup,
                  disabled: _ctx.restoreLoading,
                  class: "w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer shrink-0"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-arrows-rotate", { 'animate-spin': _ctx.restoreLoading }])
                  }, null, 2 /* CLASS */),
                  _createElementVNode("span", null, _toDisplayString(_ctx.restoreLoading ? uiText("还原中...") : uiText("开始还原")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ]),
              _createElementVNode("div", { class: "text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200/60 flex items-start space-x-1.5" }, [
                _createElementVNode("i", { class: "fa-solid fa-triangle-exclamation mt-0.5 text-amber-500" }),
                _createElementVNode("span", null, uiText("提示：还原操作将覆盖当前系统的配置与数据库记忆，建议在执行还原前先导出当前数据做一份副本。"))
              ])
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-1" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showBackupModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium"
              }, uiText("关闭"), 8 /* PROPS */, ["onClick"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Token Configuration Modal "),
    _createCommentVNode(" Add Memory Modal "),
    (_ctx.showAddMemoryModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 3,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-lg w-full p-6 space-y-4 border border-indigo-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center space-x-3 text-indigo-600" }, [
              _createElementVNode("i", { class: "fa-solid fa-brain text-xl" }),
              _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, uiText("手动注入长期向量记忆"))
            ]),
            _createElementVNode("p", { class: "text-xs text-slate-600 font-medium" }, uiText("注入的内容将自动通过 Ollama bge-m3 生成 1024 维语义向量并保存至 PostgreSQL 库。")),
            _createElementVNode("div", { class: "space-y-3 text-xs" }, [
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("记忆类别 (Role)")),
                _withDirectives(_createElementVNode("select", {
                  "onUpdate:modelValue": $event => ((_ctx.newMemory.role) = $event),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, [
                  _createElementVNode("option", { value: "note" }, uiText("note (主人指正/重要备忘)")),
                  _createElementVNode("option", { value: "user" }, uiText("user (用户发言)")),
                  _createElementVNode("option", { value: "assistant" }, uiText("assistant (星猫回答)")),
                  _createElementVNode("option", { value: "handoff" }, uiText("handoff (交接归档)"))
                ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelSelect, _ctx.newMemory.role]
                ])
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("发言者 (Speaker)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.newMemory.speaker) = $event),
                    type: "text",
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.newMemory.speaker]
                  ])
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("会话作用域 (Scope)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.newMemory.scope) = $event),
                    type: "text",
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.newMemory.scope]
                  ])
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("记忆文本内容 (Text)")),
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.newMemory.text) = $event),
                  rows: "4",
                  placeholder: uiText("例如：主人最喜欢的编程语言是 Python，喜欢吃草莓蛋糕喵~"),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.newMemory.text]
                ])
              ])
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-2" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showAddMemoryModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs"
              }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                onClick: _ctx.saveNewMemory,
                disabled: _ctx.addingMemory,
                class: "px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm"
              }, _toDisplayString(_ctx.addingMemory ? uiText("向量化入库中...") : uiText("立即入库")), 9 /* TEXT, PROPS */, ["onClick", "disabled"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Edit Memory Modal "),
    (_ctx.showEditMemoryModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 4,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-lg w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center space-x-3 text-teal-600" }, [
              _createElementVNode("i", { class: "fa-solid fa-pen-to-square text-xl" }),
              _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, uiText("编辑长期记忆条目 (#") + _toDisplayString(_ctx.editingMemory.id) + ")", 1 /* TEXT */)
            ]),
            _createElementVNode("p", { class: "text-xs text-slate-600 font-medium" }, uiText("修改保存后，将自动调用 Ollama bge-m3 重新计算 1024 维语义向量并就地更新至 PostgreSQL 库。")),
            _createElementVNode("div", { class: "space-y-3 text-xs" }, [
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("记忆类别 (Role)")),
                _withDirectives(_createElementVNode("select", {
                  "onUpdate:modelValue": $event => ((_ctx.editingMemory.role) = $event),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, [
                  _createElementVNode("option", { value: "note" }, uiText("note (主人指正/重要备忘)")),
                  _createElementVNode("option", { value: "user" }, uiText("user (用户发言)")),
                  _createElementVNode("option", { value: "assistant" }, uiText("assistant (哈基米回答)")),
                  _createElementVNode("option", { value: "handoff" }, uiText("handoff (交接归档)"))
                ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelSelect, _ctx.editingMemory.role]
                ])
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("发言者 (Speaker)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.editingMemory.speaker) = $event),
                    type: "text",
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.editingMemory.speaker]
                  ])
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("会话作用域 (Scope)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.editingMemory.scope) = $event),
                    type: "text",
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.editingMemory.scope]
                  ])
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("记忆文本内容 (Text)")),
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.editingMemory.text) = $event),
                  rows: "5",
                  placeholder: uiText("记忆文本内容..."),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.editingMemory.text]
                ])
              ])
            ]),
            _createElementVNode("div", { class: "bot-modal-foot flex items-center justify-end gap-2 pt-2" }, [
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.showEditMemoryModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
              }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.saveEditMemory,
                disabled: _ctx.updatingMemory,
                class: "px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm cursor-pointer"
              }, _toDisplayString(_ctx.updatingMemory ? uiText("更新中...") : uiText("保存修改")), 9 /* TEXT, PROPS */, ["onClick", "disabled"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Infrastructure Settings Modal (PostgreSQL & Ollama IP / Port / User / Password) "),
    (_ctx.showInfraModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 5,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-lg w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between" }, [
              _createElementVNode("div", {
                class: _normalizeClass(["flex items-center space-x-3", _ctx.infraModalTarget === 'postgres' ? 'text-sky-600' : 'text-amber-600'])
              }, [
                _createElementVNode("i", {
                  class: _normalizeClass(["text-xl", _ctx.infraModalTarget === 'postgres' ? 'fa-solid fa-database' : 'fa-solid fa-brain'])
                }, null, 2 /* CLASS */),
                _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, _toDisplayString(_ctx.infraModalTarget === 'postgres' ? uiText("配置 PostgreSQL 数据库连接") : uiText("配置 Ollama 嵌入服务连接")), 1 /* TEXT */)
              ], 2 /* CLASS */),
              _createElementVNode("button", {
                onClick: $event => (_ctx.showInfraModal = false),
                class: "text-slate-400 hover:text-slate-700 cursor-pointer"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-lg" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createCommentVNode(" PostgreSQL Form "),
            (_ctx.infraModalTarget === 'postgres')
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "space-y-3 text-xs"
                }, [
                  _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" }, [
                    _createElementVNode("div", { class: "sm:col-span-2" }, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("服务器 IP / 主机名")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.host) = $event),
                        type: "text",
                        placeholder: uiText("127.0.0.1 或 远程域名"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.postgres.host]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("端口 (Port)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.port) = $event),
                        type: "number",
                        placeholder: "5432",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [
                          _vModelText,
                          _ctx.infraModalForm.postgres.port,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("用户名 (User)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.user) = $event),
                        type: "text",
                        placeholder: "postgres",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.postgres.user]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("密码 (Password)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.password) = $event),
                        type: "password",
                        placeholder: uiText("本地无需密码可留空"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.postgres.password]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("数据库名 (Database)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.database) = $event),
                        type: "text",
                        placeholder: "postgres",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.postgres.database]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("向量数据表名 (Table)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.table) = $event),
                        type: "text",
                        placeholder: "agent_memories",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.postgres.table]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", { class: "pt-1" }, [
                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                      _withDirectives(_createElementVNode("input", {
                        type: "checkbox",
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.postgres.auto_start) = $event),
                        class: "rounded accent-sky-600"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelCheckbox, _ctx.infraModalForm.postgres.auto_start]
                      ]),
                      _createElementVNode("span", { class: "text-slate-600" }, uiText("本地启动时自动守护拉起 PostgreSQL 进程 (远程服务请取消勾选)"))
                    ])
                  ])
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Ollama Form "),
            (_ctx.infraModalTarget === 'ollama')
              ? (_openBlock(), _createElementBlock("div", {
                  key: 1,
                  class: "space-y-3 text-xs"
                }, [
                  _createElementVNode("div", { class: "grid grid-cols-3 gap-3" }, [
                    _createElementVNode("div", { class: "col-span-2" }, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("服务 IP / 主机名")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.host) = $event),
                        onInput: _ctx.updateOllamaModalBaseUrl,
                        type: "text",
                        placeholder: uiText("127.0.0.1 或 容器内部地址"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                        [_vModelText, _ctx.infraModalForm.ollama.host]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("端口 (Port)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.port) = $event),
                        onInput: _ctx.updateOllamaModalBaseUrl,
                        type: "number",
                        placeholder: "11434",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onInput"]), [
                        [
                          _vModelText,
                          _ctx.infraModalForm.ollama.port,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("鉴权账号 (User, 可选)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.user) = $event),
                        type: "text",
                        placeholder: uiText("如配置了 Basic Auth 代理则填写"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.ollama.user]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("鉴权密码 / Token (可选)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.password) = $event),
                        type: "password",
                        placeholder: uiText("无密码可留空"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.ollama.password]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", null, [
                    _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("完整 Base URL (自动同步)")),
                    _withDirectives(_createElementVNode("input", {
                      "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.base_url) = $event),
                      type: "text",
                      placeholder: "http://127.0.0.1:11434",
                      class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                      [_vModelText, _ctx.infraModalForm.ollama.base_url]
                    ])
                  ]),
                  _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("嵌入模型 (Model)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.model) = $event),
                        type: "text",
                        placeholder: "bge-m3",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.infraModalForm.ollama.model]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("向量维度 (Dimension)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.dimension) = $event),
                        type: "number",
                        placeholder: "1024",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs focus:bg-white focus:outline-none"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [
                          _vModelText,
                          _ctx.infraModalForm.ollama.dimension,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ])
                  ]),
                  _createElementVNode("div", { class: "pt-1" }, [
                    _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                      _withDirectives(_createElementVNode("input", {
                        type: "checkbox",
                        "onUpdate:modelValue": $event => ((_ctx.infraModalForm.ollama.auto_start) = $event),
                        class: "rounded accent-amber-600"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelCheckbox, _ctx.infraModalForm.ollama.auto_start]
                      ]),
                      _createElementVNode("span", { class: "text-slate-600" }, uiText("本地启动时自动守护拉起 Ollama (容器或合并部署请勾选或按需配置)"))
                    ])
                  ])
                ]))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Test Result Banner "),
            (_ctx.infraTestResult)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 2,
                  class: _normalizeClass(["p-3 rounded-xl text-xs flex items-center justify-between transition-all", _ctx.infraTestResult.code === 200 ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'])
                }, [
                  _createElementVNode("div", { class: "flex items-center space-x-2 truncate" }, [
                    _createElementVNode("i", {
                      class: _normalizeClass(["fa-solid", _ctx.infraTestResult.code === 200 ? 'fa-circle-check text-emerald-600' : 'fa-circle-xmark text-rose-600'])
                    }, null, 2 /* CLASS */),
                    _createElementVNode("span", { class: "font-medium truncate" }, _toDisplayString(_ctx.infraTestResult.message), 1 /* TEXT */)
                  ]),
                  (_ctx.infraTestResult.latency_ms !== null)
                    ? (_openBlock(), _createElementBlock("span", {
                        key: 0,
                        class: "font-mono font-bold text-[11px] shrink-0 ml-2"
                      }, _toDisplayString(_ctx.infraTestResult.latency_ms) + " ms ", 1 /* TEXT */))
                    : _createCommentVNode("v-if", true)
                ], 2 /* CLASS */))
              : _createCommentVNode("v-if", true),
            _createCommentVNode(" Actions "),
            _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2" }, [
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.testInfraConnection,
                disabled: _ctx.infraTesting,
                class: "w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition cursor-pointer"
              }, [
                (_ctx.infraTesting)
                  ? (_openBlock(), _createElementBlock("i", {
                      key: 0,
                      class: "fa-solid fa-circle-notch fa-spin text-xs"
                    }))
                  : (_openBlock(), _createElementBlock("i", {
                      key: 1,
                      class: "fa-solid fa-satellite-dish text-xs"
                    })),
                _createElementVNode("span", null, _toDisplayString(_ctx.infraTesting ? uiText("探测中...") : uiText("测试连通性")), 1 /* TEXT */)
              ], 8 /* PROPS */, ["onClick", "disabled"]),
              _createElementVNode("div", { class: "bot-modal-foot flex items-center gap-2" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showInfraModal = false),
                  class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
                }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.saveInfraConfig,
                  disabled: _ctx.infraSaving,
                  class: _normalizeClass(["px-5 py-2 rounded-xl text-white text-xs font-bold shadow-sm transition cursor-pointer", _ctx.infraModalTarget === 'postgres' ? 'bg-sky-600 hover:bg-sky-500' : 'bg-amber-600 hover:bg-amber-500'])
                }, [
                  (_ctx.infraSaving)
                    ? (_openBlock(), _createElementBlock("span", { key: 0 }, uiText("保存中...")))
                    : (_openBlock(), _createElementBlock("span", { key: 1 }, uiText("保存应用")))
                ], 10 /* CLASS, PROPS */, ["onClick", "disabled"])
              ])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Create/Edit Task Modal "),
    (_ctx.showTaskModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 6,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-lg w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2" }, [
              _createElementVNode("div", { class: "flex items-center space-x-2 text-teal-600 min-w-0" }, [
                _createElementVNode("i", { class: "fa-solid fa-clock text-base shrink-0" }),
                _createElementVNode("h3", { class: "text-sm sm:text-base font-bold text-slate-800 truncate" }, _toDisplayString(_ctx.editingTask?.id ? uiText("任务详情与编辑") : uiText("新建定时任务")), 1 /* TEXT */)
              ]),
              (_ctx.editingTask?.id)
                ? (_openBlock(), _createElementBlock("span", {
                    key: 0,
                    class: _normalizeClass(["bot-task-chip shrink-0", _ctx.editingTask.enabled ? 'is-green' : ''])
                  }, _toDisplayString(_ctx.editingTask.enabled ? '已启用' : '已停用'), 3 /* TEXT, CLASS */))
                : _createCommentVNode("v-if", true)
            ]),
            (_ctx.editingTask?.id)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "bot-task-detail-strip"
                }, [
                  _createElementVNode("div", null, "ID: " + _toDisplayString(_ctx.editingTask.id), 1 /* TEXT */),
                  _createElementVNode("div", null, "动作: " + _toDisplayString(_ctx.getActionLabel(_ctx.editingTask.action_type)), 1 /* TEXT */),
                  _createElementVNode("div", null, "下次: " + _toDisplayString(_ctx.editingTask.enabled && _ctx.editingTask.next_run ? _ctx.formatTime(_ctx.editingTask.next_run) : '停用'), 1 /* TEXT */),
                  _createElementVNode("div", null, "上次: " + _toDisplayString(_ctx.editingTask.last_run ? `${_ctx.formatTime(_ctx.editingTask.last_run)} (${_ctx.taskStatusLabel(_ctx.editingTask.last_status)})` : '未执行'), 1 /* TEXT */),
                  (_ctx.editingTask.last_error)
                    ? (_openBlock(), _createElementBlock("div", {
                        key: 0,
                        class: "text-rose-600 col-span-full break-all"
                      }, "错误: " + _toDisplayString(_ctx.editingTask.last_error), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true)
                ]))
              : _createCommentVNode("v-if", true),
            _createElementVNode("div", { class: "space-y-3 text-xs" }, [
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("任务名称")),
                _withDirectives(_createElementVNode("input", {
                  "onUpdate:modelValue": $event => ((_ctx.taskForm.name) = $event),
                  type: "text",
                  placeholder: uiText("例如：早安问候 (每日08:30)"),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.taskForm.name]
                ])
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("调度类型")),
                  _withDirectives(_createElementVNode("select", {
                    "onUpdate:modelValue": $event => ((_ctx.taskForm.schedule_type) = $event),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, [
                    _createElementVNode("option", { value: "once" }, uiText("一次性提醒 (once)")),
                    _createElementVNode("option", { value: "daily" }, uiText("每日固定时间 (daily)")),
                    _createElementVNode("option", { value: "interval" }, uiText("固定时间间隔 (interval)"))
                  ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelSelect, _ctx.taskForm.schedule_type]
                  ])
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, _toDisplayString(_ctx.taskForm.schedule_type === 'daily' ? uiText("执行时间 (HH:MM)") : (_ctx.taskForm.schedule_type === 'once' ? uiText("延时秒数 / 时间 (如 600 或 08:30)") : uiText("间隔秒数 (秒)"))), 1 /* TEXT */),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.taskForm.schedule_value) = $event),
                    type: "text",
                    placeholder: _ctx.taskForm.schedule_type === 'daily' ? '08:30' : (_ctx.taskForm.schedule_type === 'once' ? uiText("600 或 2026-12-01 08:00") : '3600'),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue", "placeholder"]), [
                    [_vModelText, _ctx.taskForm.schedule_value]
                  ])
                ])
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("动作类型")),
                  _withDirectives(_createElementVNode("select", {
                    "onUpdate:modelValue": $event => ((_ctx.taskForm.action_type) = $event),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, [
                    _createElementVNode("option", { value: "ai_group_msg" }, uiText("AI 自主生成群消息 (ai_group_msg)")),
                    _createElementVNode("option", { value: "ai_private_msg" }, uiText("AI 自主生成私聊消息 (ai_private_msg)")),
                    _createElementVNode("option", { value: "send_group_msg" }, uiText("固定群文本消息 (send_group_msg)")),
                    _createElementVNode("option", { value: "send_private_msg" }, uiText("固定私聊文本消息 (send_private_msg)")),
                    _createElementVNode("option", { value: "auto_handoff" }, uiText("自动交接文档归档 (auto_handoff)"))
                  ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelSelect, _ctx.taskForm.action_type]
                  ])
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("目标群号 / QQ号")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.taskForm.target_id) = $event),
                    type: "number",
                    placeholder: "784796974",
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [
                      _vModelText,
                      _ctx.taskForm.target_id,
                      void 0,
                      { number: true }
                    ]
                  ])
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("消息内容 / AI 触发提示词")),
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.taskForm.content) = $event),
                  rows: "3",
                  placeholder: uiText("例如：现在是上午8点半，向群里发一句元气满满的早安问候喵！"),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.taskForm.content]
                ])
              ])
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-2" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showTaskModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs"
              }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                onClick: _ctx.saveTask,
                class: "px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm"
              }, uiText(" 保存任务 "), 8 /* PROPS */, ["onClick"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Record Detail Modal "),
    (_ctx.selectedRecordDetail)
      ? (_openBlock(), _createElementBlock("div", {
          key: 99,
          onClick: _withModifiers(_ctx.closeRecordDetail, ["self"]),
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-md w-full p-4 space-y-2.5 shadow-2xl border border-slate-200" }, [
            _createElementVNode("div", { class: "flex items-center justify-between gap-2" }, [
              _createElementVNode("span", { class: "text-[11px] font-semibold text-brand-600" }, _toDisplayString(_ctx.selectedRecordDetail.type), 1 /* TEXT */),
              _createElementVNode("button", {
                type: "button",
                onClick: _ctx.closeRecordDetail,
                "aria-label": "关闭",
                class: "bot-icon-btn text-slate-500 bg-slate-100 border-slate-200"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-xs" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createElementVNode("h3", { class: "text-sm font-bold text-slate-800 break-words" }, _toDisplayString(_ctx.selectedRecordDetail.title), 1 /* TEXT */),
            (_ctx.selectedRecordDetail.time || _ctx.selectedRecordDetail.extra)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "text-[11px] font-mono text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5"
                }, [
                  (_ctx.selectedRecordDetail.time) ? (_openBlock(), _createElementBlock("span", { key: 0 }, _toDisplayString(_ctx.selectedRecordDetail.time), 1 /* TEXT */)) : _createCommentVNode("v-if", true),
                  (_ctx.selectedRecordDetail.extra) ? (_openBlock(), _createElementBlock("span", { key: 1 }, _toDisplayString(_ctx.selectedRecordDetail.extra), 1 /* TEXT */)) : _createCommentVNode("v-if", true)
                ]))
              : _createCommentVNode("v-if", true),
            _createElementVNode("div", { class: "p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap break-words max-h-60 overflow-y-auto" }, _toDisplayString(_ctx.selectedRecordDetail.content), 1 /* TEXT */)
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" MCP Server Add/Edit Modal "),
    (_ctx.showMcpServerModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 7,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-xl w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between" }, [
              _createElementVNode("div", { class: "flex items-center space-x-3 text-teal-600" }, [
                _createElementVNode("i", { class: "fa-solid fa-network-wired text-xl" }),
                _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, _toDisplayString(_ctx.editingMcpServer ? uiText("编辑 MCP 服务") : uiText("新建 MCP 服务")), 1 /* TEXT */)
              ]),
              _createElementVNode("button", {
                onClick: $event => (_ctx.showMcpServerModal = false),
                class: "text-slate-500 hover:text-slate-800"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-lg" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createElementVNode("p", { class: "text-xs text-slate-500" }, uiText(" 通过标准 Model Context Protocol (MCP) 接入外部工具生态，支持 Stdio 本地子进程与 HTTP/SSE 远程服务。 ")),
            _createCommentVNode(" Presets quick buttons if creating new "),
            (!_ctx.editingMcpServer)
              ? (_openBlock(), _createElementBlock("div", {
                  key: 0,
                  class: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2"
                }, [
                  _createElementVNode("div", { class: "text-[11px] font-semibold text-slate-500 flex items-center space-x-1" }, [
                    _createElementVNode("i", { class: "fa-solid fa-wand-magic-sparkles text-teal-600" }),
                    _createElementVNode("span", null, uiText("快速填充模板 (Presets)"))
                  ]),
                  _createElementVNode("div", { class: "flex flex-wrap gap-2 text-xs" }, [
                    _createElementVNode("button", {
                      onClick: $event => (_ctx.applyMcpPreset('builtin')),
                      class: "px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-teal-50 text-slate-700 hover:text-teal-800 transition cursor-pointer"
                    }, uiText(" 内置通用工具服务 (时间/计算/状态) "), 8 /* PROPS */, ["onClick"]),
                    _createElementVNode("button", {
                      onClick: $event => (_ctx.applyMcpPreset('sqlite')),
                      class: "px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-teal-50 text-slate-700 hover:text-teal-800 transition cursor-pointer"
                    }, uiText(" SQLite 数据库 MCP "), 8 /* PROPS */, ["onClick"]),
                    _createElementVNode("button", {
                      onClick: $event => (_ctx.applyMcpPreset('fetch')),
                      class: "px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-teal-50 text-slate-700 hover:text-teal-800 transition cursor-pointer"
                    }, uiText(" Web Fetch 网页爬虫 MCP "), 8 /* PROPS */, ["onClick"])
                  ])
                ]))
              : _createCommentVNode("v-if", true),
            _createElementVNode("div", { class: "space-y-3 text-xs max-h-[60vh] overflow-y-auto pr-1" }, [
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("服务标识 (ID，唯一)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.id) = $event),
                    disabled: !!_ctx.editingMcpServer,
                    type: "text",
                    placeholder: uiText("例如: builtin_time_calc"),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white disabled:opacity-60"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
                    [_vModelText, _ctx.mcpServerForm.id]
                  ])
                ]),
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("显示名称 (Name)")),
                  _withDirectives(_createElementVNode("input", {
                    "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.name) = $event),
                    type: "text",
                    placeholder: uiText("例如: 实用工具套件"),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelText, _ctx.mcpServerForm.name]
                  ])
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("服务描述 (Description)")),
                _withDirectives(_createElementVNode("input", {
                  "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.description) = $event),
                  type: "text",
                  placeholder: uiText("简要说明此 MCP 服务提供的能力"),
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.mcpServerForm.description]
                ])
              ]),
              _createElementVNode("div", { class: "grid grid-cols-2 gap-3" }, [
                _createElementVNode("div", null, [
                  _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("通讯传输协议 (Transport Type)")),
                  _withDirectives(_createElementVNode("select", {
                    "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.type) = $event),
                    class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none soft-focus focus:bg-white"
                  }, [
                    _createElementVNode("option", { value: "stdio" }, uiText("Stdio (子进程管道标准输入输出)")),
                    _createElementVNode("option", { value: "http" }, uiText("HTTP / SSE (远程 JSON-RPC 端点)"))
                  ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                    [_vModelSelect, _ctx.mcpServerForm.type]
                  ])
                ]),
                _createElementVNode("div", { class: "flex items-center pt-5" }, [
                  _createElementVNode("label", { class: "flex items-center space-x-2 text-slate-700 cursor-pointer" }, [
                    _withDirectives(_createElementVNode("input", {
                      "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.enabled) = $event),
                      type: "checkbox",
                      class: "rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                      [_vModelCheckbox, _ctx.mcpServerForm.enabled]
                    ]),
                    _createElementVNode("span", { class: "font-medium" }, uiText("创建后立即启用挂载"))
                  ])
                ])
              ]),
              _createCommentVNode(" Stdio Fields "),
              (_ctx.mcpServerForm.type === 'stdio')
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-3 pt-1 border-t border-slate-100"
                  }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("执行命令 (Command)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.command) = $event),
                        type: "text",
                        placeholder: uiText("例如: python 或 npx 或 uv"),
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.mcpServerForm.command]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("启动参数列表 (Args，每行一个参数)")),
                      _withDirectives(_createElementVNode("textarea", {
                        "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.argsText) = $event),
                        rows: "3",
                        placeholder: "gemini_qq_bot/tools/mcp/builtin_server.py",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.mcpServerForm.argsText]
                      ])
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("额外环境变量 (Env JSON，可选)")),
                      _withDirectives(_createElementVNode("textarea", {
                        "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.envJson) = $event),
                        rows: "2",
                        placeholder: "{\"PYTHONIOENCODING\": \"utf-8\"}",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.mcpServerForm.envJson]
                      ])
                    ])
                  ]))
                : _createCommentVNode("v-if", true),
              _createCommentVNode(" HTTP Fields "),
              (_ctx.mcpServerForm.type === 'http')
                ? (_openBlock(), _createElementBlock("div", {
                    key: 1,
                    class: "space-y-3 pt-1 border-t border-slate-100"
                  }, [
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("服务远程 URL (Endpoint)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.mcpServerForm.url) = $event),
                        type: "text",
                        placeholder: "http://127.0.0.1:8000/mcp",
                        class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.mcpServerForm.url]
                      ])
                    ])
                  ]))
                : _createCommentVNode("v-if", true)
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-3 border-t border-slate-100" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showMcpServerModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
              }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                onClick: _ctx.saveMcpServer,
                disabled: _ctx.savingMcpServer,
                class: "px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm shadow-teal-600/20 transition cursor-pointer"
              }, _toDisplayString(_ctx.savingMcpServer ? uiText("保存中...") : uiText("保存并连接")), 9 /* TEXT, PROPS */, ["onClick", "disabled"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Tool Debugging & Test Modal "),
    (_ctx.showToolTestModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 8,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-xl w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between" }, [
              _createElementVNode("div", { class: "flex items-center space-x-3 text-teal-600" }, [
                _createElementVNode("i", { class: "fa-solid fa-terminal text-xl" }),
                _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, uiText("工具在线试运行与调试 (Tool Sandbox)"))
              ]),
              _createElementVNode("button", {
                onClick: $event => (_ctx.showToolTestModal = false),
                class: "text-slate-500 hover:text-slate-800"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-lg" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createElementVNode("p", { class: "text-xs text-slate-500" }, uiText(" 直接调用原生内置工具或任意 MCP 服务的工具，模拟 AI BOT 在实际对话中的工具触发与执行反馈。 ")),
            _createElementVNode("div", { class: "space-y-3 text-xs" }, [
              _createElementVNode("div", null, [
                _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("选择目标工具 (Target Tool)")),
                _withDirectives(_createElementVNode("select", {
                  "onUpdate:modelValue": $event => ((_ctx.currentSelectedTool) = $event),
                  onChange: _ctx.onToolSelectChange,
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                }, [
                  _createElementVNode("optgroup", { label: uiText("MCP 服务工具 (Model Context Protocol)") }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.allMcpTools, (t) => {
                      return (_openBlock(), _createElementBlock("option", {
                        key: 'mcp:' + t.server_id + ':' + t.name,
                        value: 'mcp:' + t.server_id + ':' + t.name
                      }, " [MCP - " + _toDisplayString(t.server_name) + "] " + _toDisplayString(t.name) + " - " + _toDisplayString(t.description), 9 /* TEXT, PROPS */, ["value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]),
                  _createElementVNode("optgroup", { label: uiText("原生内置工具 (Native Tools)") }, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.nativeTools, (t) => {
                      return (_openBlock(), _createElementBlock("option", {
                        key: 'native:' + t.name,
                        value: 'native:' + t.name
                      }, uiText(" [原生] ") + _toDisplayString(t.name) + " - " + _toDisplayString(t.description), 9 /* TEXT, PROPS */, ["value"]))
                    }), 128 /* KEYED_FRAGMENT */))
                  ])
                ], 40 /* PROPS, NEED_HYDRATION */, ["onUpdate:modelValue", "onChange"]), [
                  [_vModelSelect, _ctx.currentSelectedTool]
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("div", { class: "flex items-center justify-between mb-1" }, [
                  _createElementVNode("label", { class: "block text-slate-600 font-medium" }, uiText("调用入参 (JSON Arguments)")),
                  _createElementVNode("button", {
                    onClick: _ctx.fillDefaultArgs,
                    class: "text-[10px] text-teal-600 hover:text-teal-800 cursor-pointer"
                  }, uiText("填充样例参数"), 8 /* PROPS */, ["onClick"])
                ]),
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.toolTestForm.arguments_json) = $event),
                  rows: "4",
                  placeholder: "{}",
                  class: "w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus focus:bg-white"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.toolTestForm.arguments_json]
                ])
              ]),
              (_ctx.toolTestResult !== null)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "space-y-1"
                  }, [
                    _createElementVNode("div", { class: "flex items-center justify-between" }, [
                      _createElementVNode("label", { class: "block text-slate-600 font-medium" }, uiText("执行输出结果 (Execution Result)")),
                      _createElementVNode("span", { class: "text-[11px] font-mono text-slate-600 font-medium" }, uiText("耗时: ") + _toDisplayString(_ctx.toolTestDuration) + "ms", 1 /* TEXT */)
                    ]),
                    _createElementVNode("pre", { class: "w-full p-3 rounded-xl bg-slate-900 text-teal-300 font-mono text-xs overflow-x-auto max-h-48 whitespace-pre-wrap select-all" }, _toDisplayString(typeof _ctx.toolTestResult === 'object' ? JSON.stringify(_ctx.toolTestResult, null, 2) : _ctx.toolTestResult), 1 /* TEXT */)
                  ]))
                : _createCommentVNode("v-if", true)
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-3 border-t border-slate-100" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showToolTestModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
              }, uiText("关闭"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                onClick: _ctx.runToolTest,
                disabled: _ctx.toolTesting,
                class: "px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm shadow-teal-600/20 transition flex items-center space-x-1.5 cursor-pointer"
              }, [
                _createElementVNode("i", {
                  class: _normalizeClass(["fa-solid fa-play text-[10px]", { 'fa-spin': _ctx.toolTesting }])
                }, null, 2 /* CLASS */),
                _createElementVNode("span", null, _toDisplayString(_ctx.toolTesting ? uiText("正在调用执行...") : uiText("发起试运行")), 1 /* TEXT */)
              ], 8 /* PROPS */, ["onClick", "disabled"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Context Inspector Modal (会话短程上下文检查器) "),
    (_ctx.showContextModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 9,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-2xl w-full p-6 space-y-4 border border-teal-200 shadow-2xl flex flex-col max-h-[88vh]" }, [
            _createCommentVNode(" Header "),
            _createElementVNode("div", { class: "flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 bot-nowrap" }, [
              _createElementVNode("div", { class: "flex items-center gap-2 min-w-0 flex-1 bot-nowrap" }, [
                _createElementVNode("div", { class: "w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center text-sm shrink-0" }, [
                  _createElementVNode("i", { class: "fa-solid fa-comments" })
                ]),
                _createElementVNode("div", { class: "min-w-0 flex-1" }, [
                  _createElementVNode("div", { class: "flex items-center gap-1.5 min-w-0 bot-nowrap" }, [
                    _createElementVNode("h3", { class: "text-sm sm:text-base font-bold text-slate-800 truncate" }, _toDisplayString(_ctx.activeContext.target_name || uiText("会话上下文")), 1 /* TEXT */)
                  ]),
                  _createElementVNode("p", { class: "text-[11px] font-mono text-slate-500 truncate" }, _toDisplayString(_ctx.activeContext.scope), 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center gap-1.5 shrink-0 bot-nowrap" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.refreshContextTurns,
                  title: uiText("刷新最新上下文"),
                  "aria-label": uiText("刷新最新上下文"),
                  class: "w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition cursor-pointer"
                }, [
                  _createElementVNode("i", {
                    class: _normalizeClass(["fa-solid fa-arrows-rotate text-xs", { 'fa-spin': _ctx.activeContext.loading }])
                  }, null, 2 /* CLASS */)
                ], 8 /* PROPS */, ["onClick"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showContextModal = false),
                  "aria-label": uiText("关闭上下文检查器"),
                  class: "w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-xmark text-base" })
                ], 8 /* PROPS */, ["onClick"])
              ])
            ]),
            _createCommentVNode(" Mode Switcher Tabs: Prompt vs History "),
            _createElementVNode("div", { class: "grid grid-cols-2 gap-1 bg-slate-100/80 p-1 rounded-xl text-xs" }, [
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.switchContextMode('prompt')),
                class: _normalizeClass([_ctx.activeContext.mode === 'prompt' ? 'bg-white text-teal-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900 font-medium', "py-1.5 px-2 rounded-lg transition text-center cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"])
              }, [
                _createElementVNode("i", { class: "fa-solid fa-bolt-lightning text-[11px] text-teal-600 shrink-0" }),
                _createElementVNode("span", { class: "truncate" }, uiText("Prompt (") + _toDisplayString(_ctx.activeContext.mode === 'prompt' ? _ctx.activeContext.turns.length : (_ctx.activeContext.prompt_count || 0)) + ")", 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"]),
              _createElementVNode("button", {
                type: "button",
                onClick: $event => (_ctx.switchContextMode('history')),
                class: _normalizeClass([_ctx.activeContext.mode === 'history' ? 'bg-white text-indigo-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900 font-medium', "py-1.5 px-2 rounded-lg transition text-center cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"])
              }, [
                _createElementVNode("i", { class: "fa-solid fa-box-archive text-[11px] text-indigo-600 shrink-0" }),
                _createElementVNode("span", { class: "truncate" }, uiText("历史 (") + _toDisplayString(_ctx.activeContext.total_messages || _ctx.activeContext.turns.length) + ")", 1 /* TEXT */)
              ], 10 /* CLASS, PROPS */, ["onClick"])
            ]),
            _createCommentVNode(" Session Token & Context Metrics Summary Banner "),
            _createElementVNode("div", { class: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs" }, [
              _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                _createElementVNode("span", { class: "text-amber-800 font-semibold flex items-center space-x-1" }, [
                  _createElementVNode("i", { class: "fa-solid fa-coins text-amber-600" }),
                  _createElementVNode("span", null, uiText("会话累计消耗:"))
                ]),
                _createElementVNode("span", { class: "font-mono font-bold text-slate-800" }, _toDisplayString(((_ctx.activeContext.token_usage && _ctx.activeContext.token_usage.total_tokens) || 0).toLocaleString()), 1 /* TEXT */),
                _createElementVNode("span", { class: "text-[11px] text-slate-500 font-mono" }, [
                  _createTextVNode(" (P: " + _toDisplayString(((_ctx.activeContext.token_usage && _ctx.activeContext.token_usage.prompt_tokens) || 0).toLocaleString()) + " / C: " + _toDisplayString(((_ctx.activeContext.token_usage && _ctx.activeContext.token_usage.completion_tokens) || 0).toLocaleString()) + " ", 1 /* TEXT */),
                  (_ctx.activeContext.token_usage && _ctx.activeContext.token_usage.cached_tokens > 0)
                    ? (_openBlock(), _createElementBlock("span", {
                        key: 0,
                        class: "text-teal-700 font-semibold"
                      }, "· ⚡" + _toDisplayString(_ctx.activeContext.token_usage.cached_tokens.toLocaleString()), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true),
                  _createTextVNode(") ")
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-1.5 font-mono" }, [
                _createElementVNode("span", {
                  class: _normalizeClass(["px-2 py-0.5 rounded-md text-[11px] font-medium", _ctx.activeContext.mode === 'prompt' ? 'bg-amber-100/90 text-amber-900 border border-amber-200' : 'bg-indigo-100/90 text-indigo-900 border border-indigo-200'])
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-bolt text-[10px] mr-1" }),
                  _createTextVNode(" " + _toDisplayString(_ctx.activeContext.mode === 'prompt' ? uiText("当前 Prompt 占用") : uiText("已展示轮次预估")) + ": ~" + _toDisplayString((_ctx.activeContext.prompt_tokens_est || 0).toLocaleString()) + " tokens ", 1 /* TEXT */)
                ], 2 /* CLASS */)
              ])
            ]),
            _createCommentVNode(" Turns List (Chat Bubbles) "),
            _createElementVNode("div", { class: "flex-1 overflow-y-auto space-y-3 pr-1 text-xs min-h-[200px]" }, [
              (_ctx.activeContext.loading && _ctx.activeContext.turns.length === 0)
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "text-center py-10 text-slate-500 font-medium"
                  }, [
                    _createElementVNode("i", { class: "fa-solid fa-spinner fa-spin text-2xl mb-2" }),
                    _createElementVNode("p", null, uiText("正在读取会话消息记录..."))
                  ]))
                : (_ctx.activeContext.turns.length === 0)
                  ? (_openBlock(), _createElementBlock("div", {
                      key: 'empty_' + _ctx.activeContext.mode,
                      class: "text-center py-12 text-slate-500 font-medium"
                    }, [
                      _createElementVNode("i", { class: "fa-regular fa-comment-dots text-3xl mb-2 opacity-50" }),
                      _createElementVNode("p", null, _toDisplayString(_ctx.activeContext.mode === 'prompt' ? uiText("该会话当前无短程上下文消息。可切换至【长期全量历史存档】查看历史记录。") : uiText("暂无历史记录存档。")), 1 /* TEXT */)
                    ]))
                  : _createCommentVNode("v-if", true),
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.activeContext.turns, (turn, idx) => {
                return (_openBlock(), _createElementBlock("div", {
                  key: idx,
                  class: _normalizeClass(["p-3 rounded-xl border transition group relative", turn.role === 'assistant' ? 'bg-teal-50/50 border-teal-200/80 sm:ml-4' : 'bg-white border-slate-200/80 sm:mr-4'])
                }, [
                  _createCommentVNode(" Turn Meta Header "),
                  _createElementVNode("div", { class: "flex items-center justify-between mb-1.5" }, [
                    _createElementVNode("div", { class: "flex items-center space-x-1.5" }, [
                      _createElementVNode("span", {
                        class: _normalizeClass(["text-[10px] px-1.5 py-0.5 rounded font-bold uppercase", turn.role === 'assistant' ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700'])
                      }, _toDisplayString(turn.role === 'assistant' ? uiText("BOT 回复") : uiText("用户发言")), 3 /* TEXT, CLASS */),
                      _createElementVNode("span", { class: "font-bold text-slate-800 text-xs" }, _toDisplayString(turn.speaker), 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-[11px] font-mono text-slate-600 font-medium" }, "#" + _toDisplayString(turn.index + 1), 1 /* TEXT */)
                    ]),
                    _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                      _createElementVNode("span", { class: "text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-600 font-medium" }, " ~" + _toDisplayString(turn.tokens_est || Math.ceil((turn.text || '').length / 2) + 4) + " tokens ", 1 /* TEXT */),
                      _createElementVNode("span", { class: "text-[11px] font-mono text-slate-600 font-medium" }, _toDisplayString(turn.time_str), 1 /* TEXT */),
                      _createCommentVNode(" Delete Single Turn (only in prompt mode) "),
                      (_ctx.activeContext.mode === 'prompt')
                        ? (_openBlock(), _createElementBlock("button", {
                            key: 0,
                            onClick: $event => (_ctx.deleteTurn(turn.index)),
                            title: uiText("从上下文删除此条消息"),
                            class: "text-slate-500 hover:text-rose-600 transition text-[11px] p-0.5 cursor-pointer"
                          }, [
                            _createElementVNode("i", { class: "fa-solid fa-trash-can" })
                          ], 8 /* PROPS */, ["onClick"]))
                        : _createCommentVNode("v-if", true)
                    ])
                  ]),
                  _createCommentVNode(" Turn Content "),
                  _createElementVNode("div", { class: "text-slate-800 leading-relaxed whitespace-pre-wrap select-text break-words" }, _toDisplayString(turn.text), 1 /* TEXT */)
                ], 2 /* CLASS */))
              }), 128 /* KEYED_FRAGMENT */))
            ]),
            _createCommentVNode(" Footer "),
            _createElementVNode("div", { class: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs" }, [
              _createElementVNode("span", { class: "text-slate-500 font-mono bot-mobile-hide" }, _toDisplayString(_ctx.activeContext.mode === 'prompt' ? uiText("短程 Prompt") : uiText("历史归档")) + uiText(" · 共 ") + _toDisplayString(_ctx.activeContext.turns.length) + uiText(" 条"), 1 /* TEXT */),
              _createElementVNode("div", { class: "bot-modal-foot flex items-center gap-2" }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.triggerSessionHandoff(_ctx.activeContext.scope)),
                  disabled: _ctx.activeContext.turns.length === 0,
                  class: "px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-medium transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-file-export" }),
                  _createElementVNode("span", null, uiText("归档交接"))
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.clearSessionContext(_ctx.activeContext.scope)),
                  disabled: _ctx.activeContext.turns.length === 0,
                  class: "px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1"
                }, [
                  _createElementVNode("i", { class: "fa-solid fa-trash-can" }),
                  _createElementVNode("span", null, uiText("清空会话"))
                ], 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.showContextModal = false),
                  class: "px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer bot-mobile-hide"
                }, uiText("关闭"), 8 /* PROPS */, ["onClick"])
              ])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    _createCommentVNode(" Edit User Profile Modal "),
    _createElementVNode("dialog", {
      ref: "userDialog",
      class: "profile-editor glass-card",
      "aria-labelledby": "profile-editor-title",
      onCancel: _withModifiers(_ctx.closeUserModal, ["prevent"])
    }, [
      _createElementVNode("form", {
        onSubmit: _withModifiers(_ctx.saveUser, ["prevent"]),
        class: "flex flex-col min-h-0",
        style: {"max-height":"inherit"}
      }, [
        _createElementVNode("header", { class: "px-6 py-5 flex items-center justify-between gap-3 border-b border-slate-100 shrink-0" }, [
          _createElementVNode("div", { class: "flex items-center gap-3 min-w-0" }, [
            _createElementVNode("span", { class: "w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0" }, [
              _createElementVNode("i", {
                class: "fa-regular fa-id-card",
                "aria-hidden": "true"
              })
            ]),
            _createElementVNode("div", { class: "min-w-0" }, [
              _createElementVNode("h3", {
                id: "profile-editor-title",
                class: "text-base font-bold text-slate-800"
              }, _toDisplayString(_ctx.editingUserId ? uiText("编辑用户画像") : uiText("新建用户画像")), 1 /* TEXT */),
              _createElementVNode("p", { class: "text-xs text-slate-500 mt-1 truncate" }, _toDisplayString(_ctx.editingUserId ? (_ctx.editingUser.nickname || uiText("未命名群友")) + ' · ' + _ctx.editingUserId : uiText("填写 QQ 号码，建立群友档案")), 1 /* TEXT */)
            ])
          ]),
          _createElementVNode("button", {
            type: "button",
            onClick: _ctx.closeUserModal,
            disabled: _ctx.userFormBusy,
            "aria-label": uiText("关闭用户画像编辑"),
            class: "w-10 h-10 rounded-xl text-slate-500 hover:bg-slate-100"
          }, [
            _createElementVNode("i", {
              class: "fa-solid fa-xmark",
              "aria-hidden": "true"
            })
          ], 8 /* PROPS */, ["onClick", "disabled"])
        ]),
        _createElementVNode("div", { class: "px-6 py-5 min-h-0 overflow-y-auto overscroll-contain space-y-4" }, [
          _createElementVNode("fieldset", {
            disabled: _ctx.userFormBusy || _ctx.profileDeleteConfirm,
            class: "space-y-4 text-xs disabled:opacity-60"
          }, [
            _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" }, [
              _createElementVNode("div", null, [
                _createElementVNode("label", {
                  for: "profile-qq",
                  class: "block text-slate-700 mb-2 font-semibold"
                }, uiText("QQ 号码")),
                _withDirectives(_createElementVNode("input", {
                  id: "profile-qq",
                  "onUpdate:modelValue": $event => ((_ctx.editingUser.user_id) = $event),
                  readonly: !!_ctx.editingUserId,
                  type: "text",
                  inputmode: "numeric",
                  required: "",
                  pattern: "[0-9]+",
                  placeholder: uiText("输入 QQ 号码"),
                  class: "profile-input font-mono read-only:bg-slate-100 read-only:text-slate-500"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue", "readonly"]), [
                  [_vModelText, _ctx.editingUser.user_id]
                ])
              ]),
              _createElementVNode("div", null, [
                _createElementVNode("label", {
                  for: "profile-nickname",
                  class: "block text-slate-700 mb-2 font-semibold"
                }, uiText("昵称 / 群名片")),
                _withDirectives(_createElementVNode("input", {
                  id: "profile-nickname",
                  "onUpdate:modelValue": $event => ((_ctx.editingUser.nickname) = $event),
                  type: "text",
                  placeholder: uiText("输入昵称"),
                  class: "profile-input"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.editingUser.nickname]
                ])
              ])
            ]),
            _createElementVNode("div", null, [
              _createElementVNode("label", {
                for: "profile-role",
                class: "block text-slate-700 mb-2 font-semibold"
              }, uiText("身份角色")),
              _withDirectives(_createElementVNode("select", {
                id: "profile-role",
                "onUpdate:modelValue": $event => ((_ctx.editingUser.role) = $event),
                class: "profile-input"
              }, [
                _createElementVNode("option", { value: "normal" }, uiText("普通群友")),
                _createElementVNode("option", { value: "vip" }, uiText("重要成员 / VIP")),
                _createElementVNode("option", { value: "noisy" }, uiText("水群群友")),
                _createElementVNode("option", { value: "bot" }, uiText("群内机器人")),
                _createElementVNode("option", { value: "master" }, uiText("主人")),
                _createElementVNode("option", { value: "blocked" }, uiText("黑名单"))
              ], 8 /* PROPS */, ["onUpdate:modelValue"]), [
                [_vModelSelect, _ctx.editingUser.role]
              ])
            ]),
            _createElementVNode("div", { class: "p-4 rounded-xl bg-slate-50 border border-slate-100" }, [
              _createElementVNode("div", { class: "flex items-center justify-between mb-1" }, [
                _createElementVNode("label", {
                  for: "profile-threshold",
                  class: "text-slate-700 font-semibold"
                }, uiText("回复阈值")),
                _createElementVNode("span", { class: "font-mono text-teal-700 font-semibold tabular-nums" }, [
                  _createTextVNode(_toDisplayString(_ctx.userEffectiveThreshold.toFixed(2)) + " ", 1 /* TEXT */),
                  _createElementVNode("span", { class: "font-sans font-normal text-slate-500 text-[11px]" }, _toDisplayString(_ctx.editingUser.custom_threshold == null ? uiText("跟随身份") : uiText("自定义")), 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("div", { class: "flex items-center space-x-2" }, [
                _createElementVNode("input", {
                  id: "profile-threshold",
                  type: "range",
                  min: "0",
                  max: "1",
                  step: "0.05",
                  value: _ctx.userEffectiveThreshold,
                  onInput: $event => (_ctx.editingUser.custom_threshold = parseFloat($event.target.value)),
                  class: "w-full accent-teal-600"
                }, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: $event => (_ctx.editingUser.custom_threshold = null),
                  class: "text-[11px] px-2 py-2 rounded-lg hover:bg-teal-50 text-teal-700 whitespace-nowrap"
                }, uiText("使用默认值"), 8 /* PROPS */, ["onClick"])
              ]),
              _createElementVNode("p", { class: "text-[11px] text-slate-500 mt-1" }, uiText("阈值越低，越容易触发回复。"))
            ]),
            _createElementVNode("div", null, [
              _createElementVNode("label", {
                for: "profile-evaluation",
                class: "block text-slate-700 mb-2 font-semibold"
              }, uiText("评价与备注")),
              _withDirectives(_createElementVNode("textarea", {
                id: "profile-evaluation",
                "onUpdate:modelValue": $event => ((_ctx.editingUser.evaluation) = $event),
                rows: "3",
                placeholder: uiText("记录群友的偏好、互动习惯或需要留意的事项"),
                class: "profile-input resize-y"
              }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                [_vModelText, _ctx.editingUser.evaluation]
              ])
            ])
          ], 8 /* PROPS */, ["disabled"]),
          (_ctx.editingUserProtected)
            ? (_openBlock(), _createElementBlock("p", {
                key: 0,
                class: "text-xs text-slate-500"
              }, [
                _createElementVNode("i", {
                  class: "fa-solid fa-shield-halved mr-1",
                  "aria-hidden": "true"
                }),
                _createTextVNode(uiText(" 主人档案受保护，可编辑资料。"))
              ]))
            : _createCommentVNode("v-if", true),
          (_ctx.profileDeleteConfirm)
            ? (_openBlock(), _createElementBlock("div", {
                key: 1,
                class: "rounded-xl border border-rose-200 bg-rose-50 p-4",
                role: "alert"
              }, [
                _createElementVNode("p", { class: "text-sm font-semibold text-rose-800" }, uiText("删除这份用户画像？")),
                _createElementVNode("p", { class: "mt-2 text-xs leading-relaxed text-rose-700" }, uiText("将清除这份画像的身份、评价和互动统计。对方下次互动时会重新建立默认画像。"))
              ]))
            : _createCommentVNode("v-if", true),
          (_ctx.userFormError)
            ? (_openBlock(), _createElementBlock("p", {
                key: 2,
                role: "alert",
                class: "rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-700"
              }, _toDisplayString(_ctx.userFormError), 1 /* TEXT */))
            : _createCommentVNode("v-if", true)
        ]),
        _createElementVNode("footer", { class: "flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/60 shrink-0" }, [
          (_ctx.editingUserId && !_ctx.editingUserProtected && !_ctx.profileDeleteConfirm)
            ? (_openBlock(), _createElementBlock("button", {
                key: 0,
                type: "button",
                onClick: $event => {_ctx.profileDeleteConfirm = true; _ctx.userFormError = ''},
                disabled: _ctx.userFormBusy,
                class: "profile-action text-rose-600 hover:bg-rose-50"
              }, [
                _createElementVNode("i", {
                  class: "fa-regular fa-trash-can mr-2",
                  "aria-hidden": "true"
                }),
                _createTextVNode(uiText("删除用户"))
              ], 8 /* PROPS */, ["onClick", "disabled"]))
            : (!_ctx.profileDeleteConfirm)
              ? (_openBlock(), _createElementBlock("span", { key: 1 }))
              : _createCommentVNode("v-if", true),
          (_ctx.profileDeleteConfirm)
            ? (_openBlock(), _createElementBlock("div", {
                key: 2,
                class: "flex items-center justify-end gap-2 w-full"
              }, [
                _createElementVNode("button", {
                  ref: "keepUserButton",
                  type: "button",
                  onClick: $event => {_ctx.profileDeleteConfirm = false; _ctx.userFormError = ''},
                  disabled: _ctx.userFormBusy,
                  class: "profile-action bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }, uiText("保留画像"), 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.deleteUser,
                  disabled: _ctx.userFormBusy,
                  class: "profile-action bg-rose-600 text-white hover:bg-rose-500"
                }, [
                  (_ctx.userFormBusy)
                    ? (_openBlock(), _createElementBlock("i", {
                        key: 0,
                        class: "fa-solid fa-spinner animate-spin mr-2",
                        "aria-hidden": "true"
                      }))
                    : _createCommentVNode("v-if", true),
                  _createTextVNode(_toDisplayString(_ctx.userFormBusy ? uiText("正在删除…") : uiText("确认删除")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["onClick", "disabled"])
              ]))
            : (_openBlock(), _createElementBlock("div", {
                key: 3,
                class: "bot-modal-foot flex items-center gap-2"
              }, [
                _createElementVNode("button", {
                  type: "button",
                  onClick: _ctx.closeUserModal,
                  disabled: _ctx.userFormBusy,
                  class: "profile-action bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }, uiText("取消"), 8 /* PROPS */, ["onClick", "disabled"]),
                _createElementVNode("button", {
                  type: "submit",
                  disabled: _ctx.userFormBusy,
                  class: "profile-action bg-teal-600 text-white hover:bg-teal-500"
                }, [
                  (_ctx.userFormBusy)
                    ? (_openBlock(), _createElementBlock("i", {
                        key: 0,
                        class: "fa-solid fa-spinner animate-spin mr-2",
                        "aria-hidden": "true"
                      }))
                    : _createCommentVNode("v-if", true),
                  _createTextVNode(_toDisplayString(_ctx.userFormBusy ? uiText("正在保存…") : uiText("保存画像")), 1 /* TEXT */)
                ], 8 /* PROPS */, ["disabled"])
              ]))
        ])
      ], 40 /* PROPS, NEED_HYDRATION */, ["onSubmit"])
    ], 40 /* PROPS, NEED_HYDRATION */, ["onCancel"]),
    _createCommentVNode(" Add / Edit Model Provider Modal "),
    _createCommentVNode(" Select / Manage Models Allocation Modal "),
    _createCommentVNode(" Plugin Settings Modal "),
    (_ctx.showPluginModal)
      ? (_openBlock(), _createElementBlock("div", {
          key: 10,
          class: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
        }, [
          _createElementVNode("div", { class: "glass-card rounded-2xl max-w-xl w-full p-6 space-y-4 border border-teal-200 shadow-2xl" }, [
            _createElementVNode("div", { class: "flex items-center justify-between" }, [
              _createElementVNode("div", { class: "flex items-center space-x-3 text-teal-600" }, [
                _createElementVNode("i", { class: "fa-solid fa-puzzle-piece text-xl" }),
                _createElementVNode("div", null, [
                  _createElementVNode("h3", { class: "text-base font-bold text-slate-800" }, uiText(" 配置插件: ") + _toDisplayString(_ctx.editingPlugin?.displayName || _ctx.editingPlugin?.name), 1 /* TEXT */),
                  _createElementVNode("p", { class: "text-xs font-mono text-slate-400" }, _toDisplayString(_ctx.editingPlugin?.name) + " (v" + _toDisplayString(_ctx.editingPlugin?.version) + ")", 1 /* TEXT */)
                ])
              ]),
              _createElementVNode("button", {
                onClick: $event => (_ctx.showPluginModal = false),
                class: "text-slate-500 hover:text-slate-800"
              }, [
                _createElementVNode("i", { class: "fa-solid fa-xmark text-lg" })
              ], 8 /* PROPS */, ["onClick"])
            ]),
            _createElementVNode("div", { class: "space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-1" }, [
              _createCommentVNode(" Basic Plugin Settings "),
              _createElementVNode("div", { class: "p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3" }, [
                _createElementVNode("div", { class: "text-[11px] font-bold text-slate-600 flex items-center space-x-1.5" }, [
                  _createElementVNode("i", { class: "fa-solid fa-sliders text-teal-600" }),
                  _createElementVNode("span", null, uiText("基础运行选项 (Plugin Setting)"))
                ]),
                _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [
                  _createElementVNode("div", null, [
                    _createElementVNode("label", { class: "block text-slate-600 mb-1 font-medium" }, uiText("插件调度优先级 (Priority)")),
                    _withDirectives(_createElementVNode("input", {
                      "onUpdate:modelValue": $event => ((_ctx.pluginForm.priority) = $event),
                      type: "number",
                      min: "0",
                      max: "9999",
                      class: "w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus"
                    }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                      [
                        _vModelText,
                        _ctx.pluginForm.priority,
                        void 0,
                        { number: true }
                      ]
                    ]),
                    _createElementVNode("p", { class: "text-[10px] text-slate-400 mt-1" }, uiText("数值越大执行顺序越靠前"))
                  ]),
                  _createElementVNode("div", { class: "flex flex-col justify-between py-1" }, [
                    _createElementVNode("label", { class: "block text-slate-600 font-medium" }, uiText("运行状态与菜单显示")),
                    _createElementVNode("div", { class: "flex items-center space-x-4 mt-2" }, [
                      _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                        _withDirectives(_createElementVNode("input", {
                          type: "checkbox",
                          "onUpdate:modelValue": $event => ((_ctx.pluginForm.enable) = $event),
                          class: "w-4 h-4 text-teal-600 rounded"
                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                          [_vModelCheckbox, _ctx.pluginForm.enable]
                        ]),
                        _createElementVNode("span", { class: "text-slate-700" }, uiText("启用该插件"))
                      ]),
                      _createElementVNode("label", { class: "flex items-center space-x-2 cursor-pointer" }, [
                        _withDirectives(_createElementVNode("input", {
                          type: "checkbox",
                          "onUpdate:modelValue": $event => ((_ctx.pluginForm.hide) = $event),
                          class: "w-4 h-4 text-teal-600 rounded"
                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                          [_vModelCheckbox, _ctx.pluginForm.hide]
                        ]),
                        _createElementVNode("span", { class: "text-slate-700" }, uiText("在菜单中隐藏"))
                      ])
                    ])
                  ])
                ])
              ]),
              _createCommentVNode(" Specific Business Form for jm_downloader "),
              (_ctx.pluginForm.name === 'jm_downloader')
                ? (_openBlock(), _createElementBlock("div", {
                    key: 0,
                    class: "p-3.5 rounded-xl bg-teal-50/50 border border-teal-200/80 space-y-3"
                  }, [
                    _createElementVNode("div", { class: "text-[11px] font-bold text-teal-800 flex items-center space-x-1.5" }, [
                      _createElementVNode("i", { class: "fa-solid fa-download text-teal-600" }),
                      _createElementVNode("span", null, uiText("漫画下载器专有业务配置 (JMDownloader Config)"))
                    ]),
                    _createElementVNode("div", null, [
                      _createElementVNode("label", { class: "block text-slate-700 mb-1 font-medium" }, uiText("下载工作目录 (work_dir)")),
                      _withDirectives(_createElementVNode("input", {
                        "onUpdate:modelValue": $event => ((_ctx.pluginForm.work_dir) = $event),
                        type: "text",
                        placeholder: uiText("D:\\Myscript\\Downloader 或 /app/Downloader"),
                        class: "w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus text-xs"
                      }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                        [_vModelText, _ctx.pluginForm.work_dir]
                      ]),
                      _createElementVNode("p", { class: "text-[10px] text-slate-500 mt-1" }, [
                        _createTextVNode(uiText(" 宿主机 Windows 路径（如 ")),
                        _createElementVNode("code", { class: "text-teal-700 font-bold" }, "D:\\Myscript\\Downloader"),
                        _createTextVNode(uiText("）或容器挂载路径（如 ")),
                        _createElementVNode("code", { class: "text-teal-700 font-bold" }, "/app/Downloader"),
                        _createTextVNode(uiText("），系统已支持自动映射探测。 "))
                      ])
                    ]),
                    _createElementVNode("div", { class: "grid grid-cols-1 sm:grid-cols-2 gap-3" }, [
                      _createElementVNode("div", null, [
                        _createElementVNode("label", { class: "block text-slate-700 mb-1 font-medium" }, uiText("最大并发下载数 (max_concurrent)")),
                        _withDirectives(_createElementVNode("input", {
                          "onUpdate:modelValue": $event => ((_ctx.pluginForm.max_concurrent) = $event),
                          type: "number",
                          min: "1",
                          max: "10",
                          class: "w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus text-xs"
                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                          [
                            _vModelText,
                            _ctx.pluginForm.max_concurrent,
                            void 0,
                            { number: true }
                          ]
                        ]),
                        _createElementVNode("p", { class: "text-[10px] text-slate-400 mt-1" }, uiText("限制同时后台下载的本子数量，防止过载"))
                      ]),
                      _createElementVNode("div", null, [
                        _createElementVNode("label", { class: "block text-slate-700 mb-1 font-medium" }, uiText("单本下载超时时间 (秒) (download_timeout)")),
                        _withDirectives(_createElementVNode("input", {
                          "onUpdate:modelValue": $event => ((_ctx.pluginForm.download_timeout) = $event),
                          type: "number",
                          min: "30",
                          max: "3600",
                          class: "w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono focus:outline-none soft-focus text-xs"
                        }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                          [
                            _vModelText,
                            _ctx.pluginForm.download_timeout,
                            void 0,
                            { number: true }
                          ]
                        ]),
                        _createElementVNode("p", { class: "text-[10px] text-slate-400 mt-1" }, uiText("超过设定秒数自动取消子进程释放资源"))
                      ])
                    ])
                  ]))
                : _createCommentVNode("v-if", true),
              _createCommentVNode(" Raw JSON Editor for arbitrary / generic configs "),
              _createElementVNode("div", { class: "p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2" }, [
                _createElementVNode("div", { class: "flex items-center justify-between text-[11px] font-bold text-slate-600" }, [
                  _createElementVNode("span", { class: "flex items-center space-x-1.5" }, [
                    _createElementVNode("i", { class: "fa-solid fa-code text-indigo-600" }),
                    _createElementVNode("span", null, uiText("高级自定义配置 (JSON Config Editor)"))
                  ]),
                  _createElementVNode("span", { class: "text-[10px] text-slate-400 font-normal" }, uiText("支持向插件传递自定义字典"))
                ]),
                _withDirectives(_createElementVNode("textarea", {
                  "onUpdate:modelValue": $event => ((_ctx.pluginForm.configJson) = $event),
                  rows: "4",
                  class: "w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-mono text-[11px] focus:outline-none soft-focus resize-y"
                }, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
                  [_vModelText, _ctx.pluginForm.configJson]
                ])
              ])
            ]),
            _createElementVNode("div", { class: "flex items-center justify-end space-x-2 pt-3 border-t border-slate-100" }, [
              _createElementVNode("button", {
                onClick: $event => (_ctx.showPluginModal = false),
                class: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
              }, uiText("取消"), 8 /* PROPS */, ["onClick"]),
              _createElementVNode("button", {
                onClick: _ctx.savePluginConfig,
                disabled: _ctx.savingPlugin,
                class: "px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm shadow-teal-600/20 transition flex items-center space-x-1.5 cursor-pointer"
              }, [
                (_ctx.savingPlugin)
                  ? (_openBlock(), _createElementBlock("i", {
                      key: 0,
                      class: "fa-solid fa-circle-notch fa-spin"
                    }))
                  : _createCommentVNode("v-if", true),
                _createElementVNode("span", null, _toDisplayString(_ctx.savingPlugin ? uiText("保存并重载中...") : uiText("保存并生效")), 1 /* TEXT */)
              ], 8 /* PROPS */, ["onClick", "disabled"])
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true)
  ]))
}
