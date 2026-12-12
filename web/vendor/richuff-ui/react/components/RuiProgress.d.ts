import React from 'react';
import type { ProgressStatus } from '../../types/index.js';
export interface RuiProgressProps {
    percent: number;
    status?: ProgressStatus;
    showText?: boolean;
    className?: string;
}
export declare function RuiProgress({ percent, status, showText, className, }: RuiProgressProps): React.ReactElement;
//# sourceMappingURL=RuiProgress.d.ts.map