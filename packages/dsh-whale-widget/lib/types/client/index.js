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
import { UsageDisplayConfigController } from "./controller.js";
import { NS, en, zh } from "./locales.js";
import { UsageDisplaySection } from "./UsageDisplayCard.js";
/** Required services: slots (section registry) + locale (copy). */
export const inject = ['slots', 'locale'];
/**
 * Register dictionaries and the first-level usage-display settings section.
 * @param ctx - client root context.
 */
export function apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'whale-widget: dictionaries');
    const controller = new UsageDisplayConfigController();
    ctx.effect(() => () => controller.dispose(), 'whale-widget: controller dispose');
    ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'usage-display',
        order: 130,
        label: () => ctx.locale.bind('whale-widget')('title'),
        locale: 'whale-widget',
        inject: () => ({ controller }),
    }, UsageDisplaySection));
}
