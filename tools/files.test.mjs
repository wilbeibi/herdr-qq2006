import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import * as modules from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

const shell = promisify(execFile);
const fixtures = JSON.parse(readFileSync(new URL("../layouts/qq2006.json", import.meta.url), "utf8"));
const deferred = () => Promise.withResolvers();

function widget() {
  const children = [];
  const handlers = {};
  return new Proxy({ nodes: children, handlers }, {
    get(target, key, view) {
      if (key in target) return target[key];
      return (...args) => {
        if (key === "id") target.tag = args[0];
        if (key === "child") children.push(args[0]);
        if (key === "children") children.push(...args[0]);
        if (key === "when" && args[0]) args[1](view);
        if (key === "on_click" || key === "on_size_change") handlers[key] = args[0];
        if (key === "on_action") handlers[args[0]] = args[1];
        return view;
      };
    },
  });
}

function* elements(node) {
  yield node;
  for (const child of node?.nodes ?? []) yield* elements(child);
}

function element(root, id) {
  return [...elements(root)].find((node) => node?.tag === id);
}

function click(view, id, cx) {
  const button = element(view, id);
  assert.ok(button, `missing ${id}`);
  button.handlers.on_click({}, cx);
}

let host;
function state(value = "") {
  const handlers = {};
  return {
    value: () => value,
    on: (name, fn) => { handlers[name] = fn; },
    set_value(text) { value = text; handlers.change?.({}, host.cx); },
    focus() {},
    release() {},
  };
}

const button = (id, label, click) => widget().id(id).child(label).on_click(click);
globalThis.qqFilesTest = {
  "gpui-kit": { div: widget },
  "gpui-base": {
    h_flex: widget, v_flex: widget, Editor: { new: (editor) => widget().child(editor.value()) },
    EditorState: { new: ({ value }) => { host.editor = state(value); return host.editor; } },
    Input: { new: widget }, InputState: { new: () => state() },
  },
  "./kit.js": {
    C: {}, u: (n) => n, qqRoot: (el) => el, gradLayer: widget, qqIcon: widget, qqImg: widget,
    qqButton: button, winCtrl: (id, _icon, click) => button(id, "", click), sfx() {},
  },
  herdr: {
    exec: (...args) => host.exec(...args), focused: () => host.focus, panes: () => [],
    spaces: () => [{ active: true, machine: host.machine }], settings: () => ({}),
    theme: () => ({}), window: () => ({ platform: host.platform }),
    readTextFile: (...args) => host.read(...args), writeTextFile: (...args) => host.write(...args),
    watchFolder: (...args) => host.watch(...args), layout: () => host.layout,
    shared: () => "qq2006", run: (...args) => host.run(...args),
  },
};

// Load the actual roles, substituting only their native rendering and I/O boundaries.
const stubs = Object.fromEntries(Object.entries(globalThis.qqFilesTest).map(([name, exports]) => [
  name,
  "data:text/javascript," + encodeURIComponent(Object.keys(exports)
    .map((key) => `export const ${key} = globalThis.qqFilesTest[${JSON.stringify(name)}].${key};`).join("\n")),
]));
function resolve(specifier, context, nextResolve, stubs) {
  if (/\/(files|dock)\.js$/.test(context.parentURL ?? "") && Object.hasOwn(stubs, specifier)) {
    return { shortCircuit: true, url: stubs[specifier] };
  }
  return nextResolve(specifier, context);
}

if (modules.registerHooks) {
  modules.registerHooks({ resolve: (specifier, context, nextResolve) => resolve(specifier, context, nextResolve, stubs) });
} else {
  // Node 22.7 has the asynchronous registration API.
  modules.register("data:text/javascript," + encodeURIComponent(`
    let stubs;
    export function initialize(data) { stubs = data; }
    export function resolve(...args) { return (${resolve})(...args, stubs); }
  `), { data: stubs });
}

const { default: QQFiles, findAll } = await import("../mods/qq2006/files.js");
const { default: QQDock, PAGE, openDock } = await import("../mods/qq2006/dock.js");

function makeHost(cwd = null) {
  let tasks = [];
  const cx = {
    bind_keys() {},
    notify() {},
    spawn(fn) { tasks.push(fn(cx)); },
  };
  host = {
    cx, focus: cwd ? { pane: "p", cwd } : null,
    platform: { win32: "windows", darwin: "macos" }[process.platform] ?? process.platform, machine: null,
    async exec(cmd, args) {
      const { stdout } = await shell(cmd, args);
      return { stdout, code: 0 };
    },
    read: (path) => readFile(path, "utf8"),
    async write(path, text, original) {
      if (await readFile(path, "utf8") !== original) throw new Error("file changed on disk");
      await writeFile(path, text);
    },
    watch() { throw new Error("no native watcher in this test"); },
    async idle() {
      while (tasks.length) {
        const running = tasks;
        tasks = [];
        await Promise.all(running);
      }
    },
  };
  return host;
}

function files(cx) {
  const view = new QQFiles();
  view.init({}, cx);
  view.render(cx);
  return view;
}

