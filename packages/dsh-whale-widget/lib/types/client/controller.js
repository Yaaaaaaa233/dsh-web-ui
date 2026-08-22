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
import { DEFAULT_CONFIG, configToPayload, normalizeConfig } from "./model.js";
/** Same-origin endpoints served by the vendored host (lib/index.js). */
const SIZE_URL = '/dsh-whale/size.json';
/** Window event the widget broadcasts after its own menu writes size.json. */
const CONFIG_CHANGED_EVENT = 'dshw-config-changed';
/**
 * Read/write handle over the widget config document. One instance is owned by
 * the client apply body and torn down with the plugin fiber.
 */
export class UsageDisplayConfigController {
    listeners = new Set();
    snapshot = null;
    loadFailed = false;
    alive = true;
    onWindowConfig = () => {
        this.load();
    };
    constructor() {
        window.addEventListener(CONFIG_CHANGED_EVENT, this.onWindowConfig);
    }
    /** Release the window listener and all card subscriptions. */
    dispose() {
        this.alive = false;
        window.removeEventListener(CONFIG_CHANGED_EVENT, this.onWindowConfig);
        this.listeners.clear();
    }
    /** Subscribe to snapshot / load-state changes. */
    subscribe(listener) {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }
    /** Latest normalized snapshot, or null while the first load is in flight. */
    read() {
        return this.snapshot;
    }
    /** Whether the last load attempt failed (card shows the retry note). */
    failed() {
        return this.loadFailed;
    }
    /** Re-read the config document from the host. */
    load() {
        const request = fetch(SIZE_URL, { cache: 'no-store' })
            .then((response) => response.json())
            .then((raw) => {
            if (!this.alive)
                return;
            this.snapshot = normalizeConfig(raw);
            this.loadFailed = false;
            this.emit();
        })
            .catch(() => {
            if (!this.alive)
                return;
            this.loadFailed = true;
            this.emit();
        });
        void request;
    }
    /**
     * Merge a partial update onto the current snapshot and persist it as a full
     * replacement document. Broadcasts the change so the widget re-applies it.
     * @param patch - the fields to change.
     * @returns whether the PUT succeeded.
     */
    async setPatch(patch) {
        const next = { ...(this.snapshot ?? DEFAULT_CONFIG), ...patch };
        try {
            const response = await fetch(SIZE_URL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(configToPayload(next)),
            });
            if (!response.ok)
                return false;
            const raw = await response.json();
            if (this.alive) {
                this.snapshot = normalizeConfig(raw);
                this.loadFailed = false;
                this.emit();
            }
            // Tell the widget to re-apply the snapshot immediately (same page).
            window.dispatchEvent(new CustomEvent(CONFIG_CHANGED_EVENT));
            return true;
        }
        catch (err) {
            return false;
        }
    }
    emit() {
        for (const listener of [...this.listeners])
            listener();
    }
}
