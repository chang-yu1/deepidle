(() => {
  const BRAND_LOGOS = {
    deepseek: "assets/characters/deepseek/f_reach.webp",
    gpt: "assets/characters/gpt/f_reach.webp",
    claude: "assets/characters/claude/f_reach.webp"
  };

  function brandLogo() {
    return Object.hasOwn(BRAND_LOGOS, state.brand) ? BRAND_LOGOS[state.brand] : BRAND_LOGOS.deepseek;
  }

  function brandLogoMarkup() {
    return `<img class="brand-logo-image" src="${brandLogo()}" alt="" width="24" height="24">`;
  }
  const SCENARIO_ICONS = [
    '<path d="m13 2-8 12h6l-1 8 8-12h-6z"/>',
    '<path d="M4 4v16h16M8 16v-4m5 4V8m5 8V5"/>',
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    '<path d="M5 3h11l3 3v15H5zM8 9h8m-8 4h8m-8 4h5"/>'
  ];

  // ==================== Persistent State ====================
  const STORAGE_KEY = "deepidle_state_v2";
  const engine = window.Supervisor;
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem("deepidle_state_v1") || "{}") || {}; }
    catch { return {}; }
  })();

  const state = {
    brand: saved.brand || "deepseek",
    theme: saved.theme || "light",
    lang: saved.lang || "zh",
    selectedModels: Object.assign({
      deepseek: "deepseek-r1",
      gpt: "gpt-5.2-pro",
      claude: "claude-opus-4.5"
    }, saved.selectedModels || {}),
    computeCredits: saved.computeCredits || 0,
    upgrades: { ...saved.upgrades },
    unlockStage: saved.unlockStage || 0,
    supervisorRank: saved.supervisorRank || 1,
    distillPoints: saved.distillPoints || 0,
    audio: saved.audio === true,
    speed: 1,
    modes: { deepthink: true, search: true, agents: true },
    hudOpen: false,
    sidebarCollapsed: false,
    brandsVisited: new Set(saved.brandsVisited || [saved.brand || "deepseek"]),
    achievements: new Set(saved.achievements || []),
    totalTokens: saved.totalTokens || 0,
    completedRounds: saved.completedRounds || 0,
    archive: Array.isArray(saved.archive) ? saved.archive : [],
    historyOverrides: Object.assign(Object.create(null), saved.historyOverrides),
    conversations: [],
    activeConvId: null,
    sim: null,
    lastEscTime: 0
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...saved,
        schemaVersion: 2,
        computeCredits: state.computeCredits,
        upgrades: state.upgrades,
        unlockStage: state.unlockStage,
        supervisorRank: state.supervisorRank,
        distillPoints: state.distillPoints,
        audio: state.audio,
        brand: state.brand,
        theme: state.theme,
        lang: state.lang,
        selectedModels: state.selectedModels,
        brandsVisited: Array.from(state.brandsVisited),
        achievements: Array.from(state.achievements),
        totalTokens: state.totalTokens,
        completedRounds: state.completedRounds,
        archive: state.archive,
        historyOverrides: state.historyOverrides
      }));
    } catch {}
  }

  // ==================== DOM Refs ====================
  const el = {
    html: document.documentElement,
    body: document.body,
    landingView: document.getElementById("landing-view"),
    workspaceView: document.getElementById("workspace-view"),
    landingInput: document.getElementById("landing-input"),
    landingSend: document.getElementById("landing-send"),
    landingHero: document.getElementById("landing-hero"),
    landingDescription: document.getElementById("landing-description"),
    announcementText: document.getElementById("announcement-text"),
    quickPrompts: document.getElementById("quick-prompts"),
    sidebar: document.getElementById("sidebar"),
    historyList: document.getElementById("history-list"),
    btnCollapseSidebar: document.getElementById("btn-collapse-sidebar"),
    btnExpandSidebar: document.getElementById("btn-expand-sidebar"),
    btnNewChat: document.getElementById("btn-new-chat"),
    activeChatTitle: document.getElementById("active-chat-title"),
    liveStatusPill: document.getElementById("live-status-pill"),
    liveStatusText: document.getElementById("live-status-text"),
    chatStream: document.getElementById("chat-stream"),
    wsInput: document.getElementById("ws-input"),
    wsSend: document.getElementById("ws-send"),
    runningBanner: document.getElementById("running-banner"),
    runningBannerText: document.getElementById("running-banner-text"),
    btnAbortSim: document.getElementById("btn-abort-sim"),
    hudPanel: document.getElementById("hud-panel"),
    btnToggleHud: document.getElementById("btn-toggle-hud"),
    btnCloseHud: document.getElementById("btn-close-hud"),
    btnOpenHudProfile: document.getElementById("btn-open-hud-profile"),
    hudActiveAgent: document.getElementById("hud-active-agent"),
    hudPercent: document.getElementById("hud-percent"),
    hudProgressFill: document.getElementById("hud-progress-fill"),
    hudElapsed: document.getElementById("hud-elapsed"),
    hudRemaining: document.getElementById("hud-remaining"),
    hudTokens: document.getElementById("hud-tokens"),
    hudTps: document.getElementById("hud-tps"),
    hudAchCount: document.getElementById("hud-ach-count"),
    statRounds: document.getElementById("stat-rounds"),
    statTotalTokens: document.getElementById("stat-total-tokens"),
    sidebarTokenMini: document.getElementById("sidebar-token-mini"),
    achievementsList: document.getElementById("achievements-list"),
    toastContainer: document.getElementById("toast-container")
  };

  // ==================== Helpers ====================
  const t = () => window.I18N[state.lang];

  function availableModels(brand) {
    const list = window.MODEL_CATALOG[brand] || [];
    if (!(state.supervisorRank >= 2 || previewRoutes) || !list.length) return list;
    const base = list[0];
    const tier = window.I18N.en.supervisor.advanced;
    return [...list, {
      ...base, id: brand + "-extended", name: base.name + " · " + tier,
      tagEn: tier, tagZh: window.I18N.zh.supervisor.advanced,
      descEn: window.I18N.en.supervisor.depth, descZh: window.I18N.zh.supervisor.depth,
      extended: true, tps: base.tps.map(value => Math.round(value * 0.93))
    }];
  }

  function getActiveModel(brand = state.brand) {
    const list = availableModels(brand);
    const chosenId = state.selectedModels[brand];
    return list.find(m => m.id === chosenId) || list[0] || {
      id: "default", name: "DeepSeek-R1", short: "R1",
      tagZh: "深度推理", tagEn: "Reasoning", descZh: "", descEn: "",
      thinkVerbZh: "正在深度思考", thinkVerbEn: "Deep Thinking",
      doneVerbZh: "已完成深度思考", doneVerbEn: "Thought for", tps: [45, 70]
    };
  }

  function closeModelPickers() {
    document.querySelectorAll(".model-picker.open").forEach(p => {
      p.classList.remove("open");
      p.querySelector("[data-model-trigger]")?.setAttribute("aria-expanded", "false");
    });
  }

  function renderModelPickers() {
    const isEn = state.lang === "en";
    const list = availableModels(state.brand);
    const active = getActiveModel();

    document.querySelectorAll("[data-selected-model-label]").forEach(n => {
      n.textContent = active.name;
    });
    document.querySelectorAll("[data-brand-badge]").forEach(n => {
      n.textContent = active.short;
    });

    document.querySelectorAll("[data-model-menu]").forEach(menu => {
      menu.innerHTML = `<div class="model-menu-head">${t().modelMenuTitle}</div>`;
      list.forEach(m => {
        const isSel = m.id === active.id;
        const opt = document.createElement("button");
        opt.type = "button";
        opt.className = `model-option${isSel ? " selected" : ""}`;
        opt.setAttribute("role", "option");
        opt.setAttribute("aria-selected", String(isSel));
        opt.innerHTML = `
          <div class="model-option-top">
            <span class="model-option-name-wrap">
              <span class="model-option-name">${m.name}</span>
              <span class="model-option-tag">${isEn ? m.tagEn : m.tagZh}</span>
            </span>
            ${isSel ? '<span class="model-option-check">✓</span>' : ''}
          </div>
          <span class="model-option-desc">${isEn ? m.descEn : m.descZh}</span>
        `;
        opt.addEventListener("click", e => {
          e.stopPropagation();
          state.selectedModels[state.brand] = m.id;
          persist();
          renderModelPickers();
          closeModelPickers();
          showToast(`${t().toastModel}${m.name}`);
        });
        menu.appendChild(opt);
      });
    });
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function fmtNum(n) {
    return Math.floor(n).toLocaleString();
  }

  function showToast(msg) {
    const div = document.createElement("div");
    div.className = "toast";
    div.textContent = msg;
    el.toastContainer.appendChild(div);
    setTimeout(() => {
      div.style.opacity = "0";
      div.style.transform = "translateY(8px)";
      div.style.transition = "all 0.25s ease";
      setTimeout(() => div.remove(), 260);
    }, 3200);
  }

  let soundContext;
  function playGentleChime(notes = [523.25, 659.25, 783.99]) {
    try {
      const ctx = soundContext ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.06, now + i * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.6);
      });
    } catch {}
  }

  function unlockAchievement(id) {
    if (state.achievements.has(id)) return;
    state.achievements.add(id);
    persist();
    const meta = t().achievements.find(a => a.id === id);
    if (meta) {
      showToast(`${meta.icon} ${meta.name} — ${meta.desc}`);
    }
    renderAchievements();
  }

  // ==================== Theme / Brand / i18n Rendering ====================
  function applyVisualSettings() {
    const dict = t();
    const brandMeta = dict.brands[state.brand] || dict.brands.deepseek;
    el.html.setAttribute("data-brand", state.brand);
    el.html.setAttribute("data-theme", state.theme);
    el.html.setAttribute("lang", state.lang === "zh" ? "zh-CN" : "en");
    document.title = brandMeta.title;

    document.querySelectorAll("[data-brand-icon], .ai-avatar").forEach(node => {
      const image = node.querySelector(".brand-logo-image");
      if (image) image.setAttribute("src", brandLogo());
      else node.innerHTML = brandLogoMarkup();
    });
    document.querySelectorAll("[data-brand-name]").forEach(n => { n.textContent = brandMeta.name; });
    document.querySelectorAll("[data-brand-badge]").forEach(n => { n.textContent = brandMeta.modelBadge; });
    document.getElementById("brand-favicon").setAttribute("href", brandLogo());

    // Segmented brand buttons
    document.querySelectorAll("[data-set-brand]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.setBrand === state.brand);
      btn.setAttribute("aria-pressed", btn.dataset.setBrand === state.brand);
    });

    // Theme icon
    document.querySelectorAll(".theme-icon").forEach(n => {
      n.textContent = state.theme === "dark" ? "☀️" : "🌙";
    });

    // Static i18n nodes
    document.querySelectorAll("[data-i18n]").forEach(node => {
      const key = node.dataset.i18n;
      if (dict[key]) node.textContent = dict[key];
    });

    // Dynamic brand hero, announcement & placeholders
    el.landingHero.textContent = brandMeta.hero;
    if (el.landingDescription) el.landingDescription.textContent = brandMeta.description;
    if (el.announcementText) el.announcementText.textContent = brandMeta.announcement;
    el.wsInput.setAttribute("aria-label", dict.taskLabel);
    el.landingInput.placeholder = dict.landingPlaceholder;
    setComposerLocked(Boolean(state.sim?.running));
    renderSupervisor();

    renderModelPickers();
    renderQuickPrompts();
    renderHistoryList();
    renderAchievements();
    updateStatsUI();
  }

  function renderQuickPrompts() {
    const dict = t();
    el.quickPrompts.innerHTML = "";
    dict.quickPrompts.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.className = "quick-chip";
      btn.innerHTML = `<span class="quick-chip-icon"><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SCENARIO_ICONS[index]}</svg></span><span>${item.label}</span>`;
      btn.addEventListener("click", () => {
        el.landingInput.value = item.prompt;
        startFromLanding();
      });
      el.quickPrompts.appendChild(btn);
    });
  }

  function renderAchievements() {
    const list = t().achievements;
    el.hudAchCount.textContent = `${state.achievements.size}/${list.length}`;
    el.achievementsList.innerHTML = "";
    list.forEach(a => {
      const unlocked = state.achievements.has(a.id);
      const item = document.createElement("div");
      item.className = `ach-item ${unlocked ? "unlocked" : ""}`;
      item.innerHTML = `<span style="font-size:16px">${a.icon}</span><div><strong>${a.name}</strong><span>${a.desc}</span></div>`;
      el.achievementsList.appendChild(item);
    });
  }

  function updateStatsUI() {
    el.statRounds.textContent = state.completedRounds;
    el.statTotalTokens.textContent = fmtNum(state.totalTokens);
    el.sidebarTokenMini.textContent = `${fmtNum(state.totalTokens)} Tokens`;
  }

  // ==================== History Management ====================
  const historyMenu = document.getElementById("history-menu");
  const historyDialog = document.getElementById("history-dialog");
  const historyInput = document.getElementById("history-title-input");
  let historyTarget = null;
  let historyEdit = null;

  function applyHistoryOverride(conv) {
    const override = state.historyOverrides[conv.id];
    if (override?.title) conv.title = override.title;
    return conv;
  }

  function initPresetHistory() {
    const presets = window.SCENARIOS.getPresetHistory(state.lang);
    return presets.filter(p => !state.historyOverrides[p.id]?.deleted).map(p =>
      applyHistoryOverride({ ...p, group: "examples", isPreset: true, turns: [{ prompt: p.prompt, thinking: p.thinking, reportHtml: p.reportHtml, done: true }] }));
  }

  function restoreHistory() {
    return state.archive.map(conv => applyHistoryOverride({
      ...conv,
      group: new Date(conv.updatedAt).toDateString() === new Date().toDateString() ? "today" : "archive",
      turns: conv.turns.map(turn => ({
        ...turn,
        reportHtml: buildReport(window.SCENARIOS.buildScenario(turn.prompt, turn.lang, turn.planId), turn)
      }))
    }));
  }

  function archiveConversation(conv) {
    const entry = {
      id: conv.id,
      title: conv.title,
      updatedAt: Date.now(),
      turns: conv.turns.filter(turn => turn.done).map(({prompt, thinking, durationLabel, lang, deepthink, approvalChoice, planId, modelName, supervisor}) => ({
        prompt, thinking, durationLabel, lang, deepthink, approvalChoice, planId, modelName, supervisor, done: true
      }))
    };
    const updated = [entry, ...state.archive.filter(item => item.id !== conv.id)];
    let unpinnedCount = 0;
    state.archive = updated.filter(item => state.historyOverrides[item.id]?.pinnedAt || ++unpinnedCount <= 30);
  }

  function historyGroups() {
    const dict = t();
    const pinnedAt = conv => state.historyOverrides[conv.id]?.pinnedAt || 0;
    const pinned = state.conversations.filter(pinnedAt).sort((a, b) => pinnedAt(b) - pinnedAt(a));
    const unpinned = state.conversations.filter(conv => !pinnedAt(conv));
    return [
      { label: dict.historyPinned, items: pinned },
      { label: dict.historyToday, items: unpinned.filter(conv => conv.group === "today") },
      { label: dict.historyLabel, items: unpinned.filter(conv => conv.group === "archive") },
      { label: dict.historyExamples, items: unpinned.filter(conv => conv.group === "examples") }
    ].filter(group => group.items.length);
  }

  function renderHistoryList() {
    if (historyMenu.matches(":popover-open")) historyMenu.hidePopover();
    historyMenu.setAttribute("aria-label", t().historyActions);
    el.historyList.innerHTML = "";
    historyGroups().forEach(({label, items}) => {
      const lbl = document.createElement("div");
      lbl.className = "history-group-label";
      lbl.textContent = label;
      el.historyList.appendChild(lbl);

      items.forEach(conv => {
        const row = document.createElement("div");
        row.className = "history-row";
        const btn = document.createElement("button");
        btn.className = `history-item ${conv.id === state.activeConvId ? "active" : ""}`;
        const isRunningThis = state.sim && state.sim.running && state.sim.convId === conv.id;
        btn.innerHTML = `${isRunningThis ? '<span class="history-running-dot"></span>' : ''}<span class="history-item-title">${escapeHtml(conv.title)}</span>`;
        btn.addEventListener("click", () => {
          selectConversation(conv.id);
          if (matchMedia("(max-width: 900px)").matches) setSidebarCollapsed(true);
        });
        const more = document.createElement("button");
        more.type = "button";
        more.className = "history-more";
        more.dataset.historyId = conv.id;
        more.textContent = "⋯";
        more.setAttribute("aria-label", `${t().historyActions} · ${conv.title}`);
        more.setAttribute("aria-controls", historyMenu.id);
        more.setAttribute("aria-expanded", "false");
        more.addEventListener("click", () => toggleHistoryMenu(conv, more));
        row.append(btn, more);
        el.historyList.appendChild(row);
      });
    });
  }

  function toggleHistoryMenu(conv, trigger) {
    const wasOpen = historyMenu.matches(":popover-open");
    const sameTrigger = historyTarget?.trigger === trigger;
    if (wasOpen) historyMenu.hidePopover();
    if (wasOpen && sameTrigger) return;
    historyTarget = { conv, trigger };
    document.getElementById("history-pin-label").textContent =
      state.historyOverrides[conv.id]?.pinnedAt ? t().historyUnpin : t().historyPin;
    historyMenu.showPopover();
    const anchor = trigger.getBoundingClientRect();
    const height = historyMenu.offsetHeight;
    const width = historyMenu.offsetWidth;
    historyMenu.style.left = `${Math.max(8, Math.min(anchor.left, innerWidth - width - 8))}px`;
    historyMenu.style.top = `${Math.max(8, anchor.bottom + height + 4 <= innerHeight ? anchor.bottom + 4 : anchor.top - height - 4)}px`;
    trigger.setAttribute("aria-expanded", "true");
    historyMenu.querySelector("button").focus();
  }

  function focusHistoryAction(id) {
    const trigger = [...el.historyList.querySelectorAll(".history-more")].find(btn => btn.dataset.historyId === id);
    (trigger || el.btnNewChat).focus({ preventScroll: true });
  }

  function selectAvailableConversation() {
    const first = historyGroups()[0]?.items[0];
    if (first) {
      selectConversation(first.id);
    } else {
      state.activeConvId = null;
      el.activeChatTitle.textContent = t().historyEmptyTitle;
      el.chatStream.replaceChildren();
      renderHistoryList();
    }
  }

  function deleteHistoryConversation(conv) {
    const sim = state.sim;
    if (sim?.convId === conv.id) {
      clearInterval(sim.timer);
      sim.trace.flush();
      state.sim = null;
      setComposerLocked(false);
      setTopologyActive(null);
      el.liveStatusPill.classList.remove("running");
      el.liveStatusText.textContent = t().statusReady;
      el.hudPercent.textContent = "0%";
      el.hudProgressFill.style.width = "0%";
      el.hudElapsed.textContent = "00:00";
      el.hudRemaining.textContent = "--:--";
      el.hudTokens.textContent = "0";
      el.hudTps.textContent = "0 t/s";
    }
    state.conversations = state.conversations.filter(item => item.id !== conv.id);
    state.archive = state.archive.filter(item => item.id !== conv.id);
    if (conv.isPreset) state.historyOverrides[conv.id] = { deleted: true };
    else delete state.historyOverrides[conv.id];
    persist();
    if (state.activeConvId === conv.id) selectAvailableConversation();
    else renderHistoryList();
  }

  function bindHistoryActions() {
    historyMenu.addEventListener("beforetoggle", event => {
      if (event.newState !== "closed") return;
      historyTarget?.trigger.setAttribute("aria-expanded", "false");
      historyTarget = null;
    });
    historyMenu.addEventListener("click", event => {
      const action = event.target.closest("[data-history-action]")?.dataset.historyAction;
      if (!action || !historyTarget) return;
      const { conv } = historyTarget;
      historyMenu.hidePopover();
      if (action === "pin") {
        const override = state.historyOverrides[conv.id] ||= {};
        override.pinnedAt = override.pinnedAt ? 0 : Date.now();
        persist();
        renderHistoryList();
        focusHistoryAction(conv.id);
        return;
      }

      historyEdit = { action, conv };
      const rename = action === "rename";
      const dict = t();
      document.getElementById("history-dialog-title").textContent = rename ? dict.historyRename : dict.historyDeleteTitle;
      const description = document.getElementById("history-dialog-description");
      description.hidden = rename;
      description.textContent = state.sim?.running && state.sim.convId === conv.id ? dict.historyDeleteRunning : dict.historyDeleteMessage;
      historyInput.hidden = !rename;
      historyInput.required = rename;
      historyInput.setAttribute("aria-label", dict.historyTitle);
      historyInput.value = rename ? conv.title : "";
      historyInput.setCustomValidity("");
      const submit = document.getElementById("history-dialog-submit");
      submit.textContent = rename ? dict.historySave : dict.historyDelete;
      submit.classList.toggle("history-danger", !rename);
      historyDialog.showModal();
      if (rename) historyInput.select();
      else document.getElementById("history-dialog-cancel").focus();
    });
    document.getElementById("history-dialog-cancel").addEventListener("click", () => historyDialog.close());
    historyDialog.addEventListener("close", () => {
      if (historyEdit) focusHistoryAction(historyEdit.conv.id);
      historyEdit = null;
    });
    historyInput.addEventListener("input", () => historyInput.setCustomValidity(""));
    document.getElementById("history-dialog-form").addEventListener("submit", event => {
      event.preventDefault();
      if (!historyEdit) return;
      const { action, conv } = historyEdit;
      if (action === "delete") {
        deleteHistoryConversation(conv);
      } else {
        const title = historyInput.value.trim();
        if (!title) {
          historyInput.setCustomValidity(t().historyTitle);
          historyInput.reportValidity();
          return;
        }
        (state.historyOverrides[conv.id] ||= {}).title = title;
        conv.title = title;
        const archived = state.archive.find(item => item.id === conv.id);
        if (archived) archived.title = title;
        if (state.activeConvId === conv.id) el.activeChatTitle.textContent = title;
        persist();
        renderHistoryList();
      }
      historyDialog.close();
    });
    historyMenu.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      const options = [...historyMenu.querySelectorAll("button")];
      const index = options.indexOf(document.activeElement);
      const offset = event.key === "ArrowDown" ? 1 : -1;
      options[(index + offset + options.length) % options.length].focus();
      event.preventDefault();
    });
    window.addEventListener("resize", () => historyMenu.hidePopover());
    el.historyList.addEventListener("scroll", () => historyMenu.hidePopover(), { passive: true });
  }

  function escapeHtml(str) {
    return (str || "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function buildReport(scenario, turn) {
    const choice = turn.approvalChoice;
    const report = scenario.renderReport?.(choice) || scenario.reportHtml;
    if (turn.supervisor) {
      const dict = window.I18N[turn.lang].supervisor;
      const { quality, decisions, notes, interventions, elapsed } = turn.supervisor;
      const log = [...decisions, ...notes];
      return report + `<h3>${dict.delivery}</h3><p>${dict.quality} · ${quality}/100 · ${fmtTime(elapsed)} · ${dict.steer} ${interventions}</p><p>${quality >= 85 ? dict.depth : dict.standard}</p>`
        + (log.length ? `<h3>${dict.audit}</h3><ul>${log.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "");
    }
    if (!choice || !scenario.approval) return report;
    const label = turn.lang === "en" ? "Approved option" : "审批选择";
    const option = choice === "B" ? scenario.approval.optB : scenario.approval.optA;
    return `<p class="report-decision"><strong>${label}</strong> · ${escapeHtml(option)}</p>${report}`;
  }

  function selectConversation(convId) {
    const conv = state.conversations.find(c => c.id === convId);
    if (!conv) return;
    state.activeConvId = conv.id;
    el.activeChatTitle.textContent = conv.title;
    renderHistoryList();

    // If this conversation is the live running one, re-attach live DOM
    if (state.sim && state.sim.convId === conv.id && state.sim.liveNode) {
      el.chatStream.innerHTML = "";
      conv.turns.slice(0, -1).forEach(turn => el.chatStream.appendChild(renderStaticTurn(turn)));
      el.chatStream.appendChild(state.sim.liveNode);
    } else {
      el.chatStream.innerHTML = "";
      conv.turns.forEach(turn => el.chatStream.appendChild(renderStaticTurn(turn)));
    }
    el.chatStream.scrollTop = el.chatStream.scrollHeight;
  }

  function renderStaticTurn(turn) {
    const wrap = document.createElement("div");
    wrap.className = "chat-turn";
    wrap.innerHTML = `
      <div class="msg-user">${escapeHtml(turn.prompt)}</div>
      <div class="msg-ai-wrap">
        <div class="ai-avatar">${brandLogoMarkup()}</div>
        <div class="ai-body">
          <div class="thinking-box collapsed${turn.deepthink === false ? " hidden" : ""}">
            <button class="thinking-header">
              <span class="thinking-header-left">
                <span>✦</span>
                ${turn.modelName ? `<span class="thinking-model-pill">${escapeHtml(turn.modelName)}</span>` : ""}
                <span>${t().thinkingDone} ${turn.durationLabel || "34:18"}</span>
              </span>
              <span>▾</span>
            </button>
            <div class="thinking-content">${escapeHtml(turn.thinking || "")}</div>
          </div>
          <div class="final-report">${turn.reportHtml || ""}</div>
          <div class="msg-actions">
            <button class="msg-action-btn" data-copy-report>${t().copyBtn}</button>
            ${turn.modelName ? `<span class="report-model-meta">${escapeHtml(turn.modelName)} · ${turn.durationLabel || "34:18"}</span>` : ""}
          </div>
        </div>
      </div>
    `;
    const thBtn = wrap.querySelector(".thinking-header");
    thBtn.addEventListener("click", () => thBtn.parentElement.classList.toggle("collapsed"));
    const cpBtn = wrap.querySelector("[data-copy-report]");
    if (cpBtn) {
      cpBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(wrap.querySelector(".final-report").innerText);
        showToast(t().toastCopied);
      });
    }
    return wrap;
  }

  // ==================== View Transitions ====================
  function enterWorkspace() {
    el.landingView.inert = true;
    el.workspaceView.inert = false;
    el.landingView.classList.remove("active");
    el.workspaceView.classList.add("active");
    el.body.classList.add("in-workspace");
  }

  function goToLanding() {
    if (state.sim?.running) {
      showToast(state.lang === "zh" ? "当前推演运行中，可在运行面板加速或提前结束" : "Simulation running. Speed it up in the run panel or finish early.");
      return;
    }
    el.workspaceView.inert = true;
    el.landingView.inert = false;
    el.workspaceView.classList.remove("active");
    el.landingView.classList.add("active");
    el.body.classList.remove("in-workspace");
    setTimeout(() => el.landingInput.focus(), 120);
  }

  // ==================== Topology Graph Highlighting ====================
  function setTopologyActive(agentId) {
    const ids = ["researcher", "architect", "coder", "reviewer"];
    ids.forEach(id => {
      document.getElementById(`node-${id}`)?.classList.toggle("active", id === agentId);
      document.getElementById(`edge-${id}`)?.classList.toggle("active", id === agentId);
    });
    el.hudActiveAgent.textContent = agentId ? `@${agentId}` : "Idle";
  }

  // ==================== 30-45 Minute Simulation Engine ====================
  function startFromLanding() {
    const prompt = el.landingInput.value.trim();
    if (!prompt) {
      el.landingInput.focus();
      showToast(t().trace.required);
      return;
    }
    el.landingInput.value = "";
    enterWorkspace();
    createAndRunConversation(prompt);
    el.btnToggleHud.focus({ preventScroll: true });
  }

  function setSidebarCollapsed(collapsed) {
    if (collapsed && historyMenu.matches(":popover-open")) historyMenu.hidePopover();
    el.sidebar.classList.toggle("collapsed", collapsed);
    el.sidebar.inert = collapsed;
    el.btnExpandSidebar.classList.toggle("hidden", !collapsed);
  }

  function createAndRunConversation(prompt) {
    if (state.sim && state.sim.running) return;
    const conv = {
      id: "conv-" + Date.now(),
      group: "today",
      title: prompt.slice(0, 22) + (prompt.length > 22 ? "…" : ""),
      turns: []
    };
    state.conversations.unshift(conv);
    state.activeConvId = conv.id;
    el.activeChatTitle.textContent = conv.title;
    el.chatStream.innerHTML = "";
    renderHistoryList();
    launchSimulationTurn(conv, prompt);
  }

  function continueConversation(prompt) {
    if (state.sim && state.sim.running) return;
    let conv = state.conversations.find(c => c.id === state.activeConvId);
    if (!conv || conv.isPreset) {
      createAndRunConversation(prompt);
      return;
    }
    launchSimulationTurn(conv, prompt);
  }

  // The transcript is committed immediately. Animation never gates the simulation.
  function createTrace(sim) {
    const box = sim.liveNode.querySelector("[data-thinking-box]");
    const log = sim.thinkContentEl;
    const phase = box.querySelector(".trace-phase");
    const rate = box.querySelector(".trace-rate");
    const bars = Array.from(box.querySelectorAll(".trace-meter i"));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const copy = window.I18N[sim.turnRecord.lang].trace;
    const steps = sim.scenario.thinkingSteps;
    const agenda = steps.map((line, i) => [i * .89 / steps.length, line]);
    const ap = sim.scenario.approval;
    if (ap) {
      const early = Math.max(.004, Math.min(.055, 6 * state.speed / sim.targetSec));
      agenda.push([early, copy.question + ap.desc]);
      if (!steps.some(line => line.includes(ap.optA) && line.includes(ap.optB))) {
        agenda.push([.28, copy.compare(ap.optA, ap.optB)]);
      }
    }
    const constraints = sim.turnRecord.prompt.match(/(?:\d+(?:\.\d+)?\s*(?:万\s*)?(?:k?\s*QPS|ms|GB|TB|KB|秒|小时|天|周|%|倍)|\bQ[1-4]\b|\bP9[59]\b)/gi);
    if (constraints) agenda.push([.023, copy.constraints + [...new Set(constraints)].slice(0, 5).join(" · ")]);
    if (sim.modes.agents) {
      sim.agentStates.forEach((agent, i) => {
        if (i === 0 && !sim.modes.search) return;
        agenda.push([[.058, .24, .45, .78][i], copy.route(agent.tag, agent.title)]);
      });
    }
    agenda.push([.945, copy.wrap]);
    agenda.sort((a, b) => a[0] - b[0]);
    let cursor = 0, frame, current, follow = true;
    log.addEventListener("scroll", () => {
      follow = log.scrollHeight - log.scrollTop - log.clientHeight < 26;
    });
    function flush() {
      if (!current) return;
      cancelAnimationFrame(frame);
      current.el.textContent = current.line;
      current.el.classList.remove("tracing");
      current = null;
      if (follow) log.scrollTop = log.scrollHeight;
    }
    function append(line, event = false) {
      flush();
      sim.turnRecord.thinking += "\n\n" + (event ? "↳ " : "• ") + line;
      if (!sim.modes.deepthink) return;
      const entry = document.createElement("div");
      entry.className = "trace-line tracing" + (event ? " trace-event" : "");
      log.append(entry);
      current = { el: entry, line };
      if (reduce.matches || !sim.running || document.hidden || !log.offsetHeight) return flush();
      const chars = Array.from(line);
      const start = performance.now();
      const duration = Math.min(6200, Math.max(750, chars.length * (sim.turnRecord.lang === "en" ? 32 : 77)))
        / (state.speed === 120 ? 3.5 : state.speed === 30 ? 2 : 1);
      let count = 0;
      function type(now) {
        const next = Math.ceil(chars.length * Math.max(0, now - start) / duration);
        if (next >= chars.length || !sim.running || !entry.isConnected) return flush();
        if (next !== count) {
          entry.textContent = chars.slice(0, next).join("");
          count = next;
          if (follow) log.scrollTop = log.scrollHeight;
        }
        frame = requestAnimationFrame(type);
      }
      frame = requestAnimationFrame(type);
    }
    function advance(pct, tps) {
      while (cursor < agenda.length && pct >= agenda[cursor][0]) append(agenda[cursor++][1]);
      if (!sim.modes.deepthink) return;
      const index = Math.min(bars.length - 1, Math.floor(pct * bars.length));
      const dict = t().trace;
      phase.textContent = sim.running ? dict.phases[index] : dict.done;
      rate.textContent = Math.floor(pct * 100) + "% · " + fmtNum(sim.runTokens) + " tokens" + (tps ? " · " + tps + " t/s" : "");
      bars.forEach((bar, i) => bar.style.setProperty("--filled", Math.min(100, Math.max(0, (pct * bars.length - i) * 100)) + "%"));
      if (!sim.running) {
        flush();
        box.classList.add("trace-done");
      }
    }
    return { advance, event: line => append(line, true), flush };
  }

  function launchSimulationTurn(conv, prompt) {
    unlockAchievement("first_run");

    // Random 30 to 45 minutes (1800 to 2700 seconds)
    const targetSec = Math.floor((30 + Math.random() * 15) * 60);
    const planId = window.SCENARIOS.pickPlan(prompt);
    const scenario = window.SCENARIOS.buildScenario(prompt, state.lang, planId);
    const activeModel = getActiveModel();
    const thinkVerb = state.lang === "en" ? activeModel.thinkVerbEn : activeModel.thinkVerbZh;
    const initHeader = state.lang === "en"
      ? `[Model: ${activeModel.name} | Mode: ${activeModel.tagEn} | Sub-Agents: ${state.modes.agents ? "ON" : "OFF"}]`
      : `[模型引擎：${activeModel.name} | 模式：${activeModel.tagZh} | 多子代理：${state.modes.agents ? "已启用" : "已关闭"}]`;

    // Create live turn DOM
    const turnNode = document.createElement("div");
    turnNode.className = "chat-turn";
    turnNode.innerHTML = `
      <div class="msg-user">${escapeHtml(prompt)}</div>
      <div class="msg-ai-wrap">
        <div class="ai-avatar">${brandLogoMarkup()}</div>
        <div class="ai-body">
          <div class="thinking-box${state.modes.deepthink ? "" : " hidden"}" data-thinking-box>
            <button class="thinking-header" aria-expanded="true">
              <span class="thinking-header-left">
                <span>✦</span>
                <span class="thinking-model-pill">${escapeHtml(activeModel.name)}</span>
                <span class="thinking-shimmer" data-thinking-label>${thinkVerb} (00:00)</span>
              </span>
              <span>▾</span>
            </button>
            <div class="trace-head">
              <div class="trace-caption"><span class="trace-scope" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><strong class="trace-phase"></strong><span class="trace-rate"></span></div>
              <div class="trace-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
            </div>
            <div class="thinking-content trace-log" data-thinking-content></div>
          </div>
          <div class="agents-container" data-agents-container style="display:flex;flex-direction:column;gap:10px;"></div>
          <div data-approval-slot></div>
          <div class="final-report hidden" data-final-report></div>
          <div class="msg-actions hidden" data-msg-actions>
            <button class="msg-action-btn" data-copy-live>${t().copyBtn}</button>
            <span class="report-model-meta" data-report-model-meta></span>
          </div>
        </div>
      </div>
    `;

    const thinkBox = turnNode.querySelector("[data-thinking-box]");
    turnNode.querySelector(".thinking-header").addEventListener("click", event => {
      event.currentTarget.setAttribute("aria-expanded", !thinkBox.classList.toggle("collapsed"));
    });

    el.chatStream.appendChild(turnNode);
    el.chatStream.scrollTop = el.chatStream.scrollHeight;

    const turnRecord = { prompt, thinking: initHeader, reportHtml: scenario.reportHtml, durationLabel: fmtTime(targetSec), lang: state.lang, deepthink: state.modes.deepthink, modelName: activeModel.name, planId, done: false };
    conv.turns.push(turnRecord);

    // Switch composer after the runtime exists.
    el.liveStatusPill.classList.add("running");

    const sim = {
      running: true,
      transcript: t().supervisor,
      convId: conv.id,
      turnRecord,
      scenario,
      model: activeModel,
      targetSec,
      ...engine.create(state, targetSec),
      runTokens: 0,
      agentStates: scenario.agents.map(a => ({ ...a, initialLogs: a.logs.length, started: false, completed: false, logIdx: 0, cardEl: null, fillEl: null, logsEl: null, statusEl: null })),
      modes: { ...state.modes },
      approvalChoice: null,
      liveNode: turnNode,
      thinkLabelEl: turnNode.querySelector("[data-thinking-label]"),
      thinkContentEl: turnNode.querySelector("[data-thinking-content]"),
      agentsContainer: turnNode.querySelector("[data-agents-container]"),
      approvalSlot: turnNode.querySelector("[data-approval-slot]"),
      finalReportEl: turnNode.querySelector("[data-final-report]"),
      msgActionsEl: turnNode.querySelector("[data-msg-actions]"),
      timer: null,
      lastTickMs: performance.now()
    };

    state.sim = sim;
    sim.trace = createTrace(sim);
    if (activeModel.extended) engine.apply(sim, { quality: 8, context: 8 });
    setComposerLocked(true);
    renderSupervisor();
    renderHistoryList();

    tickSimulation();
    sim.timer = setInterval(() => tickSimulation(), 250);
  }

  const byId = id => document.getElementById(id);
  const labels = () => t().supervisor;
  let selectedNode = null;
  let previewRoutes = false;
  let lastSettlement = null;
  let supervisorSignature = "";

  function signal(type, node, extra = {}) {
    document.dispatchEvent(new CustomEvent("deepidle:" + type, { detail: { node, ...extra } }));
  }

  function setComposerLocked(running) {
    el.wsInput.placeholder = running ? labels().steerHint : t().wsPlaceholder;
    el.runningBanner.classList.toggle("hidden", !running);
    const controls = byId("steer-controls");
    controls.hidden = !running || !state.hudOpen;
    if (!running) return;
    controls.replaceChildren(...["latency", "compress", "validate"].map(intent =>
      supervisorButton(labels()[intent], () => steer(labels()[intent], intent))));
  }

  function supervisorButton(label, action, disabled = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "approval-btn";
    button.textContent = label;
    button.disabled = disabled;
    button.onclick = action;
    return button;
  }

  function logAgent(sim, message, agentId) {
    const agent = sim.agentStates.find(item => item.id === agentId)
      || sim.agentStates.find(item => item.started && !item.completed)
      || sim.agentStates[sim.modes.search ? 0 : 1];
    sim.trace.event((sim.modes.agents && agent ? agent.tag + "  " : "") + message);
    if (agent?.logsEl) {
      const line = document.createElement("div");
      line.textContent = message;
      agent.logsEl.appendChild(line);
    } else if (agent) agent.logs.push(message);
    return agent?.id;
  }

  function steer(note, intent) {
    const sim = state.sim;
    if (!sim?.running || !note) return;
    note = note.slice(0, 800);
    const kind = intent || (/压缩|缩短|context|compact|compress/i.test(note) ? "compress"
      : /延迟|加速|fast|latency|speed/i.test(note) ? "latency" : "validate");
    engine.apply(sim, {
      compress: { context: -22, drift: -3, tempo: .025 },
      latency: { tempo: .085, quality: -2, drift: 7 },
      validate: { drift: -14, quality: 4, tempo: -.05 }
    }[kind]);
    sim.interventions++;
    sim.notes.push(intent ? sim.transcript[intent] : note);
    const card = document.createElement("div");
    card.className = "supervisor-note";
    card.textContent = `${labels().steer} · ${note}`;
    sim.approvalSlot.append(card);
    signal("action", logAgent(sim, `✓ ${sim.transcript.applied} · ${sim.transcript[kind]}`));
    feedback();
  }

  function feedback() {
    if (state.audio) playGentleChime();
  }
  document.addEventListener("deepidle:tone", ({detail}) => {
    if (state.audio) playGentleChime([[392, 493.88, 587.33, 783.99][detail.index]]);
  });

  function setBurst(enabled) {
    const sim = state.sim;
    if (!sim?.running) return;
    sim.activeMode = enabled ? "overclock" : "cruise";
    signal("overclock", null, { enabled });
    renderSupervisor();
  }

  function nodeCommand(id, action) {
    const sim = state.sim;
    const node = sim?.nodeStates[id];
    if (!sim?.running || !node) return;
    if (action === "resolve") {
      if (!node.faultUntil) return;
      node.faultUntil = 0;
      node.health = "working";
      engine.apply(sim, { drift: -5, quality: 6 });
    } else if (action === "boost") {
      if (node.boostUntil > sim.clock) return;
      node.boostUntil = sim.clock + 85;
      engine.apply(sim, { context: 7 });
    } else {
      if (sim.reviewUntil > sim.clock) return;
      sim.reviewUntil = sim.clock + 65;
      engine.apply(sim, { drift: -24, quality: 3, tempo: -.025 });
      id = "reviewer";
    }
    sim.interventions++;
    const entry = `${id} · ${sim.transcript[action]}`;
    sim.notes.push(entry);
    logAgent(sim, `✓ ${entry}`, id);
    signal(action === "resolve" ? "resolve" : "action", id);
    renderSupervisor();
    feedback();
  }

  function renderSupervisor() {
    const dict = labels();
    const sim = state.sim?.running ? state.sim : null;
    const stage = previewRoutes ? 3 : engine.stages(state);
    const selected = sim?.nodeStates[selectedNode];
    const mode = sim?.activeMode || "cruise";
    byId("supervisor-telemetry").textContent = `${dict.telemetry} · ${dict[mode]}`
      + (sim ? ` · ${dict.context} ${Math.round(sim.contextLoad)}% · ${dict.drift} ${Math.round(sim.drift)}%` : "");
    for (const id of engine.nodeIds) {
      const element = byId("node-" + id);
      const node = sim?.nodeStates[id];
      const name = element.querySelector("text").textContent;
      const info = `${name} · ${dict[node?.health || "idle"]}${node ? ` · ${Math.round(node.load)}%` : ""}`;
      element.querySelector("title").textContent = info;
      element.setAttribute("aria-label", info);
      element.setAttribute("aria-pressed", String(id === selectedNode));
      element.classList.toggle("node-fault", Boolean(node?.faultUntil));
    }
    const burst = byId("hud-burst");
    burst.hidden = stage < 1;
    burst.disabled = !sim;
    burst.textContent = dict.overclock;
    burst.setAttribute("aria-pressed", String(mode === "overclock"));
    byId("mode-burst").hidden = stage < 1 || !sim || !state.hudOpen;
    byId("mode-burst").textContent = dict.overclock;
    byId("mode-burst").setAttribute("aria-pressed", String(mode === "overclock"));
    const audio = byId("supervisor-audio");
    audio.textContent = dict.audio;
    audio.setAttribute("aria-pressed", String(state.audio));
    const routing = byId("supervisor-routing");
    routing.hidden = stage < 2;
    const demo = byId("supervisor-demo");
    demo.hidden = state.speed !== 120 || previewRoutes;
    demo.textContent = dict.demo;
    const settlement = byId("supervisor-settlement");
    settlement.hidden = !lastSettlement || Boolean(sim);
    if (lastSettlement) {
      settlement.textContent = `${dict.summary} · +${lastSettlement.credits} ${dict.credits} · +${lastSettlement.points} ${dict.points}`;
    }
    const signature = JSON.stringify([state.lang, stage, state.computeCredits, state.distillPoints,
      state.upgrades, selectedNode, selected?.health, Boolean(sim), selected?.boostUntil > sim?.clock,
      sim?.reviewUntil > sim?.clock]);
    if (signature === supervisorSignature) return;
    supervisorSignature = signature;
    const panel = byId("node-controls");
    panel.hidden = !selectedNode;
    if (selectedNode) {
      const caption = document.createElement("p");
      caption.className = "supervisor-meta";
      caption.textContent = byId("node-" + selectedNode).querySelector("text").textContent
        + " · " + dict[selected?.health || "idle"];
      panel.replaceChildren(caption, ...["boost", "resolve", "review"].map(action =>
        supervisorButton(dict[action], () => nodeCommand(selectedNode, action),
          !sim || (action === "boost" && selected.boostUntil > sim.clock)
          || (action === "resolve" && !selected.faultUntil)
          || (action === "review" && sim.reviewUntil > sim.clock))));
    }
    routing.querySelector("summary").textContent = dict.routingTitle;
    routing.querySelector("p").textContent = `${dict.credits} ${fmtNum(state.computeCredits)} · ${dict.rank} ${state.supervisorRank} · ${dict.points} ${state.distillPoints}`;
    const upgrades = Object.keys(engine.prices).filter(key => stage >= 3 || key === "cache" || key === "routing");
    const buttons = upgrades.map(key => {
      const level = engine.level(state, key);
      const price = engine.cost(state, key);
      return supervisorButton(`${dict[key]} · ${level}/3 · ${level >= 3 ? dict.max : price}`, () => {
        if (engine.level(state, key) >= 3 || state.computeCredits < engine.cost(state, key)) return;
        state.computeCredits -= engine.cost(state, key);
        state.upgrades[key] = level + 1;
        if (key === "recovery" && sim) sim.autoRecovery = level + 1;
        persist();
        renderSupervisor();
        feedback();
      }, level >= 3 || state.computeCredits < price);
    });
    if (stage >= 3) {
      buttons.push(supervisorButton(dict.advanced, () => {
        if (sim) {
          steer(dict.advanced, "validate");
        } else {
          el.wsInput.value = dict.validate;
          el.wsInput.focus();
        }
      }));
    }
    routing.querySelector("div").replaceChildren(...buttons);
  }

  function spawnAgentCard(sim, agentObj) {
    agentObj.started = true;
    const card = document.createElement("div");
    card.className = "agent-card active";
    card.innerHTML = `
      <div class="agent-card-top">
        <div class="agent-badge-group">
          <span class="agent-tag">${agentObj.tag}</span>
          <span class="agent-role-title">${agentObj.title}</span>
        </div>
        <span class="agent-status-text">0%</span>
      </div>
      <div class="agent-progress"><div class="agent-progress-fill" style="width: 0%"></div></div>
      <div class="agent-logs"></div>
    `;
    sim.agentsContainer.appendChild(card);
    agentObj.cardEl = card;
    agentObj.fillEl = card.querySelector(".agent-progress-fill");
    agentObj.logsEl = card.querySelector(".agent-logs");
    agentObj.statusEl = card.querySelector(".agent-status-text");
    setTopologyActive(agentObj.id);
    if (state.activeConvId === sim.convId) {
      el.chatStream.scrollTop = el.chatStream.scrollHeight;
    }
  }

  function showStorylet(sim, story) {
    const ap = sim.scenario.approval;
    const dict = sim.transcript;
    const title = story.title ? dict[story.title] : ap.title;
    const desc = story.desc ? dict[story.desc] : ap.desc;
    const card = document.createElement("div");
    card.className = "approval-card";
    card.innerHTML = `<div class="approval-head"><span>${escapeHtml(title)}</span><span data-remaining></span></div>
      <div class="approval-desc">${escapeHtml(desc)}</div><div class="approval-actions"></div>`;
    const optionLabel = option => dict[option.label] || (option.label === "A" ? ap.optA : ap.optB);
    const pending = { story, left: state.speed === 120 ? 410 : state.speed === 30 ? 195 : 45, card };
    const timer = card.querySelector("[data-remaining]");
    pending.timer = timer;
    pending.choose = (index, manual) => {
      if (sim.pending !== pending) return;
      sim.pending = null;
      sim.nextEvent = sim.clock + (state.speed === 120 ? 210 : 335);
      const option = story.options[index];
      engine.apply(sim, option.effects);
      const chosen = optionLabel(option);
      let branch = chosen;
      if (story.id === "architecture") {
        sim.approvalChoice = option.label;
        branch = ap.branches?.[option.label] || chosen;
      }
      sim.decisions.push(`${title} · ${chosen} · ${manual ? dict.approved : dict.automatic}`);
      const target = logAgent(sim, `✓ ${branch}`);
      card.querySelector(".approval-actions").textContent = `✓ ${chosen} · ${manual ? dict.approved : dict.automatic}`;
      timer.textContent = "";
      if (manual) {
        sim.interventions++;
        unlockAchievement("approver");
        signal("action", target);
        feedback();
      }
    };
    sim.pending = pending;
    sim.seen.add(story.id);
    card.querySelector(".approval-actions").append(...story.options.map((option, index) =>
      supervisorButton(optionLabel(option), () => pending.choose(index, true))));
    sim.approvalSlot.append(card);
    el.chatStream.scrollTop = el.chatStream.scrollHeight;
  }

  function tickSimulation() {
    const sim = state.sim;
    if (!sim || !sim.running) return;

    const now = performance.now();
    const realDeltaSec = (now - sim.lastTickMs) / 1000;
    sim.lastTickMs = now;

    const delta = Math.max(0, realDeltaSec * state.speed);
    const windowPairs = [[.10, .32], [.32, .54], [.54, .84], [.84, .98]];
    if (engine.level(state, "routing")) {
      windowPairs[1][0] -= .07;
      windowPairs[2][0] -= .08;
      windowPairs[3][0] -= .08;
    }
    const enabledNodes = pct => sim.modes.agents ? sim.agentStates.filter((agent, index) => {
      const [from, to] = windowPairs[index];
      return pct >= from && pct < to && (agent.id !== "researcher" || sim.modes.search);
    }).map(agent => agent.id) : [];
    const [tpsMin, tpsMax] = sim.model?.tps || [42, 68];
    const baseTps = (tpsMin + tpsMax) / 2;
    let tokenWork = 0;
    // Small integration steps catch up after timer throttling and preserve event deadlines.
    for (let remaining = delta; remaining > 0 && sim.elapsedSec < sim.targetSec;) {
      const step = Math.min(remaining, 12);
      remaining -= step;
      const nodes = enabledNodes(sim.elapsedSec / sim.targetSec);
      const result = engine.advance(sim, step, state, nodes);
      tokenWork += result.tokens;
      if (result.rollback) {
        logAgent(sim, sim.transcript.rollback);
        sim.notes.push(sim.transcript.rollback);
        signal("overclock", null, { enabled: false });
      }
      if (sim.clock >= sim.nextFault && nodes.length) {
        const id = nodes[0], node = sim.nodeStates[id];
        const faults = ["throttle", "expansion", "timeout"];
        node.fault = faults[Math.floor(sim.nextFault / 430) % faults.length];
        node.health = node.fault;
        node.faultUntil = sim.clock + Math.max(55, 115 - sim.autoRecovery * 15);
        sim.nextFault = sim.clock + 445;
        engine.apply(sim, { context: node.fault === "expansion" ? 15 : 4, drift: 6 });
        logAgent(sim, sim.transcript[node.fault], id);
        signal("anomaly", id);
      }
      if (sim.pending) {
        sim.pending.left -= step;
        if (sim.pending.left <= 0) sim.pending.choose(sim.pending.story.fallback, false);
      }
      if (!sim.pending && sim.elapsedSec < sim.targetSec && sim.clock >= sim.nextEvent) {
        const story = window.STORYLETS.find(item => !sim.seen.has(item.id)
          && (item.id !== "architecture" || sim.scenario.approval) && item.prerequisites(sim));
        if (story) showStorylet(sim, story);
      }
    }
    if (sim.pending) sim.pending.timer.textContent = `${Math.ceil(sim.pending.left / state.speed)}s`;
    const pct = sim.elapsedSec / sim.targetSec;
    const remainingSec = (sim.targetSec - sim.elapsedSec) / Math.max(1, sim.throughputMultiplier);
    const deltaTokens = Math.floor(baseTps * tokenWork + (sim.tokenFraction || 0));
    sim.tokenFraction = baseTps * tokenWork + (sim.tokenFraction || 0) - deltaTokens;
    const tps = Math.round(baseTps * sim.throughputMultiplier * sim.yieldFactor);
    sim.runTokens += deltaTokens;
    state.totalTokens += deltaTokens;
    if (state.totalTokens >= 100000) unlockAchievement("tokens_100k");
    renderSupervisor();

    // Update UI timers
    const dict = t();
    const mName = sim.model ? sim.model.name : "";
    const mShort = sim.model ? sim.model.short : "";
    const thinkVerb = sim.model ? (state.lang === "en" ? sim.model.thinkVerbEn : sim.model.thinkVerbZh) : dict.thinkingActive;
    el.liveStatusText.textContent = `${mShort} ${dict.statusRunning} ${fmtTime(remainingSec)}`;
    el.runningBannerText.textContent = `${mName} · ${dict.runningBannerPrefix} ${fmtTime(remainingSec)}`;
    el.hudPercent.textContent = `${Math.floor(pct * 100)}%`;
    el.hudProgressFill.style.width = `${(pct * 100).toFixed(1)}%`;
    el.hudElapsed.textContent = fmtTime(sim.elapsedSec);
    el.hudRemaining.textContent = fmtTime(remainingSec);
    el.hudTokens.textContent = fmtNum(sim.runTokens);
    el.hudTps.textContent = `${tps} t/s`;
    updateStatsUI();

    // Update thinking header timer
    sim.thinkLabelEl.textContent = `${thinkVerb} (${fmtTime(sim.elapsedSec)})`;

    sim.trace.advance(pct, tps);

    if (sim.modes.agents) sim.agentStates.forEach((ag, idx) => {
      if (ag.id === "researcher" && !sim.modes.search) return;
      const [startP, endP] = windowPairs[idx];
      if (pct >= startP && !ag.started) {
        spawnAgentCard(sim, ag);
      }
      if (ag.started && !ag.completed) {
        const localPct = Math.min(1, Math.max(0, (pct - startP) / (endP - startP)));
        ag.fillEl.style.width = `${Math.floor(localPct * 100)}%`;
        ag.statusEl.textContent = `${Math.floor(localPct * 100)}%`;

        const expectedLogs = Math.min(ag.logs.length, Math.floor(localPct * ag.logs.length) + 1);
        while (ag.logIdx < expectedLogs) {
          const raw = ag.logs[ag.logIdx];
          if (raw.startsWith("✓") && ag.logIdx < ag.initialLogs && !sim.scenario.thinkingSteps.includes(raw.slice(1).trim())) {
            sim.trace.event(ag.tag + "  " + raw);
          }
          const span = document.createElement("div");
          span.className = raw.startsWith("$") ? "cmd" : raw.startsWith("✓") ? "ok" : "";
          span.textContent = raw;
          ag.logsEl.appendChild(span);
          ag.logsEl.scrollTop = ag.logsEl.scrollHeight;
          ag.logIdx++;
        }

        if (pct >= endP) {
          ag.completed = true;
          ag.cardEl.classList.remove("active");
          ag.statusEl.textContent = "✓ 100%";
          ag.fillEl.style.width = "100%";
        }
      }
    });

    // Finish round at 100%
    if (sim.elapsedSec >= sim.targetSec) {
      finishSimulation();
    }
  }

  function finishSimulation() {
    const sim = state.sim;
    if (!sim || !sim.running) return;
    clearInterval(sim.timer);
    sim.running = false;

    // Ensure all thinking & agents marked complete
    sim.trace.advance(1, 0);
    sim.thinkLabelEl.classList.remove("thinking-shimmer");
    const doneVerb = sim.model ? (state.lang === "en" ? sim.model.doneVerbEn : sim.model.doneVerbZh) : t().thinkingDone;
    sim.thinkLabelEl.textContent = `${doneVerb} ${fmtTime(sim.elapsedSec)}`;

    if (sim.pending) sim.pending.choose(sim.pending.story.fallback, false);
    signal("overclock", null, { enabled: false });

    if (sim.modes.agents) sim.agentStates.forEach(ag => {
      if (ag.id === "researcher" && !sim.modes.search) return;
      if (!ag.started) spawnAgentCard(sim, ag);
      while (ag.logIdx < ag.logs.length) {
        const span = document.createElement("div");
        span.textContent = ag.logs[ag.logIdx++];
        ag.logsEl.appendChild(span);
      }
      ag.completed = true;
      ag.cardEl.classList.remove("active");
      ag.fillEl.style.width = "100%";
      ag.statusEl.textContent = "✓ 100%";
    });

    // Reveal Final Report
    sim.turnRecord.approvalChoice = sim.approvalChoice;
    const settlement = engine.settle(sim, sim.runTokens, state);
    sim.turnRecord.supervisor = { ...settlement, notes: sim.notes, decisions: sim.decisions };
    lastSettlement = settlement;
    sim.turnRecord.reportHtml = buildReport(sim.scenario, sim.turnRecord);
    sim.finalReportEl.innerHTML = sim.turnRecord.reportHtml;
    sim.finalReportEl.classList.remove("hidden");
    sim.msgActionsEl.classList.remove("hidden");
    const metaEl = sim.msgActionsEl.querySelector("[data-report-model-meta]");
    if (metaEl && sim.model) {
      metaEl.textContent = `${sim.model.name} · ${fmtTime(sim.elapsedSec)}`;
    }
    const cpBtn = sim.msgActionsEl.querySelector("[data-copy-live]");
    if (cpBtn) {
      cpBtn.onclick = () => {
        navigator.clipboard?.writeText(sim.finalReportEl.innerText);
        showToast(t().toastCopied);
      };
    }

    sim.turnRecord.done = true;
    sim.turnRecord.durationLabel = fmtTime(sim.elapsedSec);
    const conv = state.conversations.find(item => item.id === sim.convId);
    conv.group = "today";
    archiveConversation(conv);

    // Update UI & stats
    setTopologyActive(null);
    setComposerLocked(false);
    el.liveStatusPill.classList.remove("running");
    el.liveStatusText.textContent = t().statusDone;
    el.hudPercent.textContent = "100%";
    el.hudProgressFill.style.width = "100%";
    el.hudRemaining.textContent = "00:00";
    el.hudTps.textContent = "0 t/s";

    state.completedRounds += 1;
    signal("round", null, { completed: sim.elapsedSec >= sim.targetSec });
    const unlocked = engine.stages(state);
    if (unlocked > state.unlockStage) showToast(labels().updated);
    state.unlockStage = unlocked;
    persist();
    renderSupervisor();
    renderModelPickers();
    updateStatsUI();
    renderHistoryList();
    unlockAchievement("completed_round");
    feedback();
    showToast(t().toastRoundFinished);

    if (state.activeConvId === sim.convId) {
      const streamTop = el.chatStream.getBoundingClientRect().top;
      const reportTop = sim.finalReportEl.getBoundingClientRect().top;
      el.chatStream.scrollTop += reportTop - streamTop - 22;
    }
  }

  // ==================== Fullscreen & Shortcuts ====================
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => {
        unlockAchievement("fullscreen");
        showToast(t().toastFullscreenOn);
      }).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => {
        showToast(t().toastFullscreenOff);
      }).catch(() => {});
    }
  }

  function quickExit() {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      showToast(t().toastFullscreenOff);
      return;
    }
    // If launched in standalone --app window, window.close() cleanly exits
    window.close();
    showToast(state.lang === "zh" ? "已退出全屏（独立窗口模式下将直接关闭）" : "Exited fullscreen (closes automatically in app mode)");
  }

  function toggleHud(force) {
    state.hudOpen = typeof force === "boolean" ? force : !state.hudOpen;
    el.hudPanel.classList.toggle("collapsed", !state.hudOpen);
    el.hudPanel.inert = !state.hudOpen;
    setComposerLocked(Boolean(state.sim?.running));
    renderSupervisor();
    el.btnToggleHud.setAttribute("aria-expanded", state.hudOpen);
    el.btnToggleHud.classList.toggle("active-state", state.hudOpen);
    if (state.hudOpen && matchMedia("(max-width: 900px)").matches) setSidebarCollapsed(true);
  }

  // ==================== Event Wiring ====================
  function bindEvents() {
    const aboutDialog = document.getElementById("about-dialog");
    document.querySelectorAll("[data-open-about]").forEach(button => {
      button.addEventListener("click", () => aboutDialog.showModal());
    });

    // Model picker dropdowns
    document.querySelectorAll("[data-model-picker]").forEach(picker => {
      const trigger = picker.querySelector("[data-model-trigger]");
      if (!trigger) return;
      trigger.addEventListener("click", e => {
        e.stopPropagation();
        const willOpen = !picker.classList.contains("open");
        closeModelPickers();
        if (willOpen) {
          picker.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
    document.addEventListener("click", () => closeModelPickers());

    // Brand switchers
    document.querySelectorAll("[data-set-brand]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.brand = btn.dataset.setBrand;
        state.brandsVisited.add(state.brand);
        if (state.brandsVisited.size >= 3) unlockAchievement("all_brands");
        persist();
        applyVisualSettings();
      });
    });

    // Theme toggle
    document.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
      btn.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        persist();
        applyVisualSettings();
      });
    });

    // Language toggle
    document.querySelectorAll('[data-action="toggle-lang"]').forEach(btn => {
      btn.addEventListener("click", () => {
        state.lang = state.lang === "zh" ? "en" : "zh";
        unlockAchievement("bilingual");
        persist();
        // Refresh preset history titles in new language without dropping user chats
        const userChats = state.conversations.filter(c => !c.isPreset);
        state.conversations = [...userChats, ...initPresetHistory()];
        applyVisualSettings();
        const active = state.conversations.find(c => c.id === state.activeConvId);
        if (active?.isPreset) selectConversation(active.id);
      });
    });

    // Fullscreen & Exit
    document.querySelectorAll('[data-action="toggle-fullscreen"]').forEach(btn => btn.addEventListener("click", toggleFullscreen));
    document.querySelectorAll('[data-action="quick-exit"]').forEach(btn => btn.addEventListener("click", quickExit));
    document.querySelectorAll('[data-action="go-landing"]').forEach(btn => btn.addEventListener("click", goToLanding));

    // Mode chips toggle
    const modeChips = document.querySelectorAll(".mode-chip");
    modeChips.forEach(chip => {
      chip.setAttribute("aria-pressed", "true");
      chip.addEventListener("click", () => {
        const mode = chip.dataset.mode;
        state.modes[mode] = !state.modes[mode];
        modeChips.forEach(button => {
          const enabled = state.modes[button.dataset.mode];
          button.classList.toggle("active", enabled);
          button.setAttribute("aria-pressed", enabled);
        });
      });
    });

    // Landing Enter & Send
    el.landingSend.addEventListener("click", startFromLanding);
    el.landingInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        startFromLanding();
      }
    });

    // Workspace Enter & Send
    const sendWs = () => {
      const val = el.wsInput.value.trim();
      if (!val || (state.sim?.running && state.activeConvId !== state.sim.convId)) return;
      el.wsInput.value = "";
      if (state.sim?.running) steer(val);
      else continueConversation(val);
    };
    el.wsSend.addEventListener("click", sendWs);
    el.wsInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        sendWs();
      }
    });

    // Abort / Finish now button
    el.btnAbortSim.addEventListener("click", finishSimulation);

    // Sidebar collapse / expand / new chat
    el.btnCollapseSidebar.addEventListener("click", () => {
      setSidebarCollapsed(true);
      el.btnExpandSidebar.focus();
    });
    el.btnExpandSidebar.addEventListener("click", () => {
      if (matchMedia("(max-width: 900px)").matches) toggleHud(false);
      setSidebarCollapsed(false);
      el.btnCollapseSidebar.focus();
    });
    document.getElementById("btn-open-history").addEventListener("click", () => {
      enterWorkspace();
      selectAvailableConversation();
      if (matchMedia("(max-width: 900px)").matches) setSidebarCollapsed(false);
    });
    el.btnNewChat.addEventListener("click", () => {
      if (state.sim && state.sim.running) {
        showToast(state.lang === "zh" ? "当前推演运行中，可在右侧 HUD 加速或提前结束" : "Simulation running; finish or speed up in HUD");
        return;
      }
      goToLanding();
    });

    for (const id of engine.nodeIds) {
      const node = byId("node-" + id);
      node.setAttribute("role", "button");
      node.setAttribute("tabindex", "0");
      node.prepend(document.createElementNS("http://www.w3.org/2000/svg", "title"));
      const select = () => {
        selectedNode = selectedNode === id ? null : id;
        renderSupervisor();
      };
      node.addEventListener("click", select);
      node.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        select();
      });
    }
    byId("supervisor-demo").onclick = () => {
      previewRoutes = true;
      showToast(labels().updated);
      renderSupervisor();
      renderModelPickers();
    };
    byId("supervisor-audio").onclick = () => {
      state.audio = !state.audio;
      persist();
      renderSupervisor();
      feedback();
    };
    const toggleBurst = () => setBurst(state.sim?.activeMode !== "overclock");
    byId("hud-burst").onclick = toggleBurst;
    byId("mode-burst").onclick = toggleBurst;

    // HUD toggles
    el.btnToggleHud.addEventListener("click", () => toggleHud());
    el.btnCloseHud.addEventListener("click", () => toggleHud(false));
    el.btnOpenHudProfile.addEventListener("click", () => toggleHud());

    // Speed buttons
    document.querySelectorAll(".speed-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.speed = Number(btn.dataset.speed) || 1;
        document.querySelectorAll(".speed-btn").forEach(b => b.classList.toggle("active", b === btn));
        showToast(`${t().toastSpeed}${state.speed}x`);
        renderSupervisor();
      });
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && (aboutDialog.open || historyDialog.open || historyMenu.matches(":popover-open"))) return;
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "q") {
        e.preventDefault();
        quickExit();
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "h") {
        e.preventDefault();
        toggleHud();
      } else if (e.key === "Escape") {
        const now = Date.now();
        if (now - state.lastEscTime < 500) {
          quickExit();
        }
        state.lastEscTime = now;
      }
    });
  }

  // ==================== Boot ====================
  state.conversations = [...restoreHistory(), ...initPresetHistory()];
  const compactWorkspace = matchMedia("(max-width: 900px)");
  setSidebarCollapsed(compactWorkspace.matches);
  compactWorkspace.addEventListener("change", event => setSidebarCollapsed(event.matches));
  bindHistoryActions();
  bindEvents();
  state.unlockStage = engine.stages(state);
  persist();
  applyVisualSettings();
})();
