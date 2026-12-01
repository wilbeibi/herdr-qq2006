// "发现新版本": the window the status bar opens when GitHub has a release newer than this copy.
// 立即升级 hands the work to an agent on this computer. The mod downloads and replaces nothing itself.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { props, run, knownAgents, closeOverlay, appHome, checking } from "herdr";
import { C, u, qqRoot, bevel, gradLayer, qqImg, qqButton, winCtrl, sfx } from "./kit.js";
import { VERSION, REPO_URL, newerTag } from "./version.js";

/**
 * The agent's first message. `tag` has passed newerTag, so it is `vX.Y.Z` and nothing else.
 * The steps live in the new release's README, not here: every later upgrade starts from this text.
 */
function upgradeTask(tag) {
  return (
    `Upgrade the qq2000 layout of Herdr Desktop on this computer to release ${tag} of ${REPO_URL}. ` +
    `Follow the "Upgrade" section of that release's README.md. ` +
    `Replace the copy installed in ${appHome()} in place, delete the files the release no longer has, ` +
    `and do not install a second copy under another name.`
  );
}

export default class QQUpdate {
  init(p, cx) {
    this.agent = undefined; // undefined: still asking Herdr. null: none installed.
    this.copied = false;
    if (checking()) return;
    // An upgrade reloads this window with the new version: it has nothing left to say.
    if (!newerTag(p?.latest)) {
      if (p?.overlay) closeOverlay(p.overlay);
      return;
    }
    cx.spawn(async (c) => {
      try {
        this.agent = ((await knownAgents({})) ?? []).find((a) => a.installed) ?? null;
      } catch (_e) {
        this.agent = null;
      }
      c.notify();
    });
  }

  upgrade(latest, cx) {
    const task = upgradeTask(latest);
    if (!this.agent) {
      cx.write_to_clipboard(task);
      this.copied = true;
      cx.notify();
      return;
    }
    sfx("knock");
    // A new space on this computer ("": here). A tab would start on the shown space's machine.
    run("space.new", { name: "QQ 升级", folder: appHome(), machine: "", argv: this.agent.run, task });
    const id = props()?.overlay;
    if (id) closeOverlay(id);
  }

  render(_cx) {
    const p = props() ?? {};
    const latest = newerTag(p.latest);
    if (!latest) return div();
    const close = () => {
      if (p.overlay) closeOverlay(p.overlay);
    };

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
          .child(div().flex_1().min_w(0).truncate().text_size(u(12)).text_color(C.white).child("QQ 升级提示"))
          .child(winCtrl("qq-up-close", "close", close, "以后再说")),
      );

    const how = this.copied
      ? "升级提示已复制，粘贴给你的 Agent 即可。"
      : this.agent
        ? `点「立即升级」会新建一个群，由 ${this.agent.name} 完成升级。`
        : this.agent === null
          ? "没有找到已安装的 Agent。复制升级提示，粘贴给你的 Agent。"
          : "升级会交给一位 Agent 完成。";

    const body = h_flex()
      .flex_1()
      .w_full()
      .px(u(12))
      .py(u(10))
      .gap(u(10))
      .items_start()
      .bg(C.listBg)
      .child(qqImg("qq.png", 32))
      .child(
        v_flex()
          .flex_1()
          .min_w(0)
          .gap(u(4))
          .child(div().text_size(u(12)).text_color(C.text).child(`发现新版本 ${latest}`))
          .child(div().text_size(u(12)).text_color(C.sub).child(`您现在使用的是 v${VERSION}。`))
          .child(div().text_size(u(12)).text_color(C.sub).child(how)),
      );

    const buttons = h_flex()
      .w_full()
      .h(u(36))
      .flex_none()
      .relative()
      .overflow_hidden()
      .border_t(1)
      .border_color(C.drawerBorder)
      .child(gradLayer("#dcebfa", "#bad4f0", 180))
      .child(
        h_flex()
          .relative()
          .size_full()
          .px(u(10))
          .gap(u(8))
          .items_center()
          .child(
            div()
              .id("qq-up-notes")
              .text_size(u(12))
              .text_color(C.titleMid)
              .cursor_pointer()
              .hover((s) => s.text_color(C.titleBot))
              .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
              .on_click((_e, cx) => cx.open_url(`${REPO_URL}/releases/tag/${latest}`))
              .child("查看更新内容"),
          )
          .child(div().flex_1())
          .child(
            qqButton(
              "qq-up-go",
              this.agent === null ? "复制升级提示" : "立即升级",
              (_e, cx) => this.upgrade(latest, cx),
              { w: 96, h: 24 },
            ),
          )
          .child(qqButton("qq-up-later", "以后再说", close, { w: 76, h: 24 })),
      );

    const card = v_flex().size_full().child(titleBar).child(body).child(buttons);

    return qqRoot(div().size_full().bg(C.frameMid).p(1).child(bevel("frame", card, { bg: C.listBg }).size_full()));
  }
}
