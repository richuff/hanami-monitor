import { type PropType } from 'vue';
import type { BadgeVariant, StatusDotType } from '../../types/index.js';
export interface RuiBadgeProps {
    variant?: BadgeVariant;
    dotStatus?: StatusDotType | '';
}
export declare const RuiBadge: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<BadgeVariant>;
        default: string;
    };
    dotStatus: {
        type: PropType<StatusDotType | "">;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    variant: {
        type: PropType<BadgeVariant>;
        default: string;
    };
    dotStatus: {
        type: PropType<StatusDotType | "">;
        default: string;
    };
}>> & Readonly<{}>, {
    variant: BadgeVariant;
    dotStatus: "" | StatusDotType;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
//# sourceMappingURL=RuiBadge.d.ts.map