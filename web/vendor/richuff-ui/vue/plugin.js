import { initTooltip } from '../core/tooltip.js';
import { toast } from '../core/toast.js';
import { RuiIcon } from './components/RuiIcon.js';
import { RuiButton } from './components/RuiButton.js';
import { RuiCard } from './components/RuiCard.js';
import { RuiBadge } from './components/RuiBadge.js';
import { RuiStatusDot } from './components/RuiStatusDot.js';
import { RuiInput } from './components/RuiInput.js';
import { RuiSwitch } from './components/RuiSwitch.js';
import { RuiTabs } from './components/RuiTabs.js';
import { RuiSelect } from './components/RuiSelect.js';
import { RuiModal } from './components/RuiModal.js';
import { RuiSkeleton } from './components/RuiSkeleton.js';
import { vTooltip } from './directives.js';
export const RichuffUIPlugin = {
    install(app, { autoTooltip = true } = {}) {
        const components = {
            RuiIcon,
            RuiButton,
            RuiCard,
            RuiBadge,
            RuiStatusDot,
            RuiInput,
            RuiSwitch,
            RuiTabs,
            RuiSelect,
            RuiModal,
            RuiSkeleton,
        };
        for (const [name, comp] of Object.entries(components)) {
            app.component(name, comp);
        }
        app.directive('tooltip', vTooltip);
        app.config.globalProperties.$toast = toast;
        if (autoTooltip && typeof document !== 'undefined') {
            initTooltip();
        }
    },
};
//# sourceMappingURL=plugin.js.map