import { type PropType } from 'vue';
export interface RuiIconProps {
    name?: string;
    size?: string | number;
    strokeWidth?: string | number;
    spin?: boolean;
    title?: string;
}
export declare const RuiIcon: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    name: {
        type: StringConstructor;
        default: string;
    };
    size: {
        type: PropType<string | number>;
        default: string;
    };
    strokeWidth: {
        type: PropType<string | number>;
        default: number;
    };
    spin: {
        type: BooleanConstructor;
        default: boolean;
    };
    title: {
        type: StringConstructor;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    name: {
        type: StringConstructor;
        default: string;
    };
    size: {
        type: PropType<string | number>;
        default: string;
    };
    strokeWidth: {
        type: PropType<string | number>;
        default: number;
    };
    spin: {
        type: BooleanConstructor;
        default: boolean;
    };
    title: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    size: string | number;
    strokeWidth: string | number;
    title: string;
    spin: boolean;
    name: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiIcon.d.ts.map