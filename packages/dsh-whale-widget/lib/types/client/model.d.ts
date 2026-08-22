/**
 * Pure config model for the usage-display card: the /dsh-whale/size.json
 * snapshot shape plus the conversion helpers shared with the widget's own
 * hamburger menu. Kept free of DOM/SDK so the card logic is unit-testable.
 *
 * @module dsh-whale-widget/client/model
 */
/** Widget scale bounds, mirroring the vendored host (MIN_SCALE/MAX_SCALE). */
export declare const MIN_SCALE = 0.6;
export declare const MAX_SCALE = 2.5;
/** Sound preset ids, in menu order. */
export declare const SOUND_SET_IDS: readonly ["duck", "fx1"];
/** Usage-accounting modes, in menu order. */
export declare const USAGE_MODE_IDS: readonly ["ledger", "token"];
/** Peak-copy presets, in menu order. */
export declare const PEAK_MODE_IDS: readonly ["default", "liangwen", "qiangqiang"];
export type SoundSet = (typeof SOUND_SET_IDS)[number];
export type UsageMode = (typeof USAGE_MODE_IDS)[number];
export type PeakMode = (typeof PEAK_MODE_IDS)[number];
/** One full widget-config snapshot (the size.json document after normalization). */
export interface WhaleWidgetConfig {
    /** Master switch: hides the widget and suspends polling when off. */
    enabled: boolean;
    /** Widget scale factor (0.6–2.5). */
    scale: number;
    /** Sound enabled (vol > 0). */
    sound: boolean;
    /** Volume, 0–1. */
    vol: number;
    /** Sound preset id. */
    soundSet: SoundSet;
    /** Usage-accounting mode. */
    usageMode: UsageMode;
    /** Peak-copy preset. */
    peakMode: PeakMode;
    /** Thought-bubble toggle. */
    bubbleOn: boolean;
    /** Per-turn cost bubble toggle. */
    turnCostOn: boolean;
    /** Auto-close delay for the cost bubble, ms (0 = never). */
    turnCostCloseMs: number;
    /** Scrollbar clearance toggle. */
    scrollGapOn: boolean;
    /** Scrollbar clearance, px. */
    scrollGapPx: number;
}
/** Factory defaults, matching the vendored host readSizeConfig fallbacks. */
export declare const DEFAULT_CONFIG: WhaleWidgetConfig;
/**
 * Normalize a raw size.json document (host readSizeConfig output, or an empty
 * body) into the full config with defaults.
 * @param raw - the parsed JSON document as served by GET /dsh-whale/size.json.
 */
export declare function normalizeConfig(raw: unknown): WhaleWidgetConfig;
/** Serialize a config for PUT /dsh-whale/size.json (full replacement document). */
export declare function configToPayload(config: WhaleWidgetConfig): Record<string, unknown>;
/** Menu number (1–20) for a scale factor — mirrors the widget's scaleToDisplay. */
export declare function scaleToDisplay(scale: number): number;
/** Scale factor for a menu number (1–20) — mirrors the widget's number input. */
export declare function displayToScale(display: number): number;
/** Auto-close display value in seconds (0 = never). */
export declare function closeMsToSeconds(ms: number): number;
//# sourceMappingURL=model.d.ts.map