(() => {
  "use strict";

  // Authentic rotating safety tips from mods/qq2000/kit.js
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

  // Bilingual UI copy (page shell & hints)
  const I18N = {
    en: {
      title: "herdr-qq2000: QQ 2006 layout for Herdr Desktop",
      skip: "Skip to interactive demo",
      nav_demo: "Live Demo",
      nav_sounds: "Sounds",
      nav_install: "Install",
      nav_inside: "Inside",
      hero_title: "Your coding agents, back in QQ 2006.",
      hero_lead:
        "See which agents need you in a metallic blue-silver QQ buddy list. In Herdr Desktop, every terminal lives inside a classic chat window with bouncing avatars and real pager alerts.",
      hero_cta_install: "Install for Herdr",
      hero_cta_sound: "Play 滴滴滴滴",
      hero_cta_release: "Release v0.1.0",
      mob_panel: "Buddy List (QQ 2006)",
      mob_chat: "Chat Terminal",
      demo_hint:
        "Try clicking agents in the buddy list, unfolding QQ groups, pressing the green 菜单 button, clicking the yellow notice bar for safety tips, or hitting the nudge icon.",
      sounds_title: "Sounds you recognize before you look up",
      sounds_desc:
        "Every sound below is bundled directly in <code>mods/qq2000/sounds/</code>. State transitions trigger the right chime automatically while the layout is active, with zero edits to Herdr settings.",
      sounds_bar: "QQ 2006 Audio Check: click any row to audition",
      sfx_msg_name: "滴滴滴滴 · Message",
      sfx_msg_sub: "Agent finished a turn (classic preset)",
      sfx_cough_name: "咳咳 · System Cough",
      sfx_cough_sub: "Agent is blocked or asking a question",
      sfx_knock_name: "咚咚咚 · Door Knock",
      sfx_knock_sub: "Agent comes online or resumes work",
      sfx_sec_name: "安全提示 · Window Nudge",
      sfx_sec_sub: "Triggered by the chat toolbar nudge icon",
      sfx_call_name: "语音呼叫 · Voice Call",
      sfx_call_sub: "Classic invitation ringtone in the menu",
      sfx_global_name: "系统广播 · System Bell",
      sfx_global_sub: "Played when creating a new QQ group / space",
      preset_heading: "Built-in presets (switch inside 菜单):",
      preset_classic: "done → msg, blocked → cough, working → knock",
      preset_knock: "done → knock, blocked → cough",
      preset_quiet: "blocked → cough only",
      install_title: "Install in one prompt or five commands",
      install_meta: "Release v0.1.0 · Verified with Herdr Desktop 0.1.18 on macOS.",
      install_agent_h: "Give this instruction to your coding agent",
      copy_btn: "Copy prompt",
      copy_cmd: "Copy commands",
      copy_json: "Copy JSON",
      copied: "Copied",
      agent_prompt:
        "Install `v0.1.0` from `https://github.com/wilbeibi/herdr-qq2000` and switch Herdr Desktop to the `qq2000` layout.",
      install_agent_note:
        "Open Herdr Desktop once first so its configuration directories exist. Switch back anytime from <code>菜单 → 切换皮肤 / 布局</code> or <code>Ctrl+Shift+L</code>.",
      install_manual_h: "Or install manually",
      global_sounds_summary: "Want the QQ sounds in other Herdr layouts too?",
      global_sounds_desc:
        "Add these keys to <code>~/.config/herdr-app/settings.json</code>. The qq2000 mod detects them automatically so sounds never play twice.",
      details_title: "Built for real multi-agent workflows",
      details_lead:
        "Beneath the 2006 nostalgia sits a self-contained GPUI mod using only Herdr's built-in APIs: zero network requests, zero shell exec, zero writes outside <code>mods/qq2000/</code>.",
      spec_1_t: "Instant triage",
      spec_1_d:
        "Blocked and finished agents bounce in full color inside <code>等待回复</code>; idle agents drop to pre-rendered grayscale avatars.",
      spec_2_t: "Multi-machine aware",
      spec_2_d:
        "Spaces and agents running on another host show their machine name, folder, and git branch on hover and in the status bar.",
      spec_3_t: "Foldable QQ groups",
      spec_3_d:
        "Each Herdr space gets a distinct recolored group sprite, per-group unread count, and expandable member rows without leaving your active workspace.",
      spec_4_t: "Crisp 12px pixel type",
      spec_4_d:
        "Bundles Fusion Pixel 12px proportional UI and cell-fitted terminal fonts so Chinese and English render pixel-sharp out of the box.",
      read_recipe: "Read full layout & behavior spec in RECIPE.md ↗",
      shot_bar: "Herdr Desktop · Real Capture",
      shot_zoom: "Inspect full size",
      shot_caption:
        "Actual screenshot of Herdr Desktop 0.1.18 running <code>qq2000</code> on macOS with bundled Fusion Pixel 12px fonts.",
      close_btn: "Close",
      credit_1:
        'Layout and mod code are released under the <a href="https://github.com/wilbeibi/herdr-qq2000/blob/main/LICENSE" target="_blank" rel="noopener">MIT License</a>.',
      credit_2:
        'Bundled <a href="https://github.com/TakWolf/fusion-pixel-font" target="_blank" rel="noopener">Fusion Pixel 12px fonts</a> use the SIL Open Font License. Classic QQ 2006 avatars, sprites, and sounds come from <a href="https://github.com/mengkunsoft/QQ2006" target="_blank" rel="noopener">mengkunsoft/QQ2006</a> and <a href="https://github.com/LaplaceYoung/dsh-qq2006" target="_blank" rel="noopener">LaplaceYoung/dsh-qq2006</a> for non-commercial display; Tencent holds the original copyrights.',
    },
    zh: {
      title: "herdr-qq2000 · Herdr 桌面版 QQ 2006 风格布局",
      skip: "跳到互动演示",
      nav_demo: "在线试玩",
      nav_sounds: "经典音效",
      nav_install: "安装方式",
      nav_inside: "特性细节",
      hero_title: "给你的编程 Agent 换上 QQ 2006。",
      hero_lead:
        "左边金属蓝银好友列表一眼看清谁在等你回复，右边终端装进经典 QQ 聊天窗口；头像跳动、多机状态和「滴滴滴滴 / 咳咳」提示音全回来了。",
      hero_cta_install: "安装到 Herdr",
      hero_cta_sound: "试听「滴滴滴滴」",
      hero_cta_release: "发布版 v0.1.0",
      mob_panel: "QQ 好友列表",
      mob_chat: "聊天终端窗口",
      demo_hint:
        "可以直接点左边好友切换窗口、展开 QQ 群、点左下角绿色「菜单」试听音效、点黄色提示条切换防骗语录，或点右上角抖动图标。",
      sounds_title: "不用抬头，听声就知道谁找你",
      sounds_desc:
        "以下音效全部内置在 <code>mods/qq2000/sounds/</code> 中。切换到 <code>qq2000</code> 布局后，Agent 状态变化会自动触发对应提示音，无需改 Herdr 配置。",
      sounds_bar: "QQ 2006 经典音效试听：点击任意一项播放",
      sfx_msg_name: "滴滴滴滴 · 收到消息",
      sfx_msg_sub: "Agent 完成一轮任务时播放（经典方案）",
      sfx_cough_name: "咳咳 · 系统提示",
      sfx_cough_sub: "Agent 阻塞或提出问题等你回复时播放",
      sfx_knock_name: "咚咚咚 · 敲门上线",
      sfx_knock_sub: "Agent 启动或恢复干活时播放",
      sfx_sec_name: "安全提示 · 窗口抖动",
      sfx_sec_sub: "点击聊天工具栏的窗口抖动图标触发",
      sfx_call_name: "语音呼叫 · 邀请铃声",
      sfx_call_sub: "内置在菜单中的经典语音邀请提示音",
      sfx_global_name: "系统广播 · 建群铃声",
      sfx_global_sub: "新建 QQ 群（工作空间）时播放",
      preset_heading: "内置提示音方案（可在「菜单」中随时切换）：",
      preset_classic: "完成=滴滴滴滴，阻塞=咳咳，上线=咚咚咚",
      preset_knock: "完成=咚咚咚，阻塞=咳咳",
      preset_quiet: "仅在等待回复时播放「咳咳」",
      install_title: "一句话让 Agent 装好，或手动五步安装",
      install_meta: "发布版 v0.1.0 · 已在 macOS 上用 Herdr 桌面版 0.1.18 验证。",
      install_agent_h: "把下面这句话发给你的编程 Agent",
      copy_btn: "复制指令",
      copy_cmd: "复制命令",
      copy_json: "复制 JSON",
      copied: "已复制",
      agent_prompt:
        "从 `https://github.com/wilbeibi/herdr-qq2000` 安装 `v0.1.0`，然后把 Herdr 桌面版切换到 `qq2000` 布局。",
      install_agent_note:
        "先打开一次 Herdr 桌面版，让它创建配置目录。之后随时可通过 <code>菜单 → 切换皮肤 / 布局</code> 或 <code>Ctrl+Shift+L</code> 切回原布局。",
      install_manual_h: "手动安装命令",
      global_sounds_summary: "想在其他 Herdr 布局里也用 QQ 提示音？",
      global_sounds_desc:
        "在 <code>~/.config/herdr-app/settings.json</code> 加入以下配置即可。<code>qq2000</code> 布局会自动去重，不会重复响两遍。",
      details_title: "怀旧皮肤下面，是顺手的多 Agent 工作台",
      details_lead:
        "纯 GPUI 原生 mod，仅调用 Herdr 内置 API：零网络请求、零外部命令执行、绝不读写 <code>mods/qq2000/</code> 之外的文件。",
      spec_1_t: "一眼分清优先级",
      spec_1_d:
        "等你回复和刚完成的 Agent 置顶在 <code>等待回复</code> 并彩色跳动头像；空闲会话自动灰显为离线头像。",
      spec_2_t: "跨机器状态感知",
      spec_2_d:
        "运行在远程机器上的群和 Agent 会在列表、悬浮提示与底部状态栏标出主机名、目录和分支。",
      spec_3_t: "可折叠 QQ 群成员",
      spec_3_d:
        "每个 Herdr 空间分配独立配色的双人群图标和未读计数，点小三角即可原地展开查看群内 Agent。",
      spec_4_t: "像素级 12px 清晰字体",
      spec_4_d:
        "内置缝合像素 12px 比例 UI 字体与等宽单元格终端字体，中英文开箱即锐利对齐。",
      read_recipe: "在 RECIPE.md 查看完整布局与行为说明 ↗",
      shot_bar: "Herdr 桌面版 · 实机截图",
      shot_zoom: "查看大图",
      shot_caption:
        "macOS 上 Herdr 桌面版 0.1.18 运行 <code>qq2000</code> 布局的真实截屏，使用内置缝合像素 12px 字体。",
      close_btn: "关闭",
      credit_1:
        '布局和 mod 代码采用 <a href="https://github.com/wilbeibi/herdr-qq2000/blob/main/LICENSE" target="_blank" rel="noopener">MIT 协议</a>开源。',
      credit_2:
        '内置的 <a href="https://github.com/TakWolf/fusion-pixel-font" target="_blank" rel="noopener">Fusion Pixel 12px 字体</a>采用 SIL Open Font License。QQ 2006 头像、界面切图和音效来自 <a href="https://github.com/mengkunsoft/QQ2006" target="_blank" rel="noopener">mengkunsoft/QQ2006</a> 与 <a href="https://github.com/LaplaceYoung/dsh-qq2006" target="_blank" rel="noopener">LaplaceYoung/dsh-qq2006</a>，素材仅用于非商业怀旧展示，原素材版权归腾讯所有。',
    },
  };

  function makeInitialState() {
    return {
      activeSpaceId: "my-app",
      activeAgentId: "claude",
      preset: "classic",
      muted: false,
      menuOpen: false,
      tipIndex: 0,
      drawers: { needs: true, friends: true, spaces: true },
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
          avatar: "54",
          status: "working",
          spaceId: "my-app",
          host: null,
          cwd: "~/Projects/my-app",
          branch: "main",
          sub: "正在运行单元测试 (18/18)...",
          goal: "Refactor Redis LRU cache layer and add fallback metrics",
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
            { cls: "term-warn", text: "提示：点左下角绿色「菜单」可试听原版 QQ 滴滴滴滴 / 咳咳 / 咚咚咚 音效！" },
          ],
        },
        {
          id: "codex",
          name: "Codex · 权限审批",
          shortTab: "Codex · 权限审批",
          program: "Codex",
          avatar: "79",
          status: "blocked",
          spaceId: "api-server",
          host: null,
          cwd: "~/Projects/api-server",
          branch: "feat/cache",
          sub: "等待确认: 执行 SQLite schema 迁移",
          goal: "Apply idempotent migration 004_add_session_index.sql",
          need: "需要你批准运行 `just db-migrate --local`（影响本地开发库）。",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Codex  ·  ~/Projects/api-server (feat/cache)    |\n+--------------------------------------------------+" },
            { cls: "term-cmd", text: "> 给 sessions 表补上 composite index 并验证查询计划" },
            { cls: "term-muted", text: "  Created migrations/004_add_session_index.sql" },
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
          avatar: "36",
          status: "done",
          spaceId: "infra-deploy",
          host: "devbox",
          cwd: "~/infra-deploy",
          branch: "main",
          sub: "P99 142ms → 38ms · devbox",
          goal: "Benchmark edge worker warm latency across 2k RPS",
          did: "压测报告已写入 bench/report-2026.md，P99 降至 38ms，零错误。",
          lines: [
            { cls: "term-box", text: "+--------------------------------------------------+\n|  Gemini CLI  ·  devbox:~/infra-deploy (main)     |\n+--------------------------------------------------+" },
            { cls: "term-cmd", text: "> 跑一轮 2,000 RPS 压测，对比开启连接池前后的 P99" },
            { cls: "term-muted", text: "  Host: devbox (remote over Tailscale)" },
            { cls: "term-ok", text: "  baseline   p50=24ms   p95=91ms   p99=142ms   err=0.00%" },
            { cls: "term-ok", text: "  pooled     p50=9ms    p95=26ms   p99=38ms    err=0.00%" },
            { cls: "term-blue", text: "● 已完成：P99 延迟下降 73.2%，完整数据见 bench/report-2026.md" },
          ],
        },
        {
          id: "aider",
          name: "Aider · API 文档",
          shortTab: "Aider · API 文档",
          program: "Aider",
          avatar: "52",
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
            { cls: "term-muted", text: "Updated openapi.yaml (+48 -12) and regenerated client types." },
            { cls: "term-muted", text: "Session idle. Avatar automatically switches to grayscale offline mode." },
          ],
        },
      ],
    };
  }

  let state = makeInitialState();
  let currentLang = "en";
  let toastTimer = null;
  const audioCache = new Map();

  // ---- Sound Engine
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
    return { text: "[离开]", cls: "tag-idle", dot: "" };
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

  // ---- Language Switching
  function applyLang(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    const dict = I18N[currentLang];
    document.title = dict.title;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        if (dict[key].includes("<")) {
          node.innerHTML = dict[key];
        } else {
          node.textContent = dict[key];
        }
      }
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
    });
    try {
      localStorage.setItem("herdr-qq2000-lang", currentLang);
    } catch (_e) {}
  }

  // ---- Render Helpers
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
    const offline = ag.status === "idle";
    const flash = ag.status === "blocked" || ag.status === "done";
    const selected = ag.id === state.activeAgentId;
    const avSrc = `/assets/avatars/${ag.avatar}${offline ? "-off" : ""}.png`;
    const rowClasses = [
      "qq-buddy-row",
      flash ? "is-attention" : "",
      selected ? "is-selected" : "",
      offline ? "is-idle" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <button type="button" class="${rowClasses}" data-agent-id="${ag.id}">
        <span class="qq-av-wrap">
          <span class="qq-av-frame ${offline ? "is-offline" : ""} ${flash ? "is-flash" : ""}">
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

  function renderBuddyList() {
    const container = document.getElementById("qq-buddy-list");
    const waiting = state.agents.filter((a) => a.status === "blocked" || a.status === "done");
    const onlineCount = state.agents.filter((a) => a.status !== "idle").length;

    let html = "";

    // 1. Waiting for Reply drawer (only shown when agents need attention)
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

    // 2. My Friends (Agents)
    {
      const open = state.drawers.friends;
      html += `
        <button type="button" class="qq-drawer-head" data-drawer="friends" aria-expanded="${open}">
          <img src="/assets/img/${open ? "group-open.png" : "group-close.png"}" alt="" width="14" height="14" class="pixel-art">
          <span class="qq-drawer-label">我的好友 (Agents)</span>
          <span class="qq-drawer-count">[${onlineCount}/${state.agents.length}]</span>
        </button>
        ${open ? state.agents.map(renderBuddyRow).join("") : ""}
      `;
    }

    // 3. QQ Groups / Spaces
    {
      const open = state.drawers.spaces;
      html += `
        <div class="qq-drawer-head" data-drawer="spaces" role="button" tabindex="0" aria-expanded="${open}">
          <img src="/assets/img/${open ? "group-open.png" : "group-close.png"}" alt="" width="14" height="14" class="pixel-art">
          <span class="qq-drawer-label">QQ群 / 空间</span>
          <span class="qq-drawer-count">[${state.spaces.length}]</span>
          <button type="button" class="qq-drawer-plus" id="qq-new-space-plus" title="创建一个群 (space.new)">+</button>
        </div>
      `;

      if (open) {
        for (const sp of state.spaces) {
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
                const off = m.status === "idle";
                html += `
                  <button type="button" class="qq-member-row" data-agent-id="${m.id}">
                    <img src="/assets/avatars/${m.avatar}${off ? "-off" : ""}.png" alt="" width="16" height="16" class="pixel-art">
                    <span class="qq-member-name">${esc(m.name)}</span>
                    <span class="qq-row-tag ${tag.cls}">${tag.text}</span>
                  </button>
                `;
              }
            }
          }
        }
      }
    }

    container.innerHTML = html;
  }

  function renderTabs() {
    const list = document.getElementById("qq-tabs-list");
    list.innerHTML = state.agents
      .map((ag) => {
        const active = ag.id === state.activeAgentId;
        const attention = ag.status === "blocked" || ag.status === "done";
        const tag = statusTag(ag.status);
        const off = ag.status === "idle";
        return `
          <button type="button" role="tab" aria-selected="${active}"
            class="qq-tab ${active ? "is-active" : ""} ${attention ? "is-attention" : ""}"
            data-tab-agent="${ag.id}">
            <img src="/assets/avatars/${ag.avatar}${off ? "-off" : ""}.png" alt="" width="15" height="15" class="pixel-art">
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
    avImg.src = `/assets/avatars/${ag.avatar}${ag.status === "idle" ? "-off" : ""}.png`;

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

    // Terminal output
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

    // Status bar
    const waitingCount = state.agents.filter((a) => a.status === "blocked" || a.status === "done").length;
    const workingCount = state.agents.filter((a) => a.status === "working").length;
    const counterBtn = document.getElementById("qq-status-counter");
    counterBtn.classList.toggle("has-waiting", waitingCount > 0);
    document.getElementById("qq-status-count-text").textContent =
      waitingCount > 0
        ? `${waitingCount} 位等待回复 · ${workingCount} 位输入中`
        : `${workingCount} 位好友正在输入...`;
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

  function renderAll() {
    renderBuddyList();
    renderTabs();
    renderChatPane();
    renderPresetSync();
    renderMuteIcons();
  }

  // ---- Interactions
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

  // ---- Event Wiring
  document.addEventListener("DOMContentLoaded", () => {
    // Initial language detection
    let savedLang = null;
    try {
      savedLang = localStorage.getItem("herdr-qq2000-lang");
    } catch (_e) {}
    if (savedLang === "zh" || savedLang === "en") {
      applyLang(savedLang);
    } else if ((navigator.language || "").toLowerCase().startsWith("zh")) {
      applyLang("zh");
    } else {
      applyLang("en");
    }

    renderAll();
    updateClock();
    setInterval(updateClock, 30000);

    // Language buttons
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyLang(btn.dataset.lang));
    });

    // Hero sound CTA
    document.getElementById("hero-play-msg").addEventListener("click", () => {
      playSfx("msg", { force: true });
      showToast("QQ 2006 经典提示音", "滴滴滴滴！Agent 完成任务时的熟悉声音。");
    });

    // Mobile view switch
    document.querySelectorAll(".mobile-tab").forEach((btn) => {
      btn.addEventListener("click", () => setMobileView(btn.dataset.view));
    });

    // Delegated clicks inside Buddy List
    const buddyList = document.getElementById("qq-buddy-list");
    buddyList.addEventListener("click", (e) => {
      const plus = e.target.closest("#qq-new-space-plus");
      if (plus) {
        e.stopPropagation();
        playSfx("global");
        showToast("QQ 群 / 空间", "在 Herdr 中会直接调用 space.new 创建新工作空间。");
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

    // Hover tooltip on buddy rows (shows full name, progress, folder & branch like panel.js)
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

    // Tabs click
    document.getElementById("qq-tabs-list").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-tab-agent]");
      if (tab) selectAgent(tab.dataset.tabAgent);
    });

    // Approve button inside terminal
    document.getElementById("qq-terminal-body").addEventListener("click", (e) => {
      if (e.target.closest("#approve-codex-btn")) {
        approveCodexFlow();
      }
    });

    // Rotating safety tips when clicking notice strip
    document.getElementById("qq-notice-strip").addEventListener("click", () => {
      state.tipIndex = (state.tipIndex + 1) % SAFETY_TIPS.length;
      const tip = SAFETY_TIPS[state.tipIndex];
      document.getElementById("qq-notice-goal").textContent = `🛡 ${tip}`;
      playSfx("folder");
    });

    // Chat mini-toolbar buttons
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

    // Window controls (min/max/close)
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

    // Mini nostalgic service icons
    const svcMsgs = {
      qzone: "QQ 空间：好友只踩空间不留言，顺手留下了一行 TODO。",
      mail: "QQ 邮箱：暂无未读邮件，但有 1 个 Agent 正在等你审批。",
      pet: "Q 宠：你的企鹅今天也在帮你看终端进度。",
      music: "QQ 音乐：正在播放《滴滴滴滴 (2006 Unplugged)》。",
      game: "QQ 游戏：斗地主维护中，请先合并今天的 PR。",
    };
    document.querySelector(".qq-mini-services").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-service]");
      if (!btn) return;
      playSfx("folder");
      showToast("QQ 2006 经典服务", svcMsgs[btn.dataset.service] || "");
    });

    // Popup Menu
    document.getElementById("qq-menu-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    document.getElementById("qq-popup-menu").addEventListener("click", (e) => {
      const sfxItem = e.target.closest("[data-menu-sfx]");
      if (sfxItem) {
        playSfx(sfxItem.dataset.menuSfx, { force: true });
        return; // stays open, just like real menu.js!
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
      if (actItem) {
        playSfx("global");
        toggleMenu(false);
        showToast("新建 QQ 群", "在 Herdr 中会打开新建空间面板 (space.new)。");
      }
    });

    document.addEventListener("click", (e) => {
      if (state.menuOpen && !e.target.closest("#qq-popup-menu") && !e.target.closest("#qq-menu-btn")) {
        toggleMenu(false);
      }
    });

    // Find, Horn, Mute, New Chat, Reset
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

    // Soundboard pads
    document.getElementById("soundboard-grid").addEventListener("click", (e) => {
      const pad = e.target.closest("[data-sfx]");
      if (!pad) return;
      playSfx(pad.dataset.sfx, { force: true });
      pad.classList.add("is-playing");
      setTimeout(() => pad.classList.remove("is-playing"), 650);
    });

    // Preset selector in soundboard
    document.querySelector(".preset-options").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-preset]");
      if (!chip) return;
      state.preset = chip.dataset.preset;
      playSfx(state.preset === "knock" ? "knock" : state.preset === "quiet" ? "cough" : "msg", { force: true });
      renderPresetSync();
    });

    // Copy buttons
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
        const origKey = btn.getAttribute("data-i18n");
        btn.classList.add("is-copied");
        btn.textContent = I18N[currentLang].copied;
        setTimeout(() => {
          btn.classList.remove("is-copied");
          if (origKey && I18N[currentLang][origKey]) {
            btn.textContent = I18N[currentLang][origKey];
          }
        }, 1600);
      });
    });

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
