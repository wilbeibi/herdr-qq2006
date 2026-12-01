# QQ 2000 / QQ 2006

An early-2000s Tencent QQ (QQ 2000 / QQ 2003 / QQ 2006) retro messenger layout for Herdr: your coding agents live in a metallic blue-silver QQ buddy panel with 40×40 classic avatars and bouncing unread notifications, each terminal pane is framed as a classic QQ chat window (`与 xxx 聊天中`), and agent state transitions trigger classic QQ sound effects (`滴滴滴滴` pager beeps, `咳咳` system cough, and `咚咚咚` door knocks).

![QQ 2000 / QQ 2006](preview.png)

## What you see

- **Window canvas:** Solid retro sky-blue `#8eb6e3`, frameless (`titlebar: "none"`), macOS traffic lights placed at `[12, 9]`.
- **Fonts:** Bundled `Fusion Pixel 12px Prop zh-Hans` for UI (`ui_font`) and `Fusion Pixel 12px Term zh-Hans` (Fusion Pixel Mono with no glyph wider than its terminal cells) at `12px` (`font_weight: 400`, `font_weight_bold: 400`, `terminal_line_height: 1.35`) for terminals (`font`), loaded automatically from `mods/qq2000/fonts/`. Every UI label stays at exact `12px` so the 12px bitmap outline font snaps cleanly to physical pixels.
- **Left sidebar (`258px`, resizable `210..420px`) — QQ Main Buddy Panel (`role: "panel"`):**
  - Metallic blue-silver 3D beveled frame (`#1c4a82` outer, `#4d82be` mid, `#cde0f5` face, `#ffffff` / `#7da2cc` bevels).
  - Top `28px` glossy blue title bar (`#6ab5ff` → `#0f4da3`) with `72px` left padding on macOS for traffic lights, QQ penguin sprite, `QQ 2006` label, and `在线` status.
  - Profile card (`#eaf4ff` → `#c4dcf5`): framed `36×36` QQ penguin avatar, user home basename, pixel Sun/Moon/Star QQ level icons, active space name (`群: <space>`), and 5 nostalgic mini service buttons (QQ 空间, QQ 邮箱, Q 宠, QQ 音乐, QQ 游戏).
  - Sunken scrollable buddy list (`#f5faff`) with collapsible accordion drawers (`23px` gradient `#eff7ff` → `#c2dbf5` with green circular open/close arrows):
    - `等待回复` (warm gold `#fff8db` → `#ffe49e` banner, shown only when agents need you)
    - `我的好友 (Agents)` (`[active/total]`, active being any status but `idle`; the second line of an agent on another machine ends with that machine's name; hovering an agent row, here or inside a group, shows its full name, question or progress, folder and branch)
    - `QQ群 / 空间` (header `+` creates a space, `space.new`; all Herdr spaces: a `16×16` two-person group sprite per row, one of 8 recolors `qun-0..7.png` picked from the space id with no repeats up to 8 spaces, machine/branch subtitle (machine shown when any space or agent is on another one, `本机` for this computer; an agent row inside a group names its machine only when it differs from the group's), unread badge (count of waiting and finished-unseen agents: busy color when one waits on you, else done color), `[active/total]` agents; the shown one has the blue selection background). Each row starts with a fold arrow (`tri-right.svg` / `tri-down.svg`) and unfolds its agents as compact indented rows: `16×16` avatar, session name, status badge; `群里还没有 Agent` when it has none. All folded at start
    - `已收起会话` (settled tabs, collapsed by default)
  - Bottom `34px` control strip (`#deecfa` → `#b4d0ee`): original `65×24` green glossy `菜单` button, `查找` (Command Palette), blue horn (jumps to next waiting agent or auditions `msg.mp3`), and speaker mute toggle.
- **Right column (`work`):**
  - **Top tab bar (`34px`, `role: "tabs"`):** Gradient `#b8d4f2` → `#8bb6e6`. Each unsettled tab in the active space renders as a `26px`-tall rounded-top chat tab (`max_w: 204`) with its 16×16 classic avatar, truncated title, status dot, and `×` close button. Right side holds `+ 新聊天` (opens new-agent/shell popup) and `换肤` (cycles layouts).
  - **Main pane area (`padding: 8`, `gap: 8`):** White `#ffffff` terminal canvas (`themes/qq2000.json`, high-contrast dark text `#102033` and readable ANSI palette) wrapped in `3px` blue borders (`#5b89bf` unfocused, `#1560bd` focused, `radius: 4`, `lone: true`).
    - **Pane header (`68px`, `role: "chat"`):** Top `24px` glossy blue chat title bar (`与 <name> 聊天中`, `#6ab5ff` → `#0f4da3` when focused, `#9ab7d9` → `#6b8db8` unfocused) with status pill (`等待你回复!` / `已回复` / `对方正在输入` with animated dots) and glossy blue/red min/max/close sprites. Bottom `44px` band shows the `32×32` framed avatar, a cream-yellow QQ notice strip (`#fffbe6`, border `#e2c46d`, `#fff3cc` when waiting) showing the terminal's optional `brief` label or cwd/branch, and 4 QQ chat mini-toolbar icons (emoji sound test, window nudge toast, split right, split down).
  - **Bottom status bar (`26px`, `role: "status"`):** Gradient `#dcebfa` → `#bad4f0` with 3 sunken `#eef6ff` bevel wells: clickable waiting/working counter, active space + the focused terminal's machine (when remote), folder and branch, and sound toggle + `HH:MM` clock. While the focused agent works, a fourth well after the counter shows `<name> 正在输入` with animated dots. In a narrow window the folder well gives up its width first, then the names are cut. While an agent is focused, a well before the clock shows its logo and model, or its program's name when no model is known: the terminal's `<program key>_model` label (`claude_model`, written by the optional `qq2000-model` Claude Code plugin), else a hand-set `model` label. The model is never guessed from the command line.
- **Toast notifications (`toast: "qq2000"`):** Rendered as a classic QQ bottom-right popup (`QQ 系统消息` glossy blue header + `#fffbe6` notice body, pink `#fff2f2` for `level: "error"`). When its `action` is `agent.focus` on a listed agent, the header shows the session name, and the agent's framed `28×28` avatar, as in the buddy list, replaces the horn or shield; the body is then the space's name alone, as the header names the session.
- **Update window (`role: "update"`):** A `340×168` frameless `window` overlay (not dimmed, draggable, centered, `key: "qq2000.update"`): `22px` glossy blue title bar (`QQ 升级提示`, close sprite), `#f5faff` body with the `32×32` penguin and three `12px` lines (`发现新版本 vX.Y.Z`, the installed version, who does the upgrade), and a `36px` button strip (`#dcebfa` → `#bad4f0`) with the `查看更新内容` link, `立即升级` and `以后再说`.

## How it behaves

- **Agent statuses & visuals:**
  - `blocked` (or stopped on an open question in an optional `brief` label): avatar stays full color and bounces vertically via GPUI native `.loop("top", { from: 0, to: 3, period: 420 })`; row background turns `#fff9e0` with red `#e11d48` badge `[等你回复]`; tab glows warm gold with a pulsing status dot; status bar counter pulses.
  - `done`: avatar bounces with `#fff9e0` row tint and orange `#ea580c` badge `[新消息!]`; the chat header's pill shows `已回复`. The list and the header both read `agents()`, where `done` turns `idle` once you look.
  - `working`: full-color avatar with green `#16a34a` dot and `[输入中...]` badge; chat header shows `对方正在输入` and, for the focused agent, the status bar its name; the dots run natively (`.frames`), so nothing re-renders.
  - `idle`: the agent has finished its turn and you have seen it, or it has not started one; it waits for your next message. Full-color avatar and a muted `[空闲]` badge; the chat header's pill shows the folder. An agent that exits leaves the list.
- **Avatars:** one per terminal, the same in every place. The first that is set wins: chosen for this terminal; for its `role` label; for its `model` label (`hc label t7 role=review model=opus`); for its program. With none set, an agent whose `role` label is `coder`/`code`, `reviewer`/`review`, `tester`/`test`, `researcher`/`research`, `writer`/`write`, `ops`, `designer`/`design` or `planner`/`plan` shows that role's avatar; every other one a hash of program and terminal address. Choices persist in `shared("qq2000.avatars.v1")`, written only by a click in the picker. A choice for one terminal keeps the terminal's `created_ms` and is ignored when the address belongs to a newer terminal. `+ 新聊天` shows the avatar chosen for the program.
- **Sound transitions:** `QQPanel` tracks agent status transitions silently after initial mount (no burst on load) and plays MP3s from `mods/qq2000/sounds/` using `playSound()` according to `shared("qq2000.preset")` (`classic` default: `blocked` → `cough.mp3`, `done` → `msg.mp3`, `working` → `knock.mp3`; `knock` preset: `done` → `knock.mp3`, `blocked` → `cough.mp3`; `quiet`: `blocked` → `cough.mp3`). Avoids double-playing if the user also configures `settings.json`'s `sounds.done` / `sounds.blocked` to point at `mods/qq2000/sounds/`. Plays `knock.mp3` once on layout entry (15 s cooldown). `sfx()` is silent unless `shared("layout")` is `qq2000` or `qq2000-*`. Switching agent, space or tab makes no sound.
- **Clicks & menus:**
  - Clicking an agent row runs `agent.focus`; clicking a space row that is not shown runs `space.select` and unfolds its agents, clicking the shown one folds or unfolds them, its arrow only folds or unfolds; clicking an agent in it runs `agent.focus`; clicking a settled tab selects both its space and tab.
  - Double-clicking a pane chat title bar runs `pane.zoom`; min settles the tab (`tab.settle`), max zooms (`pane.zoom`), close closes the pane (`pane.close`).
  - Clicking `菜单` opens `role: "menu"` (`kind: "main"`) as a `266×416` frameless popup with a `24px` vertical blue left banner: create a new space (`space.new`), audition 6 QQ sounds without closing the menu, switch sound presets (`shared("qq2000.preset")`), or switch any installed layout.
  - Clicking `+ 新聊天` opens `role: "menu"` (`kind: "new"`), querying `knownAgents({})` for installed coding agents plus Shell and New Space.
  - Right-clicking an agent's avatar (agent row, group member, tab, chat header) opens `role: "menu"` (`kind: "avatar"`), `更换头像`: pick whose avatar changes (this terminal; the agents with its `role` label; the agents with its `model` label; all of its program), then one from the grid. `恢复默认` clears the selected scope.
  - Clicking the chat toolbar nudge icon (`tb-nudge.png`) plays `security.mp3` and posts a QQ `notify()` toast.
- **Update reminder:** The status bar's `30 s` timer counts a tick as use when the window is visible and active. The first such tick, and one `6 h` or more after the previous one, is a return and wants a check. The mod drops that check when `shared("qq2000.updateCheckedAt")` is less than `6 h` old. A check is one `GET https://api.github.com/repos/wilbeibi/herdr-qq2000/releases/latest`. Any HTTP answer, an error too, stamps `qq2000.updateCheckedAt`; with no answer the check repeats after `30 min`. Only a `tag_name` of the form `vX.Y.Z` that is newer than `VERSION` in `version.js` plays `global.mp3` and opens the update window. A window that is used without a `6 h` break never returns, so it checks once, at its start.
  - `立即升级` runs `space.new` with `machine: ""` (this computer), `folder: appHome()`, the first installed agent of `knownAgents({})` as `argv` and the upgrade instruction as `task`. Herdr passes `task` to the agent as its last argument. With no agent installed the button reads `复制升级提示` and copies the instruction.
  - The instruction names the release and the home folder, and sends the agent to the "Upgrade" section of that release's `README.md`. The mod downloads and replaces nothing.
  - `查看更新内容` opens the release page in the browser. `以后再说` stores nothing: the window opens again at the next check that finds a newer release.

## Built from

- **Layout:** `layouts/qq2000.json` (`row`: `sidebar` [`mod: "qq2000"`, `role: "panel"`] + `work` `column`: `tabs` [`role: "tabs"`], `main` [`tab: "active"`, pane header `role: "chat"`], `status` [`role: "status"`]). Preview thumbnail: `layouts/qq2000.svg`.
- **Theme:** `themes/qq2000.json` (light white terminal theme with QQ blue-silver UI palette).
- **Mod (`mods/qq2000/`):** Single multi-role mod (`main.js` dispatches `panel`, `tabs`, `chat`, `status`, `menu`, `toast`, `update`; defaults to `toast` when Herdr passes toast props without `role`).
  - Uses only `herdr` APIs: `spaces`, `agents`, `terminals`, `panes`, `focused`, `run`, `shared`, `setShared`, `setAgentOrder`, `knownAgents`, `layouts`, `settings`, `playSound`, `notify`, `openOverlay`, `closeOverlay`, `props`, `home`, `appHome`, `window`, `checking`. From `gpui-kit`, the `fetch` global and the click context's `open_url` and `write_to_clipboard`.
  - `version.js` holds `VERSION` and the rules of the update reminder. It imports nothing from Herdr, so `tools/version.test.mjs` runs it under plain Node.
  - Makes **one** network request, the update reminder's `GET` to `api.github.com`, **zero** `exec`/`hc` calls, and reads/writes **zero** files outside its own folder, except that it draws the agent's logo from the path in Herdr's program table (`icons/claude.svg`).
- **Assets:**
  - `mods/qq2000/fonts/`: `fusion-pixel-12px-proportional-zh_hans.ttf`, `fusion-pixel-12px-terminal-zh_hans.ttf` (built from Fusion Pixel's `fusion-pixel-12px-monospaced-zh_hans.ttf` by `tools/terminal-font.py`), `OFL.txt` (SIL OFL 1.1).
  - `mods/qq2000/avatars/`: 24 classic 40×40 PNG avatars (`<n>.png`) and 8 role avatars (`coder.png`, ..., drawn by `tools/role-avatars.py`).
  - `mods/qq2000/img/`: 35 PNG sprites: 27 classic QQ UI ones (menu button, titlebar controls, toolbar icons, group arrows, penguin) and `qun-0..7.png`, recolors of `tb-group.png` (0 is the original).
  - `mods/qq2000/icons/`: monochrome SVG control glyphs and pixel level/folder/sound SVGs.
  - `mods/qq2000/sounds/`: 8 classic QQ MP3 effects (`msg.mp3`, `cough.mp3`, `knock.mp3`, `folder.mp3`, `global.mp3`, `call.mp3`, `security.mp3`, `input.mp3`).

## Watch out

- **GPUI colors:** Never pass CSS `"transparent"` to `.border_color()` or `.bg()`; use `"#00000000"` or a theme color, otherwise the view fails to render.
- **Pixel font integer grid:** `Fusion Pixel 12px` must be rendered at exact `12px` (or integer multiples) with `font_weight: 400` and `terminal_line_height: 1.35`. Using `10px`, `11px`, or `14px` causes blurry uneven stems on 1x displays.
- **Tab truncation:** The inner `h_flex()` inside each tab needs `.w_full()` alongside `.flex_1().min_w(0).truncate()` on the title, or long tab titles clip the status dot and `×` close button.
- **Optional `brief` labels:** Both `panel.js` and `chat.js` optionally read a terminal's JSON `brief` label (`{goal, did, need, next, pid, turn, st}`). Machines without a brief writer fall back cleanly to the space/cwd/branch and classic QQ safety tip.
- **Global Herdr alerts:** Out of the box, QQ sounds fire while the `qq2000` layout is active without touching `settings.json`. Users who also want QQ alerts in Settings → Alerts or across other layouts can optionally set `"sounds": { "enabled": true, "done": "mods/qq2000/sounds/msg.mp3", "blocked": "mods/qq2000/sounds/cough.mp3" }` in `~/.config/herdr-app/settings.json`.
- **Renaming the layout:** Keep the `qq2000` name or a `qq2000-` prefix. Under any other layout name `sfx()` stays silent, forced auditions from the menu included; change `inQQ` in `kit.js` to match.
- **Releasing:** `VERSION` in `mods/qq2000/version.js` must equal the release tag without its `v`. A release that reports an older version reminds its own users on every return until a corrected release ships. `node --test tools/` fails while the READMEs install another version than `VERSION`; tag the release with that version. Keep the "Upgrade" section in every later `README.md`: installed copies send agents to it.
- **Fonts size:** The two bundled CJK pixel TTFs are ~14 MB total so Chinese/English UI and terminals render pixel-crisp out of the box without system font setup.

## Done when

- `herdr-app check ~/.config/herdr-app/mods/qq2000` exits 0 with `check passed`.
- `node --test tools/` passes (Node 22.7 or newer).
- `herdr-app do layout.switch '{"name":"qq2000"}'` switches cleanly and `herdr-app status` reports `"layout": "qq2000"` with `"errors": []`.
- Clicking the green `菜单` button opens the vertical-banner QQ popup and auditioning `滴滴滴滴` / `咳咳` / `咚咚咚` plays audio without closing the menu.
- Clicking `+ 新聊天` lists installed coding agents and opens a new tab; clicking `换肤` or pressing `Ctrl+Shift+L` cycles back to the user's previous layout.
