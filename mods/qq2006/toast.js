// Classic QQ bottom-right popup notification ("QQ 系统消息") with real QQ sprites!

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, closeOverlay, run, agents, terminals, spaces, panes } from "herdr";
import { C, u, qqRoot, bevel, gradLayer, qqImg, winCtrl, sfx, avatarWho, qqAvatar, sessionLabel } from "./kit.js";

/** The agent a notification is about, or null: Herdr's agent toasts focus it when clicked. */
function senderOf(action) {
  if (action?.name !== "agent.focus") return null;
  const at = action.args?.terminal;
  const agent = at && (agents() ?? []).find((a) => a.address === at);
  if (!agent) return null;
  const space = (spaces() ?? []).find((s) => (s.tabs ?? []).some((t) => t.id === agent.tab));
  const tab = (space?.tabs ?? []).find((t) => t.id === agent.tab);
  const pane = (panes() ?? []).find((p) => p.pane === agent.pane);
  const term = (terminals() ?? []).find((t) => t.address === at);
  return {
    who: avatarWho(agent.program, at, term),
    name: sessionLabel(tab, pane) || agent.program?.name || agent.app || "好友",
    group: space?.name ?? "",
  };
}

/**
 * Herdr's body is `<space> / <tab>`. The title bar names the session, so only the space stays.
 * Herdr's tab label and the session name can differ (a live terminal title), so match the space first.
 */
function bodyText(body, from) {
  const text = String(body ?? "");
  if (!from) return text;
  if (from.group && text.startsWith(`${from.group} / `)) return from.group;
  const tail = ` / ${from.name}`;
  return text.endsWith(tail) ? text.slice(0, -tail.length) : text;
}

export default class QQToast {
  init() {}

  render(_cx) {
    const p = props() ?? {};
    const isErr = p.level === "error";
    const from = senderOf(p.action);
    const body = bodyText(p.body, from);
    const titleBar = h_flex()
      .w_full()
      .h(u(22))
      .flex_none()
      .relative()
      .overflow_hidden()
      .border_b(1)
      .border_color(C.frameOuter)
      .child(gradLayer(C.titleTop, C.titleBot, 180))
      .child(
        h_flex()
          .relative()
          .size_full()
          .px(u(6))
          .gap(u(5))
          .items_center()
          .child(qqImg("qq.png", 14))
          .child(div().flex_1().min_w(0).truncate().text_size(u(12)).text_color(C.white).child(from?.name ?? "QQ 系统消息"))
          .child(
            winCtrl(
              "qq-toast-close",
              "close",
              () => {
                if (p.overlay) closeOverlay(p.overlay);
              },
              "关闭",
            ),
          ),
      );

    const content = h_flex()
      .id("qq-toast-body")
      .flex_1()
      .w_full()
      .px(u(10))
      .py(u(8))
      .gap(u(8))
      .items_center()
      .bg(isErr ? "#fff2f2" : C.noticeBg)
      .cursor_pointer()
      .hover((s) => s.bg("#fff3cc"))
      .on_click(() => {
        sfx("folder");
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        if (p.overlay) closeOverlay(p.overlay);
      })
      .child(from ? qqAvatar(from.who, { size: 28 }) : qqImg(isErr ? "security.png" : "horn.png", 20))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(u(2))
          .child(div().w_full().truncate().text_size(u(12)).text_color(C.text).child(p.title ?? "新消息"))
          .when(Boolean(body), (el) =>
            el.child(div().w_full().truncate().text_size(u(12)).text_color(C.sub).child(body)),
          ),
      );

    const card = v_flex().size_full().child(titleBar).child(content);

    return qqRoot(
      div()
        .when(p.fitHeight, (el) => el.w_full().min_h(u(72)).flex_none())
        .when(!p.fitHeight, (el) => el.size_full())
        .bg(C.frameMid)
        .p(1)
        .child(bevel("frame", card, { bg: C.noticeBg }).size_full()),
    );
  }
}
