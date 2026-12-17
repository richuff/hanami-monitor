export interface CreateInputOptions {
    value?: string;
    placeholder?: string;
    disabled?: boolean;
    textarea?: boolean;
    rows?: number;
    type?: string;
    className?: string;
    onInput?: (value: string, event: Event) => void;
    onChange?: (value: string, event: Event) => void;
}
export interface InputInstance {
    el: HTMLInputElement | HTMLTextAreaElement;
    getValue: () => string;
    setValue: (value: string) => void;
    destroy: () => void;
}
export declare function createInput({ value, placeholder, disabled, textarea, rows, type, className, onInput, onChange, }?: CreateInputOptions): InputInstance;
//# sourceMappingURL=Input.d.ts.map