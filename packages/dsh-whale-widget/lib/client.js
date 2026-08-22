window.__ModuleLoader__.load({
	id: "dsh-whale-widget",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/model.ts
		/**
		* Pure config model for the usage-display card: the /dsh-whale/size.json
		* snapshot shape plus the conversion helpers shared with the widget's own
		* hamburger menu. Kept free of DOM/SDK so the card logic is unit-testable.
		*
		* @module dsh-whale-widget/client/model
		*/
		/** Widget scale bounds, mirroring the vendored host (MIN_SCALE/MAX_SCALE). */
		const MIN_SCALE = .6;
		const MAX_SCALE = 2.5;
		/** Sound preset ids, in menu order. */
		const SOUND_SET_IDS = ["duck", "fx1"];
		/** Usage-accounting modes, in menu order. */
		const USAGE_MODE_IDS = ["ledger", "token"];
		/** Peak-copy presets, in menu order. */
		const PEAK_MODE_IDS = [
			"default",
			"liangwen",
			"qiangqiang"
		];
		/** Factory defaults, matching the vendored host readSizeConfig fallbacks. */
		const DEFAULT_CONFIG = {
			enabled: true,
			scale: 1.5,
			sound: true,
			vol: .9,
			soundSet: "duck",
			usageMode: "ledger",
			peakMode: "default",
			bubbleOn: true,
			turnCostOn: true,
			turnCostCloseMs: 5e3,
			scrollGapOn: false,
			scrollGapPx: 17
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
		function normalizeConfig(raw) {
			const d = raw ?? {};
			const scale = Number(d.scale);
			return {
				enabled: d.enabled !== false,
				scale: Number.isFinite(scale) && scale >= .599 && scale <= 2.501 ? scale : DEFAULT_CONFIG.scale,
				sound: d.sound !== false,
				vol: clampNumber(d.vol, 0, 1, DEFAULT_CONFIG.vol),
				soundSet: asOneOf(d.soundSet, SOUND_SET_IDS, DEFAULT_CONFIG.soundSet),
				usageMode: asOneOf(d.usageMode, USAGE_MODE_IDS, DEFAULT_CONFIG.usageMode),
				peakMode: asOneOf(d.peakMode, PEAK_MODE_IDS, DEFAULT_CONFIG.peakMode),
				bubbleOn: d.bubbleOn !== false,
				turnCostOn: d.turnCostOn !== false,
				turnCostCloseMs: clampNumber(d.turnCostCloseMs, 0, Number.MAX_SAFE_INTEGER, DEFAULT_CONFIG.turnCostCloseMs),
				scrollGapOn: d.scrollGapOn === true,
				scrollGapPx: Math.round(clampNumber(d.scrollGapPx, 0, Number.MAX_SAFE_INTEGER, DEFAULT_CONFIG.scrollGapPx))
			};
		}
		/** Serialize a config for PUT /dsh-whale/size.json (full replacement document). */
		function configToPayload(config) {
			return { ...config };
		}
		/** Menu number (1–20) for a scale factor — mirrors the widget's scaleToDisplay. */
		function scaleToDisplay(scale) {
			return Math.round((scale - MIN_SCALE) / ((MAX_SCALE - MIN_SCALE) / 19)) + 1;
		}
		/** Scale factor for a menu number (1–20) — mirrors the widget's number input. */
		function displayToScale(display) {
			const v = Math.max(1, Math.min(20, Math.round(Number(display) || 1)));
			const raw = MIN_SCALE + (v - 1) * ((MAX_SCALE - MIN_SCALE) / 19);
			return Math.round(raw * 10) / 10;
		}
		//#endregion
		//#region src/client/controller.ts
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
		/** Same-origin endpoints served by the vendored host (lib/index.js). */
		const SIZE_URL = "/dsh-whale/size.json";
		/** Window event the widget broadcasts after its own menu writes size.json. */
		const CONFIG_CHANGED_EVENT = "dshw-config-changed";
		/**
		* Read/write handle over the widget config document. One instance is owned by
		* the client apply body and torn down with the plugin fiber.
		*/
		var UsageDisplayConfigController = class {
			listeners = /* @__PURE__ */ new Set();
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
				fetch(SIZE_URL, { cache: "no-store" }).then((response) => response.json()).then((raw) => {
					if (!this.alive) return;
					this.snapshot = normalizeConfig(raw);
					this.loadFailed = false;
					this.emit();
				}).catch(() => {
					if (!this.alive) return;
					this.loadFailed = true;
					this.emit();
				});
			}
			/**
			* Merge a partial update onto the current snapshot and persist it as a full
			* replacement document. Broadcasts the change so the widget re-applies it.
			* @param patch - the fields to change.
			* @returns whether the PUT succeeded.
			*/
			async setPatch(patch) {
				const next = {
					...this.snapshot ?? DEFAULT_CONFIG,
					...patch
				};
				try {
					const response = await fetch(SIZE_URL, {
						method: "PUT",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(configToPayload(next))
					});
					if (!response.ok) return false;
					const raw = await response.json();
					if (this.alive) {
						this.snapshot = normalizeConfig(raw);
						this.loadFailed = false;
						this.emit();
					}
					window.dispatchEvent(new CustomEvent(CONFIG_CHANGED_EVENT));
					return true;
				} catch (err) {
					return false;
				}
			}
			emit() {
				for (const listener of [...this.listeners]) listener();
			}
		};
		//#endregion
		//#region src/client/locales.ts
		/**
		* dsh-whale-widget locale dictionaries (zh/en). zh is the key source; en
		* mirrors it one-to-one.
		* @module dsh-whale-widget/client/locales
		*/
		/** Dictionary namespace this package registers. */
		const NS = "whale-widget";
		/** Chinese copy. */
		const zh = {
			title: "用量显示",
			description: "管理右下角的 DeepSeek 余额鲸鱼挂件：余额、今日已用与每轮对话消耗。",
			enabled: "启用鲸鱼挂件",
			enabledHint: "关闭后隐藏挂件并暂停余额轮询，可在设置里重新启用。",
			scale: "大小",
			scaleHint: "挂件缩放倍数，范围 0.6–2.5；右侧数字 1–20 为等效档位。",
			sound: "音效",
			soundHint: "按压/松手音效组，音频缺失时静默降级。",
			soundDuck: "小黄鸭",
			soundFx1: "音效1",
			volume: "音量",
			volumeHint: "0 为静音，静音时不再播放按压/松手音效。",
			usage: "用量模式",
			usageHint: "小鲸鱼记账免令牌（用余额差值记账）；实时·令牌需配置 DEEPSEEK_PLATFORM_TOKEN，按峰谷定价换算。",
			usageLedger: "小鲸鱼记账（推荐）",
			usageToken: "实时·令牌",
			peak: "峰谷文案",
			peakHint: "高峰时段为每日 9:00–12:00 与 14:00–18:00（北京时间）。",
			peakDefault: "默认",
			peakLiangwen: "梁文峰谷",
			peakQiangqiang: "!?强强?!",
			bubble: "思考气泡",
			bubbleHint: "余额变化时弹出气泡动画；关闭后气泡不再弹出。",
			turnCost: "每轮消耗提示",
			turnCostHint: "每轮对话结束后显示本轮消耗金额；显示期间余额变动不弹普通气泡。",
			autoClose: "自动关闭",
			autoCloseHint: "消耗提示自动关闭的秒数，填 0 表示不自动关闭（需手动点击）。",
			seconds: "秒",
			scrollGap: "避让滚动条",
			scrollGapHint: "开启后挂件右侧按设定像素避开滚动条；关闭则贴边（盖住滚动条）。",
			width: "宽度",
			px: "px",
			syncNote: "这里的改动与挂件自身的汉堡菜单双向同步，即时生效。",
			loading: "正在读取挂件配置…",
			loadFailed: "读取挂件配置失败，请刷新设置页重试。"
		};
		/** English copy (full key parity). */
		const en = {
			title: "Usage Display",
			description: "Manage the DeepSeek balance whale in the bottom-right corner: balance, today usage, and per-turn cost.",
			enabled: "Enable whale widget",
			enabledHint: "Hides the widget and suspends balance polling; re-enable any time from here.",
			scale: "Size",
			scaleHint: "Widget scale factor, 0.6–2.5; the number on the right is the equivalent 1–20 step.",
			sound: "Sound",
			soundHint: "Press/release sound set; degrades silently when the audio is missing.",
			soundDuck: "Rubber duck",
			soundFx1: "FX 1",
			volume: "Volume",
			volumeHint: "0 mutes; press/release sounds stop playing entirely.",
			usage: "Usage mode",
			usageHint: "Ledger mode needs no token (diff-based accounting); live-token mode needs DEEPSEEK_PLATFORM_TOKEN and converts via peak/off-peak pricing.",
			usageLedger: "Ledger (recommended)",
			usageToken: "Live token",
			peak: "Peak copy",
			peakHint: "Peak hours are 9:00–12:00 and 14:00–18:00 Beijing time.",
			peakDefault: "Default",
			peakLiangwen: "Liang peak",
			peakQiangqiang: "!?Peak?!",
			bubble: "Thought bubble",
			bubbleHint: "Pops a bubble when the balance changes; off stops all bubbles.",
			turnCost: "Per-turn cost",
			turnCostHint: "Shows this turn cost after each turn; while it is visible, balance changes do not pop ordinary bubbles.",
			autoClose: "Auto close",
			autoCloseHint: "Seconds until the cost bubble auto-closes; 0 keeps it until clicked.",
			seconds: "s",
			scrollGap: "Scrollbar clearance",
			scrollGapHint: "Keeps the widget offset from the scrollbar by the set pixels; off hugs the edge.",
			width: "Width",
			px: "px",
			syncNote: "Changes here sync both ways with the widget burger menu, instantly.",
			loading: "Loading widget config…",
			loadFailed: "Failed to load the widget config; refresh the settings page to retry."
		};
		//#endregion
		//#region \0dsh-css:packages/dsh-whale-widget/src/client/usage-display.module.css.mjs
		const css = ".WJDMFq_sectionList{margin:0;padding:0;list-style:none}.WJDMFq_card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);border-radius:12px;padding:4px 16px 16px}.WJDMFq_desc{color:var(--dsw-alias-label-tertiary);margin:12px 0 0;font-size:13px;line-height:1.5}.WJDMFq_syncNote{color:var(--dsw-alias-label-secondary);margin:6px 0 4px;font-size:12px;line-height:1.5}.WJDMFq_note{color:var(--dsw-alias-label-tertiary);margin:14px 0;font-size:13px;line-height:1.5}.WJDMFq_field{flex-direction:column;gap:6px;padding:12px 0;display:flex}.WJDMFq_field+.WJDMFq_field{border-top:1px solid var(--dsw-alias-border-l2)}.WJDMFq_fieldHead{align-items:center;gap:8px;display:flex}.WJDMFq_label{min-width:0;color:var(--dsw-alias-label-primary);flex:1;font-size:13px;font-weight:500;line-height:1.5}.WJDMFq_hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:1.5}.WJDMFq_row{align-items:center;gap:8px;display:inline-flex}.WJDMFq_subLabel{color:var(--dsw-alias-label-secondary);white-space:nowrap;font-size:12px;line-height:1.5}.WJDMFq_unit{color:var(--dsw-alias-label-tertiary);text-align:right;white-space:nowrap;min-width:24px;font-size:12px;line-height:1.5}.WJDMFq_range{min-width:120px;accent-color:var(--dsw-alias-brand-primary);flex:1}.WJDMFq_number,.WJDMFq_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);height:30px;font:inherit;color:var(--dsw-alias-label-primary);box-sizing:border-box;border-radius:8px;padding:0 8px;font-size:13px;line-height:1.5}.WJDMFq_select{min-width:160px}.WJDMFq_number:disabled,.WJDMFq_select:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}.WJDMFq_number{width:52px}.WJDMFq_check{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary);flex:none}@media (prefers-reduced-motion:reduce){.WJDMFq_card,.WJDMFq_field{transition:none}}";
		const tagId = "dsh-whale-widget/usage-display.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-whale-widget";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var usage_display_module_css_default = {
			"card": "WJDMFq_card",
			"check": "WJDMFq_check",
			"desc": "WJDMFq_desc",
			"field": "WJDMFq_field",
			"fieldHead": "WJDMFq_fieldHead",
			"hint": "WJDMFq_hint",
			"label": "WJDMFq_label",
			"note": "WJDMFq_note",
			"number": "WJDMFq_number",
			"range": "WJDMFq_range",
			"row": "WJDMFq_row",
			"sectionList": "WJDMFq_sectionList",
			"select": "WJDMFq_select",
			"subLabel": "WJDMFq_subLabel",
			"syncNote": "WJDMFq_syncNote",
			"unit": "WJDMFq_unit"
		};
		//#endregion
		//#region src/client/UsageDisplayCard.tsx
		/**
		* The usage-display card: a full mirror of the whale widget's hamburger menu,
		* rendered as the content of the first-level 'usage-display' settings
		* section. Every control applies instantly through /dsh-whale/size.json (the
		* same document the menu persists), so the settings page and the on-canvas
		* widget stay in sync both ways.
		*
		* @module dsh-whale-widget/client/UsageDisplayCard
		*/
		/**
		* Render the usage-display settings card.
		* @param props - locale copy and the config controller.
		* @returns the card.
		*/
		function UsageDisplayCard(props) {
			const { t, controller } = props;
			const [cfg, setCfg] = (0, react.useState)(null);
			const [failed, setFailed] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				const unsubscribe = controller.subscribe(() => {
					setCfg(controller.read());
					setFailed(controller.failed());
				});
				controller.load();
				return unsubscribe;
			}, [controller]);
			if (cfg === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: usage_display_module_css_default.card,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: usage_display_module_css_default.note,
					role: "status",
					children: failed ? t("loadFailed") : t("loading")
				})
			});
			const patch = (update) => {
				setCfg({
					...cfg,
					...update
				});
				controller.setPatch(update).then((ok) => {
					if (!ok) controller.load();
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: usage_display_module_css_default.card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: usage_display_module_css_default.desc,
						children: t("description")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: usage_display_module_css_default.syncNote,
						children: t("syncNote")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-enabled",
								children: t("enabled")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "whale-enabled",
								type: "checkbox",
								className: usage_display_module_css_default.check,
								checked: cfg.enabled,
								onChange: (event) => patch({ enabled: event.target.checked })
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("enabledHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-scale",
								children: t("scale")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: usage_display_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "whale-scale",
									type: "range",
									className: usage_display_module_css_default.range,
									min: MIN_SCALE,
									max: MAX_SCALE,
									step: .1,
									value: cfg.scale,
									onChange: (event) => patch({ scale: Number(event.target.value) })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "number",
									className: usage_display_module_css_default.number,
									min: 1,
									max: 20,
									step: 1,
									value: scaleToDisplay(cfg.scale),
									onChange: (event) => patch({ scale: displayToScale(Number(event.target.value)) })
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("scaleHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-sound",
								children: t("sound")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								id: "whale-sound",
								className: usage_display_module_css_default.select,
								value: cfg.soundSet,
								onChange: (event) => patch({ soundSet: event.target.value }),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "duck",
									children: t("soundDuck")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "fx1",
									children: t("soundFx1")
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("soundHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-volume",
								children: t("volume")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: usage_display_module_css_default.row,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "whale-volume",
									type: "range",
									className: usage_display_module_css_default.range,
									min: 0,
									max: 1,
									step: .05,
									value: cfg.vol,
									onChange: (event) => patch({ vol: Number(event.target.value) })
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: usage_display_module_css_default.unit,
									children: [Math.round(cfg.vol * 100), "%"]
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("volumeHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-usage",
								children: t("usage")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								id: "whale-usage",
								className: usage_display_module_css_default.select,
								value: cfg.usageMode,
								onChange: (event) => patch({ usageMode: event.target.value }),
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "ledger",
									children: t("usageLedger")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: "token",
									children: t("usageToken")
								})]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("usageHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-peak",
								children: t("peak")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
								id: "whale-peak",
								className: usage_display_module_css_default.select,
								value: cfg.peakMode,
								onChange: (event) => patch({ peakMode: event.target.value }),
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "default",
										children: t("peakDefault")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "liangwen",
										children: t("peakLiangwen")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: "qiangqiang",
										children: t("peakQiangqiang")
									})
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("peakHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-bubble",
								children: t("bubble")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								id: "whale-bubble",
								type: "checkbox",
								className: usage_display_module_css_default.check,
								checked: cfg.bubbleOn,
								onChange: (event) => patch({ bubbleOn: event.target.checked })
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("bubbleHint")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: usage_display_module_css_default.fieldHead,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
									className: usage_display_module_css_default.label,
									htmlFor: "whale-turn-cost",
									children: t("turnCost")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: usage_display_module_css_default.row,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											id: "whale-turn-cost",
											type: "checkbox",
											className: usage_display_module_css_default.check,
											checked: cfg.turnCostOn,
											onChange: (event) => patch({ turnCostOn: event.target.checked })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: usage_display_module_css_default.subLabel,
											children: t("autoClose")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											type: "number",
											className: usage_display_module_css_default.number,
											min: 0,
											step: 1,
											disabled: !cfg.turnCostOn,
											value: cfg.turnCostCloseMs / 1e3,
											onChange: (event) => patch({ turnCostCloseMs: Math.max(0, Math.round(Number(event.target.value) || 0)) * 1e3 })
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: usage_display_module_css_default.unit,
											children: t("seconds")
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: usage_display_module_css_default.hint,
								children: t("turnCostHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: usage_display_module_css_default.hint,
								children: t("autoCloseHint")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: usage_display_module_css_default.field,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: usage_display_module_css_default.fieldHead,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
								className: usage_display_module_css_default.label,
								htmlFor: "whale-scroll-gap",
								children: t("scrollGap")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: usage_display_module_css_default.row,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: "whale-scroll-gap",
										type: "checkbox",
										className: usage_display_module_css_default.check,
										checked: cfg.scrollGapOn,
										onChange: (event) => patch({ scrollGapOn: event.target.checked })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: usage_display_module_css_default.subLabel,
										children: t("width")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "number",
										className: usage_display_module_css_default.number,
										min: 0,
										step: 1,
										disabled: !cfg.scrollGapOn,
										value: cfg.scrollGapPx,
										onChange: (event) => patch({ scrollGapPx: Math.max(0, Math.round(Number(event.target.value) || 0)) })
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: usage_display_module_css_default.unit,
										children: t("px")
									})
								]
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: usage_display_module_css_default.hint,
							children: t("scrollGapHint")
						})]
					})
				]
			});
		}
		/** Render the usage-display card as a first-level settings page. */
		function UsageDisplaySection(props) {
			const { t, controller } = props;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: usage_display_module_css_default.sectionList,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(UsageDisplayCard, {
					t,
					controller
				})
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Required services: slots (section registry) + locale (copy). */
		const inject = ["slots", "locale"];
		/**
		* Register dictionaries and the first-level usage-display settings section.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "whale-widget: dictionaries");
			const controller = new UsageDisplayConfigController();
			ctx.effect(() => () => controller.dispose(), "whale-widget: controller dispose");
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "usage-display",
				order: 130,
				label: () => ctx.locale.bind("whale-widget")("title"),
				locale: "whale-widget",
				inject: () => ({ controller })
			}, UsageDisplaySection));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map