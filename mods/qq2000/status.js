// Classic QQ bottom status bar with sunken 3D bevel wells & authentic sprites.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import {
  spaces,
  agents,
  terminals,
  panes,
  focused,
  run,
  checking,
  shared,
  setShared,
  layout,
  window as appWindow,
} from "herdr";
import {
  C,
  MOD,
  u,
  readSize,
  inQQ,
  qqRoot,
  bevel,
  gradLayer,
  qqImg,
  qqIcon,
  typingDots,
  programIcon,
  modelOf,
  needsYou,
  sessionLabel,
  hostOf,
  placeText,
  isMuted,
  toggleMute,
  sfx,
  openQQUpdate,
} from "./kit.js";
import { LATEST_URL, UpdateWatch, newerTag } from "./version.js";
import { BASE, fitLayout } from "./size.js";

// When GitHub last answered. Stored, because this copy restarts on every layout switch and saved file.
const CHECKED_KEY = "qq2000.updateCheckedAt";

function clockText(d) {
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export default class QQStatus {
  init(_p, cx) {
    this.now = new Date();
    this.fitted = null; // the text size the layout was last fitted for. null: not looked at yet.
    if (checking()) return;
    this.watch = new UpdateWatch();
    cx.timer.every(30000, (c) => {
      const win = appWindow();
      if (win?.visible === false) return;
      this.now = new Date();
      c.notify();
      // The status bar is the one copy that asks: the layout has one, a chat header per pane.
      if (win?.active && this.watch.tick(Date.now(), Number(shared(CHECKED_KEY)) || 0)) this.askGitHub(c);
    });
  }

  /** One GET for the latest release. Says nothing unless that release is newer than this copy. */
  askGitHub(cx) {
    cx.spawn(async () => {
      let tag;
      try {
        const res = await fetch(LATEST_URL, {
          headers: { "User-Agent": "herdr-qq2000", Accept: "application/vnd.github+json" },
        });
        tag = res.ok ? (await res.json())?.tag_name : null;
      } catch (_e) {
        return; // Offline, or a sign-in page instead of JSON: UpdateWatch asks again later.
      }
      // Any answer from GitHub counts, an error too, so a broken address costs one request per return.
      setShared(CHECKED_KEY, Date.now());
      const newer = newerTag(tag);
      if (!newer) return;
      sfx("global");
      openQQUpdate(newer);
    });
  }

  /**
   * Gives this mod's blocks the room the picked text size needs, by rewriting the shown layout (size.js
   * fitLayout). The status bar is the one copy that does: a layout has one.
   * A start at the standard size rewrites nothing, so heights someone gave the bars by hand stay until
   * they pick a size.
   */
  fitBlocks(size, cx) {
    const picked = this.fitted !== null;
    this.fitted = size;
    if ((!picked && size === BASE) || !inQQ()) return;
    cx.spawn(async () => {
      const next = fitLayout(layout(), MOD, size);
      if (next) run("layout.set", { layout: next });
    });
  }

  well(el, flex = false) {
    const w = bevel("well", el, { bg: C.frameLight, pad: [0, 6] }).h(u(20));
    return flex ? w.flex_1().min_w(0) : w.flex_none();
  }

  render(cx) {
    const size = readSize();
    if (size !== this.fitted && !checking()) this.fitBlocks(size, cx);

    const allAgents = agents() ?? [];
    const termByAddr = new Map((terminals() ?? []).map((t) => [t.address, t]));
    const allSpaces = spaces() ?? [];
    const activeSpace = allSpaces.find((s) => s.active);

    let waitCount = 0;
    let workCount = 0;
    for (const a of allAgents) {
      const term = termByAddr.get(a.address);
      if (needsYou(a.status, term)) waitCount++;
      else if (a.status === "working") workCount++;
    }

    const at = focused();
    const pane = at?.pane ? (panes() ?? []).find((p) => p.pane === at.pane) : null;
    const peer = at?.terminal ? allAgents.find((a) => a.address === at.terminal) : null;
    const typing = peer?.status === "working" && !needsYou(peer.status, termByAddr.get(peer.address));
    const peerTab = typing ? allSpaces.flatMap((s) => s.tabs ?? []).find((t) => t.id === at.tab) : null;
    const place = placeText(at?.cwd, hostOf(at?.terminal), pane?.branch);

    const muted = isMuted();

    const alertWell = this.well(
      h_flex()
        .id("qq-st-alert")
        .h_full()
        .gap(u(5))
        .items_center()
        .cursor_pointer()
        .on_click(() => {
          if (waitCount > 0) {
            sfx("msg");
            run("agent.next", {});
          } else {
            sfx("folder");
          }
        })
        .child(qqImg(waitCount > 0 ? "horn.png" : "qq.png", 14))
        .child(
          div()
            .text_size(u(12))
            .text_color(waitCount > 0 ? C.busy : workCount > 0 ? C.online : C.text)
            .when(waitCount > 0, (el) => el.loop("opacity", { from: 0.45, to: 1, period: 700 }))
            .child(
              waitCount > 0
                ? `${waitCount} 位好友等你回复!`
                : workCount > 0
                  ? `${workCount} 位好友正在输入...`
                  : "在线 · 暂无未读消息",
            ),
        ),
      false,
    );

    // Shrinks, name first, once midWell has given up all its width.
    const typingWell =
      typing &&
      this.well(
        h_flex()
          .h_full()
          .w_full()
          .items_center()
          .text_size(u(12))
          .text_color(C.online)
          .child(
            div()
              .min_w(0)
              .max_w(u(144))
              .truncate()
              .child(sessionLabel(peerTab, pane ?? peer)),
          )
          .child(div().flex_none().pl(u(4)).child("正在输入"))
          .child(typingDots()),
      )
        .flex_initial()
        .min_w(0);

    const midWell = this.well(
      h_flex()
        .h_full()
        .w_full()
        .items_center()
        .gap(u(6))
        .child(
          div()
            .flex_1()
            .min_w(0)
            .truncate()
            .text_size(u(12))
            .text_color(C.sub)
            .child(
              activeSpace
                ? `当前群: ${activeSpace.name}${place ? `  ·  目录: ${place}` : activeSpace.branch ? ` (${activeSpace.branch})` : ""}`
                : "欢迎使用 QQ 2006 for Herdr · 按 Ctrl+Shift+L 可随时切换回原布局",
            ),
        ),
      true,
    );

    const program = peer?.program;
    const model = modelOf(program, termByAddr.get(peer?.address));
    const modelWell =
      Boolean(program?.agent) &&
      this.well(
        h_flex()
          .id("qq-st-model")
          .h_full()
          .w_full()
          .gap(u(5))
          .items_center()
          .tooltip(model ? `${program.name} · ${model}` : program.name)
          .when(Boolean(program.icon), (el) => el.child(programIcon(program)))
          .child(
            div()
              .min_w(0)
              .max_w(u(144))
              .truncate()
              .text_size(u(12))
              .text_color(C.text)
              .child(model || program.name),
          ),
      )
        .flex_initial()
        .min_w(0);

    const rightWell = this.well(
      h_flex()
        .h_full()
        .gap(u(6))
        .items_center()
        .child(
          div()
            .id("qq-st-snd")
            .flex()
            .items_center()
            .cursor_pointer()
            .tooltip(muted ? "点击开启音效" : "点击静音")
            .on_click((_e, cx) => {
              toggleMute();
              if (!isMuted()) sfx("folder");
              cx.notify();
            })
            .child(qqIcon(muted ? "sound-off" : "sound-on", 13)),
        )
        .child(
          div()
            .text_size(u(12))
            .text_color(C.text)
            .child(clockText(this.now ?? new Date())),
        ),
      false,
    );

    return qqRoot(
      h_flex()
        .size_full()
        .relative()
        .overflow_hidden()
        .border_t(1)
        .border_color(C.frameDark)
        .child(gradLayer("#dcebfa", "#bad4f0", 180))
        .child(
          h_flex()
            .relative()
            .size_full()
            .px(u(4))
            .gap(u(4))
            .items_center()
            .child(alertWell)
            .when(Boolean(typingWell), (el) => el.child(typingWell))
            .child(midWell)
            .when(Boolean(modelWell), (el) => el.child(modelWell))
            .child(rightWell),
        ),
    );
  }
}
