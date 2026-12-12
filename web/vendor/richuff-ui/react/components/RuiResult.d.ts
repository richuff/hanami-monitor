import React from 'react';
import type { SemanticStatus } from '../../types/index.js';
export interface RuiResultProps {
    status?: SemanticStatus;
    title: string;
    subtitle?: string;
    extra?: React.ReactNode;
    className?: string;
}
export declare function RuiResult({ status, title, subtitle, extra, className, }: RuiResultProps): React.ReactElement;
//# sourceMappingURL=RuiResult.d.ts.map