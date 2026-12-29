export type TabId =
  | 'overview'
  | 'daily_stats'
  | 'memories'
  | 'prompts'
  | 'tools'
  | 'deepseek_harness'
  | 'plugins'
  | 'providers'
  | 'circuit_breaker'
  | 'sessions_metrics'
  | 'traces'
  | 'users'
  | 'tasks'
  | 'groups'
  | 'config';

export interface TabItemMeta {
  id: TabId;
  name: string;
  shortName: string;
  group: string;
  icon: string;
  keywords?: string;
  badge?: string | number;
}

export interface NavGroup {
  label: string;
  items: TabItemMeta[];
}

export interface QuickTargetItem {
  id: string;
  type: 'tab' | 'action';
  name: string;
  desc: string;
  icon: string;
  keywords: string;
}

export type ProviderType = 'openai_compatible' | 'ollama' | 'gemini_official';

export interface ModelProviderItem {
  id: string;
  name: string;
  provider_type: ProviderType;
  base_url: string;
  api_key?: string;
  api_key_masked?: string;
  api_key_count?: number;
  api_keys?: string[];
  active_key_index?: number;
  models: string[];
  primary_model: string;
  fallback_models: string[];
  timeout: number;
  enabled: boolean;
  use_proxy?: boolean;
  last_ping_status: boolean | null;
  last_ping_ms: number | null;
  last_ping_error: string;
  notes: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProviderPresetItem {
  id: string;
  name: string;
  provider_type: ProviderType;
  base_url: string;
  api_key?: string;
  primary_model: string;
  fallback_models: string[];
  models: string[];
  notes: string;
}

export interface ProviderTestResult {
  success: boolean;
  message: string;
  latency_ms?: number | null;
  models_count?: number;
  models?: string[];
}

export type CircuitBreakerManualStatus = 'auto' | 'force_degraded' | 'force_healthy';
export type CircuitBreakerModelStatus = 'healthy' | 'degraded' | 'manual_degraded' | 'manual_healthy';

export interface CircuitBreakerModelRecord {
  model: string;
  provider_id: string;
  is_primary: boolean;
  role_index?: number;
  status: CircuitBreakerModelStatus;
  is_degraded: boolean;
  consecutive_timeouts: number;
  total_timeouts: number;
  total_successes: number;
  last_timeout_time: number | null;
  last_success_time: number | null;
  last_latency_ms: number | null;
  last_error: string | null;
  degraded_until: number | null;
  cooldown_remaining_seconds: number;
  manual_status: CircuitBreakerManualStatus;
}

export interface CircuitBreakerProviderGroup {
  id: string;
  name: string;
  provider_type?: ProviderType | string;
  base_url: string;
  enabled: boolean;
  is_active: boolean;
  timeout: number;
  primary_model: string;
  fallback_models: string[];
  candidate_order: string[];
  models: CircuitBreakerModelRecord[];
  healthy_count: number;
  degraded_count: number;
  is_exhausted?: boolean;
}

export interface CircuitBreakerConfig {
  request_timeout?: number;
  threshold?: number;
  cooldown?: number;
  base_url?: string;
}

export interface CircuitBreakerData {
  providers: CircuitBreakerProviderGroup[];
  active_provider_id: string;
  models: CircuitBreakerModelRecord[];
  candidate_order: string[];
  primary_model: string;
  fallback_models: string[];
  config: CircuitBreakerConfig;
  store_file: string;
  timestamp: number;
}

export interface CircuitBreakerConfigForm {
  request_timeout: number;
  threshold: number;
  cooldown: number;
}

export interface SystemHealthSummary {
  status: 'ok' | 'warn' | 'error' | 'loading';
  label: string;
  healthyCount: number;
  totalCount: number;
}

export interface OverviewState {
  hardware: {
    cpu_percent: number;
    memory_percent: number;
    memory_free_gb: number;
    memory_total_gb: number;
    gpu_name: string;
    gpu_vram_percent: number;
    gpu_util_percent: number;
    platform: string;
  };
  bot: {
    connected: boolean;
    info: { nickname?: string; user_id?: string | number } | null;
  };
  counts: {
    memories: number;
    tasks_total: number;
    tasks_enabled: number;
    groups_total: number;
    groups_enabled: number;
    plugins_count: number;
  };
}

export interface InfraState {
  postgres: { status: string; db_size?: string };
  pgvector: { status: string };
  ollama: { status: string; current_model?: string };
}

export interface LegacyToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface DashboardScope {
  // Core Auth & Navigation
  currentTab: TabId;
  tabs: TabItemMeta[];
  navGroups: NavGroup[];
  mobilePrimaryTabs: TabItemMeta[];
  activeTabObj: TabItemMeta;
  loading: boolean;
  refreshAll: () => Promise<void> | void;
  navigateToTab: (tabId: TabId | string) => void;
  goHome: () => void;

  // Shell controls
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  uiZoom: number;
  changeZoom: (delta: number) => void;
  setZoom: (val: number) => void;
  quickSearchQuery: string;
  quickSearchOpen: boolean;
  filteredQuickTargets: QuickTargetItem[];
  selectQuickTarget: (item: QuickTargetItem) => void;
  jumpToMemorySearch: () => void;

  // Global modals triggered from Shell
  openLogsModal: () => void;
  openBackupModal: () => void;

  // System Telemetry
  overview: OverviewState;
  infra: InfraState;
  systemHealthSummary: SystemHealthSummary;
  toast: LegacyToastState;

  // Model Providers
  providersLoading: boolean;
  activeProviderId: string;
  providersList: ModelProviderItem[];
  providerPresets: ProviderPresetItem[];
  activeProvider: ModelProviderItem | null;
  pingingProvider: Record<string, boolean>;
  fetchingProviderModels: Record<string, boolean>;
  activatingProviderId: string | null;
  showProviderModal: boolean;
  showSelectModelsModal: boolean;
  fetchProviders: () => Promise<void>;
  activateProvider: (prov: ModelProviderItem) => Promise<void>;
  pingProvider: (prov: ModelProviderItem) => Promise<void>;
  pingAllProviders: () => Promise<void>;
  fetchModelsForProvider: (prov: ModelProviderItem) => Promise<void>;
  quickSwitchActivePrimaryModel: (newModel: string) => Promise<void>;

  // Circuit Breaker
  cbData: CircuitBreakerData;
  cbSelectedProviderId: string;
  selectedCbProvider: CircuitBreakerProviderGroup;
  cbLoading: boolean;
  pingingModel: string;
  cbConfigForm: CircuitBreakerConfigForm;
  cbConfigSaving: boolean;
  fetchCircuitBreaker: () => Promise<void>;
  doModelAction: (modelName: string, action: 'reset' | 'trip' | 'auto' | 'force_healthy') => Promise<void>;
  pingModel: (modelName: string) => Promise<void>;
  saveCbConfig: () => Promise<void>;

  // Prompts
  currentPromptKey: 'persona' | 'system' | 'master' | 'note';
  promptSaving: boolean;
  prompts: Record<string, string>;
  promptTabs: Array<{ key: 'persona' | 'system' | 'master' | 'note'; label: string; file: string; icon: string }>;
  loadPrompts: () => Promise<void>;
  saveCurrentPrompt: () => Promise<void>;

  // Helpers
  formatTime: (ts: number | string | null | undefined) => string;
}
