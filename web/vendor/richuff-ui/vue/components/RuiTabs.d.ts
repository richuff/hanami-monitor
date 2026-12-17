import { type PropType } from 'vue';
import type { TabItemInput } from '../../types/index.js';
export interface RuiTabsProps {
    items?: readonly TabItemInput[];
    modelValue?: string;
}
export declare const RuiTabs: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    items: {
        type: PropType<readonly TabItemInput[]>;
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    'update:modelValue': (_value: string) => true;
    change: (_value: string) => true;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    items: {
        type: PropType<readonly TabItemInput[]>;
        default: () => never[];
    };
    modelValue: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    onChange?: ((_value: string) => any) | undefined;
    "onUpdate:modelValue"?: ((_value: string) => any) | undefined;
}>, {
    items: readonly TabItemInput[];
    modelValue: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiTabs.d.ts.map