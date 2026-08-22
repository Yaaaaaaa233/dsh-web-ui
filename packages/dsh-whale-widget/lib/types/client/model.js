/**
 * Pure config model for the usage-display card: the /dsh-whale/size.json
 * snapshot shape plus the conversion helpers shared with the widget's own
 * hamburger menu. Kept free of DOM/SDK so the card logic is unit-testable.
 *
 * @module dsh-whale-widget/client/model
 */
/** Widget scale bounds, mirroring the vendored host (MIN_SCALE/MAX_SCALE). */
export const MIN_SCALE = 0.6;
export const MAX_SCALE = 2.5;
/** Sound preset ids, in menu order. */
export const SOUND_SET_IDS = ['duck', 'fx1'];
/** Usage-accounting modes, in menu order. */
export const USAGE_MODE_IDS = ['ledger', 'token'];
/** Peak-copy presets, in menu order. */
export const PEAK_MODE_IDS = ['default', 'liangwen', 'qiangqiang'];
/** Factory defaults, matching the vendored host readSizeConfig fallbacks. */
export const DEFAULT_CONFIG = {
    enabled: true,
    scale: 1.5,
    sound: true,
    vol: 0.9,
    soundSet: 'duck',
    usageMode: 'ledger',
    peakMode: 'default',
    bubbleOn: true,
    turnCostOn: true,
    turnCostCloseMs: 5000,
    scrollGapOn: false,
    scrollGapPx: 17,
};
/** Clamp a finite number into [lo, hi] (NaN falls back to `fallback`). */
function clampNumber(value, lo, hi, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
}
/** Pick `value` iff it is one of `allowed`; otherwise return `fallback`. */
function asOneOf(value, allowed, fallback) {
    return allowed.includes(value) ? value : fallback;
}
/**
 * Normalize a raw size.json document (host readSizeConfig output, or an empty
 * body) into the full config with defaults.
 * @param raw - the parsed JSON document as served by GET /dsh-whale/size.json.
 */
export function normalizeConfig(raw) {
    const d = (raw ?? {});
    const scale = Number(d.scale);
    return {
        enabled: d.enabled !== false,
        scale: Number.isFinite(scale) && scale >= MIN_SCALE - 0.001 && scale <= MAX_SCALE + 0.001
            ? scale
            : DEFAULT_CONFIG.scale,
        sound: d.sound !== false,
        vol: clampNumber(d.vol, 0, 1, DEFAULT_CONFIG.vol),
        soundSet: asOneOf(d.soundSet, SOUND_SET_IDS, DEFAULT_CONFIG.soundSet),
        usageMode: asOneOf(d.usageMode, USAGE_MODE_IDS, DEFAULT_CONFIG.usageMode),
        peakMode: asOneOf(d.peakMode, PEAK_MODE_IDS, DEFAULT_CONFIG.peakMode),
        bubbleOn: d.bubbleOn !== false,
        turnCostOn: d.turnCostOn !== false,
        turnCostCloseMs: clampNumber(d.turnCostCloseMs, 0, Number.MAX_SAFE_INTEGER, DEFAULT_CONFIG.turnCostCloseMs),
        scrollGapOn: d.scrollGapOn === true,
        // Round like the host readSizeConfig (wheel/scrollbar clearance is pixel-int).
        scrollGapPx: Math.round(clampNumber(d.scrollGapPx, 0, Number.MAX_SAFE_INTEGER, DEFAULT_CONFIG.scrollGapPx)),
    };
}
/** Serialize a config for PUT /dsh-whale/size.json (full replacement document). */
export function configToPayload(config) {
    return { ...config };
}
/** Menu number (1–20) for a scale factor — mirrors the widget's scaleToDisplay. */
export function scaleToDisplay(scale) {
    return Math.round((scale - MIN_SCALE) / ((MAX_SCALE - MIN_SCALE) / 19)) + 1;
}
/** Scale factor for a menu number (1–20) — mirrors the widget's number input. */
export function displayToScale(display) {
    const v = Math.max(1, Math.min(20, Math.round(Number(display) || 1)));
    const raw = MIN_SCALE + (v - 1) * ((MAX_SCALE - MIN_SCALE) / 19);
    return Math.round(raw * 10) / 10;
}
/** Auto-close display value in seconds (0 = never). */
export function closeMsToSeconds(ms) {
    return Math.round(Math.max(0, ms) / 1000);
}
