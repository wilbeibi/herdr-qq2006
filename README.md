# herdr-qq2000 — Early-2000s Tencent QQ Layout for Herdr

**English** | [简体中文](README.zh-CN.md)

A nostalgic **Tencent QQ 2000 / QQ 2003 / QQ 2006** desktop skin for [Herdr](https://herdr.dev): metallic blue-silver 3D beveled buddy panel, 40×40 classic pixel avatars (grayscale when idle, bouncing when an agent needs you), `与 xxx 聊天中` chat-window pane frames, bundled 12px CJK pixel fonts, and classic QQ notification sounds (`滴滴滴滴`, `咳咳`, `咚咚咚`).

![QQ 2000 / QQ 2006 Herdr Layout](preview.png)

## Features

- **Classic QQ Buddy Panel (Left Sidebar):** Spaces as `QQ群 / 空间`, Agents as `我的好友` with 24 classic 40×40 avatars (auto-grayscale when idle, bouncing animation when waiting for your reply), Sun/Moon/Star QQ level badges, and the iconic green glossy `菜单` button.
- **QQ Chat Window Panes:** Metallic blue glossy title bar (`与 <Agent> 聊天中`) with original min/max/close sprites, cream-yellow notice strip, and chat mini-toolbar (including a working「窗口抖动」toast!).
- **Classic QQ Sounds:** Built-in `msg.mp3` (滴滴滴滴), `cough.mp3` (咳咳), `knock.mp3` (敲门咚咚咚), `folder.mp3`, `call.mp3`, `global.mp3`, `security.mp3`, and `input.mp3` — audition them any time from the green `菜单` button, and switch between `经典` / `敲门` / `极简` sound presets.
- **Bundled 12px CJK Pixel Fonts:** Ships with `Fusion Pixel 12px` (proportional for UI, monospaced for terminals, SIL OFL 1.1) — zero font installation needed.
- **Zero Side Effects:** No network calls, no shell `exec`, no writes outside `mods/qq2000/`. Press `Ctrl+Shift+L` or click `换肤` at any time to switch back to your previous layout.

## Install

### Option 1: Ask your coding agent

Tell Claude Code / Codex / Antigravity:

> Install the Herdr layout from `https://github.com/wilbeibi/herdr-qq2000`

### Option 2: Manual copy

```sh
git clone --depth 1 https://github.com/wilbeibi/herdr-qq2000.git /tmp/herdr-qq2000
cp /tmp/herdr-qq2000/layouts/qq2000.json ~/.config/herdr-app/layouts/
cp /tmp/herdr-qq2000/layouts/qq2000.svg ~/.config/herdr-app/layouts/
cp /tmp/herdr-qq2000/themes/qq2000.json ~/.config/herdr-app/themes/
cp -R /tmp/herdr-qq2000/mods/qq2000 ~/.config/herdr-app/mods/
herdr-app check ~/.config/herdr-app/mods/qq2000
herdr-app do layout.switch '{"name":"qq2000"}'
```

### Optional: Use QQ sounds as Herdr's global alert sounds

If you also want QQ sounds to play in `Settings → Alerts` and across other layouts, add this to `~/.config/herdr-app/settings.json`:

```json
{
  "sounds": {
    "enabled": true,
    "done": "mods/qq2000/sounds/msg.mp3",
    "blocked": "mods/qq2000/sounds/cough.mp3"
  }
}
```

## Credits & Notice

- Layout and mod code: MIT License.
- Fonts: [TakWolf/fusion-pixel-font](https://github.com/TakWolf/fusion-pixel-font) (`Fusion Pixel 12px`, SIL Open Font License 1.1 — see `mods/qq2000/fonts/OFL.txt`).
- Nostalgic QQ 2006 sprites, avatars, and classic sound effects preserved via community tribute projects ([mengkunsoft/QQ2006](https://github.com/mengkunsoft/QQ2006) / [LaplaceYoung/dsh-qq2006](https://github.com/LaplaceYoung/dsh-qq2006)), included strictly for non-commercial retro nostalgia; original copyrights belong to Tencent.
