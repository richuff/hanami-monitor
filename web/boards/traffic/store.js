import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import {
  fetchRecordsApi,
  fetchSnapshotApi,
  fetchStatsApi,
} from "./api.js";
import { isAbortError } from "./format.js";
import { toast } from "./vendor/richuff-ui/vanilla/index.js";

export const TABS = ["chain", "procs", "hosts", "routes", "stats", "clash", "records", "capture", "manage"];
export const CLASH_VIEWS = ["status", "proxies", "rules", "files", "quota"];
export const THEME_KEY = "traffic-ledger-theme";

function parseHash() {
  return {
    tab: "chain",
    q: "",
    exit: "",
    rule: "",
    day: "",
    clashView: "quota",
  };
}

function buildQuery(s) {
  const p = new URLSearchParams();
  if (s.day) p.set("day", s.day);
  if (s.q) p.set("q", s.q);
  if (s.exit) p.set("exit", s.exit);
  if (s.rule) p.set("rule", s.rule);
  return p.toString();
}

function syncHash() {
  /* Hanami 宿主使用 #apps/traffic 路由，子看板不覆盖浏览器 hash */
}

function initialTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function snapshotFingerprint(d) {
  if (!d) return "";
  const s = d.status || {};
  const k = d.kpi || {};
  const f = d.filtered || {};
  const ev = d.events && d.events[0] ? d.events[0].ts : 0;
  const tl = d.timeline && d.timeline.length ? d.timeline[d.timeline.length - 1] : null;
  return [
    d.day || "", d.today || "", s.pollCount || 0, s.online ? 1 : 0, s.node || "", s.error || "",
    k.up || 0, k.down || 0, k.active || 0, k.downRate || 0, k.upRate || 0, k.hits || 0, k.gapTotal || 0,
    f.rows || 0, f.down || 0, f.up || 0,
    (d.active || []).length, ev, (d.timeline || []).length, tl ? `${tl.minute}:${tl.down}` : "",
  ].join("|");
}

function recordsFingerprint(rows) {
  if (!rows || !rows.length) return "0";
  const a = rows[0];
  const z = rows[rows.length - 1];
  let sum = 0;
  for (let i = 0; i < rows.length; i++) sum += (rows[i].up || 0) + (rows[i].down || 0);
  return `${rows.length}|${sum}|${a.day}:${a.proc}:${a.host}:${a.hits}|${z.day}:${z.proc}:${z.host}:${z.hits}`;
}

function statsFingerprint(d) {
  if (!d) return "";
  const t = d.totals || {};
  const h0 = d.hosts && d.hosts[0] ? `${d.hosts[0].host}:${d.hosts[0].down}` : "";
  const p0 = d.procs && d.procs[0] ? `${d.procs[0].proc}:${d.procs[0].down}` : "";
  return `${d.scope}|${d.day}|${d.range}|${t.total}|${t.up}|${t.down}|${t.days}|${h0}|${p0}`;
}

const initial = parseHash();

