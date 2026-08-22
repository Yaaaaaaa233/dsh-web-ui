# dsh-whale-widget

[English](README.md) | 中文

DeepSeek Harness（DSH）Web 界面右下角的余额小鲸鱼挂件：一只盯着 DeepSeek 账户余额、
今日已用与每轮对话消耗的鲸鱼娘。本包是
[MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget)
（MIT，见 [VENDOR.md](VENDOR.md)）的 vendored 副本，扩展了一个**用量显示**一级设置分区，
完整镜像挂件的汉堡菜单并与它双向同步。

## 特性

- 右下角常驻鲸鱼娘 + 代码绘制的气泡：余额、今日已用与每轮消耗。
- 余额：60 秒自动刷新 + 点击手动刷新，数字滚动动画，瞬时抖动回退最近余额。
- 今日已用：小鲸鱼记账（免令牌，按余额差值记账、跨天归档）或实时·令牌（平台令牌，
  峰谷定价换算）。
- 每轮消耗：按真实会话 usage 聚合并按轮结算，轮末弹出消耗金额泡泡。
- 拖拽 + 四边吸附、左吸附水平镜像翻转、按压 Q 弹。
- 汉堡菜单：大小、音效组、音量、用量模式、峰谷文案、思考气泡、每轮消耗、自动关闭
  秒数与滚动条避让。
- 用量显示设置分区（id `usage-display`，order 130）：汉堡菜单的完整镜像，改动即时
  生效并双向同步。

## 架构

| 部分 | 位置 | 职责 |
| --- | --- | --- |
| 宿主 | `lib/index.js` | 提供 `/dsh-whale/*` 路由、向页面注入 `widget.js`、聚合每轮 usage |
| 挂件 | `lib/index.js`（内置 `WIDGET_JS`） | 纯原生 JS 浮动挂件（DOM/CSS 内联，无框架） |
| 设置卡 | `src/client` → `lib/client.js` | 注册 `usage-display` 设置分区并镜像菜单 |
| 配置文档 | `~/.dsh/.dshw-size.json` | 菜单与设置卡的单一事实源 |

设置卡与挂件菜单都读写 `/dsh-whale/size.json`；每次写入广播 `dshw-config-changed`
窗口事件，另一端即时重放。不存在第二事实源。

## 用量显示设置分区

- 一级设置页（`settings.section`，id `usage-display`，order 130——即退役的 `dsh-pet`
  原席位）。
- 镜像汉堡菜单全部控件：启用开关、大小（倍率 + 档位数字）、音效组、音量、用量模式、
  峰谷文案、思考气泡、每轮消耗 + 自动关闭秒数、滚动条避让。
- 写入直连 `/dsh-whale/size.json`（与菜单持久化的同一文档），设置页与画布上的挂件
  即时一致。

## 数据文件

| 文件 | 用途 |
| --- | --- |
| `~/.dsh/.dshw-size.json` | 挂件配置（大小/音效/模式/enabled） |
| `~/.dsh/.dshw-usage.json` | 记账模式的用量历史（最近 30 天） |

两者都在 `$DSH_HOME`（默认 `~/.dsh`）下，重启保留，卸载即清，不残留其他状态。

## 开发

```sh
pnpm build        # tsc 类型声明 + client bundle（共享 tsdown 预设）
pnpm typecheck    # build + test 两个 program
pnpm test         # vitest（纯配置模型测试）
```

宿主半区是 vendored 产物：保持手写、绝不由 TS 重建，更新上游时按
[VENDOR.md](VENDOR.md) 重新应用已记录的补丁。

## 许可证

MIT。上游作品 Copyright (c) 2026 MeteorNOX；本仓库新增部分（设置分区、启用开关、
双向同步）按仓库 Apache-2.0 许可。上游条款见 `LICENSE`。