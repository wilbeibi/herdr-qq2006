// QQ 2006 drawing kit: authentic classic QQ sprites,
// 40x40 original QQ avatars, classic metallic
// blue-silver bevels, real QQ sound effects, and brief reading.

import { div, svg, image, PathBuilder, Background } from "gpui-kit";
import { h_flex } from "gpui-base";
import { settings, shared, setShared, playSound, openOverlay, closeOverlay, home } from "herdr";
import { BASE, sizeOf, scaled } from "./size.js";

export const MOD = "qq2006";
export const ASSETS = `mods/${MOD}`;
export const UI_FONT = "Fusion Pixel 12px Prop zh-Hans";
export const MONO_FONT = "Fusion Pixel 12px Term zh-Hans";

// ---- Text size of the QQ interface. The terminals keep the layout's own font_size.

/** Shared: the text size the person picked in the main menu (one of size.js SIZES). Only the menu writes it, and carryOver once. */
export const SIZE_KEY = "qq2006.size";

// ---- Upgrade from qq2000: up to v0.5.0 the layout was called qq2000 and kept its choices under that name.

/** The choices a person made: avatars, sound preset, mute, text size. Timestamps and overlay ids start afresh. */
const CARRIED = ["avatars.v1", "preset", "mute", "size"];

/**
 * Copies each qq2000 choice to its qq2006 key while that key is unset. Once a key is set, here or by the person,
 * the old one is never read again. The qq2000 keys stay, so a v0.5.0 copy still finds them.
 */
export function carryOver() {
  for (const k of CARRIED) {
    if (shared(`qq2006.${k}`) != null) continue;
    const old = shared(`qq2000.${k}`);
    if (old != null) setShared(`qq2006.${k}`, old);
  }
}

let size = BASE;

/** The picked text size. main.js reads it before a role starts and before each draw, so one draw uses one size. */
export function readSize() {
  size = sizeOf(shared(SIZE_KEY));
  return size;
}

/**
 * Runs `draw` at the standard size, then puts the picked size back: every copy of the mod in the window
 * shares this module, and a click handler in another copy still needs the picked size.
 */
export function atStandardSize(draw) {
  const picked = size;
  size = BASE;
  try {
    return draw();
  } finally {
    size = picked;
  }
}

/**
 * `n` px of the 12px drawing, at the picked text size. Every length this mod draws goes through it,
 * except 1px lines (borders, separators, the frame), which stay 1px.
 * The helpers below take px of the 12px drawing and scale them here: pass `qqImg(file, 16)`, not `u(16)`.
 */
export const u = (n) => scaled(n, size);

// Classic early-2000s Tencent QQ blue-silver metallic palette
export const C = {
  frameOuter: "#1c4a82",
  frameMid: "#4d82be",
  frameFace: "#cde0f5",
  frameLight: "#eef6ff",
  frameHi: "#ffffff",
  frameShadow: "#7da2cc",
  frameDark: "#365f91",

  titleTop: "#6ab5ff",
  titleMid: "#1e6dd0",
  titleBot: "#0f4da3",
  titleOffTop: "#9ab7d9",
  titleOffBot: "#6b8db8",

  drawerTop: "#eff7ff",
  drawerBot: "#c2dbf5",
  drawerHoverTop: "#fff8db",
  drawerHoverBot: "#ffe49e",
  drawerBorder: "#6a95c4",

  listBg: "#f5faff",
  listHover: "#d8ecff",
  listSelBg: "#2874d4",
  listSelText: "#ffffff",

  noticeBg: "#fffbe6",
  noticeBorder: "#e2c46d",
  noticeText: "#664900",

  flashBg: "#ffeb99",
  flashBorder: "#e08e00",
  flashText: "#9e3800",

  text: "#0b2545",
  sub: "#3c5f87",
  dim: "#7390b0",
  white: "#ffffff",
  online: "#16a34a",
  busy: "#e11d48",
  done: "#ea580c",
};

// ---- Brief helper (compatible with ~/.config/bin/herdr-titles)

