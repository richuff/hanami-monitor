export const vTooltip = {
    mounted(el, binding) {
        if (binding.value)
            el.setAttribute('data-tooltip', binding.value);
    },
    updated(el, binding) {
        if (binding.value)
            el.setAttribute('data-tooltip', binding.value);
        else
            el.removeAttribute('data-tooltip');
    },
};
//# sourceMappingURL=directives.js.map