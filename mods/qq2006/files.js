// 群共享: the focused chat's folder as a tree. A file opens in an editor with find (⌘F) and save (⌘S).
// Listings run on the folder's machine. Herdr reads text and checks the disk snapshot on save.

import { div } from "gpui-kit";
import { h_flex, v_flex, Editor, EditorState, InputState, Input } from "gpui-base";
import { exec, focused, panes, readTextFile, settings, spaces, theme, watchFolder, window, writeTextFile } from "herdr";
import { C, u, qqRoot, gradLayer, qqIcon, qqButton, sfx } from "./kit.js";

const PER_FOLDER = 500;
const OPEN_LIMIT = 24;
const HISTORY_LIMIT = 32;
const MATCH_LIMIT = 10000;
const EDIT_MAX = 400000; // larger files open read-only: the editor gets slow, and readTextFile stops at 1 MiB
const LANG = { ts: "js", tsx: "js", mts: "js", cts: "js", jsx: "js", mjs: "js", cjs: "js", jsonc: "json", toml: "yaml", yml: "yaml", svelte: "html", vue: "html" };

// Switching skins removes the view. Keep its one unsaved buffer in the window's mod VM.
let draft = null;

// Prints "d\0name\0" or "f\0name\0" per entry, hidden ones included, at most PER_FOLDER + 1.
const LIST = `cd -- "$1" || exit 1
n=0
for p in * .[!.]* ..?*; do
  case "$p" in .git|.DS_Store) continue ;; esac
  [ -e "$p" ] || [ -L "$p" ] || continue
  if [ -d "$p" ]; then k=d; else k=f; fi
  printf '%s\\0%s\\0' "$k" "$p"
  n=$((n+1)); [ "$n" -gt ${PER_FOLDER} ] && break
done
exit 0`;

/** The focused pane's folder and the machine it is on (null: this computer). */
function place() {
  const f = focused();
  const space = (spaces() ?? []).find((s) => s.active);
  const pane = f?.pane ? (panes() ?? []).find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { root: pane?.cwd || f?.cwd || space?.folder || null, on };
}

const samePlace = (a, b) => a?.root === b?.root && a?.on === b?.on;
const placeKey = ({ root, on }) => JSON.stringify([on, root]);
const windowsPath = (path) => /^[A-Za-z]:[/\\]|^\\\\/.test(path);
const join = (root, rel) => {
  if (!rel) return root;
  if (windowsPath(root)) return `${root.replace(/[/\\]$/, "")}\\${rel.replaceAll("/", "\\")}`;
  return `${root.replace(/\/$/, "")}/${rel}`;
};
const base = (path) => path?.split(windowsPath(path) ? /[/\\]/ : "/").filter(Boolean).pop() ?? path ?? "";

