import { type PropType } from 'vue';
import type { SelectOptionInput, SelectOptionItem } from '../../types/index.js';
export interface RuiSelectProps {
    options?: readonly SelectOptionInput[];
    modelValue?: string | number;
    placeholder?: string;
    searchPlaceholder?: string;
    searchable?: boolean | 'auto';
    fullWidth?: boolean;
    disabled?: boolean;
    tooltip?: string;
}
export declare const RuiSelect: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<readonly SelectOptionInput[]>;
        default: () => never[];
    };
    modelValue: {
        type: PropType<string | number>;
        default: string;
    };
    placeholder: {
        type: StringConstructor;
        default: string;
    };
    searchPlaceholder: {
        type: StringConstructor;
        default: string;
    };
    searchable: {
        type: PropType<boolean | "auto">;
        default: string;
    };
    fullWidth: {
        type: BooleanConstructor;
        default: boolean;
    };
    disabled: {
        type: BooleanConstructor;
        default: boolean;
    };
    tooltip: {
        type: StringConstructor;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    'update:modelValue': (_value: string) => true;
    change: (_value: string, _item: SelectOptionItem) => true;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    options: {
        type: PropType<readonly SelectOptionInput[]>;
        default: () => never[];
    };
    modelValue: {
        type: PropType<string | number>;
        default: string;
    };
    placeholder: {
        type: StringConstructor;
        default: string;
    };
    searchPlaceholder: {
        type: StringConstructor;
        default: string;
    };
    searchable: {
        type: PropType<boolean | "auto">;
        default: string;
    };
    fullWidth: {
        type: BooleanConstructor;
        default: boolean;
    };
    disabled: {
        type: BooleanConstructor;
        default: boolean;
    };
    tooltip: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{
    onChange?: ((_value: string, _item: SelectOptionItem) => any) | undefined;
    "onUpdate:modelValue"?: ((_value: string) => any) | undefined;
}>, {
    fullWidth: boolean;
    tooltip: string;
    disabled: boolean;
    placeholder: string;
    options: readonly SelectOptionInput[];
    searchPlaceholder: string;
    searchable: boolean | "auto";
    modelValue: string | number;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiSelect.d.ts.map