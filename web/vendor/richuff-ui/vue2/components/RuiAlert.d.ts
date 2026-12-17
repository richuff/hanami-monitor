import type { SemanticStatus } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiAlertProps extends Record<string, unknown> {
    title: string;
    description: string;
    type: SemanticStatus;
    closable: boolean;
}
export declare const RuiAlert: Vue2ComponentOptions<RuiAlertProps>;
//# sourceMappingURL=RuiAlert.d.ts.map