import React from 'react';
import type { SemanticStatus } from '../../types/index.js';
export interface RuiAlertProps {
    title: string;
    description?: string;
    type?: SemanticStatus;
    closable?: boolean;
    className?: string;
    onClose?: () => void;
}
export declare function RuiAlert({ title, description, type, closable, className, onClose, }: RuiAlertProps): React.ReactElement;
//# sourceMappingURL=RuiAlert.d.ts.map