export function briefOf(term) {
  if (!term?.status) return null;
  try {
    const b = JSON.parse(term.labels?.brief ?? "");
    if (!b || !b.goal || b.pid !== term.foreground?.pid) return null;
    return { ...b, stale: term.status !== "working" && (b.turn !== term.turn || b.st === "working") };
  } catch (_e) {
    return null;
  }
}

export function openNeed(term) {
  if (term?.status === "working") return "";
  const b = briefOf(term);
  return (b && !b.stale && b.need) || "";
}

export const needsYou = (status, term) => status === "blocked" || Boolean(openNeed(term));

/**
 * The status a session shows, from its row in `agents()`: Herdr turns "done" into "idle" there
 * once the person has looked, and a terminal's own status does not. null for a pane with no agent.
 */
export const shownStatus = (agent, term) => (needsYou(agent?.status, term) ? "blocked" : (agent?.status ?? null));

const clean = (s) =>
  (s ?? "")
    .replace(/^(?:\[ [!.] \] |[✋⏳]\uFE0F?(?=\s)|(?!(?:\p{Emoji}\uFE0F|[#*]\u20E3))[^\p{L}\p{N}\p{Ps}\p{Pi}\p{Emoji_Presentation}])+/u, "")
    .trim();

export function sessionLabel(tab, pane) {
  if (!tab) return pane?.title || "聊天窗口";
  const prog = pane?.program?.name;
  const live = clean(pane?.title);
  const path = /^[~/]|^[A-Za-z]:\\/.test((pane?.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling =
    live &&
    live !== (pane?.terminal ?? pane?.address) &&
    live !== prog &&
    !path &&
    !live.includes("@") &&
    live.toLowerCase() !== pane?.program?.key;
  return (tab.name === prog || !tab.named) && telling ? live : tab.name;
}

/** host: the machine the folder is on, null for this computer. Another machine's home is guessed. */
export function shortCwd(p, host = null) {
  if (!p) return "";
  if (host) return p.replace(/^(\/home\/[^/]+|\/Users\/[^/]+|\/root)(?=\/|$)/, "~");
  const h = home() ?? "";
  if (h && p.startsWith(h) && /^([\\/]|$)/.test(p.slice(h.length))) return "~" + p.slice(h.length);
  return p;
}

/** `~/src/x [main]`, with `joi: ` in front for another machine; "" when the folder is unknown. */
export function placeText(cwd, host, branch) {
  if (!cwd) return "";
  return `${host ? `${host}: ` : ""}${shortCwd(cwd, host)}${branch ? ` [${branch}]` : ""}`;
}

const colsOf = (ch) => (ch.codePointAt(0) < 0x1100 ? 1 : 2);

/** Tooltips never wrap. Breaks text every `max` columns (CJK counts 2), at a space when there is one. */
export function wrapText(text, max = 56) {
  const out = [];
  let line = "";
  let width = 0;
  for (const ch of text) {
    if (ch === "\n") {
      out.push(line);
      line = "";
      width = 0;
      continue;
    }
    const w = colsOf(ch);
    if (width + w > max && !"，。、；：？！）」』”".includes(ch)) {
      const cut = w === 1 && ch !== " " ? line.lastIndexOf(" ") + 1 : 0;
      const keep = cut > max / 2 ? line.slice(cut) : "";
      out.push(keep ? line.slice(0, cut).trimEnd() : line);
      line = keep;
      width = [...keep].reduce((n, c) => n + colsOf(c), 0);
      if (ch === " " && !line) continue;
    }
    line += ch;
    width += w;
  }
  if (line) out.push(line);
  return out.join("\n");
}

/** The machine a terminal address is on (`joi/t7` -> `joi`), null for this computer. */
export const hostOf = (address) => (address?.includes("/") ? address.split("/")[0] : null);
export const hostName = (host) => host ?? "本机";

export function userNick() {
  const h = home() ?? "";
  return h.split(/[\\/]/).filter(Boolean).pop() ?? "QQ用户";
}

// ---- Sounds (real classic QQ MP3s!)

export function isMuted() {
  return shared("qq2006.mute") === true || settings()?.sounds?.enabled === false;
}

export function toggleMute() {
  setShared("qq2006.mute", shared("qq2006.mute") !== true);
}

// Only the QQ layout (or a clone named qq2006-*) may make QQ sounds, or have its blocks resized.
export const inQQ = () => /^qq2006(-|$)/.test(shared("layout") ?? "");

export function sfx(name, force = false) {
  if (!inQQ()) return;
  if (!force && isMuted()) return;
  try {
    playSound(`${ASSETS}/sounds/${name}.mp3`);
  } catch (_e) {}
}

// ---- Gradients & Bevels

const RECT = () =>
  PathBuilder.fill()
    .move_to("0%", "0%")
    .line_to("100%", "0%")
    .line_to("100%", "100%")
    .line_to("0%", "100%")
    .close()
    .build();

export function gradLayer(from, to, angle = 180) {
  return window
    .paint_path(RECT(), Background.linear_gradient(angle, from, to))
    .absolute()
    .top(0)
    .left(0)
    .size_full();
}

export function qqRoot(el) {
  return el.font_family(UI_FONT).text_size(u(12)).line_height(`${u(16)}px`).text_color(C.text);
}

const BEVELS = {
  raised: [
    [C.frameDark, C.frameHi],
    [C.frameShadow, C.frameLight],
  ],
  pressed: [
    [C.frameHi, C.frameDark],
    [C.frameLight, C.frameShadow],
  ],
  thinRaised: [[C.frameShadow, C.frameHi]],
  well: [[C.frameHi, C.frameShadow]],
  frame: [
    [C.frameOuter, C.frameOuter],
    [C.frameShadow, C.frameHi],
  ],
};

export function bevel(kind, content, o = {}) {
  const layers = BEVELS[kind] ?? [];
  const pad = Array.isArray(o.pad) ? o.pad : [o.pad ?? 0, o.pad ?? 0];
  let inner = div()
    .flex()
    .flex_col()
    .flex_1()
    .min_w(0)
    .min_h(0)
    .pt(u(pad[0]))
    .pb(u(pad[0]))
    .pl(u(pad[1]))
    .pr(u(pad[1]));
  if (o.bg) inner = inner.bg(o.bg);
  if (o.center) inner = inner.items_center().justify_center();
  inner = inner.child(content);
  let el = inner;
  for (let i = layers.length - 1; i >= 0; i--) {
    const [rb, tl] = layers[i];
    const a = div().flex().flex_col().flex_1().min_w(0).min_h(0).border_t(1).border_l(1).border_color(tl);
    const b = div().flex().flex_col().min_w(0).min_h(0).border_r(1).border_b(1).border_color(rb);
    el = b.child(a.child(el));
    if (i > 0) el = el.flex_1();
  }
  return el;
}

export function qqButton(id, content, onClick, o = {}) {
  const active = Boolean(o.active);
  const bg = o.bg ?? (active ? C.drawerHoverBot : C.frameFace);
  const face = h_flex()
    .flex_1()
    .items_center()
    .justify_center()
    .gap(u(4))
    .relative()
    .overflow_hidden()
    .when(!o.bg && !active, (el) => el.child(gradLayer(C.drawerTop, C.drawerBot, 180)))
    .when(active, (el) => el.child(gradLayer(C.drawerHoverTop, C.drawerHoverBot, 180)))
    .child(
      h_flex()
        .relative()
        .items_center()
        .justify_center()
        .gap(u(4))
        .px(u(o.px ?? 6))
        .child(typeof content === "string" ? div().text_color(o.color ?? C.text).child(content) : content),
    );
  let b = bevel(active ? "pressed" : "thinRaised", face, { bg })
    .id(id)
    .rounded(2)
    .cursor_pointer()
    .hover((s) => s.bg(C.drawerHoverTop))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation());
  if (o.w) b = b.w(u(o.w));
  if (o.h) b = b.h(u(o.h));
  if (o.tooltip) b = b.tooltip(o.tooltip);
  if (onClick) b = b.on_click((e, cx) => onClick(e, cx));
  return b;
}

// Authentic QQ glossy titlebar control buttons (16x16 / 17x16 PNG sprites!)
const CTRL_SPRITE = {
  min: ["btn-min.png", 16, 16],
  max: ["btn-max.png", 17, 16],
  restore: ["btn-restore.png", 17, 16],
  close: ["btn-close.png", 17, 16],
};

export function winCtrl(id, kind, onClick, tip) {
  const [file, w, h] = CTRL_SPRITE[kind] ?? CTRL_SPRITE.close;
  let el = div()
    .id(id)
    .w(u(w))
    .h(u(h))
    .flex_none()
    .cursor_pointer()
    .hover((s) => s.opacity(0.85))
    .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
    .on_click((e, cx) => {
      sfx("folder");
      onClick?.(e, cx);
    })
    .child(image(`${ASSETS}/img/${file}`).w(u(w)).h(u(h)));
  return tip ? el.tooltip(tip) : el;
}

// ---- Authentic QQ PNG Sprites & SVG Icons

export function qqImg(file, w = 16, h = w) {
  return image(`${ASSETS}/img/${file}`).flex_none().w(u(w)).h(u(h));
}

/** Animated `...`, as wide at every step as three dots (a dot is 5px in UI_FONT at 12px), so nothing after it moves. */
export const typingDots = () => div().flex_none().w(u(18)).whitespace_nowrap().frames([".", "..", "..."], 400);

export function qqIcon(name, size = 16) {
  return image(`${ASSETS}/icons/${name}.svg`).flex_none().w(u(size)).h(u(size));
}

/** A program's own logo, from Herdr's program table. */
export function programIcon(program, size = 14) {
  if (!program?.icon) return null;
  return program.tint
    ? svg(program.icon).size(u(size)).flex_none().text_color(C.text)
    : image(program.icon).w(u(size)).h(u(size)).flex_none();
}

/** The model an agent runs, or "": what it reported itself (`claude_model` for program `claude`),
 *  else the `model` label a person set. */
export function modelOf(program, term) {
  const reported = program?.key ? term?.labels?.[`${program.key}_model`] : "";
  return String(reported || term?.labels?.model || "").trim();
}

// Fallback notice line for a terminal with no brief. The joke goes first: narrow panes cut the end.
const TIPS = [
  "交谈中请勿轻信汇款、中奖信息，谨防 Agent 删库跑路",
  "凡宣称这是最后一个漏洞者，请参照中奖信息谨慎核实",
  "陌生依赖频繁申请加好友时，请逐一核验，切勿一键全通过",
  "好友发来火星文式虚构接口时，请先核查文档",
  "聊天记录未开通漫游服务，好友聊过几轮便会失忆",
  "好友反复诚恳道歉时，请留意其是否开启了自动回复",
  "请勿放任好友通宵挂太阳，谨防额度如 Q 币般见底",
  "谨防好友半夜偷菜，顺手改坏旧配置",
  "谨防好友只踩空间不留言，仅留下一行 TODO",
  "对方自称\"测试全部通过\"，请核实后再合并",
  "对方正在请求 rm -rf 权限，请电话确认是否本人",
  "对方说\"You're absolutely right!\"，不代表你真的对",
];

/** The same terminal always gets the same tip. */
export function safetyTip(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) | 0;
  return TIPS[Math.abs(h) % TIPS.length];
}

// tb-group.png recolored (img/qun-0..7.png, 0 is the original).
const QUN_COUNT = 8;

/** Group icon per space id: hashed, moved to the next free one on a clash. Ids are
 *  sorted first, so reordering spaces changes no icon. Repeats only past QUN_COUNT. */
export function qunIcons(ids) {
  const out = new Map();
  const taken = new Set();
  for (const id of [...ids].sort()) {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 33 + id.charCodeAt(i)) | 0;
    let n = Math.abs(h) % QUN_COUNT;
    if (taken.size < QUN_COUNT) while (taken.has(n)) n = (n + 1) % QUN_COUNT;
    taken.add(n);
    out.set(id, `qun-${n}.png`);
  }
  return out;
}

// 24 curated original QQ 2006 40x40 classic avatars!
const AV_POOL = [54, 79, 36, 52, 17, 57, 11, 19, 26, 33, 41, 44, 46, 60, 100, 12, 28, 66, 80, 93, 96, 2, 3, 1];

// Drawn by tools/role-avatars.py. Not in AV_POOL: a longer pool would move every hashed face.
const AV_ROLES = ["coder", "reviewer", "tester", "researcher", "writer", "ops", "designer", "planner"];
const ROLE_ALIASES = {
  code: "coder",
  review: "reviewer",
  test: "tester",
  research: "researcher",
  write: "writer",
  design: "designer",
  plan: "planner",
};

/** Every avatar the picker offers. */
export const AV_IDS = [...AV_POOL, ...AV_ROLES];
export const AV_PER_ROW = 8;
const AV_MENU_W = 350;
// What menu.js avatarItems draws: a title, the scope rows, 恢复默认, two separators, and the rows of
// avatars (a 32px picture in a 1px frame with 1px around it, 2px under each row). 2px are spare.
const avatarMenuHeight = (scopes) =>
  menuHeight({ titles: 1, items: scopes + 1, seps: 2 }) + Math.ceil(AV_IDS.length / AV_PER_ROW) * (u(32) + 4 + u(2)) + 2;

// Chosen avatars (persisted): { term: {<address>: {id, born}}, role, model, kind: {<name>: id} }.
// Only the picker writes it. A different shape needs a new key.
const AV_CHOICES = "qq2006.avatars.v1";

const labelName = (v) => String(v ?? "").trim().toLowerCase();

/** What an avatar depends on. `seed` stands in for the address where there is no terminal. */
export function avatarWho(program, address, term, seed = "") {
  return {
    address: address ?? null,
    born: term?.created_ms ?? null,
    key: (program?.key ?? "").toLowerCase(),
    name: program?.name ?? "",
    agent: Boolean(program?.agent),
    shell: Boolean(program?.shell),
    role: labelName(term?.labels?.role),
    model: labelName(term?.labels?.model),
    seed: address ?? seed,
  };
}

function hashedAvatar({ key, shell, seed }) {
  if (key === "shell" || shell) return 1; // Classic QQ penguin
  // Hash seed so multiple Claude/Codex/Antigravity agents each get their own iconic QQ avatar!
  let h = 0;
  const str = `${key}:${seed}`;
  for (let i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) | 0;
  return AV_POOL[Math.abs(h) % (AV_POOL.length - 1)];
}

/** The avatar set for one scope ("term", "role", "model" or "kind"), or null. */
export function avatarSetFor(who, scope) {
  const at = { term: who.address, role: who.role, model: who.model, kind: who.key }[scope];
  if (!at) return null;
  let v = shared(AV_CHOICES)?.[scope]?.[at];
  if (scope === "term") {
    // A reused address is another terminal: its choice doesn't carry over.
    if (v?.born != null && who.born != null && v.born !== who.born) return null;
    v = v?.id;
  }
  return AV_IDS.includes(v) ? v : null;
}

function roleAvatar({ agent, role }) {
  const id = Object.hasOwn(ROLE_ALIASES, role) ? ROLE_ALIASES[role] : role;
  return agent && AV_ROLES.includes(id) ? id : null;
}

/** Which avatar, and the scope it was chosen for (null: not chosen). */
export function avatarOf(who) {
  for (const scope of ["term", "role", "model", "kind"]) {
    const id = avatarSetFor(who, scope);
    if (id !== null) return { id, scope };
  }
  return { id: roleAvatar(who) ?? hashedAvatar(who), scope: null };
}

/** Sets (or with id null, clears) one scope. A wider one also drops this terminal's own
 *  choice, which would hide what was just picked. */
export function chooseAvatar(who, scope, id) {
  const all = shared(AV_CHOICES) ?? {};
  const at = { term: who.address, role: who.role, model: who.model, kind: who.key }[scope];
  if (!at) return;
  const part = { ...all[scope] };
  if (id === null) delete part[at];
  else part[at] = scope === "term" ? { id, born: who.born } : id;
  const next = { ...all, [scope]: part };
  if (scope !== "term" && id !== null && who.address) {
    next.term = { ...all.term };
    delete next.term[who.address];
  }
  setShared(AV_CHOICES, next);
}

export function avatarImg(id, { size = 16 } = {}) {
  return image(`${ASSETS}/avatars/${id}.png`).flex_none().w(u(size)).h(u(size));
}

export function qqAvatarImg(who, opts) {
  return avatarImg(avatarOf(who).id, opts);
}

/** Right click on an agent's avatar opens the picker. */
export function avatarPick(who, el) {
  if (!who.address || !who.agent) return el;
  return div()
    .flex_none()
    .on_mouse_down("right", (_e, cx) => {
      cx.stop_propagation();
      const scopes = 2 + Boolean(who.role) + Boolean(who.model);
      openQQMenu("avatar", "pointer", { width: u(AV_MENU_W), height: avatarMenuHeight(scopes), who });
    })
    .child(el);
}

/** Authentic 40x40 QQ avatar in classic square frame; bounces when flashing! */
export function qqAvatar(who, { size = 26, flash = false, status = null } = {}) {
  const img = qqAvatarImg(who, { size });
  const side = u(size); // the picture; its 1px frame is added below
  const dot = u(7);
  const dotColor =
    status === "blocked" ? C.busy : status === "done" ? C.done : status === "working" ? C.online : null;

  let frame = div()
    .relative()
    .flex_none()
    .w(side + 2)
    .h(side + 2)
    .border(1)
    .border_color(flash ? C.flashBorder : "#4b7cb5")
    .bg(C.white)
    .child(img)
    .when(Boolean(dotColor), (el) =>
      el.child(
        div()
          .absolute()
          .right(-1)
          .bottom(-1)
          .w(dot)
          .h(dot)
          .rounded(dot / 2)
          .bg(dotColor)
          .border(1)
          .border_color(C.white),
      ),
    );

  if (flash) {
    frame = div()
      .relative()
      .flex_none()
      .w(side + 4)
      .h(side + 4)
      .child(
        div()
          .absolute()
          .top(1)
          .left(1)
          .loop("top", { from: 0, to: 3, period: 420 })
          .child(frame),
      );
  }
  return frame;
}

// ---- Popup Menu helper

/**
 * The height of a popup menu with these parts, as menu.js draws them. A popup has the size it is opened
 * with, so whoever opens one counts its parts. Each part is rounded on its own, as it is drawn: scaling
 * the total instead comes out a few px short, and the menu grows a scrollbar.
 */
export function menuHeight({ items = 0, titles = 0, seps = 0 }) {
  const edges = 2 * u(4) + 6; // the list's padding, then the 1px frame and the two bevel lines, top and bottom
  return items * u(22) + titles * (u(16) + 2 * u(2)) + seps * (1 + 2 * u(3)) + edges;
}

/** `extra.width` and `extra.height` are px on screen: scale them with `u` or count them with `menuHeight`. */
export function openQQMenu(kind, at, extra = {}) {
  const prev = shared("qq2006.menuOverlay");
  if (prev) closeOverlay(prev);
  const id = openOverlay({
    mod: MOD,
    kind: "popup",
    frame: "none",
    at,
    width: extra.width ?? u(250),
    height: extra.height ?? u(360),
    props: { role: "menu", kind, ...extra },
  });
  setShared("qq2006.menuOverlay", id);
  return id;
}

/** Opens "发现新版本" for a newer release tag. One per window: opening it again replaces the open one. */
export function openQQUpdate(latest) {
  return openOverlay({
    mod: MOD,
    kind: "window",
    frame: "none",
    key: "qq2006.update",
    width: u(340),
    height: u(168),
    props: { role: "update", latest },
  });
}
