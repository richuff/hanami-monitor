export const vTooltip = {
    bind(el, binding) {
        if (binding.value)
            el.setAttribute('data-tooltip', binding.value);
    },
    update(el, binding) {
        if (binding.value)
            el.setAttribute('data-tooltip', binding.value);
        else
            el.removeAttribute('data-tooltip');
    },
};
//# sourceMappingURL=directives.js.map