// Like Herdr's Files panel, use literal Windows paths and UTF-8 in the machine bridge.
async function windowsEntries(path, options) {
  const literal = path.replace(/['‘’‚‛]/g, "$&$&");
  const script = `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
& { param($p)
  @(Get-ChildItem -LiteralPath $p -Force -ErrorAction Stop |
    Where-Object { $_.Name -notin @('.git', '.DS_Store') } | Select-Object -First ${PER_FOLDER + 1} |
    ForEach-Object { @{ name=$_.Name; dir=$_.PSIsContainer } }) | ConvertTo-Json -Compress
} '${literal}'`;
  const r = await exec("powershell", ["-NoProfile", "-Command", script], options);
  if (r.code !== 0) throw new Error((r.stderr || "无法打开这个目录").trim());
  const entries = JSON.parse(r.stdout || "[]");
  return Array.isArray(entries) ? entries : [entries];
}

async function directoryEntries(path, on) {
  const options = { on, timeout: 10000 };
  if (!on && window()?.platform === "windows" && !settings()?.wsl) return windowsEntries(path, options);
  let r;
  try {
    r = await exec("sh", ["-c", LIST, "qq-files", path], options);
  } catch (e) {
    if (on && String(e).includes("cannot start sh: program not found")) return windowsEntries(path, options);
    throw e;
  }
  if (r.code !== 0) throw new Error((r.stderr || "无法打开这个目录").trim());
  const parts = r.stdout.split("\0");
  const out = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    out.push({ name: parts[i + 1], dir: parts[i] === "d" });
  }
  return out;
}

/** Offsets of every case-insensitive match of `q` in `text` (UTF-16, as the editor counts). */
export function findAll(text, q) {
  if (!q) return [];
  const matches = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
  const at = [];
  for (const match of text.matchAll(matches)) {
    at.push(match.index);
    if (at.length > MATCH_LIMIT) break;
  }
  return at;
}

export default class QQFiles {
  init(_props, cx) {
    this.location = null;
    this.requested = null;
    this.entries = new Map(); // folder (relative, "" = root) -> {entries, more}
    this.open = new Set(); // unfolded folders
    this.saved = new Map(); // [machine, root] -> {open, file}
    this.document = null;
    this.code = null; // EditorState
    this.original = null; // the file's text as opened or last saved
    this.readonly = false;
    this.note = null; // {text, bad}
    this.leaving = null; // { location } follows focus; {} goes back to the tree
    this.find = InputState.new({ placeholder: "查找" });
    this.finding = false;
    this.hits = [];
    this.hit = -1;
    this.find.on("change", (_e, cx) => {
      this.search();
      this.step(0);
      this.shown = false; // the editor draws the match only once it has the keyboard
      cx.notify();
    });
    // Herdr's keymap takes ⌘F for terminal search before a key handler sees it: bindings in our own
    // context, deeper in, come first. Outside this page the chords keep their usual meaning.
    const mod = window()?.platform === "macos" ? "cmd" : "ctrl";
    try {
      cx.bind_keys([
        { keystroke: `${mod}-s`, action: "qq_files_save", context: "QQFiles" },
        { keystroke: `${mod}-f`, action: "qq_files_find", context: "QQFiles" },
        { keystroke: `${mod}-g`, action: "qq_files_next", context: "QQFiles" },
        { keystroke: `${mod}-shift-g`, action: "qq_files_prev", context: "QQFiles" },
        { keystroke: "escape", action: "qq_files_escape", context: "QQFiles" },
      ]);
    } catch {}
    this.keys = mod === "cmd" ? { find: "⌘F", save: "⌘S", next: "⌘G", prev: "⇧⌘G" } : { find: "Ctrl+F", save: "Ctrl+S", next: "Ctrl+G", prev: "Ctrl+Shift+G" };
    // Enter first shows the match typing found, then moves on.
    this.find.on("submit", (_e, cx) => this.jump(this.shown ? 1 : 0, cx));
  }

  get dirty() {
    return Boolean(this.code && !this.readonly && this.code.value() !== this.original);
  }

  get root() { return this.location?.root; }
  get file() { return this.document?.rel; }
  get saving() { return this.document?.saving; }

  // ---- folders

  follow(cx) {
    const next = place();
    if (!this.location) {
      const retained = draft;
      this.requested = retained?.location ?? next;
      this.visit(this.requested, cx, retained);
    }
    if (this.document?.restoring || samePlace(next, this.requested)) return;
    this.requested = next;
    if (samePlace(next, this.location)) {
      if (this.leaving?.location) this.leaving = null;
    } else if (this.dirty || this.saving) {
      this.leaving = { location: next };
    } else {
      this.visit(next, cx);
    }
  }

  visit(next, cx, retained = null) {
    if (this.location?.root) {
      const key = placeKey(this.location);
      this.saved.delete(key);
      this.saved.set(key, { open: this.open, file: this.file });
      if (this.saved.size > HISTORY_LIMIT) this.saved.delete(this.saved.keys().next().value);
    }
    this.location?.watching?.cancel();
    const location = { ...next };
    const back = this.saved.get(placeKey(location));
    this.location = location;
    this.entries = new Map();
    this.open = new Set(back?.open);
    this.clearEditor();
    this.error = null;
    if (!location.root) return;
    this.reload(cx);
    this.watch(location, cx);
    const rel = retained?.rel ?? back?.file;
    if (rel) this.show(rel, cx, retained);
  }

  reload(cx) {
    const location = this.location;
    if (!location?.root) return;
    location.reload = true;
    if (location.loading) return;
    location.loading = true;
    cx.spawn(async (cx) => {
      try {
        // One scan at a time per visit, with at most one queued rescan.
        while (location === this.location && location.reload) {
          location.reload = false;
          for (const rel of ["", ...this.open]) {
            if (location !== this.location) return;
            if (rel && !this.open.has(rel)) continue;
            try {
              const got = await directoryEntries(join(location.root, rel), location.on);
              if (location !== this.location) return;
              if (rel && !this.open.has(rel)) continue;
              const entries = got.slice(0, PER_FOLDER).sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name));
              this.entries.set(rel, { entries, more: got.length > PER_FOLDER });
              if (!rel) this.error = null;
            } catch (e) {
              if (location !== this.location) return;
              if (!rel) this.error = String(e.message ?? e);
              else this.collapse(rel);
            }
            cx.notify();
          }
        }
      } finally {
        location.loading = false;
      }
    });
  }

  watch(location, cx) {
    if (location.on) return;
    cx.spawn(async (cx) => {
      try {
        while (location === this.location) {
          location.watching = watchFolder(location.root);
          const paths = await location.watching;
          if (location !== this.location) return;
          if (paths.length) {
            this.reload(cx);
            this.refreshFile(cx);
          } else {
            await cx.sleep(1000);
          }
        }
      } catch {
        // A folder can go away. The toolbar still offers a manual refresh.
      } finally {
        location.watching = null;
      }
    });
  }

  collapse(rel) {
    for (const folder of this.open) {
      if (folder !== rel && !folder.startsWith(rel + "/")) continue;
      this.open.delete(folder);
      this.entries.delete(folder);
    }
  }

  toggle(rel, cx) {
    if (this.open.has(rel)) {
      this.collapse(rel);
    } else if (this.open.size < OPEN_LIMIT) {
      this.open.add(rel);
      this.reload(cx);
    }
    cx.notify();
  }

  // ---- the open file

  clearEditor() {
    const code = this.code;
    this.code = null;
    this.document = null;
    code?.release();
    this.original = null;
    this.note = null;
    this.leaving = null;
    this.finding = false;
    this.hits = [];
    this.hit = -1;
  }

  show(rel, cx, retained = null) {
    if (this.saving) return;
    this.clearEditor();
    const { root, on } = this.location;
    const document = { rel, path: join(root, rel), on, restoring: Boolean(retained), draft: retained };
    this.document = document;
    cx.spawn(async (cx) => {
      let text;
      try {
        text = await readTextFile(document.path, { on });
      } catch {
        // A retained draft stays accessible even when the disk copy cannot be read.
      }
      if (document !== this.document) return;
      document.restoring = false;
      if (retained && retained.text !== text) {
        this.load(document, retained.original, retained.text);
        if (text !== retained.original) this.diskChanged();
      } else if (typeof text === "string" && !text.includes("\0")) {
        this.load(document, text, text);
        this.rememberDraft();
      } else {
        const message = text === null ? "这个文件已经不在了"
          : text === undefined ? "打不开这个文件（太大或者不是文本）" : "二进制文件，不能预览";
        this.note = { text: message, bad: true };
      }
      cx.notify();
    });
    cx.notify();
  }

  load(document, original, text) {
    const t = theme();
    const { rel, on } = document;
    const big = text === original && text.length > EDIT_MAX;
    const ext = rel.includes(".") ? rel.split(".").pop().toLowerCase() : "txt";
    this.readonly = big || Boolean(on);
    this.original = original;
    const previous = this.code;
    const code = EditorState.new({
      language: LANG[ext] ?? ext,
      readonly: this.readonly,
      value: big ? text.slice(0, EDIT_MAX) + "\n… (文件太长，后面没有显示)" : text,
      syntax: { keyword: t.ansi5, string: t.ansi2, comment: t.dim, function: t.ansi4, type: t.ansi3, number: t.ansi1, constant: t.ansi6 },
    });
    this.code = code;
    previous?.release();
    code.on("change", (_e, cx) => {
      if (this.code !== code) return;
      this.rememberDraft();
      if (this.finding) this.search();
      cx.notify();
    });
    if (big) this.note = { text: "文件太大，只能看" };
    else if (on) this.note = { text: `${on} 上的文件，只能看` };
    if (this.finding) this.search();
  }

  clearDraft() {
    if (this.document?.draft === draft) draft = null;
    if (this.document) this.document.draft = null;
  }

  rememberDraft() {
    if (!this.dirty) {
      this.clearDraft();
      return;
    }
    const { root, on } = this.location;
    draft = { location: { root, on }, rel: this.file, original: this.original, text: this.code.value() };
    this.document.draft = draft;
  }

  diskChanged() {
    this.note = { text: "磁盘上的文件已变动。可先复制修改，再重新载入。", bad: true };
  }

  /** After a change on disk: an unchanged editor takes the new text; an edited one keeps yours. */
  refreshFile(cx) {
    const { document, code } = this;
    if (!code || this.readonly || this.saving) return;
    const request = {};
    document.refresh = request;
    cx.spawn(async (cx) => {
      const text = await readTextFile(document.path).catch(() => null);
      if (this.document !== document || this.code !== code || document.refresh !== request || text === this.original) return;
      if (this.dirty || text === null || text.includes("\0")) {
        if (!this.note?.bad) this.diskChanged();
      } else if (text.length > EDIT_MAX) {
        this.load(document, text, text);
      } else {
        this.original = text;
        this.note = null;
        code.set_value(text);
        if (this.finding) this.search();
      }
      cx.notify();
    });
  }

  save(cx) {
    if (!this.dirty || this.saving) return;
    const { document, code, original } = this;
    const text = code.value();
    document.saving = true;
    document.refresh = null;
    cx.spawn(async (cx) => {
      try {
        await writeTextFile(document.path, text, original);
        if (this.document === document) {
          this.original = text;
          this.note = { text: "已保存" };
          this.rememberDraft();
          sfx("folder");
        }
      } catch (e) {
        if (this.document === document) this.note = { text: `没保存上：${String(e.message ?? e)}`, bad: true };
      } finally {
        document.saving = false;
        if (this.document !== document) return;
        if (this.leaving && !this.dirty && !this.note?.bad) this.finishLeave(cx);
        else this.refreshFile(cx);
        cx.notify();
      }
    });
    cx.notify();
  }

  leave(cx) {
    if (this.document?.restoring) return;
    this.leaving = {};
    if (!this.dirty && !this.saving) this.finishLeave(cx);
    cx.notify();
  }

  finishLeave(cx) {
    const { location } = this.leaving;
    this.clearDraft();
    if (location) this.visit(location, cx);
    else this.clearEditor();
  }

  revert(cx) {
    if (this.saving) return;
    this.clearDraft();
    this.show(this.file, cx);
  }

  // ---- find

  search() {
    this.hits = this.code ? findAll(this.code.value(), this.find.value()) : [];
    this.hit = -1;
  }

  /** Selects the next (dir 1), previous (-1) or current (0) match: the one at or after the cursor. */
  step(dir) {
    if (!this.code || !this.hits.length) return;
    const n = Math.min(this.hits.length, MATCH_LIMIT);
    if (this.hit !== -1 && dir !== 0) {
      this.hit = (this.hit + dir + n) % n;
    } else {
      const sel = this.code.selected_range();
      if (dir === -1) {
        let i = n - 1; // the last match before the cursor, else the last one
        while (i > 0 && this.hits[i] >= sel.start) i--;
        this.hit = this.hits[i] < sel.start ? i : n - 1;
      } else {
        const from = dir === 1 ? sel.end : sel.start;
        const i = this.hits.findIndex((at) => at >= from);
        this.hit = i === -1 || i >= n ? 0 : i;
      }
    }
    const at = this.hits[this.hit];
    this.code.set_selected_range({ start: at, end: at + this.find.value().length });
  }

  /** Moves to a match and gives the editor the keyboard, so it draws the match highlighted. */
  jump(dir, cx) {
    if (!this.code || !this.find.value()) return;
    if (!this.finding || this.hit === -1) this.search(); // the text may have changed while the find bar was shut
    this.step(dir);
    if (this.hit !== -1) {
      this.shown = true;
      this.code.focus();
    }
    cx.notify();
  }

  openFind(cx) {
    if (!this.code) return;
    this.finding = true;
    this.search();
    this.shown = false;
    this.find.focus();
    cx.notify();
  }

  closeFind(cx) {
    this.finding = false;
    this.code?.focus();
    cx.notify();
  }

  // ---- drawing

  rows(rel, depth, out) {
    for (const e of this.entries.get(rel)?.entries ?? []) {
      const path = rel ? `${rel}/${e.name}` : e.name;
      const open = e.dir && this.open.has(path);
      const limited = e.dir && !open && this.open.size >= OPEN_LIMIT;
      out.push(
        h_flex()
          .id(`qq-file-${path}`)
          .h(u(20))
          .flex_none()
          .pl(u(4 + depth * 14))
          .pr(u(6))
          .gap(u(4))
          .items_center()
          .when(!limited, (el) => el.cursor_pointer())
          .hover((s) => s.bg(C.listHover))
          .tooltip(limited ? "请先收起一个已展开的文件夹" : path)
          .on_click((_e, cx) => (e.dir ? this.toggle(path, cx) : this.show(path, cx)))
          .child(e.dir ? qqIcon(open ? "tri-down" : "tri-right", 9) : div().w(u(9)).flex_none())
          .child(qqIcon(e.dir ? (open ? "folder-open" : "folder") : "file", 16))
          .child(div().flex_1().min_w(0).truncate().child(e.name)),
      );
      if (open) this.rows(path, depth + 1, out);
    }
    if (this.entries.get(rel)?.more) {
      out.push(div().pl(u(18 + depth * 14)).py(u(2)).text_color(C.dim).child(`只显示前 ${PER_FOLDER} 项`));
    }
    return out;
  }

  caption(cx) {
    const file = this.file;
    return h_flex()
      .relative()
      .w_full()
      .h(u(24))
      .flex_none()
      .border_b(1)
      .border_color(C.drawerBorder)
      .child(gradLayer(C.drawerTop, C.drawerBot))
      .child(
        h_flex()
          .relative()
          .size_full()
          .px(u(4))
          .gap(u(4))
          .items_center()
          .when(Boolean(file), (el) =>
            el.child(qqButton("qq-files-back", "← 返回", (_e, cx) => this.leave(cx), { h: 18, px: 4 })),
          )
          .child(qqIcon(file ? "file" : "folder-open", 16))
          .child(
            div()
              .flex_1()
              .min_w(0)
              .truncate()
              .tooltip(file ? join(this.root, file) : (this.root ?? ""))
              .child((file ?? base(this.root)) + (this.dirty ? " *" : "")),
          )
          .when(Boolean(file && this.code), (el) =>
            el
              .child(qqButton("qq-files-find", "查找", (_e, cx) => (this.finding ? this.closeFind(cx) : this.openFind(cx)), { h: 18, px: 4, active: this.finding, tooltip: `在文件里查找 (${this.keys.find})` }))
              .when(!this.readonly, (el) =>
                el.child(qqButton("qq-files-save", this.saving ? "保存中" : "保存", (_e, cx) => this.save(cx), { h: 18, px: 4, color: this.dirty ? C.text : C.dim, tooltip: `保存 (${this.keys.save})` })),
              ),
          )
          .when(!file, (el) => el.child(qqButton("qq-files-reload", "刷新", (_e, cx) => this.reload(cx), { h: 18, px: 4 }))),
      );
  }

  findBar() {
    const total = this.hits.length;
    const at = this.hits[this.hit];
    const line = at === undefined ? "" : ` · 第${this.code.value().slice(0, at).split("\n").length}行`;
    const count = !this.find.value() ? "" : total
      ? `${this.hit + 1 || "-"}/${total > MATCH_LIMIT ? `${MATCH_LIMIT}+` : total}${line}` : "没找到";
    const arrow = (id, label, tip, go) =>
      div()
        .id(id)
        .px(u(4))
        .cursor_pointer()
        .text_color(C.sub)
        .hover((s) => s.text_color(C.text))
        .tooltip(tip)
        .on_click((_e, cx) => go(cx))
        .child(label);
    const move = (dir) => (cx) => this.jump(dir, cx);
    return h_flex()
      .w_full()
      .h(u(26))
      .flex_none()
      .px(u(4))
      .gap(u(2))
      .items_center()
      .bg(C.frameFace)
      .border_b(1)
      .border_color(C.drawerBorder)
      .child(
        div()
          .flex_1()
          .min_w(0)
          .h(u(20))
          .px(u(3))
          .flex()
          .items_center()
          .bg(C.white)
          .border(1)
          .border_color(C.frameShadow)
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .child(Input.new(this.find).h_full().text_size(u(12)).text_color(C.text)),
      )
      .child(div().flex_none().text_color(total || !this.find.value() ? C.sub : C.busy).child(count))
      .child(arrow("qq-find-prev", "▲", `上一个 (${this.keys.prev})`, move(-1)))
      .child(arrow("qq-find-next", "▼", `下一个 (回车 / ${this.keys.next})`, move(1)))
      .child(arrow("qq-find-close", "✕", "关闭查找 (Esc)", (cx) => this.closeFind(cx)));
  }

  noticeBar() {
    const n = this.note;
    if (this.leaving) {
      const btn = (id, label, go) => qqButton(id, label, go, { h: 18, px: 4 });
      return v_flex()
        .w_full()
        .flex_none()
        .px(u(5))
        .py(u(3))
        .gap(u(4))
        .bg(C.flashBg)
        .border_b(1)
        .border_color(C.flashBorder)
        .text_color(C.flashText)
        .child(div().when(Boolean(n?.bad && !this.saving), (el) => el.text_color(C.busy))
          .child(this.saving ? "正在保存…" : n?.bad ? n.text : "修改还没保存"))
        .child(
          h_flex().gap(u(4)).items_center()
            .when(!this.saving, (el) => el
              .when(this.dirty, (el) => el.child(btn("qq-leave-save", "保存", (_e, cx) => this.save(cx))))
              .child(btn("qq-leave-drop", "不保存", (_e, cx) => {
                if (!this.saving && this.leaving) this.finishLeave(cx);
                cx.notify();
              })))
            .child(btn("qq-leave-stay", "取消", (_e, cx) => {
              this.leaving = null;
              cx.notify();
            })),
        );
    }
    if (!n) return null;
    return h_flex()
      .w_full()
      .flex_none()
      .px(u(5))
      .py(u(3))
      .gap(u(4))
      .items_center()
      .bg(n.bad ? "#fff2f2" : C.noticeBg)
      .border_b(1)
      .border_color(n.bad ? "#e8a0a0" : C.noticeBorder)
      .text_color(n.bad ? C.busy : C.noticeText)
      .child(div().flex_1().min_w(0).child(n.text))
      .when(Boolean(n.bad && this.code && !this.readonly && !this.saving), (el) =>
        el.child(qqButton("qq-files-revert", "重新载入", (_e, cx) => this.revert(cx), { h: 18, px: 4, tooltip: "丢掉你的修改，读回磁盘上的内容" })),
      );
  }

  render(cx) {
    this.follow(cx);
    const font = settings();
    const body = this.file
      ? this.code
        ? div() // the editor takes its parent's full height: bound it, or the bars above push its end off screen
            .flex_1()
            .min_h(0)
            .relative()
            .child(Editor.new(this.code).font_family(font.font_family).text_size(font.font_size).absolute().inset_0())
        : div().flex_1().p(u(8)).text_color(C.dim).child(this.note ? "" : "正在打开…")
      : v_flex()
          .id("qq-files-tree")
          .flex_1()
          .min_h(0)
          .py(u(2))
          .overflow_y_scrollbar()
          .children(this.rows("", 0, []))
          .when(Boolean(this.error || !this.entries.get("")?.entries?.length), (el) =>
            el.child(div().p(u(8)).text_color(C.dim).child(this.error || (!this.root ? "没有打开的目录" : this.entries.has("") ? "这个目录是空的" : "正在读取…"))),
          );
    const notice = this.file ? this.noticeBar() : null;
    return qqRoot(
      v_flex()
        .id("qq-files")
        .size_full()
        .min_h(0)
        .bg(C.listBg)
        .key_context("QQFiles")
        .on_action("qq_files_save", (_e, cx) => this.save(cx))
        .on_action("qq_files_find", (_e, cx) => this.openFind(cx))
        .on_action("qq_files_next", (_e, cx) => this.jump(1, cx))
        .on_action("qq_files_prev", (_e, cx) => this.jump(-1, cx))
        .on_action("qq_files_escape", (_e, cx) => {
          if (this.finding) this.closeFind(cx);
          else if (this.leaving) {
            this.leaving = null;
            cx.notify();
          }
        })
        .child(this.caption(cx))
        .when(Boolean(notice), (el) => el.child(notice))
        .when(this.finding && Boolean(this.code), (el) => el.child(this.findBar()))
        .child(body),
    );
  }
}
