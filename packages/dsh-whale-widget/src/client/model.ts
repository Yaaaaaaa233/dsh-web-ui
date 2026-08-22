/**
 * Pure config model for the usage-display card: the /dsh-whale/size.json
 * snapshot shape plus the conversion helpers shared with the widget's own
 * hamburger menu. Kept free of DOM/SDK so the card logic is unit-testable.
 *
 * @module dsh-whale-widget/client/model
 */

/** Widget scale bounds, mirroring the vendored host (MIN_SCALE/MAX_SCALE). */
export const MIN_SCALE = 0.6
export const MAX_SCALE = 2.5

/** Sound preset ids, in menu order. */
export const SOUND_SET_IDS = ['duck', 'fx1'] as const
/** Usage-accounting modes, in menu order. */
export const USAGE_MODE_IDS = ['ledger', 'token'] as const
/** Peak-copy presets, in menu order. */
export const PEAK_MODE_IDS = ['default', 'liangwen', 'qiangqiang'] as const

export type SoundSet = (typeof SOUND_SET_IDS)[number]
export type UsageMode = (typeof USAGE_MODE_IDS)[number]
export type PeakMode = (typeof PEAK_MODE_IDS)[number]

/** One full widget-config snapshot (the size.json document after normalization). */
export interface WhaleWidgetConfig {
  /** Master switch: hides the widget and suspends polling when off. */
  enabled: boolean
  /** Widget scale factor (0.6–2.5). */
  scale: number
  /** Sound enabled (vol > 0). */
  sound: boolean
  /** Volume, 0–1. */
  vol: number
  /** Sound preset id. */
  soundSet: SoundSet
  /** Usage-accounting mode. */
  usageMode: UsageMode
  /** Peak-copy preset. */
  peakMode: PeakMode
  /** Thought-bubble toggle. */
  bubbleOn: boolean
  /** Per-turn cost bubble toggle. */
  turnCostOn: boolean
  /** Auto-close delay for the cost bubble, ms (0 = never). */
  turnCostCloseMs: number
  /** Scrollbar clearance toggle. */
  scrollGapOn: boolean
  /** Scrollbar clearance, px. */
  scrollGapPx: number
}

/** Factory defaults, matching the vendored host readSizeConfig fallbacks. */
export const DEFAULT_CONFIG: WhaleWidgetConfig = {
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
}

/** Clamp a finite number into [lo, hi] (NaN falls back to `fallback`). */
function clampNumber(value: unknown, lo: number, hi: number, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback
}

/** Pick `value` iff it is one of `allowed`; otherwise return `fallback`. */
function asOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback
}

/**
 * Normalize a raw size.json document (host readSizeConfig output, or an empty
 * body) into the full config with defaults.
 * @param raw - the parsed JSON document as served by GET /dsh-whale/size.json.
 */
export function normalizeConfig(raw: unknown): WhaleWidgetConfig {
  const d = (raw ?? {}) as Record<string, unknown>
  const scale = Number(d.scale)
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
  }
}

/** Serialize a config for PUT /dsh-whale/size.json (full replacement document). */
export function configToPayload(config: WhaleWidgetConfig): Record<string, unknown> {
  return { ...config }
}

/** Menu number (1–20) for a scale factor — mirrors the widget's scaleToDisplay. */
export function scaleToDisplay(scale: number): number {
  return Math.round((scale - MIN_SCALE) / ((MAX_SCALE - MIN_SCALE) / 19)) + 1
}

/** Scale factor for a menu number (1–20) — mirrors the widget's number input. */
export function displayToScale(display: number): number {
  const v = Math.max(1, Math.min(20, Math.round(Number(display) || 1)))
  const raw = MIN_SCALE + (v - 1) * ((MAX_SCALE - MIN_SCALE) / 19)
  return Math.round(raw * 10) / 10
}

/** Auto-close display value in seconds (0 = never). */
export function closeMsToSeconds(ms: number): number {
  return Math.round(Math.max(0, ms) / 1000)
}