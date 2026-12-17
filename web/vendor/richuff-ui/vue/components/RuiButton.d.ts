import { type PropType } from 'vue';
import type { ButtonSize, ButtonVariant } from '../../types/index.js';
export interface RuiButtonProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    icon?: string;
    loading?: boolean;
    disabled?: boolean;
    tooltip?: string;
    type?: 'button' | 'submit' | 'reset';
}
export declare const RuiButton: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<ButtonVariant>;
        default: string;
    };
    size: {
        type: PropType<ButtonSize>;
        default: string;
    };
    icon: {
        type: StringConstructor;
        default: string;
    };
    loading: {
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
    type: {
        type: PropType<"button" | "submit" | "reset">;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    click: (_e: MouseEvent) => true;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<ButtonVariant>;
        default: string;
    };
    size: {
        type: PropType<ButtonSize>;
        default: string;
    };
    icon: {
        type: StringConstructor;
        default: string;
    };
    loading: {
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
    type: {
        type: PropType<"button" | "submit" | "reset">;
        default: string;
    };
}>> & Readonly<{
    onClick?: ((_e: MouseEvent) => any) | undefined;
}>, {
    size: ButtonSize;
    tooltip: string;
    type: "button" | "reset" | "submit";
    variant: ButtonVariant;
    icon: string;
    loading: boolean;
    disabled: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiButton.d.ts.map