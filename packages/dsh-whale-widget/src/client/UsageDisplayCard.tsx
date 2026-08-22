/**
 * The usage-display card: a full mirror of the whale widget's hamburger menu,
 * rendered as the content of the first-level 'usage-display' settings
 * section. Every control applies instantly through /dsh-whale/size.json (the
 * same document the menu persists), so the settings page and the on-canvas
 * widget stay in sync both ways.
 *
 * @module dsh-whale-widget/client/UsageDisplayCard
 */

import { useEffect, useState, type ReactNode } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
// Type-only: pulls the settings-surface SlotMap merge (the 'settings.section' entry).
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import { UsageDisplayConfigController, type ConfigListener } from './controller.ts'
import {
  displayToScale,
  MAX_SCALE,
  MIN_SCALE,
  scaleToDisplay,
  type PeakMode,
  type SoundSet,
  type UsageMode,
  type WhaleWidgetConfig,
} from './model.ts'
import css from './usage-display.module.css'

/** Card props: locale seat + the shared config controller. */
export type UsageDisplayCardComponentProps =
  PropsLocale<'whale-widget'>
  & { controller: UsageDisplayConfigController }

/**
 * Render the usage-display settings card.
 * @param props - locale copy and the config controller.
 * @returns the card.
 */
export function UsageDisplayCard(props: UsageDisplayCardComponentProps): ReactNode {
  const { t, controller } = props
  const [cfg, setCfg] = useState<WhaleWidgetConfig | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const unsubscribe: () => void = controller.subscribe(() => {
      setCfg(controller.read())
      setFailed(controller.failed())
    })
    controller.load()
    return unsubscribe
  }, [controller])

  if (cfg === null) {
    return (
      <div className={css.card}>
        <p className={css.note} role="status">{failed ? t('loadFailed') : t('loading')}</p>
      </div>
    )
  }

  // Optimistic local update + persist; the server response re-normalizes the
  // snapshot and the widget re-applies it via the broadcast event.
  const patch = (update: Partial<WhaleWidgetConfig>): void => {
    setCfg({ ...cfg, ...update })
    void controller.setPatch(update).then((ok) => {
      if (!ok) controller.load()
    })
  }

  return (
    <div className={css.card}>
      <p className={css.desc}>{t('description')}</p>
      <p className={css.syncNote}>{t('syncNote')}</p>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-enabled">{t('enabled')}</label>
          <input
            id="whale-enabled"
            type="checkbox"
            className={css.check}
            checked={cfg.enabled}
            onChange={(event) => patch({ enabled: event.target.checked })}
          />
        </div>
        <p className={css.hint}>{t('enabledHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-scale">{t('scale')}</label>
          <span className={css.row}>
            <input
              id="whale-scale"
              type="range"
              className={css.range}
              min={MIN_SCALE}
              max={MAX_SCALE}
              step={0.1}
              value={cfg.scale}
              onChange={(event) => patch({ scale: Number(event.target.value) })}
            />
            <input
              type="number"
              className={css.number}
              min={1}
              max={20}
              step={1}
              value={scaleToDisplay(cfg.scale)}
              onChange={(event) => patch({ scale: displayToScale(Number(event.target.value)) })}
            />
          </span>
        </div>
        <p className={css.hint}>{t('scaleHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-sound">{t('sound')}</label>
          <select
            id="whale-sound"
            className={css.select}
            value={cfg.soundSet}
            onChange={(event) => patch({ soundSet: event.target.value as SoundSet })}
          >
            <option value="duck">{t('soundDuck')}</option>
            <option value="fx1">{t('soundFx1')}</option>
          </select>
        </div>
        <p className={css.hint}>{t('soundHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-volume">{t('volume')}</label>
          <span className={css.row}>
            <input
              id="whale-volume"
              type="range"
              className={css.range}
              min={0}
              max={1}
              step={0.05}
              value={cfg.vol}
              onChange={(event) => patch({ vol: Number(event.target.value) })}
            />
            <span className={css.unit}>{Math.round(cfg.vol * 100)}%</span>
          </span>
        </div>
        <p className={css.hint}>{t('volumeHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-usage">{t('usage')}</label>
          <select
            id="whale-usage"
            className={css.select}
            value={cfg.usageMode}
            onChange={(event) => patch({ usageMode: event.target.value as UsageMode })}
          >
            <option value="ledger">{t('usageLedger')}</option>
            <option value="token">{t('usageToken')}</option>
          </select>
        </div>
        <p className={css.hint}>{t('usageHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-peak">{t('peak')}</label>
          <select
            id="whale-peak"
            className={css.select}
            value={cfg.peakMode}
            onChange={(event) => patch({ peakMode: event.target.value as PeakMode })}
          >
            <option value="default">{t('peakDefault')}</option>
            <option value="liangwen">{t('peakLiangwen')}</option>
            <option value="qiangqiang">{t('peakQiangqiang')}</option>
          </select>
        </div>
        <p className={css.hint}>{t('peakHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-bubble">{t('bubble')}</label>
          <input
            id="whale-bubble"
            type="checkbox"
            className={css.check}
            checked={cfg.bubbleOn}
            onChange={(event) => patch({ bubbleOn: event.target.checked })}
          />
        </div>
        <p className={css.hint}>{t('bubbleHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-turn-cost">{t('turnCost')}</label>
          <span className={css.row}>
            <input
              id="whale-turn-cost"
              type="checkbox"
              className={css.check}
              checked={cfg.turnCostOn}
              onChange={(event) => patch({ turnCostOn: event.target.checked })}
            />
            <span className={css.subLabel}>{t('autoClose')}</span>
            <input
              type="number"
              className={css.number}
              min={0}
              step={1}
              disabled={!cfg.turnCostOn}
              value={cfg.turnCostCloseMs / 1000}
              onChange={(event) => patch({ turnCostCloseMs: Math.max(0, Math.round(Number(event.target.value) || 0)) * 1000 })}
            />
            <span className={css.unit}>{t('seconds')}</span>
          </span>
        </div>
        <p className={css.hint}>{t('turnCostHint')}</p>
        <p className={css.hint}>{t('autoCloseHint')}</p>
      </div>

      <div className={css.field}>
        <div className={css.fieldHead}>
          <label className={css.label} htmlFor="whale-scroll-gap">{t('scrollGap')}</label>
          <span className={css.row}>
            <input
              id="whale-scroll-gap"
              type="checkbox"
              className={css.check}
              checked={cfg.scrollGapOn}
              onChange={(event) => patch({ scrollGapOn: event.target.checked })}
            />
            <span className={css.subLabel}>{t('width')}</span>
            <input
              type="number"
              className={css.number}
              min={0}
              step={1}
              disabled={!cfg.scrollGapOn}
              value={cfg.scrollGapPx}
              onChange={(event) => patch({ scrollGapPx: Math.max(0, Math.round(Number(event.target.value) || 0)) })}
            />
            <span className={css.unit}>{t('px')}</span>
          </span>
        </div>
        <p className={css.hint}>{t('scrollGapHint')}</p>
      </div>
    </div>
  )
}

/** Props the settings section binds for the usage-display page. */
export type UsageDisplaySectionProps =
  PropsRuntime<'settings.section'>
  & PropsLocale<'whale-widget'>
  & { controller: UsageDisplayConfigController }

/** Render the usage-display card as a first-level settings page. */
export function UsageDisplaySection(props: UsageDisplaySectionProps): ReactNode {
  const { t, controller } = props
  return (
    <ul className={css.sectionList}>
      <UsageDisplayCard t={t} controller={controller} />
    </ul>
  )
}

/** Re-export for symmetry with sibling packages' card faces. */
export type { ConfigListener }