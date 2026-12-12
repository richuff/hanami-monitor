export type SvgNodeTuple = readonly [tag: string, attrs: Readonly<Record<string, string>>];
export type IconRegistry = Readonly<Record<string, readonly SvgNodeTuple[]>>;
export declare const FA_TO_LUCIDE: Readonly<Record<string, string>>;
export declare const LUCIDE_ICONS: IconRegistry;
export declare function resolveIconName(nameOrClass?: string): string;
//# sourceMappingURL=lucideRegistry.d.ts.map