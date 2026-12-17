import type { UploadFileItem } from '../../types/index.js';
export interface CreateUploadOptions {
    accept?: string;
    multiple?: boolean;
    hint?: string;
    disabled?: boolean;
    files?: readonly UploadFileItem[];
    className?: string;
    onChange?: (files: UploadFileItem[]) => void;
}
export interface UploadInstance {
    el: HTMLDivElement;
    getFiles: () => UploadFileItem[];
    destroy: () => void;
}
export declare function createUpload({ accept, multiple, hint, disabled, files, className, onChange, }?: CreateUploadOptions): UploadInstance;
//# sourceMappingURL=Upload.d.ts.map