/**
 * Pure-model tests for the usage-display card: normalization, serialization
 * and the scale/close conversions shared with the widget menu.
 */

import { describe, expect, it } from 'vitest'
import {
  closeMsToSeconds,
  configToPayload,
  DEFAULT_CONFIG,
  displayToScale,
  MAX_SCALE,
  MIN_SCALE,
  normalizeConfig,
  scaleToDisplay,
} from '../src/client/model.ts'

describe('normalizeConfig', () => {
  it('fills defaults for an empty document', () => {
    expect(normalizeConfig(undefined)).toEqual(DEFAULT_CONFIG)
    expect(normalizeConfig(null)).toEqual(DEFAULT_CONFIG)
    expect(normalizeConfig({})).toEqual(DEFAULT_CONFIG)
  })

  it('parses a full document into the typed config', () => {
    const raw = {
      enabled: false,
      scale: 2.1,
      sound: true,
      vol: 0.4,
      soundSet: 'fx1',
      usageMode: 'token',
      peakMode: 'liangwen',
      bubbleOn: false,
      turnCostOn: false,
      turnCostCloseMs: 12000,
      scrollGapOn: true,
      scrollGapPx: 22,
    }
    expect(normalizeConfig(raw)).toEqual({
      enabled: false,
      scale: 2.1,
      sound: true,
      vol: 0.4,
      soundSet: 'fx1',
      usageMode: 'token',
      peakMode: 'liangwen',
      bubbleOn: false,
      turnCostOn: false,
      turnCostCloseMs: 12000,
      scrollGapOn: true,
      scrollGapPx: 22,
    })
  })

  it('ignores unknown enum values and clamps numbers', () => {
    const cfg = normalizeConfig({
      soundSet: 'buzzer',
      usageMode: 'sandbox',
      peakMode: 'custom',
      scale: 99,
      vol: -3,
      turnCostCloseMs: -1,
      scrollGapPx: 1.7,
    })
    expect(cfg.soundSet).toBe('duck')
    expect(cfg.usageMode).toBe('ledger')
    expect(cfg.peakMode).toBe('default')
    expect(cfg.scale).toBe(DEFAULT_CONFIG.scale)
    expect(cfg.vol).toBe(0)
    expect(cfg.turnCostCloseMs).toBe(0)
    expect(cfg.scrollGapPx).toBe(2)
  })

  it('treats missing booleans as enabled/on defaults', () => {
    const cfg = normalizeConfig({})
    expect(cfg.enabled).toBe(true)
    expect(cfg.sound).toBe(true)
    expect(cfg.bubbleOn).toBe(true)
    expect(cfg.turnCostOn).toBe(true)
    expect(cfg.scrollGapOn).toBe(false)
  })
})

describe('configToPayload', () => {
  it('serializes every field for the PUT replacement document', () => {
    const payload = configToPayload(DEFAULT_CONFIG)
    expect(payload).toEqual({ ...DEFAULT_CONFIG })
  })
})

describe('scale conversions', () => {
  it('maps the full range to the 1–20 menu steps', () => {
    expect(scaleToDisplay(MIN_SCALE)).toBe(1)
    expect(scaleToDisplay(MAX_SCALE)).toBe(20)
    expect(displayToScale(1)).toBe(MIN_SCALE)
    expect(displayToScale(20)).toBe(MAX_SCALE)
  })

  it('round-trips through the menu mapping', () => {
    for (const display of [1, 5, 10, 15, 20]) {
      expect(scaleToDisplay(displayToScale(display))).toBe(display)
    }
  })

  it('clamps out-of-range inputs', () => {
    expect(displayToScale(0)).toBe(MIN_SCALE)
    expect(displayToScale(99)).toBe(MAX_SCALE)
    expect(displayToScale(Number.NaN)).toBe(MIN_SCALE)
  })
})

describe('closeMsToSeconds', () => {
  it('converts and floors to whole seconds', () => {
    expect(closeMsToSeconds(5000)).toBe(5)
    expect(closeMsToSeconds(0)).toBe(0)
    expect(closeMsToSeconds(1234)).toBe(1)
    expect(closeMsToSeconds(-5)).toBe(0)
  })
})