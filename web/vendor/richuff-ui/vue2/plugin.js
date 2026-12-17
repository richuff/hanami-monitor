import { initTooltip } from '../core/tooltip.js';
import { toast } from '../core/toast.js';
import { RuiIcon } from './components/RuiIcon.js';
import { RuiButton } from './components/RuiButton.js';
import { RuiLink } from './components/RuiLink.js';
import { RuiDivider } from './components/RuiDivider.js';
import { RuiSpace } from './components/RuiSpace.js';
import { RuiCard } from './components/RuiCard.js';
import { RuiBadge } from './components/RuiBadge.js';
import { RuiStatusDot } from './components/RuiStatusDot.js';
import { RuiTag } from './components/RuiTag.js';
import { RuiAvatar } from './components/RuiAvatar.js';
import { RuiProgress } from './components/RuiProgress.js';
import { RuiStatistic } from './components/RuiStatistic.js';
import { RuiLineChart } from './components/RuiLineChart.js';
import { RuiBarChart } from './components/RuiBarChart.js';
import { RuiPieChart } from './components/RuiPieChart.js';
import { RuiTable } from './components/RuiTable.js';
import { RuiPagination } from './components/RuiPagination.js';
import { RuiCollapse } from './components/RuiCollapse.js';
import { RuiTimeline } from './components/RuiTimeline.js';
import { RuiEmpty } from './components/RuiEmpty.js';
import { RuiDescriptions } from './components/RuiDescriptions.js';
import { RuiInput } from './components/RuiInput.js';
import { RuiInputNumber } from './components/RuiInputNumber.js';
import { RuiCheckbox } from './components/RuiCheckbox.js';
import { RuiRadioGroup } from './components/RuiRadioGroup.js';
import { RuiSwitch } from './components/RuiSwitch.js';
import { RuiSelect } from './components/RuiSelect.js';
import { RuiSlider } from './components/RuiSlider.js';
import { RuiRate } from './components/RuiRate.js';
import { RuiDatePicker } from './components/RuiDatePicker.js';
import { RuiUpload } from './components/RuiUpload.js';
import { RuiTabs } from './components/RuiTabs.js';
import { RuiBreadcrumb } from './components/RuiBreadcrumb.js';
import { RuiSteps } from './components/RuiSteps.js';
import { RuiDropdown } from './components/RuiDropdown.js';
import { RuiAlert } from './components/RuiAlert.js';
import { RuiModal } from './components/RuiModal.js';
import { RuiDrawer } from './components/RuiDrawer.js';
import { RuiPopconfirm } from './components/RuiPopconfirm.js';
import { RuiResult } from './components/RuiResult.js';
import { RuiSkeleton } from './components/RuiSkeleton.js';
import { vTooltip } from './directives.js';
export const RichuffUIPlugin = {
    install(Vue, { autoTooltip = true } = {}) {
        const components = {
            RuiIcon,
            RuiButton,
            RuiLink,
            RuiDivider,
            RuiSpace,
            RuiCard,
            RuiBadge,
            RuiStatusDot,
            RuiTag,
            RuiAvatar,
            RuiProgress,
            RuiStatistic,
            RuiLineChart,
            RuiBarChart,
            RuiPieChart,
            RuiTable,
            RuiPagination,
            RuiCollapse,
            RuiTimeline,
            RuiEmpty,
            RuiDescriptions,
            RuiInput,
            RuiInputNumber,
            RuiCheckbox,
            RuiRadioGroup,
            RuiSwitch,
            RuiSelect,
            RuiSlider,
            RuiRate,
            RuiDatePicker,
            RuiUpload,
            RuiTabs,
            RuiBreadcrumb,
            RuiSteps,
            RuiDropdown,
            RuiAlert,
            RuiModal,
            RuiDrawer,
            RuiPopconfirm,
            RuiResult,
            RuiSkeleton,
        };
        for (const [name, comp] of Object.entries(components)) {
            Vue.component(name, comp);
        }
        Vue.directive('tooltip', vTooltip);
        Vue.prototype.$toast = toast;
        if (autoTooltip && typeof document !== 'undefined') {
            initTooltip();
        }
    },
};
//# sourceMappingURL=plugin.js.map