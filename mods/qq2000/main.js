// QQ 2000 / QQ 2003 II skin for Herdr — one mod, six roles:
//   panel  left QQ main buddy panel (好友列表 / QQ群 / 音效通知)
//   tabs   top QQ merged chat window tab strip
//   chat   pane header ("与 xxx 聊天中" + QQ 黄色安全提示/Brief 条)
//   status bottom QQ 3D sunken status bar
//   menu   classic QQ vertical-blue-banner popup menu (音效试听 / 新建 / 换肤)
//   toast  classic QQ bottom-right system message popup (also default when Herdr invokes toast)

import { View, div } from "gpui-kit";
import { props } from "herdr";
import QQPanel from "./panel.js";
import QQTabs from "./tabs.js";
import QQChatHeader from "./chat.js";
import QQStatus from "./status.js";
import QQMenu from "./menu.js";
import QQToast from "./toast.js";
import QQUpdate from "./update.js";

const ROLES = {
  panel: QQPanel,
  tabs: QQTabs,
  chat: QQChatHeader,
  status: QQStatus,
  menu: QQMenu,
  toast: QQToast,
  update: QQUpdate,
};

export default class QQ2000 extends View {
  init(p, cx) {
    const pr = props() ?? p ?? {};
    const roleName = pr.role ?? (pr.title !== undefined || pr.body !== undefined ? "toast" : "panel");
    const R = ROLES[roleName];
    this.role = R ? new R() : null;
    this.role?.init?.(pr, cx);
  }

  render(cx) {
    if (!this.role) return div().child(`qq2000: unknown role "${props()?.role}"`);
    return this.role.render(cx);
  }
}
