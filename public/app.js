(() => {
  "use strict";

  // 来自 mods/qq2006/kit.js 的原版防骗语录
  const SAFETY_TIPS = [
    "交谈中请勿轻信汇款、中奖信息，谨防 Agent 删库跑路",
    "对方说\"You're absolutely right!\"，不代表你真的对",
    "请勿放任好友通宵挂太阳，谨防额度如 Q 币般见底",
    "对方自称\"测试全部通过\"，请核实后再合并",
    "对方正在请求 rm -rf 权限，请电话确认是否本人",
    "聊天记录未开通漫游服务，好友聊过几轮便会失忆",
    "谨防好友只踩空间不留言，仅留下一行 TODO",
    "陌生依赖频繁申请加好友时，请逐一核验，切勿一键全通过",
    "好友反复诚恳道歉时，请留意其是否开启了自动回复",
    "谨防好友半夜偷菜，顺手改坏旧配置",
  ];

  const ROLE_AVATARS = [
    { id: "coder", label: "coder" },
    { id: "reviewer", label: "reviewer" },
    { id: "tester", label: "tester" },
    { id: "researcher", label: "researcher" },
    { id: "writer", label: "writer" },
    { id: "ops", label: "ops" },
    { id: "designer", label: "designer" },
    { id: "planner", label: "planner" },
  ];

  const CLASSIC_AVATARS = ["1", "2", "3", "11", "12", "17", "19", "26", "28", "33", "36", "41", "44", "46", "52", "54", "57", "60", "66", "79", "80", "93", "96", "100"];

  function makeInitialState() {
    return {
      activeSpaceId: "my-app",
      activeAgentId: "claude",
      pickerAgentId: null,
      preset: "classic",
      muted: false,
      menuOpen: false,
      tipIndex: 0,
      drawers: { needs: true, friends: true, spacesLocal: true, spacesRemote: true },
      openGroups: new Set(["my-app"]),
      spaces: [
        { id: "my-app", name: "my-app", host: null, branch: "main", icon: "qun-0.png" },
        { id: "api-server", name: "api-server", host: null, branch: "feat/cache", icon: "qun-1.png" },
        { id: "infra-deploy", name: "infra-deploy", host: "devbox", branch: "main", icon: "qun-2.png" },
      ],
      agents: [
        {
          id: "claude",
          name: "Claude · 重构缓存层",
          shortTab: "Claude · 重构缓存层",
          program: "Claude Code",
          avatar: "coder",
          defaultAvatar: "coder",
          status: "working",
          spaceId: "my-app",
          host: null,
          cwd: "~/Projects/my-app",
          branch: "main",
          sub: "正在运行单元测试 (18/18)...",
          goal: "重构 Redis LRU 缓存层并补齐回退监控指标",
          did: "已将缓存命中率监控接入 /metrics，正在跑最后一组并发集成测试。",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Claude Code  ·  ~/Projects/my-app (main)        |\n+--------------------------------------------------+" },
            { cls: "term-cmd", text: "> 重构一下缓存层，把热 key 穿透保护加上，顺便跑一遍集成测试" },
            { cls: "term-ok", text: "● 收到，先读一下 src/cache/store.ts 和现有的测试套件。" },
            { cls: "term-muted", text: "  Read(src/cache/store.ts, src/cache/store.test.ts)" },
            { cls: "term-muted", text: "  Edit(src/cache/store.ts)    +64 -19  添加 singleflight 防击穿锁与空值短 TTL" },
            { cls: "term-muted", text: "  Edit(src/cache/metrics.ts)  +22  -4  暴露 cache_hit_ratio / coalesced_requests" },
            { cls: "term-ok", text: "● Running: bun test src/cache/" },
            { cls: "term-ok", text: "  [PASS] cache > returns fresh value on hit [1.2ms]" },
            { cls: "term-ok", text: "  [PASS] cache > coalesces 50 concurrent misses into 1 origin fetch [14.8ms]" },
            { cls: "term-ok", text: "  [PASS] cache > falls back cleanly when Redis disconnects [6.1ms]" },
            { cls: "term-blue", text: "18 pass  0 fail  (342ms)" },
            { cls: "term-warn", text: "提示：点左上角头像（或右键左侧好友头像）可随时换头像；点绿色「菜单」试听音效！" },
          ],
        },
        {
          id: "codex",
          name: "Codex · 权限审批",
          shortTab: "Codex · 权限审批",
          program: "Codex",
          avatar: "reviewer",
          defaultAvatar: "reviewer",
          status: "blocked",
          spaceId: "api-server",
          host: null,
          cwd: "~/Projects/api-server",
          branch: "feat/cache",
          sub: "等待确认: 执行 SQLite schema 迁移",
          goal: "应用幂等迁移 004_add_session_index.sql",
          need: "需要你批准运行 `just db-migrate --local`（影响本地开发库）。",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Codex  ·  ~/Projects/api-server (feat/cache)    |\n+--------------------------------------------------+" },
            { cls: "term-cmd", text: "> 给 sessions 表补上 composite index 并验证查询计划" },
            { cls: "term-muted", text: "  已生成 migrations/004_add_session_index.sql" },
            { cls: "term-muted", text: "  CREATE INDEX IF NOT EXISTS idx_sessions_space_updated ON sessions(space_id, updated_at DESC);" },
            { cls: "term-err", text: "[等待你回复] 请求执行命令: just db-migrate --local" },
            { cls: "term-warn", text: "点击下方按钮模拟批准：Codex 会先「咚咚咚」恢复运行，随后「滴滴滴滴」回报完成。" },
          ],
        },
        {
          id: "gemini",
          name: "Gemini · 性能压测",
          shortTab: "Gemini · 性能压测",
          program: "Gemini CLI",
          avatar: "tester",
          defaultAvatar: "tester",
          status: "done",
          spaceId: "infra-deploy",
          host: "devbox",
          cwd: "~/infra-deploy",
          branch: "main",
          sub: "P99 142ms → 38ms · devbox",
          goal: "在 2,000 RPS 下压测边缘节点热启动延迟",
          did: "压测报告已写入 bench/report-2026.md，P99 降至 38ms，零错误。",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Gemini CLI  ·  devbox:~/infra-deploy (main)     |\n+--------------------------------------------------+" },
            { cls: "term-cmd", text: "> 跑一轮 2,000 RPS 压测，对比开启连接池前后的 P99" },
            { cls: "term-muted", text: "  远程主机: devbox (经由 Tailscale)" },
            { cls: "term-ok", text: "  基线对比   p50=24ms   p95=91ms   p99=142ms   err=0.00%" },
            { cls: "term-ok", text: "  连接池后   p50=9ms    p95=26ms   p99=38ms    err=0.00%" },
            { cls: "term-blue", text: "● 已完成：P99 延迟下降 73.2%，完整数据见 bench/report-2026.md" },
          ],
        },
        {
          id: "aider",
          name: "Aider · API 文档",
          shortTab: "Aider · API 文档",
          program: "Aider",
          avatar: "writer",
          defaultAvatar: "writer",
          status: "idle",
          spaceId: "api-server",
          host: null,
          cwd: "~/Projects/api-server",
          branch: "feat/cache",
          sub: "已更新 OpenAPI schema 与示例",
          goal: "",
          did: "",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Aider  ·  ~/Projects/api-server (feat/cache)    |\n+--------------------------------------------------+" },
            { cls: "term-muted", text: "已更新 openapi.yaml (+48 -12) 并重新生成客户端类型定义。" },
            { cls: "term-muted", text: "当前会话空闲：保持彩色在线状态 [空闲]，可点击上方头像试着换一个经典 QQ 头像。" },
          ],
        },
      ],
    };
  }

  let state = makeInitialState();
  let toastTimer = null;
  const audioCache = new Map();

  // ---- 音效播放
  function playSfx(name, { force = false } = {}) {
    if (!force && state.muted) return;
    try {
      let audio = audioCache.get(name);
      if (!audio) {
        audio = new Audio(`/assets/sounds/${name}.mp3`);
        audio.preload = "auto";
        audioCache.set(name, audio);
      }
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_e) {}
  }

  function statusTag(st) {
    if (st === "blocked") return { text: "[等你回复]", cls: "tag-blocked", dot: "dot-blocked" };
    if (st === "done") return { text: "[新消息!]", cls: "tag-done", dot: "dot-done" };
    if (st === "working") return { text: "[输入中...]", cls: "tag-working", dot: "dot-working" };
    return { text: "[空闲]", cls: "tag-idle", dot: "" };
  }

  function showToast(title, body) {
    const el = document.getElementById("qq-toast");
    document.getElementById("qq-toast-title").textContent = title;
    document.getElementById("qq-toast-body").textContent = body;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 4200);
  }

  // ---- 渲染辅助
  function esc(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function placeOf(agent) {
    return `${agent.host ? `${agent.host}: ` : ""}${agent.cwd}${agent.branch ? ` [${agent.branch}]` : ""}`;
  }

  function renderBuddyRow(ag) {
    const tag = statusTag(ag.status);
    const flash = ag.status === "blocked" || ag.status === "done";
    const selected = ag.id === state.activeAgentId;
    const avSrc = `/assets/avatars/${ag.avatar}.png`;
    const rowClasses = [
      "qq-buddy-row",
      flash ? "is-attention" : "",
      selected ? "is-selected" : "",
      ag.status === "idle" ? "is-idle" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <button type="button" class="${rowClasses}" data-agent-id="${ag.id}">
        <span class="qq-av-wrap">
          <span class="qq-av-frame ${flash ? "is-flash" : ""}">
            <img src="${avSrc}" alt="" width="26" height="26" class="pixel-art">
            ${tag.dot ? `<span class="qq-status-dot ${tag.dot}"></span>` : ""}
          </span>
        </span>
        <span class="qq-row-info">
          <span class="qq-row-top">
            <span class="qq-row-name">${esc(ag.name)}</span>
            <span class="qq-row-tag ${tag.cls}">${tag.text}</span>
          </span>
          <span class="qq-row-sub">${esc(ag.sub)}</span>
        </span>
      </button>
    `;
  }

  function renderSpaceDrawer(drawerKey, title, spaces) {
    const open = state.drawers[drawerKey];
    let html = `
      <div class="qq-drawer-head" data-drawer="${drawerKey}" role="button" tabindex="0" aria-expanded="${open}">
        <img src="/assets/img/${open ? "group-open.png" : "group-close.png"}" alt="" width="14" height="14" class="pixel-art">
        <span class="qq-drawer-label">${esc(title)}</span>
        <span class="qq-drawer-count">[${spaces.length}]</span>
        <button type="button" class="qq-drawer-plus" data-new-space="${esc(title)}" title="创建一个群 (space.new)">+</button>
      </div>
    `;
    if (!open) return html;
    for (const sp of spaces) {
      const members = state.agents.filter((a) => a.spaceId === sp.id);
      const unreadBlocked = members.filter((a) => a.status === "blocked").length;
      const unreadDone = members.filter((a) => a.status === "done").length;
      const unread = unreadBlocked + unreadDone;
      const unfolded = state.openGroups.has(sp.id);
      const isActive = sp.id === state.activeSpaceId;
      const sub = `${sp.host ? sp.host : "本机"} · ${sp.branch}`;

      html += `
        <div class="qq-space-row ${isActive ? "is-active" : ""}" data-space-id="${sp.id}">
          <button type="button" class="qq-fold-btn" data-fold-space="${sp.id}" aria-label="展开或收起群成员" aria-expanded="${unfolded}">
            <img src="/assets/icons/${unfolded ? "tri-down.svg" : "tri-right.svg"}" alt="" width="10" height="10">
          </button>
          <img src="/assets/img/${sp.icon}" alt="" width="16" height="16" class="pixel-art">
          <div class="qq-space-main">
            <div class="qq-space-title">${esc(sp.name)}</div>
            <div class="qq-space-sub">${esc(sub)}</div>
          </div>
          ${
            unread > 0
              ? `<span class="qq-unread-pill ${unreadBlocked > 0 ? "is-blocked" : "is-done"}">${unread}</span>`
              : ""
          }
          <span class="qq-space-count">(${members.length})</span>
        </div>
      `;

      if (unfolded) {
        if (members.length === 0) {
          html += `<div class="qq-member-row"><span class="qq-row-sub">群里还没有 Agent</span></div>`;
        } else {
          for (const m of members) {
            const tag = statusTag(m.status);
            html += `
              <button type="button" class="qq-member-row" data-agent-id="${m.id}">
                <img src="/assets/avatars/${m.avatar}.png" alt="" width="16" height="16" class="pixel-art">
                <span class="qq-member-name">${esc(m.name)}</span>
                <span class="qq-row-tag ${tag.cls}">${tag.text}</span>
              </button>
            `;
          }
        }
      }
    }
    return html;
  }

  function renderBuddyList() {
    const container = document.getElementById("qq-buddy-list");
    const waiting = state.agents.filter((a) => a.status === "blocked" || a.status === "done");
    const activeCount = state.agents.filter((a) => a.status !== "idle").length;

    let html = "";

    if (waiting.length > 0) {
      const open = state.drawers.needs;
      html += `
        <button type="button" class="qq-drawer-head is-alert" data-drawer="needs" aria-expanded="${open}">
          <img src="/assets/img/${open ? "group-open.png" : "group-close.png"}" alt="" width="14" height="14" class="pixel-art">
          <span class="qq-drawer-label">等待回复</span>
          <span class="qq-drawer-count">[${waiting.length}]</span>
        </button>
        ${open ? waiting.map(renderBuddyRow).join("") : ""}
      `;
    }

    {
      const open = state.drawers.friends;
      html += `
        <button type="button" class="qq-drawer-head" data-drawer="friends" aria-expanded="${open}">
          <img src="/assets/img/${open ? "group-open.png" : "group-close.png"}" alt="" width="14" height="14" class="pixel-art">
          <span class="qq-drawer-label">我的好友 (Agents)</span>
          <span class="qq-drawer-count">[${activeCount}/${state.agents.length}]</span>
        </button>
        ${open ? state.agents.map(renderBuddyRow).join("") : ""}
      `;
    }

    html += renderSpaceDrawer(
      "spacesLocal",
      "我的QQ群",
      state.spaces.filter((s) => !s.host),
    );
    html += renderSpaceDrawer(
      "spacesRemote",
      "devbox 的QQ群",
      state.spaces.filter((s) => s.host === "devbox"),
    );

    container.innerHTML = html;
  }

  function renderTabs() {
    const list = document.getElementById("qq-tabs-list");
    list.innerHTML = state.agents
      .map((ag) => {
        const active = ag.id === state.activeAgentId;
        const attention = ag.status === "blocked" || ag.status === "done";
        const tag = statusTag(ag.status);
        return `
          <button type="button" role="tab" aria-selected="${active}"
            class="qq-tab ${active ? "is-active" : ""} ${attention ? "is-attention" : ""}"
            data-tab-agent="${ag.id}">
            <img src="/assets/avatars/${ag.avatar}.png" alt="" width="15" height="15" class="pixel-art">
            <span class="qq-tab-title">${esc(ag.shortTab)}</span>
            ${tag.dot ? `<span class="qq-tab-dot ${tag.dot}"></span>` : ""}
          </button>
        `;
      })
      .join("");
  }

  function renderChatPane() {
    const ag = state.agents.find((a) => a.id === state.activeAgentId) || state.agents[0];
    const sp = state.spaces.find((s) => s.id === ag.spaceId);

    document.getElementById("profile-active-space").textContent = `群: ${sp ? sp.name : state.activeSpaceId}`;
    document.getElementById("qq-chat-title").textContent = `与 ${ag.name} (${ag.program}) 聊天中`;

    const pill = document.getElementById("qq-chat-pill");
    pill.className = "qq-chat-pill";
    if (ag.status === "blocked") {
      pill.textContent = "等待你回复!";
      pill.classList.add("is-blocked");
    } else if (ag.status === "done") {
      pill.textContent = "已回复";
      pill.classList.add("is-done");
    } else if (ag.status === "working") {
      pill.textContent = "对方正在输入...";
    } else {
      pill.textContent = ag.cwd;
    }

    const avImg = document.getElementById("qq-chat-avatar");
    avImg.src = `/assets/avatars/${ag.avatar}.png`;

    const noticeStrip = document.getElementById("qq-notice-strip");
    noticeStrip.classList.toggle("is-waiting", ag.status === "blocked");
    const goalEl = document.getElementById("qq-notice-goal");
    const subEl = document.getElementById("qq-notice-sub");

    if (ag.goal) {
      goalEl.textContent = `📌 ${ag.goal}`;
      subEl.textContent = ag.need || ag.did || SAFETY_TIPS[state.tipIndex % SAFETY_TIPS.length];
    } else {
      goalEl.textContent = `🛡 ${SAFETY_TIPS[state.tipIndex % SAFETY_TIPS.length]}`;
      subEl.textContent = placeOf(ag);
    }

    const term = document.getElementById("qq-terminal-body");
    let html = ag.lines
      .map((l) => `<div class="${l.cls === "term-box" ? "term-box" : `term-line ${l.cls}`}">${esc(l.text)}</div>`)
      .join("");

    if (ag.status === "blocked") {
      html += `
        <div class="term-action-bar">
          <span>Codex 正在等待你的确认:</span>
          <button type="button" class="term-approve-btn" id="approve-codex-btn">批准执行并继续 (体验音效流)</button>
        </div>
      `;
    } else if (ag.status === "working") {
      html += `<div class="term-line">&gt; <span class="term-cursor"></span></div>`;
    }

    term.innerHTML = html;

    const waitingCount = state.agents.filter((a) => a.status === "blocked" || a.status === "done").length;
    const workingCount = state.agents.filter((a) => a.status === "working").length;
    const counterBtn = document.getElementById("qq-status-counter");
    counterBtn.classList.toggle("has-waiting", waitingCount > 0);
    document.getElementById("qq-status-count-text").textContent =
      waitingCount > 0
        ? `${waitingCount} 位等待回复 · ${workingCount} 位输入中`
        : `${workingCount} 位好友正在输入...`;
    const programIcon = document.getElementById("qq-status-program-icon");
    programIcon.hidden = ag.id === "aider";
    if (!programIcon.hidden) programIcon.src = `/assets/icons/${ag.id}.svg`;
    document.getElementById("qq-status-program").textContent = ag.program;
    document.getElementById("qq-status-place").textContent = `当前群: ${sp ? sp.name : ""} · ${placeOf(ag)}`;
  }

  function renderPresetSync() {
    document.querySelectorAll(".preset-chip").forEach((chip) => {
      const on = chip.dataset.preset === state.preset;
      chip.classList.toggle("is-selected", on);
      chip.setAttribute("aria-checked", String(on));
    });
    const labels = {
      classic: "经典: 完成=滴滴 / 阻塞=咳咳",
      knock: "敲门: 完成=咚咚咚 / 阻塞=咳咳",
      quiet: "极简: 仅等待回复时咳咳",
    };
    for (const [id, text] of Object.entries(labels)) {
      const span = document.querySelector(`[data-preset-label="${id}"]`);
      if (span) span.textContent = `${state.preset === id ? "● " : ""}${text}`;
    }
  }

  function renderMuteIcons() {
    const src = `/assets/icons/${state.muted ? "sound-off.svg" : "sound-on.svg"}`;
    document.getElementById("qq-mute-icon").src = src;
    document.getElementById("qq-status-snd-icon").src = src;
    document.getElementById("qq-mute-btn").setAttribute("aria-pressed", String(state.muted));
  }

  function renderRoleStrip() {
    const strip = document.getElementById("role-avatar-strip");
    if (!strip) return;
    strip.innerHTML = ROLE_AVATARS.map(
      (r) => `
        <button type="button" class="role-chip" data-apply-role="${r.id}" title="点击给上方演示中的当前 Agent 换上 ${r.label} 角色头像">
          <img src="/assets/avatars/${r.id}.png" alt="${r.label}" width="22" height="22" class="pixel-art">
          <span>${r.label}</span>
        </button>
      `,
    ).join("");
  }

  function renderAvatarPicker() {
    const picker = document.getElementById("qq-avatar-picker");
    if (!state.pickerAgentId) {
      picker.hidden = true;
      return;
    }
    const ag = state.agents.find((a) => a.id === state.pickerAgentId);
    if (!ag) {
      picker.hidden = true;
      return;
    }
    document.getElementById("qq-picker-title").textContent = `给 ${ag.name} 换头像`;
    document.getElementById("qq-picker-roles").innerHTML = ROLE_AVATARS.map(
      (r) => `
        <button type="button" class="qq-picker-opt ${ag.avatar === r.id ? "is-current" : ""}" data-pick-avatar="${r.id}" title="角色头像：${r.label}">
          <img src="/assets/avatars/${r.id}.png" alt="${r.label}" width="34" height="34" class="pixel-art">
        </button>
      `,
    ).join("");
    document.getElementById("qq-picker-classic").innerHTML = CLASSIC_AVATARS.map(
      (id) => `
        <button type="button" class="qq-picker-opt ${ag.avatar === id ? "is-current" : ""}" data-pick-avatar="${id}" title="经典 QQ 头像 #${id}">
          <img src="/assets/avatars/${id}.png" alt="经典头像 ${id}" width="34" height="34" class="pixel-art">
        </button>
      `,
    ).join("");
    picker.hidden = false;
  }

  function openAvatarPicker(agentId) {
    state.pickerAgentId = agentId;
    toggleMenu(false);
    renderAvatarPicker();
  }

  function renderAll() {
    renderBuddyList();
    renderTabs();
    renderChatPane();
    renderPresetSync();
    renderMuteIcons();
    renderAvatarPicker();
  }

  // ---- 交互逻辑
  function selectAgent(agentId, { switchMobile = false } = {}) {
    const ag = state.agents.find((a) => a.id === agentId);
    if (!ag) return;
    state.activeAgentId = ag.id;
    state.activeSpaceId = ag.spaceId;
    if (switchMobile) {
      setMobileView("chat");
    }
    renderAll();
  }

  function approveCodexFlow() {
    const ag = state.agents.find((a) => a.id === "codex");
    if (!ag || ag.status !== "blocked") return;

    ag.status = "working";
    ag.need = "";
    ag.sub = "正在执行数据库迁移...";
    ag.lines.push({ cls: "term-ok", text: "✓ 已批准: running `just db-migrate --local`..." });
    if (state.preset !== "quiet") {
      playSfx(state.preset === "knock" ? "input" : "knock");
    }
    renderAll();

    setTimeout(() => {
      const cur = state.agents.find((a) => a.id === "codex");
      if (!cur || cur.status !== "working") return;
      cur.status = "done";
      cur.sub = "迁移完成，查询耗时降至 4.1ms";
      cur.did = "迁移 004 已应用，EXPLAIN QUERY PLAN 已命中覆盖索引。";
      cur.lines.push(
        { cls: "term-ok", text: "  Applied 004_add_session_index.sql (11ms)" },
        { cls: "term-blue", text: "● SEARCH sessions USING INDEX idx_sessions_space_updated (4.1ms)" },
      );
      if (state.preset !== "quiet") {
        playSfx(state.preset === "knock" ? "knock" : "msg");
      }
      showToast("QQ 系统消息", "Codex · 权限审批 已完成任务并回复了你。");
      renderAll();
    }, 1500);
  }

  function setMobileView(view) {
    const shell = document.getElementById("qq-desktop");
    shell.dataset.mobileView = view;
    document.querySelectorAll(".mobile-tab").forEach((btn) => {
      const on = btn.dataset.view === view;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
  }

  function toggleMenu(forceState) {
    const menu = document.getElementById("qq-popup-menu");
    const btn = document.getElementById("qq-menu-btn");
    state.menuOpen = forceState !== undefined ? forceState : !state.menuOpen;
    menu.hidden = !state.menuOpen;
    btn.setAttribute("aria-expanded", String(state.menuOpen));
  }

  function triggerNudge() {
    playSfx("security", { force: true });
    const win = document.getElementById("qq-chat-window");
    win.classList.remove("is-nudging");
    void win.offsetWidth;
    win.classList.add("is-nudging");
    showToast("QQ 系统消息", "你发送了一个窗口抖动！（对方正在专注写代码）");
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    document.getElementById("qq-clock").textContent = `${hh}:${mm}`;
  }

  // ---- 事件绑定
  document.addEventListener("DOMContentLoaded", () => {
    renderAll();
    renderRoleStrip();
    updateClock();
    setInterval(updateClock, 30000);

    document.getElementById("hero-play-msg").addEventListener("click", () => {
      playSfx("msg", { force: true });
      showToast("QQ 2006 经典提示音", "滴滴滴滴！Agent 完成任务时的熟悉声音。");
    });

    document.querySelectorAll(".mobile-tab").forEach((btn) => {
      btn.addEventListener("click", () => setMobileView(btn.dataset.view));
    });

    const buddyList = document.getElementById("qq-buddy-list");
    buddyList.addEventListener("contextmenu", (e) => {
      const agentBtn = e.target.closest("[data-agent-id]");
      if (agentBtn) {
        e.preventDefault();
        openAvatarPicker(agentBtn.dataset.agentId);
      }
    });

    buddyList.addEventListener("click", (e) => {
      const plus = e.target.closest("[data-new-space]");
      if (plus) {
        e.stopPropagation();
        playSfx("global");
        showToast("新建 QQ 群", `在 Herdr 中会直接在「${plus.dataset.newSpace}」对应机器上创建新空间。`);
        return;
      }

      const foldBtn = e.target.closest("[data-fold-space]");
      if (foldBtn) {
        e.stopPropagation();
        const id = foldBtn.dataset.foldSpace;
        if (state.openGroups.has(id)) state.openGroups.delete(id);
        else state.openGroups.add(id);
        renderBuddyList();
        return;
      }

      const drawer = e.target.closest("[data-drawer]");
      if (drawer) {
        const key = drawer.dataset.drawer;
        state.drawers[key] = !state.drawers[key];
        renderBuddyList();
        return;
      }

      const agentBtn = e.target.closest("[data-agent-id]");
      if (agentBtn) {
        selectAgent(agentBtn.dataset.agentId, { switchMobile: window.innerWidth <= 820 });
        return;
      }

      const spaceRow = e.target.closest("[data-space-id]");
      if (spaceRow) {
        const id = spaceRow.dataset.spaceId;
        if (state.activeSpaceId === id) {
          if (state.openGroups.has(id)) state.openGroups.delete(id);
          else state.openGroups.add(id);
        } else {
          state.activeSpaceId = id;
          state.openGroups.add(id);
        }
        renderAll();
      }
    });

    const tooltip = document.getElementById("qq-tooltip");
    const desktopShell = document.getElementById("qq-desktop");
    buddyList.addEventListener("mouseover", (e) => {
      const row = e.target.closest("[data-agent-id]");
      if (!row) {
        tooltip.hidden = true;
        return;
      }
      const ag = state.agents.find((a) => a.id === row.dataset.agentId);
      if (!ag) return;
      const lines = [ag.name, ag.need || ag.did || ag.sub, placeOf(ag)].filter(Boolean);
      tooltip.textContent = lines.join("\n");
      const shellRect = desktopShell.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      tooltip.style.left = `${Math.min(rowRect.right - shellRect.left + 6, shellRect.width - 288)}px`;
      tooltip.style.top = `${Math.max(8, Math.min(rowRect.top - shellRect.top, shellRect.height - 96))}px`;
      tooltip.hidden = false;
    });
    buddyList.addEventListener("mouseleave", () => {
      tooltip.hidden = true;
    });

    document.getElementById("qq-tabs-list").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-tab-agent]");
      if (tab) selectAgent(tab.dataset.tabAgent);
    });

    document.getElementById("qq-terminal-body").addEventListener("click", (e) => {
      if (e.target.closest("#approve-codex-btn")) {
        approveCodexFlow();
      }
    });

    document.getElementById("qq-notice-strip").addEventListener("click", () => {
      state.tipIndex = (state.tipIndex + 1) % SAFETY_TIPS.length;
      const tip = SAFETY_TIPS[state.tipIndex];
      document.getElementById("qq-notice-goal").textContent = `🛡 ${tip}`;
      playSfx("folder");
    });

    document.querySelector(".qq-chat-toolbar").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tool]");
      if (!btn) return;
      const tool = btn.dataset.tool;
      if (tool === "face") {
        playSfx("msg", { force: true });
        showToast("QQ 表情音效", "滴滴滴滴：试听经典消息提示音。");
      } else if (tool === "nudge") {
        triggerNudge();
      } else if (tool === "split-r") {
        playSfx("folder");
        showToast("分屏操作", "在 Herdr 桌面版中会向右拆分出一个新的 QQ 聊天窗口。");
      } else if (tool === "split-d") {
        playSfx("folder");
        showToast("分屏操作", "在 Herdr 桌面版中会向下拆分出一个新的 QQ 聊天窗口。");
      }
    });

    document.querySelector(".qq-win-ctrls").addEventListener("click", (e) => {
      const ctrl = e.target.closest("[data-winctrl]");
      if (!ctrl) return;
      playSfx("folder");
      const map = {
        min: "最小化按钮会将当前标签页收起到「已收起会话」。",
        max: "最大化按钮（或双击蓝色标题栏）会切换当前终端全屏缩放。",
        close: "关闭按钮会关闭当前终端窗格（演示中保持打开）。",
      };
      showToast("窗口控制", map[ctrl.dataset.winctrl]);
    });

    const svcMsgs = {
      qzone: "QQ 空间：好友只踩空间不留言，顺手留下了一行 TODO。",
      mail: "QQ 邮箱：暂无未读邮件，但有 1 个 Agent 正在等你审批。",
      pet: "Q 宠：你的企鹅今天也在帮你看终端进度。",
      music: "QQ 音乐：正在播放《滴滴滴滴 (2006 怀旧版)》。",
      game: "QQ 游戏：斗地主维护中，请先合并今天的 PR。",
    };
    document.querySelector(".qq-mini-services").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-service]");
      if (!btn) return;
      playSfx("folder");
      showToast("QQ 2006 经典服务", svcMsgs[btn.dataset.service] || "");
    });

    document.getElementById("qq-menu-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    document.getElementById("qq-ui-size").addEventListener("change", (e) => {
      document.getElementById("qq-desktop").style.setProperty("--demo-ui-size", e.target.value + "px");
      toggleMenu(false);
      document.getElementById("qq-menu-btn").focus();
    });

    document.getElementById("qq-popup-menu").addEventListener("click", (e) => {
      const sfxItem = e.target.closest("[data-menu-sfx]");
      if (sfxItem) {
        playSfx(sfxItem.dataset.menuSfx, { force: true });
        return;
      }
      const presetItem = e.target.closest("[data-menu-preset]");
      if (presetItem) {
        state.preset = presetItem.dataset.menuPreset;
        playSfx(state.preset === "knock" ? "knock" : state.preset === "quiet" ? "cough" : "msg", { force: true });
        renderPresetSync();
        toggleMenu(false);
        showToast("QQ 音效方案已切换", `当前方案：${state.preset}`);
        return;
      }
      const actItem = e.target.closest("[data-menu-action]");
      if (actItem?.dataset.menuAction === "layouts") {
        toggleMenu(false);
        showToast("切换皮肤 / 布局", "在 Herdr 中，这里会列出你已安装的布局。");
        return;
      }
      if (actItem) {
        playSfx("global");
        toggleMenu(false);
        showToast("新建 QQ 群", "在 Herdr 中会打开新建空间面板 (space.new)。");
      }
    });

    // 点击聊天窗口头像打开更换头像面板
    document.getElementById("qq-chat-avatar-wrap").addEventListener("click", (e) => {
      e.stopPropagation();
      openAvatarPicker(state.activeAgentId);
    });

    // 更换头像面板操作
    document.getElementById("qq-avatar-picker").addEventListener("click", (e) => {
      const pick = e.target.closest("[data-pick-avatar]");
      if (pick && state.pickerAgentId) {
        const ag = state.agents.find((a) => a.id === state.pickerAgentId);
        if (ag) {
          ag.avatar = pick.dataset.pickAvatar;
          state.pickerAgentId = null;
          playSfx("folder");
          renderAll();
          showToast("头像已更换", `已将「${ag.name}」的头像切换为 ${ag.avatar}.png。`);
        }
        return;
      }
      if (e.target.closest("#qq-picker-reset") && state.pickerAgentId) {
        const ag = state.agents.find((a) => a.id === state.pickerAgentId);
        if (ag) {
          ag.avatar = ag.defaultAvatar;
          state.pickerAgentId = null;
          playSfx("folder");
          renderAll();
          showToast("已恢复默认头像", `「${ag.name}」已恢复默认头像。`);
        }
        return;
      }
      if (e.target.closest("#qq-picker-close")) {
        state.pickerAgentId = null;
        renderAvatarPicker();
      }
    });

    // 特性区的 8 个角色头像点击也可直接套用到上方演示
    document.getElementById("role-avatar-strip").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-apply-role]");
      if (!chip) return;
      const ag = state.agents.find((a) => a.id === state.activeAgentId);
      if (!ag) return;
      ag.avatar = chip.dataset.applyRole;
      playSfx("folder");
      renderAll();
      showToast("角色头像已套用", `已给「${ag.name}」换上 ${ag.avatar} 角色头像。`);
      document.getElementById("demo-stage").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.addEventListener("click", (e) => {
      if (state.menuOpen && !e.target.closest("#qq-popup-menu") && !e.target.closest("#qq-menu-btn")) {
        toggleMenu(false);
      }
      if (
        state.pickerAgentId &&
        !e.target.closest("#qq-avatar-picker") &&
        !e.target.closest("#qq-chat-avatar-wrap")
      ) {
        state.pickerAgentId = null;
        renderAvatarPicker();
      }
    });

    document.getElementById("qq-find-btn").addEventListener("click", () => {
      playSfx("folder");
      showToast("查找", "在 Herdr 桌面版中会打开命令面板 (Command Palette)。");
    });

    const jumpNextWaiting = () => {
      const next = state.agents.find((a) => a.status === "blocked") || state.agents.find((a) => a.status === "done");
      if (next) {
        selectAgent(next.id, { switchMobile: window.innerWidth <= 820 });
        playSfx(next.status === "blocked" ? "cough" : "msg", { force: true });
      } else {
        playSfx("msg", { force: true });
        showToast("没有待处理消息", "所有好友都已回复，点击右上角「重置演示」可重新体验。");
      }
    };
    document.getElementById("qq-horn-btn").addEventListener("click", jumpNextWaiting);
    document.getElementById("qq-status-counter").addEventListener("click", jumpNextWaiting);

    const toggleMuteAll = () => {
      state.muted = !state.muted;
      renderMuteIcons();
      showToast("QQ 音效", state.muted ? "已静音" : "已开启 QQ 提示音");
    };
    document.getElementById("qq-mute-btn").addEventListener("click", toggleMuteAll);
    document.getElementById("qq-status-snd").addEventListener("click", toggleMuteAll);

    document.getElementById("qq-new-chat-btn").addEventListener("click", () => {
      playSfx("knock");
      showToast("+ 新聊天", "在 Herdr 中会列出已安装的编码 Agent（Claude / Codex / Gemini 等）及 Shell。");
    });

    document.getElementById("qq-reset-btn").addEventListener("click", () => {
      const keepPreset = state.preset;
      const keepMuted = state.muted;
      state = makeInitialState();
      state.preset = keepPreset;
      state.muted = keepMuted;
      playSfx("knock");
      renderAll();
      showToast("演示已重置", "Codex 已回到「等待回复」状态，可再次体验审批音效流。");
    });

    document.getElementById("qq-toast-close").addEventListener("click", () => {
      document.getElementById("qq-toast").hidden = true;
    });

    document.getElementById("soundboard-grid").addEventListener("click", (e) => {
      const pad = e.target.closest("[data-sfx]");
      if (!pad) return;
      playSfx(pad.dataset.sfx, { force: true });
      pad.classList.add("is-playing");
      setTimeout(() => pad.classList.remove("is-playing"), 650);
    });

    document.querySelector(".preset-options").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-preset]");
      if (!chip) return;
      state.preset = chip.dataset.preset;
      playSfx(state.preset === "knock" ? "knock" : state.preset === "quiet" ? "cough" : "msg", { force: true });
      renderPresetSync();
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const target = document.getElementById(btn.dataset.copyTarget);
        if (!target) return;
        const text = target.textContent.trim();
        try {
          await navigator.clipboard.writeText(text);
        } catch (_e) {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        const defaultLabel = btn.dataset.defaultLabel || "复制";
        btn.classList.add("is-copied");
        btn.textContent = "已复制";
        setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.textContent = defaultLabel;
        }, 1600);
      });
    });

    // 动态读取 GitHub 最新 Release 标签（失败时静默保留静态「最新版」文案）
    fetch("https://api.github.com/repos/wilbeibi/herdr-qq2006/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const tag = data && typeof data.tag_name === "string" ? data.tag_name.trim() : "";
        if (!tag) return;
        document.querySelectorAll("[data-latest-tag]").forEach((el) => {
          el.textContent = tag;
        });
        document.querySelectorAll("[data-latest-release-btn]").forEach((el) => {
          el.textContent = `最新版 ${tag}`;
        });
        document.querySelectorAll("[data-latest-release-link]").forEach((el) => {
          el.textContent = `最新版本 ${tag}`;
        });
      })
      .catch(() => {});

    // Lightbox dialog for real preview.png
    const lightbox = document.getElementById("shot-lightbox");
    const openLightbox = () => {
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    };
    document.getElementById("open-lightbox").addEventListener("click", openLightbox);
    document.getElementById("shot-trigger").addEventListener("click", openLightbox);
    document.getElementById("close-lightbox").addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  });
})();
