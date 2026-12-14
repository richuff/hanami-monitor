// React-compatible implementations of Vue's render helpers.
// Vue's compiler emits calls to these; each returns React elements.
import React from 'react';
import LucideIcon, { isIconClassName, parseIconClasses } from '../components/LucideIcon.jsx';
import CustomSelect from '../components/CustomSelect.jsx';

const _e = React.createElement;
const _Frag = React.Fragment;

// Vue templates use string refs (`ref="mainNavRef"`). React only accepts
// callback refs, so we route them back into the Vue-reactivity scope that
// proxyRefs exposes — the legacy setup() reads `mainNavRef.value`.
let _refTarget = null;
const refs=new WeakMap();
export const setRefTarget = (target) => { _refTarget = target; };

// v-model setters, keyed by the React props object identity so they never
// reach the DOM. withDirectives consumes them right after element creation.
const pendingModelSetters = new WeakMap();

export const openBlock = () => {};
export const createTextVNode = (text) => String(text ?? '');
export const toDisplayString = (value) => {
  if (value == null) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};
export const createCommentVNode = () => null;
export const normalizeClass = (value) => {
  if (!value) return undefined;
  if (Array.isArray(value)) return value.map(normalizeClass).filter(Boolean).join(' ') || undefined;
  if (typeof value === 'object') return Object.keys(value).filter((k) => value[k]).join(' ') || undefined;
  return String(value);
};
function camelizeStyleKey(key) {
  return key.startsWith('--') ? key : key.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}
export const normalizeStyle = (value) => {
  if (!value) return undefined;
  if (Array.isArray(value)) return Object.assign({}, ...value.map(normalizeStyle));
  if (typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[camelizeStyleKey(key)] = value[key];
    return out;
  }
  return value;
};
export const Fragment = _Frag;

function normalizeChildren(children) {
  if (children == null) return null;
  // Vue slots object: { default: fn, header: fn } — call the functions.
  if (typeof children === 'object' && !Array.isArray(children) && !React.isValidElement(children)) {
    const slotKeys = Object.keys(children).filter((k) => typeof children[k] === 'function');
    if (slotKeys.length) {
      const nodes = slotKeys.flatMap((key) => children[key]());
      return normalizeChildren(nodes);
    }
  }
  if (Array.isArray(children)) {
    const flat = children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false && c !== true);
    // React needs keys for array children; Vue's compiler already emits key
    // props on v-for nodes, but static arrays (icons, spans) need an index key.
    return flat.length
      ? flat.map((child, index) =>
          React.isValidElement(child) && child.key == null
            ? React.cloneElement(child, { key: `__idx_${index}` })
            : child)
      : null;
  }
  return children;
}

function normalizeProps(props) {
  if (!props) return { reactProps: null, modelSetter: null };
  const out = {};
  let modelSetter = null;
  for (const key of Object.keys(props)) {
    let name = key;
    if (key === 'class') name = 'className';
    else if (key === 'for') name = 'htmlFor';
    else if (key === 'readonly') name = 'readOnly';
    else if (key === 'inputmode') name = 'inputMode';
    else if (key === 'autocomplete') name = 'autoComplete';
    else if (key === 'maxlength') name = 'maxLength';
    else if (key === 'minlength') name = 'minLength';
    else if (key === 'tabindex') name = 'tabIndex';
    else if (key === 'onKeyup') name = 'onKeyUp';
    else if (key === 'onKeydown') name = 'onKeyDown';
    else if (key === 'onKeypress') name = 'onKeyPress';
    else if (key === 'onMousedown') name = 'onMouseDown';
    else if (key === 'onMouseup') name = 'onMouseUp';
    else if (key === 'onMouseenter') name = 'onMouseEnter';
    else if (key === 'onMouseleave') name = 'onMouseLeave';
    else if (key === 'onerror' && typeof props[key] === 'string') {
      out.onError = (e) => {
        const el = e.currentTarget;
        if (!el) return;
        el.style.display = 'none';
        if (el.nextElementSibling) el.nextElementSibling.style.display = 'flex';
      };
      continue;
    }
    else if (key === 'onUpdate:modelValue') {
      // Vue's runtime vModelText directive writes this setter back into state.
      // Returned alongside the props (never a DOM attribute) so withDirectives
      // can consume it after the React element is created.
      modelSetter = props[key];
      continue;
    }
    let value = props[key];
    if (key === 'ref') {
      // String ref -> callback that writes into the scope proxy.
      if (_refTarget && typeof value==='string'){
        const target=_refTarget
        if(!refs.has(target))refs.set(target,new Map())
        const callbacks=refs.get(target)
        if(!callbacks.has(value))callbacks.set(value,element=>{target[value]=element})
        out.ref=callbacks.get(value)
      }
      continue;
    }
    if (key === 'style') value = normalizeStyle(value);
    out[name] = value;
  }
  return { reactProps: out, modelSetter };
}

