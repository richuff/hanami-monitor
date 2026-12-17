import { type PropType } from 'vue';
import type { CardVariant } from '../../types/index.js';
export interface RuiCardProps {
    title?: string;
    variant?: CardVariant;
    interactive?: boolean;
}
export declare const RuiCard: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: PropType<CardVariant>;
        default: string;
    };
    interactive: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    title: {
        type: StringConstructor;
        default: string;
    };
    variant: {
        type: PropType<CardVariant>;
        default: string;
    };
    interactive: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{}>, {
    title: string;
    variant: CardVariant;
    interactive: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiCard.d.ts.map