async function openFile(t) {
  const dir = await mkdtemp(join(tmpdir(), "qq-files-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, "notes.txt");
  await writeFile(path, "original");
  const h = makeHost(dir);
  const view = files(h.cx);
  await h.idle();
  click(view.render(h.cx), "qq-file-notes.txt", h.cx);
  await h.idle();
  return { h, path, view };
}

test("Save on Back preserves edits typed while the write is pending", async (t) => {
  const { h, view, path } = await openFile(t);
  const gate = deferred();
  const write = h.write;
  h.write = async (...args) => { await gate.promise; await write(...args); };
  h.editor.set_value("first edit");
  click(view.render(h.cx), "qq-files-back", h.cx);
  click(view.render(h.cx), "qq-leave-save", h.cx);
  h.editor.set_value("later edit");
  gate.resolve();
  await h.idle();
  assert.equal(await readFile(path, "utf8"), "first edit");
  assert.ok(element(view.render(h.cx), "qq-leave-save"), "still prompts before leaving");
  assert.equal(h.editor.value(), "later edit");
  click(view.render(h.cx), "qq-leave-save", h.cx);
  await h.idle();
  assert.equal(await readFile(path, "utf8"), "later edit");
  assert.ok(element(view.render(h.cx), "qq-files-tree"));
});

test("a rejected save shows the conflict in the leave prompt and leaves both versions intact", async (t) => {
  const { h, path, view } = await openFile(t);
  h.editor.set_value("my draft");
  await writeFile(path, "agent edit");
  click(view.render(h.cx), "qq-files-back", h.cx);
  click(view.render(h.cx), "qq-leave-save", h.cx);
  await h.idle();
  const prompt = view.render(h.cx);
  assert.ok([...elements(prompt)].some((node) => typeof node === "string" && node.includes("file changed on disk")));
  assert.equal(h.editor.value(), "my draft");
  assert.equal(await readFile(path, "utf8"), "agent edit");
  click(prompt, "qq-leave-drop", h.cx);
  assert.ok(element(view.render(h.cx), "qq-files-tree"));
});

test("a late remote listing cannot replace the same local path", async () => {
  const h = makeHost("/work");
  const remote = deferred();
  const local = deferred();
  h.machine = "remote";
  h.exec = (_cmd, _args, { on }) => on ? remote.promise : local.promise;
  const view = files(h.cx);
  h.machine = null;
  view.render(h.cx);
  local.resolve({ code: 0, stdout: "f\0local.txt\0" });
  await Promise.resolve();
  remote.resolve({ code: 0, stdout: "f\0remote.txt\0" });
  await h.idle();
  const tree = view.render(h.cx);
  assert.ok(element(tree, "qq-file-local.txt"));
  assert.equal(element(tree, "qq-file-remote.txt"), undefined);
});

test("directory watcher is canceled when no folder is focused", async () => {
  const h = makeHost("/work");
  const pending = deferred();
  let canceled = false;
  h.exec = async () => ({ code: 0, stdout: "" });
  h.watch = () => Object.assign(pending.promise, { cancel() { canceled = true; pending.resolve([]); } });
  const view = files(h.cx);
  h.focus = null;
  view.render(h.cx);
  assert.equal(canceled, true);
  await h.idle();
});

test("switching to a skin and back keeps the dirty buffer in the same window", async (t) => {
  const { h, path } = await openFile(t);
  h.editor.set_value("my draft");
  await writeFile(path, "agent edit");
  const reopened = files(h.cx);
  await h.idle();
  const restored = reopened.render(h.cx);
  assert.ok([...elements(restored)].includes("my draft"));
  click(restored, "qq-files-back", h.cx);
  click(reopened.render(h.cx), "qq-leave-drop", h.cx);
  assert.equal(await readFile(path, "utf8"), "agent edit");
});

test("case-insensitive search uses offsets in the original text", () => {
  // The dotted capital I can expand when lowercased. The editor counts UTF-16 units.
  assert.deepEqual(findAll("İ🍉 Cat cAt", "cat"), [4, 8]);
});

test("the narrow sidebar offers every page and restores its width after auto-expansion", () => {
  const h = makeHost();
  h.layout = structuredClone(fixtures);
  const side = h.layout.children.find((child) => child.id === "qq-show");
  const stack = side.children.find((child) => child.id === "qq-dock");
  h.run = (command, args) => {
    if (command === "layout.show") side.hidden = false;
    if (command === "layout.select") stack.active = args.child;
    if (command === "layout.resize") side.size.px = args.px;
  };
  const view = new QQDock();
  openDock(PAGE.show);
  assert.equal(side.size.px, 174);
  const narrow = view.render(h.cx);
  for (const page of Object.values(PAGE)) {
    assert.ok(element(narrow, `qq-dock-tab-${page}`));
  }
  assert.ok(element(narrow, "qq-dock-hide"));
  click(narrow, `qq-dock-tab-${PAGE.files}`, h.cx);
  assert.equal(stack.active, PAGE.files);
  assert.equal(side.size.px, 340);
  click(view.render(h.cx), `qq-dock-tab-${PAGE.show}`, h.cx);
  assert.equal(stack.active, PAGE.show);
  assert.equal(side.size.px, 174);
  openDock(PAGE.changes);
  side.size.px = 390;
  openDock(PAGE.show);
  assert.equal(side.size.px, 390);
});
