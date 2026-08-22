/**
 * The usage-display card: a full mirror of the whale widget's hamburger menu,
 * rendered as the content of the first-level 'usage-display' settings
 * section. Every control applies instantly through /dsh-whale/size.json (the
 * same document the menu persists), so the settings page and the on-canvas
 * widget stay in sync both ways.
 *
 * @module dsh-whale-widget/client/UsageDisplayCard
 */
import { type ReactNode } from 'react';
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import { UsageDisplayConfigController, type ConfigListener } from './controller.ts';
/** Card props: locale seat + the shared config controller. */
export type UsageDisplayCardComponentProps = PropsLocale<'whale-widget'> & {
    controller: UsageDisplayConfigController;
};
/**
 * Render the usage-display settings card.
 * @param props - locale copy and the config controller.
 * @returns the card.
 */
export declare function UsageDisplayCard(props: UsageDisplayCardComponentProps): ReactNode;
/** Props the settings section binds for the usage-display page. */
export type UsageDisplaySectionProps = PropsRuntime<'settings.section'> & PropsLocale<'whale-widget'> & {
    controller: UsageDisplayConfigController;
};
/** Render the usage-display card as a first-level settings page. */
export declare function UsageDisplaySection(props: UsageDisplaySectionProps): ReactNode;
/** Re-export for symmetry with sibling packages' card faces. */
export type { ConfigListener };
//# sourceMappingURL=UsageDisplayCard.d.ts.map