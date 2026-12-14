import { createBotState } from './state'
import { toast } from '../../vendor/richuff-ui/react/index.js'

// Per-mount external store. Batch deep form edits into one React subscription update.
export function createStore() {
  const objects = new WeakMap(),
    cells = new WeakSet(),
    listeners = new Set(),
    watchers = [],
    mounted = [],
    unmounted = []
  let version = 0,
    queued = false,
    alive = true
  function invalidate() {
    if (queued || !alive) return
    queued = true
    queueMicrotask(() => {
      queued = false
      if (!alive) return
      for (const run of watchers) run()
      version++
      for (const notify of listeners) notify()
    })
  }
  function reactive(obj) {
    if (
      !obj ||
      typeof obj !== 'object' ||
      (!Array.isArray(obj) && Object.getPrototypeOf(obj) !== Object.prototype)
    )
      return obj
    if (objects.has(obj)) return objects.get(obj)
    const proxy = new Proxy(obj, {
      get: (target, key) => reactive(target[key]),
      set(target, key, value) {
        const old = target[key]
        target[key] = value
        if (!Object.is(value, old) && !(value instanceof Node) && !(old instanceof Node)) invalidate()
        return true
      },
      deleteProperty(target, key) {
        if (key in target) {
          delete target[key]
          invalidate()
        }
        return true
      },
    })
    objects.set(obj, proxy)
    objects.set(proxy, proxy)
    return proxy
  }
  function cell(obj) {
    cells.add(obj)
    return obj
  }
  function watch(source, cb) {
    const read = (x) => (typeof x === 'function' ? x() : x.value)
    const get = () => (Array.isArray(source) ? source.map(read) : [read(source)])
    let prev = get()
    watchers.push(() => {
      const current = get()
      if (current.some((v, i) => !Object.is(v, prev[i]))) {
        const old = prev
        prev = current
        if (Array.isArray(source)) cb(current, old)
        else cb(current[0], old[0])
      }
    })
  }
  const raw = createBotState({
    reactive,
    ref: (v) => cell(reactive({ value: v })),
    computed: (fn) =>
      cell({
        get value() {
          return fn()
        },
      }),
    watch,
    nextTick: (fn) => new Promise((resolve) => requestAnimationFrame(() => resolve(fn?.()))),
    onMounted: (fn) => mounted.push(fn),
    onUnmounted: (fn) => unmounted.push(fn),
  })
  const scope = new Proxy(raw, {
    get: (target, key) => (cells.has(target[key]) ? target[key].value : target[key]),
    set(target, key, value) {
      if (cells.has(target[key])) target[key].value = value
      else target[key] = value
      return true
    },
  })
  watch(
    () => scope.toast.show,
    (show) => {
      if (show) {
        toast.show(scope.toast.message, { type: scope.toast.type })
        scope.toast.show = false
      }
    },
  )
  return {
    scope,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    snapshot: () => version,
    mount() {
      alive = true
      mounted.forEach((fn) => fn())
      return () => {
        alive = false
        unmounted.forEach((fn) => fn())
      }
    },
  }
}
