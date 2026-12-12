import React from 'react';
import type { UploadFileItem } from '../../types/index.js';
export interface RuiUploadProps {
    files: readonly UploadFileItem[];
    accept?: string;
    multiple?: boolean;
    hint?: string;
    disabled?: boolean;
    className?: string;
    onChange?: (files: UploadFileItem[]) => void;
}
export declare function RuiUpload({ files, accept, multiple, hint, disabled, className, onChange, }: RuiUploadProps): React.ReactElement;
//# sourceMappingURL=RuiUpload.d.ts.map