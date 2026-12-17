export interface Vue2VNode {
    readonly tag?: string;
}
export type Vue2Child = Vue2VNode | string | number | boolean | null | undefined;
export type Vue2Children = Vue2Child | readonly Vue2Child[];
export interface Vue2VNodeData {
    key?: string | number;
    class?: string | Record<string, boolean> | readonly string[];
    style?: string | Record<string, string | number>;
    attrs?: Record<string, string | number | boolean | undefined>;
    domProps?: Record<string, string | number | boolean | undefined>;
    props?: Record<string, unknown>;
    on?: Record<string, (event: never) => void>;
}
export type Vue2CreateElement = (tag: string | Vue2ComponentBase, dataOrChildren?: Vue2VNodeData | Vue2Children, children?: Vue2Children) => Vue2VNode;
export interface Vue2ComponentInstance {
    $slots: Record<string, readonly Vue2VNode[] | undefined>;
    $attrs: Record<string, unknown>;
    $el: HTMLElement | undefined;
    $refs: Record<string, HTMLElement | undefined>;
    $emit: (event: string, ...args: unknown[]) => void;
    $nextTick: (cb: () => void) => void;
}
export interface Vue2PropDef<T> {
    type?: unknown;
    default?: T | (() => T);
    required?: boolean;
}
export interface Vue2ComponentBase {
    name: string;
}
export interface Vue2ComponentOptions<Props extends Record<string, unknown>, Data extends Record<string, unknown> = Record<string, never>> extends Vue2ComponentBase {
    props?: {
        [K in keyof Props]: Vue2PropDef<Props[K]>;
    };
    data?: () => Data;
    watch?: Record<string, (this: Vue2ComponentInstance & Props & Data, val: never) => void>;
    mounted?: (this: Vue2ComponentInstance & Props & Data) => void;
    beforeDestroy?: (this: Vue2ComponentInstance & Props & Data) => void;
    methods?: Record<string, (this: Vue2ComponentInstance & Props & Data, ...args: never[]) => unknown>;
    render: (this: Vue2ComponentInstance & Props & Data, h: Vue2CreateElement) => Vue2VNode | null;
}
export interface Vue2DirectiveBinding {
    value?: string;
}
export interface Vue2Directive {
    bind?: (el: HTMLElement, binding: Vue2DirectiveBinding) => void;
    update?: (el: HTMLElement, binding: Vue2DirectiveBinding) => void;
}
export interface Vue2Constructor {
    component: (name: string, definition: Vue2ComponentBase) => void;
    directive: (name: string, definition: Vue2Directive) => void;
    prototype: Record<string, unknown>;
}
export interface Vue2Plugin<Options = Record<string, unknown>> {
    install: (Vue: Vue2Constructor, options?: Options) => void;
}
//# sourceMappingURL=types.d.ts.map