export const createElementVNode = (tag, props, children) => {
  const { reactProps, modelSetter } = normalizeProps(props);
  // Automatically upgrade legacy FontAwesome <i> tags (and explicit lucide-* icons)
  // to crisp, uniform 1.75px stroke Lucide vector icons across the entire dashboard.
  if (tag === 'i' && reactProps && isIconClassName(reactProps.className)) {
    const { lucideName, extraClasses } = parseIconClasses(reactProps.className);
    if (lucideName) {
      const iconProps = { ...reactProps, name: lucideName, className: extraClasses };
      return _e(LucideIcon, iconProps);
    }
  }
  const element = _e(tag, reactProps, normalizeChildren(children));
  if (modelSetter) pendingModelSetters.set(element, modelSetter);
  return element;
};
export const createElementBlock = createElementVNode;
export const createVNode = (tag, props, children) => {
  // Component (e.g. Transition): props may include slot functions.
  if (typeof tag === 'function' || typeof tag === 'object') {
    const merged = { ...(props || {}) };
    if (children && typeof children === 'object' && !React.isValidElement(children)) {
      for (const key of Object.keys(children)) merged[key] = children[key];
    }
    return _e(tag, merged);
  }
  return createElementVNode(tag, props, children);
};

// v-for: Vue passes an iterable and a render callback returning React elements.
export const renderList = (source, render) => {
  if (source == null) return null;
  let list;
  if (Array.isArray(source)) list = source.map((item, index) => [item, index, index]);
  else if (typeof source === 'object') list = Object.entries(source).map(([key, value]) => [value, key, key]);
  else list = Array.from({ length: Number(source) || 0 }, (_, i) => [i + 1, i, i]);
  return list.map((args) => {
    const element = render(...args);
    if (React.isValidElement(element)) {
      return React.cloneElement(element, { key: element.key ?? args[1] });
    }
    return element;
  });
};

const MODEL_DIRECTIVES = new Set(['vModelText', 'vModelDynamic', 'vModelCheckbox', 'vModelSelect', 'vModelRadio', 'vModelNumber']);

// 这些 input 类型不承载文本光标，继续走受控 value 路径。
const NON_TEXT_INPUT_TYPES = new Set([
  'checkbox', 'radio', 'range', 'number', 'file', 'color', 'date', 'datetime-local',
  'month', 'week', 'time', 'hidden', 'submit', 'button', 'reset', 'image',
]);

const toModelString = (value) => (value == null ? '' : String(value));

// 文本输入框（input/textarea）的 v-model 由该组件接管。
// 之所以不用受控 value：本项目的整个页面每敲一个字符都会重建整棵 React 树，
// React 在提交时会用旧 value 回写 DOM，setSelectionRange 永远被挤到末尾，
// rAF 事后补救在快速输入 / 掉帧时也会失效。改用 defaultValue + DOM 手动同步后，
// React 不再触碰 value，光标完全由浏览器自己维护。
function ModelTextField({ tag, modelValue, setter, modifiers, domProps, forwardedRef }) {
  const innerRef = React.useRef(null);
  const domRef = React.useCallback((element) => {
    innerRef.current = element;
    if (typeof forwardedRef === 'function') forwardedRef(element);
    else if (forwardedRef && typeof forwardedRef === 'object') forwardedRef.current = element;
  }, [forwardedRef]);

  // 只在模型值被外部改写（切换页签、重新载入）时同步 DOM；
  // 用户输入时 DOM 与模型一致，这里不会写入，因此不会移动光标。
  React.useLayoutEffect(() => {
    const element = innerRef.current;
    if (!element) return;
    const next = toModelString(modelValue);
    if (element.value !== next) element.value = next;
  }, [modelValue]);

  const onChange = (event) => {
    let next = event.target.value;
    if (modifiers?.number && typeof next === 'string') next = next === '' ? '' : Number(next);
    if (modifiers?.trim && typeof next === 'string') next = next.trim();
    setter(next);
    if (typeof domProps?.onChange === 'function') domProps.onChange(event);
  };

  return React.createElement(tag, {
    ...domProps,
    ref: domRef,
    defaultValue: toModelString(modelValue),
    onChange,
  });
}

