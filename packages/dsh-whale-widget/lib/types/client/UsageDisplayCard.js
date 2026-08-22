import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * The usage-display card: a full mirror of the whale widget's hamburger menu,
 * rendered as the content of the first-level 'usage-display' settings
 * section. Every control applies instantly through /dsh-whale/size.json (the
 * same document the menu persists), so the settings page and the on-canvas
 * widget stay in sync both ways.
 *
 * @module dsh-whale-widget/client/UsageDisplayCard
 */
import { useEffect, useState } from 'react';
import { displayToScale, MAX_SCALE, MIN_SCALE, scaleToDisplay, } from "./model.js";
import css from './usage-display.module.css';
/**
 * Render the usage-display settings card.
 * @param props - locale copy and the config controller.
 * @returns the card.
 */
export function UsageDisplayCard(props) {
    const { t, controller } = props;
    const [cfg, setCfg] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const unsubscribe = controller.subscribe(() => {
            setCfg(controller.read());
            setFailed(controller.failed());
        });
        controller.load();
        return unsubscribe;
    }, [controller]);
    if (cfg === null) {
        return (_jsx("div", { className: css.card, children: _jsx("p", { className: css.note, role: "status", children: failed ? t('loadFailed') : t('loading') }) }));
    }
    // Optimistic local update + persist; the server response re-normalizes the
    // snapshot and the widget re-applies it via the broadcast event.
    const patch = (update) => {
        setCfg({ ...cfg, ...update });
        void controller.setPatch(update).then((ok) => {
            if (!ok)
                controller.load();
        });
    };
    return (_jsxs("div", { className: css.card, children: [_jsx("p", { className: css.desc, children: t('description') }), _jsx("p", { className: css.syncNote, children: t('syncNote') }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-enabled", children: t('enabled') }), _jsx("input", { id: "whale-enabled", type: "checkbox", className: css.check, checked: cfg.enabled, onChange: (event) => patch({ enabled: event.target.checked }) })] }), _jsx("p", { className: css.hint, children: t('enabledHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-scale", children: t('scale') }), _jsxs("span", { className: css.row, children: [_jsx("input", { id: "whale-scale", type: "range", className: css.range, min: MIN_SCALE, max: MAX_SCALE, step: 0.1, value: cfg.scale, onChange: (event) => patch({ scale: Number(event.target.value) }) }), _jsx("input", { type: "number", className: css.number, min: 1, max: 20, step: 1, value: scaleToDisplay(cfg.scale), onChange: (event) => patch({ scale: displayToScale(Number(event.target.value)) }) })] })] }), _jsx("p", { className: css.hint, children: t('scaleHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-sound", children: t('sound') }), _jsxs("select", { id: "whale-sound", className: css.select, value: cfg.soundSet, onChange: (event) => patch({ soundSet: event.target.value }), children: [_jsx("option", { value: "duck", children: t('soundDuck') }), _jsx("option", { value: "fx1", children: t('soundFx1') })] })] }), _jsx("p", { className: css.hint, children: t('soundHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-volume", children: t('volume') }), _jsxs("span", { className: css.row, children: [_jsx("input", { id: "whale-volume", type: "range", className: css.range, min: 0, max: 1, step: 0.05, value: cfg.vol, onChange: (event) => patch({ vol: Number(event.target.value) }) }), _jsxs("span", { className: css.unit, children: [Math.round(cfg.vol * 100), "%"] })] })] }), _jsx("p", { className: css.hint, children: t('volumeHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-usage", children: t('usage') }), _jsxs("select", { id: "whale-usage", className: css.select, value: cfg.usageMode, onChange: (event) => patch({ usageMode: event.target.value }), children: [_jsx("option", { value: "ledger", children: t('usageLedger') }), _jsx("option", { value: "token", children: t('usageToken') })] })] }), _jsx("p", { className: css.hint, children: t('usageHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-peak", children: t('peak') }), _jsxs("select", { id: "whale-peak", className: css.select, value: cfg.peakMode, onChange: (event) => patch({ peakMode: event.target.value }), children: [_jsx("option", { value: "default", children: t('peakDefault') }), _jsx("option", { value: "liangwen", children: t('peakLiangwen') }), _jsx("option", { value: "qiangqiang", children: t('peakQiangqiang') })] })] }), _jsx("p", { className: css.hint, children: t('peakHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-bubble", children: t('bubble') }), _jsx("input", { id: "whale-bubble", type: "checkbox", className: css.check, checked: cfg.bubbleOn, onChange: (event) => patch({ bubbleOn: event.target.checked }) })] }), _jsx("p", { className: css.hint, children: t('bubbleHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-turn-cost", children: t('turnCost') }), _jsxs("span", { className: css.row, children: [_jsx("input", { id: "whale-turn-cost", type: "checkbox", className: css.check, checked: cfg.turnCostOn, onChange: (event) => patch({ turnCostOn: event.target.checked }) }), _jsx("span", { className: css.subLabel, children: t('autoClose') }), _jsx("input", { type: "number", className: css.number, min: 0, step: 1, disabled: !cfg.turnCostOn, value: cfg.turnCostCloseMs / 1000, onChange: (event) => patch({ turnCostCloseMs: Math.max(0, Math.round(Number(event.target.value) || 0)) * 1000 }) }), _jsx("span", { className: css.unit, children: t('seconds') })] })] }), _jsx("p", { className: css.hint, children: t('turnCostHint') }), _jsx("p", { className: css.hint, children: t('autoCloseHint') })] }), _jsxs("div", { className: css.field, children: [_jsxs("div", { className: css.fieldHead, children: [_jsx("label", { className: css.label, htmlFor: "whale-scroll-gap", children: t('scrollGap') }), _jsxs("span", { className: css.row, children: [_jsx("input", { id: "whale-scroll-gap", type: "checkbox", className: css.check, checked: cfg.scrollGapOn, onChange: (event) => patch({ scrollGapOn: event.target.checked }) }), _jsx("span", { className: css.subLabel, children: t('width') }), _jsx("input", { type: "number", className: css.number, min: 0, step: 1, disabled: !cfg.scrollGapOn, value: cfg.scrollGapPx, onChange: (event) => patch({ scrollGapPx: Math.max(0, Math.round(Number(event.target.value) || 0)) }) }), _jsx("span", { className: css.unit, children: t('px') })] })] }), _jsx("p", { className: css.hint, children: t('scrollGapHint') })] })] }));
}
/** Render the usage-display card as a first-level settings page. */
export function UsageDisplaySection(props) {
    const { t, controller } = props;
    return (_jsx("ul", { className: css.sectionList, children: _jsx(UsageDisplayCard, { t: t, controller: controller }) }));
}
