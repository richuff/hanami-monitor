import type { UploadFileItem } from '../../types/index.js';
import type { Vue2ComponentOptions } from '../types.js';
export interface RuiUploadProps extends Record<string, unknown> {
    value: readonly UploadFileItem[];
    accept: string;
    multiple: boolean;
    hint: string;
    disabled: boolean;
}
interface RuiUploadData extends Record<string, unknown> {
    dragOver: boolean;
}
export declare const RuiUpload: Vue2ComponentOptions<RuiUploadProps, RuiUploadData>;
export {};
//# sourceMappingURL=RuiUpload.d.ts.map