// Vue attaches runtime directives after element creation; patch the React
// element here so `v-model`, `v-show` keep their compiled behaviour.
export const withDirectives = (vnode, directives) => {
  if (!React.isValidElement(vnode) || !Array.isArray(directives)) return vnode;
  let props = { ...vnode.props };
  let changed = false;
  for (const entry of directives) {
    const dir = entry?.[0];
    const dirName = dir?.name || dir?.__name || '';
    const value = entry?.[1];
    const modifiers = entry?.[3] || {};
    const isModel = MODEL_DIRECTIVES.has(dirName) || 'onUpdate:modelValue' in props
      || pendingModelSetters.has(vnode);
    if (isModel) {
      const setter = pendingModelSetters.get(vnode) || props['onUpdate:modelValue'];
      // Vue's compiler does not emit a value/checked prop for v-model — the
      // runtime directive writes it. Mirror that here or inputs stay empty.
      const checkbox = dirName === 'vModelCheckbox' || props.type === 'checkbox';
      const radio = dirName === 'vModelRadio' || props.type === 'radio';
      const isSelect = dirName === 'vModelSelect' || vnode.type === 'select';
      const isTextLike = !checkbox && !radio && !isSelect && typeof setter === 'function'
        && (vnode.type === 'textarea'
          || (vnode.type === 'input' && !NON_TEXT_INPUT_TYPES.has(String(props.type || 'text').toLowerCase())));
      if (isTextLike) {
        // 交给 ModelTextField 做非受控管理，避免每次渲染回写 value 重置光标。
        const textProps = { ...props };
        delete textProps.value;
        delete textProps.onChange;
        const forwardedRef = textProps.ref;
        delete textProps.ref;
        return React.createElement(ModelTextField, {
          key: vnode.key ?? undefined,
          tag: vnode.type,
          modelValue: value,
          setter,
          modifiers,
          domProps: textProps,
          forwardedRef,
        });
      }
      if (checkbox) props.checked = value ?? false;
      else props.value = value ?? '';
      if (typeof setter === 'function') {
        props.onChange = (event) => {
          let next = checkbox ? event.target.checked : event.target.value;
          if ((modifiers?.number || dir?.number) && typeof next === 'string') next = next === '' ? '' : Number(next);
          if (modifiers?.trim && typeof next === 'string') next = next.trim();
          setter(next);
          if (typeof vnode.props?.onChange === 'function') {
            vnode.props.onChange(event);
          }
        };
      }
      changed = true;
    } else if (dirName === 'vShow' || dir === vShow) {
      props.style = { ...(props.style || {}), display: value ? '' : 'none' };
      changed = true;
    }
  }
  if (vnode.type === 'select') {
    return React.createElement(CustomSelect, { ...props, key: vnode.key ?? undefined }, props.children);
  }
  return changed ? React.cloneElement(vnode, props) : vnode;
};
export const vModelText = { name: 'vModelText' };
export const vModelDynamic = { name: 'vModelDynamic' };
export const vModelCheckbox = { name: 'vModelCheckbox' };
export const vModelSelect = { name: 'vModelSelect' };
export const vModelRadio = { name: 'vModelRadio' };
export const vShow = { name: 'vShow' };
export const withKeys = (handler, keys) => (event) => {
  const pressed = String(event?.key || '').toLowerCase();
  if (!keys || keys.some((k) => String(k).toLowerCase() === pressed)) return handler(event);
};
export const withModifiers = (handler, modifiers) => (event) => {
  if (modifiers.includes('stop')) event.stopPropagation();
  if (modifiers.includes('prevent')) event.preventDefault();
  if (modifiers.includes('self') && event.target !== event.currentTarget) return;
  return handler(event);
};

// <transition> is compiled to a component with slot functions; render children
// directly (the CSS animation classes in the legacy stylesheet still apply).
export const Transition = ({ children, default: defaultSlot }) => children || (defaultSlot ? defaultSlot() : null);
export const withCtx = (fn) => fn;
