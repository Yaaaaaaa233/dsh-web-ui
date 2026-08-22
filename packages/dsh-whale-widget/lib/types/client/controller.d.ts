/**
 * Browser-side controller for the usage-display card: reads and writes the
 * whale widget's single config source (/dsh-whale/size.json — the same
 * document the widget's hamburger menu persists), and keeps the card in sync
 * with the widget through the shared 'dshw-config-changed' window event.
 *
 * - Menu change -> widget PUTs size.json and dispatches the event -> this
 *   controller reloads and re-emits.
 * - Card change -> controller PUTs size.json and dispatches the event -> the
 *   widget re-applies the snapshot instantly (change-guarded).
 *
 * @module dsh-whale-widget/client/controller
 */
import { type WhaleWidgetConfig } from './model.ts';
/** Callback receiving every config snapshot / load-state change. */
export type ConfigListener = () => void;
/**
 * Read/write handle over the widget config document. One instance is owned by
 * the client apply body and torn down with the plugin fiber.
 */
export declare class UsageDisplayConfigController {
    private readonly listeners;
    private snapshot;
    private loadFailed;
    private alive;
    private readonly onWindowConfig;
    constructor();
    /** Release the window listener and all card subscriptions. */
    dispose(): void;
    /** Subscribe to snapshot / load-state changes. */
    subscribe(listener: ConfigListener): () => void;
    /** Latest normalized snapshot, or null while the first load is in flight. */
    read(): WhaleWidgetConfig | null;
    /** Whether the last load attempt failed (card shows the retry note). */
    failed(): boolean;
    /** Re-read the config document from the host. */
    load(): void;
    /**
     * Merge a partial update onto the current snapshot and persist it as a full
     * replacement document. Broadcasts the change so the widget re-applies it.
     * @param patch - the fields to change.
     * @returns whether the PUT succeeded.
     */
    setPatch(patch: Partial<WhaleWidgetConfig>): Promise<boolean>;
    private emit;
}
//# sourceMappingURL=controller.d.ts.map