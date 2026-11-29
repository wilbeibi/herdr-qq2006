# herdr-qq2000 — 复古千禧年腾讯 QQ 风格 Herdr 皮肤

[English](README.md) | **简体中文**

把 [Herdr](https://herdr.dev) 变成 **2000 年早期腾讯 QQ（QQ 2000 / QQ 2003 / QQ 2006）** 的怀旧桌面皮肤：经典蓝银 3D 金属边框、40×40 原版像素头像（空闲自动变灰、等你回复头像上下跳动）、`与 xxx 聊天中` 聊天窗分屏边框、内置 12px 点阵像素中文字体，以及原版经典提示音（滴滴滴滴、咳咳、咚咚咚敲门声）。

![QQ 2000 / QQ 2006 Herdr 皮肤截图](preview.png)

## 特色功能

- **经典 QQ 主面板（左侧边栏）**
  - Spaces 显示为 **QQ群 / 空间**，Coding Agents 显示为 **我的好友**，并单独置顶 **等待回复** 分组。
  - 内置 24 款原版 40×40 经典 QQ 头像（小企鹅、蓝狗、熊猫、白猫、墨镜酷哥、戴帽 QQ 男孩、博士、孙悟空等），空闲/离线自动变灰，Agent 等你回复或完成任务时头像上下跳动提醒。
  - 个人资料栏带太阳/月亮/星星 QQ 等级徽章，以及原版 QQ 空间 / QQ 邮箱 / Q 宠 / QQ 音乐 / QQ 游戏彩蛋小图标。
  - 左下角还原标志性绿色立体 **「菜单」** 按钮，点开是带经典蓝色竖条的 QQ 主菜单。
- **经典 QQ 聊天窗口（右侧终端区）**
  - 每个终端面板都是独立的 QQ 聊天窗：`与 <Agent> 聊天中` 蓝银渐变标题栏 + 原版立体最小化/最大化/关闭按钮。
  - 顶栏自带淡黄色 QQ 提示条（自动显示目录/分支或终端 `brief` 摘要）和聊天小工具栏（含可点击的「窗口抖动」彩蛋提示框）。
  - 顶部合并聊天窗口标签栏支持点击切换、中键关闭、状态绿/红/橙点闪烁与 `+ 新聊天` 一键启动已安装的 Coding Agent。
- **原版经典 QQ 音效**
  - 内置 `msg.mp3`（滴滴滴滴）、`cough.mp3`（咳咳）、`knock.mp3`（敲门/敲桌子咚咚咚）、`folder.mp3`（点击声）、`call.mp3`、`global.mp3`、`security.mp3`、`input.mp3`。
  - 点左下角绿色 **「菜单」** 可随时逐个试听，并支持一键切换 3 套提示音方案（`经典` / `敲门` / `极简`），也可点击底栏喇叭静音。
- **开箱即用的 12px 点阵像素字体**
  - 内置开源 `Fusion Pixel 12px` 比例体（UI）与等宽体（终端），全界面严格锁定 12px 整数像素网格 + `1.35` 行距，中英文锐利不发虚，无需在系统里手动装字体。
- **干净无侵入**
  - 零网络请求、零外部命令执行（`exec`），不修改 `mods/qq2000/` 以外的任何文件。
  - 随时点击右上角 **「换肤」** 或按 `Ctrl+Shift+L` 无损切回你原来的布局。

## 安装方式

### 方式一：直接让你的 Agent 安装（推荐）

对 Claude Code / Codex / Antigravity 说：

> 帮我安装这个 Herdr 布局：`https://github.com/wilbeibi/herdr-qq2000`

### 方式二：手动复制

```sh
git clone --depth 1 https://github.com/wilbeibi/herdr-qq2000.git /tmp/herdr-qq2000
cp /tmp/herdr-qq2000/layouts/qq2000.json ~/.config/herdr-app/layouts/
cp /tmp/herdr-qq2000/layouts/qq2000.svg ~/.config/herdr-app/layouts/
cp /tmp/herdr-qq2000/themes/qq2000.json ~/.config/herdr-app/themes/
cp -R /tmp/herdr-qq2000/mods/qq2000 ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/qq2000
herdr-app do layout.switch '{"name":"qq2000"}'
```

### 可选：把 QQ 音效设为 Herdr 全局提示音

默认情况下，切到 `qq2000` 布局就会自动响 QQ 音效；如果你希望在 `Settings → Alerts` 和其他布局里也用原版「滴滴滴滴 / 咳咳」作为全局提醒，可以在 `~/.config/herdr-app/settings.json` 里加上：

```json
{
  "sounds": {
    "enabled": true,
    "done": "mods/qq2000/sounds/msg.mp3",
    "blocked": "mods/qq2000/sounds/cough.mp3"
  }
}
```

## 致谢与声明

- 布局与 mod 代码采用 MIT 协议开源。
- 字体采用 [TakWolf/fusion-pixel-font](https://github.com/TakWolf/fusion-pixel-font)（`Fusion Pixel 12px`，SIL Open Font License 1.1，详见 `mods/qq2000/fonts/OFL.txt`）。
- 怀旧 QQ 2006 头像、界面切图与经典音效源自开源怀旧复刻项目（[mengkunsoft/QQ2006](https://github.com/mengkunsoft/QQ2006) / [LaplaceYoung/dsh-qq2006](https://github.com/LaplaceYoung/dsh-qq2006)），仅作非商业复古怀旧展示，原素材版权归腾讯公司所有。
