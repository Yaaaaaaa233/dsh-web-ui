/**
 * dsh-whale-widget locale dictionaries (zh/en). zh is the key source; en
 * mirrors it one-to-one.
 * @module dsh-whale-widget/client/locales
 */
/** Dictionary namespace this package registers. */
export declare const NS = "whale-widget";
/** Chinese copy. */
export declare const zh: {
    readonly title: "用量显示";
    readonly description: "管理右下角的 DeepSeek 余额鲸鱼挂件：余额、今日已用与每轮对话消耗。";
    readonly enabled: "启用鲸鱼挂件";
    readonly enabledHint: "关闭后隐藏挂件并暂停余额轮询，可在设置里重新启用。";
    readonly scale: "大小";
    readonly scaleHint: "挂件缩放倍数，范围 0.6–2.5；右侧数字 1–20 为等效档位。";
    readonly sound: "音效";
    readonly soundHint: "按压/松手音效组，音频缺失时静默降级。";
    readonly soundDuck: "小黄鸭";
    readonly soundFx1: "音效1";
    readonly volume: "音量";
    readonly volumeHint: "0 为静音，静音时不再播放按压/松手音效。";
    readonly usage: "用量模式";
    readonly usageHint: "小鲸鱼记账免令牌（用余额差值记账）；实时·令牌需配置 DEEPSEEK_PLATFORM_TOKEN，按峰谷定价换算。";
    readonly usageLedger: "小鲸鱼记账（推荐）";
    readonly usageToken: "实时·令牌";
    readonly peak: "峰谷文案";
    readonly peakHint: "高峰时段为每日 9:00–12:00 与 14:00–18:00（北京时间）。";
    readonly peakDefault: "默认";
    readonly peakLiangwen: "梁文峰谷";
    readonly peakQiangqiang: "!?强强?!";
    readonly bubble: "思考气泡";
    readonly bubbleHint: "余额变化时弹出气泡动画；关闭后气泡不再弹出。";
    readonly turnCost: "每轮消耗提示";
    readonly turnCostHint: "每轮对话结束后显示本轮消耗金额；显示期间余额变动不弹普通气泡。";
    readonly autoClose: "自动关闭";
    readonly autoCloseHint: "消耗提示自动关闭的秒数，填 0 表示不自动关闭（需手动点击）。";
    readonly seconds: "秒";
    readonly scrollGap: "避让滚动条";
    readonly scrollGapHint: "开启后挂件右侧按设定像素避开滚动条；关闭则贴边（盖住滚动条）。";
    readonly width: "宽度";
    readonly px: "px";
    readonly syncNote: "这里的改动与挂件自身的汉堡菜单双向同步，即时生效。";
    readonly loading: "正在读取挂件配置…";
    readonly loadFailed: "读取挂件配置失败，请刷新设置页重试。";
};
/** English copy (full key parity). */
export declare const en: Record<keyof typeof zh, string>;
/** Dictionary key union (the LocaleNamespaceMap entry). */
export type WhaleWidgetKey = keyof typeof zh;
//# sourceMappingURL=locales.d.ts.map