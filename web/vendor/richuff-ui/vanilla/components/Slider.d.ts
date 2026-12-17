export interface CreateSliderOptions {
    value?: number;
    min?: number;
    max?: number;
    step?: number;
    showValue?: boolean;
    disabled?: boolean;
    className?: string;
    onChange?: (value: number) => void;
}
export interface SliderInstance {
    el: HTMLDivElement;
    getValue: () => number;
    setValue: (value: number) => void;
    destroy: () => void;
}
export declare function createSlider({ value, min, max, step, showValue, disabled, className, onChange, }?: CreateSliderOptions): SliderInstance;
//# sourceMappingURL=Slider.d.ts.map