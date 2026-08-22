/**
 * Client plugin body for the vendored whale widget: registers dictionaries and
 * seats the usage-display settings card as a first-level settings section
 * (id 'usage-display', order 130 — the retired pet seat). The card mirrors
 * the widget's hamburger menu over the shared /dsh-whale/size.json document,
 * so no settings namespace is involved: writes are direct HTTP the same way
 * the menu persists them.
 *
 * @module dsh-whale-widget/client
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type WhaleWidgetKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Usage-display card copy. */
        'whale-widget': WhaleWidgetKey;
    }
}
/** Required services: slots (section registry) + locale (copy). */
export declare const inject: string[];
/**
 * Register dictionaries and the first-level usage-display settings section.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
//# sourceMappingURL=index.d.ts.map