export function useTrafficStore() {
  const [theme, setThemeState] = useState(initialTheme);
  const [tab, setTabState] = useState(initial.tab);
  const [q, setQ] = useState(initial.q);
  const [exit, setExit] = useState(initial.exit);
  const [rule, setRule] = useState(initial.rule);
  const [day, setDay] = useState(initial.day);
  const [filter, setFilter] = useState("all");
  const [sortProcs, setSortProcs] = useState("total");
  const [sortHosts, setSortHosts] = useState("total");
  const [statsRange, setStatsRangeState] = useState(7);
  const [clashView, setClashViewState] = useState(initial.clashView);

  const [data, setData] = useState(null);
  const [offline, setOffline] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsStatus, setStatsStatus] = useState({ loading: false, error: "" });
  const [records, setRecords] = useState([]);
  const [recordsStatus, setRecordsStatus] = useState({ loading: false, error: "" });

  const ref = useRef({});
  ref.current = { tab, q, exit, rule, day, filter, clashView, statsRange };
  const sigRef = useRef({ snap: "", records: "", stats: "" });

  const syncUrl = useCallback(() => syncHash(ref.current), []);

  const applyTheme = useCallback((next) => {
    setThemeState(next === "dark" ? "dark" : "light");
  }, []);

  useEffect(() => {
    const sync = () => setThemeState(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  const fetchSnapshot = useCallback(async (priority = false) => {
    try {
      const res = await fetchSnapshotApi(buildQuery(ref.current), { priority });
      if (res.skipped || res.aborted) return;
      const d = res.data;
      if (d && d.today && ref.current.day === d.today) {
        ref.current.day = "";
        setDay("");
      }
      const fp = snapshotFingerprint(d);
      if (fp !== sigRef.current.snap) {
        sigRef.current.snap = fp;
        setData(d);
      }
      setOffline(false);
      setAuthRequired(false);
    } catch (e) {
      if (isAbortError(e)) return;
      if (e && e.status === 401) {
        setAuthRequired(true);
        setOffline(false);
        return;
      }
      setOffline(true);
    }
  }, []);

  const fetchRecords = useCallback(async ({ priority = false, silent = false } = {}) => {
    if (!silent) setRecordsStatus((s) => ({ ...s, loading: true, error: "" }));
    try {
      const res = await fetchRecordsApi(buildQuery(ref.current), { priority });
      if (res.skipped || res.aborted) { setRecordsStatus((s) => ({ ...s, loading: false })); return; }
      const rows = (res.data && res.data.rows) || [];
      const fp = recordsFingerprint(rows);
      if (fp !== sigRef.current.records) {
        sigRef.current.records = fp;
        setRecords(rows);
      }
      setRecordsStatus({ loading: false, error: "" });
    } catch (e) {
      if (isAbortError(e)) { setRecordsStatus((s) => ({ ...s, loading: false })); return; }
      if (!silent) setRecordsStatus({ loading: false, error: "加载台账失败：" + e.message });
    }
  }, []);

  const fetchStats = useCallback(async ({ priority = false, silent = false } = {}) => {
    if (!silent) setStatsStatus((s) => ({ ...s, loading: true, error: "" }));
    try {
      const res = await fetchStatsApi(buildQuery(ref.current), ref.current.statsRange, { priority });
      if (res.skipped || res.aborted) { setStatsStatus((s) => ({ ...s, loading: false })); return; }
      const fp = statsFingerprint(res.data);
      if (fp !== sigRef.current.stats) {
        sigRef.current.stats = fp;
        setStats(res.data);
      }
      setStatsStatus({ loading: false, error: "" });
    } catch (e) {
      if (isAbortError(e)) { setStatsStatus((s) => ({ ...s, loading: false })); return; }
      if (!silent) setStatsStatus({ loading: false, error: "加载统计数据失败：" + e.message });
    }
  }, []);

  const refresh = useCallback(({ priority = true } = {}) => {
    fetchSnapshot(priority);
    const t = ref.current.tab;
    if (t === "records") fetchRecords({ priority });
    if (t === "stats") fetchStats({ priority });
  }, [fetchSnapshot, fetchRecords, fetchStats]);

  const navigate = useCallback((nextTab, { updateHash = true, skipFetch = false } = {}) => {
    const name = TABS.includes(nextTab) ? nextTab : "chain";
    ref.current.tab = name;
    setTabState(name);
    if (updateHash) {
      ref.current = { ...ref.current, tab: name };
      syncHash(ref.current);
    }
    if (skipFetch) return;
    if (name === "stats") fetchStats({ priority: true, silent: !!stats });
    else if (name === "records") fetchRecords({ priority: true });
  }, [fetchStats, fetchRecords, stats]);

  const setFilters = useCallback((patch, { refreshNow = true } = {}) => {
    Object.assign(ref.current, patch);
    startTransition(() => {
      if ("q" in patch) setQ(patch.q);
      if ("exit" in patch) setExit(patch.exit);
      if ("rule" in patch) setRule(patch.rule);
      if ("day" in patch) setDay(patch.day);
      if ("filter" in patch) setFilter(patch.filter);
    });
    syncHash(ref.current);
    if (refreshNow) refresh({ priority: true });
  }, [refresh]);

  const resetFilters = useCallback(() => {
    Object.assign(ref.current, { q: "", exit: "", rule: "", day: "", filter: "all" });
    setQ(""); setExit(""); setRule(""); setDay(""); setFilter("all");
    syncHash(ref.current);
    refresh({ priority: true });
    toast.info("已重置全部筛选");
  }, [refresh]);

  const toggleRule = useCallback((name) => {
    setFilters({ rule: ref.current.rule === name ? "" : name });
  }, [setFilters]);

  const changeStatsRange = useCallback((range) => {
    ref.current.statsRange = range;
    setStatsRangeState(range);
    if (ref.current.day !== "all") {
      ref.current.day = "all";
      setDay("all");
      syncHash(ref.current);
      fetchSnapshot(true);
    }
    fetchStats({ priority: true });
  }, [fetchSnapshot, fetchStats]);

  const changeClashView = useCallback((view) => {
    ref.current.clashView = view;
    setClashViewState(view);
    syncHash(ref.current);
  }, []);

  /* ── 智能轮询：后台标签彻底暂停计时器，切回前台立即刷新并恢复 2s 节拍 ── */
  const tickRef = useRef(0);
  useEffect(() => {
    let timer = 0;
    const pollOnce = (immediate = false) => {
      tickRef.current++;
      const tick = tickRef.current;
      const t = ref.current.tab;
      // 非实时列表页（stats / manage）降频为 6s 拉一次快照，减少 67% 无效轮询
      const isSlowTab = t === "stats" || t === "manage";
      if (immediate || !isSlowTab || tick % 3 === 0) {
        fetchSnapshot(immediate);
      }
      if (t === "records" && (immediate || tick % 2 === 0)) fetchRecords({ priority: immediate, silent: true });
      else if (t === "stats" && (immediate || tick % 3 === 0)) fetchStats({ priority: immediate, silent: true });
    };
    const startTimer = () => {
      if (timer || document.visibilityState === "hidden") return;
      timer = setInterval(() => pollOnce(false), 2000);
    };
    const stopTimer = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = 0;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        stopTimer();
      } else {
        pollOnce(true);
        startTimer();
      }
    };
    startTimer();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [fetchSnapshot, fetchRecords, fetchStats]);

  /* ── 初始加载 ── */
  useEffect(() => {
    fetchSnapshot(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    theme, tab, q, exit, rule, day, filter,
    sortProcs, sortHosts, statsRange, clashView,
    data, offline, authRequired, setAuthRequired, stats, statsStatus, records, recordsStatus,
    applyTheme,
    navigate,
    setFilters,
    resetFilters,
    toggleRule,
    setSortProcs,
    setSortHosts,
    changeStatsRange,
    changeClashView,
    fetchSnapshot,
    fetchRecords,
    fetchStats,
    refresh,
    syncUrl,
  };
}
