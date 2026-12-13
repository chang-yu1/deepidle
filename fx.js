/* DeepIdle FX Layer v2 — 纯视觉增强，通过观察 DOM 状态驱动，不侵入 app.js 业务逻辑 */
(() => {
  const html = document.documentElement;
  const body = document.body;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motion.matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  let accent = "#4d6bfe";
  let isDark = false;
  function readTheme() {
    const cs = getComputedStyle(html);
    accent = cs.getPropertyValue("--accent").trim() || accent;
    isDark = html.getAttribute("data-theme") === "dark";
  }
  function hexToRgb(c) {
    const ctx = hexToRgb.ctx || (hexToRgb.ctx = document.createElement("canvas").getContext("2d"));
    ctx.fillStyle = c;
    const v = ctx.fillStyle;
    if (v.startsWith("#")) {
      const n = parseInt(v.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = v.match(/\d+/g);
    return m ? m.slice(0, 3).map(Number) : [77, 107, 254];
  }

  /* ---------------- 1. 粒子星座背景 ---------------- */
  const canvas = document.createElement("canvas");
  canvas.id = "fx-canvas";
  const amb = $(".ambient-bg");
  amb ? amb.after(canvas) : body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1, particles = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(110, (W * H) / 14000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.4,
      p: Math.random() * Math.PI * 2
    }));
  }

  let rgb = [77, 107, 254];
  function drawParticles(t) {
    ctx.clearRect(0, 0, W, H);
    const running = body.classList.contains("is-running");
    const speed = running ? (burst ? 3.4 : 2.2) : 1;
    const linkDist = 130;
    const baseA = isDark ? 0.55 : 0.35;
    for (const p of particles) {
      p.x += p.vx * speed; p.y += p.vy * speed;
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 22000) {
        const f = (1 - d2 / 22000) * 0.6;
        p.x += (dx / Math.sqrt(d2 + 1)) * f;
        p.y += (dy / Math.sqrt(d2 + 1)) * f;
      }
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    }
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < linkDist) {
          ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(1 - d / linkDist) * baseA * 0.45})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) {
        ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(1 - md / 180) * baseA})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      const tw = 0.6 + Math.sin(t / 900 + a.p) * 0.4;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${baseA * tw + 0.15})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 5.5;
      rp.a *= 0.96;
      if (rp.a < 0.015) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${rp.a})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  const ripples = [];
  function emitNeuralRipple(x = W * 0.5, y = H * 0.35) {
    if (reduced) return;
    ripples.push({ x, y, r: 24, a: isDark ? 0.52 : 0.32 });
  }

  /* ---------------- 2. 拓扑图数据包流动 ---------------- */
  const svg = $("#topology-svg");
  const NS = "http://www.w3.org/2000/svg";
  const agents = ["researcher", "architect", "coder", "reviewer"];
  const packets = [];
  if (svg) {
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = `<radialGradient id="fx-core-grad" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/>
        <stop offset="35%" stop-color="var(--accent)"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity=".75"/>
      </radialGradient>`;
    svg.prepend(defs);
    agents.concat("orchestrator").forEach(id => {
      const g = $(`#node-${id}`);
      const c = g && g.querySelector("circle");
      if (!c) return;
      const halo = document.createElementNS(NS, "circle");
      halo.setAttribute("cx", c.getAttribute("cx"));
      halo.setAttribute("cy", c.getAttribute("cy"));
      halo.setAttribute("r", c.getAttribute("r"));
      halo.setAttribute("class", "topo-halo" + (id === "orchestrator" ? " on" : ""));
      halo.dataset.halo = id;
      g.insertBefore(halo, c);
    });
    for (let i = 0; i < 3; i++) {
      const p = document.createElementNS(NS, "circle");
      p.setAttribute("r", "2.6");
      p.setAttribute("class", "topo-packet");
      p.style.opacity = "0";
      svg.appendChild(p);
      packets.push({ el: p, offset: i / 3 });
    }
  }
  function activeAgent() {
    return agents.find(id => $(`#node-${id}`)?.classList.contains("active")) || null;
  }
  function syncHalos() {
    const act = activeAgent();
    $$(".topo-halo").forEach(h => {
      if (h.dataset.halo === "orchestrator") return;
      h.classList.toggle("on", h.dataset.halo === act);
    });
  }
  let directed = null;
  let burst = false;
  let packetClock = 0;
  let lastPacketFrame = 0;
  for (const event of ["action", "resolve", "anomaly"]) {
    document.addEventListener("deepidle:" + event, ({ detail }) => {
      if (!detail.node) return;
      directed = { node: detail.node, start: performance.now() };
    });
  }
  document.addEventListener("deepidle:overclock", ({ detail }) => {
    burst = detail.enabled;
    svg?.classList.toggle("topology-burst", burst);
  });

  function drawPackets(t) {
    packetClock += Math.min(40, t - lastPacketFrame) * (burst ? 1.9 : 1);
    lastPacketFrame = t;
    const pulse = directed && t - directed.start < 850 ? directed : null;
    const act = pulse?.node || activeAgent();
    const edge = act && $(`#edge-${act}`);
    packets.forEach(pk => {
      if (!edge) { pk.el.style.opacity = "0"; return; }
      const x1 = +edge.getAttribute("x1"), y1 = +edge.getAttribute("y1");
      const x2 = +edge.getAttribute("x2"), y2 = +edge.getAttribute("y2");
      let k = pulse ? (t - pulse.start) / 850 : ((packetClock / 1400) + pk.offset) % 1;
      const down = pulse || Math.floor((packetClock / 1400) + pk.offset) % 2 === 0;
      if (!down) k = 1 - k;
      pk.el.setAttribute("cx", x1 + (x2 - x1) * k);
      pk.el.setAttribute("cy", y1 + (y2 - y1) * k);
      pk.el.style.opacity = String(Math.sin(k * Math.PI) * (pulse && pk.offset ? 0 : 1));
    });
  }

  /* ---------------- 主循环 ---------------- */
  let last = 0;
  let loopFrame;
  function loop(t) {
    if (reduced) return;
    if (!document.hidden) {
      if (t - last > 15) {
        drawParticles(t);
        drawPackets(t);
        last = t;
      }
    }
    loopFrame = requestAnimationFrame(loop);
  }

  /* ---------------- 3. 指针：聚光 + 卡片倾斜 ---------------- */
  addEventListener("pointermove", e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    html.style.setProperty("--mx", e.clientX + "px");
    html.style.setProperty("--my", e.clientY + "px");
  }, { passive: true });
  addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  document.addEventListener("pointerout", e => { if (!e.relatedTarget) mouse.x = mouse.y = -9999; });

  const qp = $("#quick-prompts");
  if (qp && !reduced) {
    qp.addEventListener("pointermove", e => {
      const card = e.target.closest(".quick-chip");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--cx", px * 100 + "%");
      card.style.setProperty("--cy", py * 100 + "%");
      card.style.transform = `translateY(-4px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg)`;
    });
    qp.addEventListener("pointerout", e => {
      const card = e.target.closest(".quick-chip");
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    });
  }

  /* ---------------- 4. Hero 切换柔光入场 ---------------- */
  const hero = $("#landing-hero");
  if (hero && !reduced) {
    let prevText = hero.textContent;
    new MutationObserver(() => {
      if (hero.textContent !== prevText) {
        prevText = hero.textContent;
        hero.classList.remove("hero-swap");
        void hero.offsetWidth;
        hero.classList.add("hero-swap");
      }
    }).observe(hero, { childList: true, characterData: true, subtree: true });
  }

  /* ---------------- 5. 按钮涟漪 + 输入流光 ---------------- */
  function sparks(host, x, y, n) {
    if (reduced || !host.animate) return;
    for (let i = 0; i < n; i++) {
      const fleck = document.createElement("span");
      const angle = Math.PI * 2 * (i + Math.random() * .4) / n;
      const length = 23 + Math.random() * 51;
      fleck.className = "fx-fleck";
      fleck.style.left = x + "px";
      fleck.style.top = y + "px";
      host.appendChild(fleck);
      const fx = fleck.animate([
        {transform: "scale(.2)", opacity: 0},
        {opacity: 1, offset: .16},
        {transform: `translate(${Math.cos(angle)*length}px,${Math.sin(angle)*length}px) rotate(120deg) scale(1.2)`, opacity: 0}
      ], {duration: 440 + Math.random()*290, easing:"cubic-bezier(.12,.61,.34,1)"});
      fx.onfinish = () => fleck.remove();
    }
  }
  document.addEventListener("deepidle:spark", ({detail}) => {
    const box = detail.element;
    sparks(box, box.clientWidth*.52, box.clientHeight*.26, 10);
  });
  document.addEventListener("click", event => {
    const btn = event.target.closest("button");
    if (!btn || reduced || btn.disabled || !btn.animate || !btn.isConnected) return;
    btn.animate([{scale:".945"},{scale:"1.028",offset:.52},{scale:"1"}],
      {duration:310, easing:"cubic-bezier(.2,.7,.3,1)"});
    if (btn.matches(".send-btn,.quick-chip,.approval-btn,.mode-chip,.echo-launch,.history-entry")) {
      const box = btn.getBoundingClientRect();
      sparks(body, event.detail ? event.clientX : box.left + box.width/2,
        event.detail ? event.clientY : box.top + box.height/2, btn.matches(".send-btn,.quick-chip") ? 14 : 7);
    }
  }, true);
  document.addEventListener("pointerdown", e => {
    const btn = e.target.closest(".send-btn, .approval-btn, .seg-btn, .speed-btn, .new-chat-btn");
    if (!btn || btn.disabled || reduced) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const s = document.createElement("span");
    s.className = "fx-ripple";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
    btn.style.overflow = "hidden";
    btn.appendChild(s);
    setTimeout(() => s.remove(), 650);
  });

  $$(".composer-card textarea").forEach(ta => {
    let tm;
    ta.addEventListener("input", () => {
      const card = ta.closest(".composer-card");
      card.classList.add("is-typing");
      clearTimeout(tm);
      tm = setTimeout(() => card.classList.remove("is-typing"), 700);
    });
  });

  /* ---------------- 6. 曲速转场（检测进入工作区） ---------------- */
  let lastPoint = null;
  document.addEventListener("pointerdown", e => { lastPoint = { x: e.clientX, y: e.clientY }; }, true);
  document.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      const c = $(".landing-composer");
      if (c) { const r = c.getBoundingClientRect(); lastPoint = { x: r.right - 60, y: r.bottom - 36 }; }
    }
  }, true);

  function warp() {
    if (reduced) return;
    const p = lastPoint || { x: innerWidth / 2, y: innerHeight / 2 };
    const lines = document.createElement("div");
    lines.className = "fx-warp-lines";
    lines.style.setProperty("--wx", p.x + "px");
    lines.style.setProperty("--wy", p.y + "px");
    const orb = document.createElement("div");
    orb.className = "fx-warp";
    orb.style.left = p.x + "px";
    orb.style.top = p.y + "px";
    body.append(lines, orb);
    setTimeout(() => { orb.remove(); lines.remove(); }, 1000);
  }

  /* ---------------- 7. 运行状态同步 ---------------- */
  const pill = $("#live-status-pill");
  const banner = $("#running-banner");
  const bannerLeft = $(".running-banner-left");
  const fill = $("#hud-progress-fill");
  if (bannerLeft && !bannerLeft.querySelector(".fx-wave")) {
    const w = document.createElement("span");
    w.className = "fx-wave";
    w.innerHTML = "<i></i><i></i><i></i><i></i><i></i>";
    bannerLeft.appendChild(w);
  }
  function syncRunning() {
    const running = pill?.classList.contains("running");
    body.classList.toggle("is-running", !!running);
  }
  function syncPct() {
    const pct = (fill && fill.style.width) || "0%";
    if (banner) banner.style.setProperty("--run-pct", pct);
    html.style.setProperty("--run-pct", pct);
  }

  // Watch sub-agent cards for spawn & completion burst effects
  const stream = $("#chat-stream");
  if (stream) {
    new MutationObserver(muts => {
      for (const m of muts) {
        if (m.type === "childList") {
          m.addedNodes.forEach(n => {
            if (n.nodeType === 1 && n.classList.contains("agent-card")) {
              emitNeuralRipple(W * 0.5, H * 0.45);
            }
          });
        } else if (m.type === "attributes" && m.target.classList?.contains("agent-card")) {
          if (!m.target.classList.contains("active") && !m.target.dataset.fxDone) {
            m.target.dataset.fxDone = "1";
            m.target.classList.add("fx-just-done");
            emitNeuralRipple(W * 0.5, H * 0.4);
          }
        }
      }
    }).observe(stream, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  let wasWorkspace = body.classList.contains("in-workspace");
  new MutationObserver(() => {
    const now = body.classList.contains("in-workspace");
    if (now && !wasWorkspace) warp();
    wasWorkspace = now;
  }).observe(body, { attributes: true, attributeFilter: ["class"] });

  if (pill) new MutationObserver(syncRunning).observe(pill, { attributes: true, attributeFilter: ["class"] });
  if (fill) new MutationObserver(syncPct).observe(fill, { attributes: true, attributeFilter: ["style"] });
  if (svg) new MutationObserver(syncHalos).observe(svg, { attributes: true, subtree: true, attributeFilter: ["class"] });

  /* ---------------- 8. 主题切换闪光 ---------------- */
  document.addEventListener("click", e => {
    const t = e.target.closest('[data-action="toggle-theme"], [data-set-brand]');
    if (!t) return;
    html.classList.add("fx-theming");
    const f = document.createElement("div");
    f.className = "fx-theme-flash";
    f.style.setProperty("--fx", e.clientX + "px");
    f.style.setProperty("--fy", e.clientY + "px");
    body.appendChild(f);
    setTimeout(() => { f.remove(); html.classList.remove("fx-theming"); }, 700);
  }, true);

  /* ---------------- 9. 品牌角色背景舞台 & 斜切 Cut-In 过场 ---------------- */
  const CHAR_POSES = ["f_reach", "cat_paws", "f_bust", "man_bust", "boy_bust", "cat_bust"];
  const BRAND_WORDS = { deepseek: "DEEPSEEK", gpt: "CHATGPT", claude: "CLAUDE" };
  let poseIdx = 0;
  let currentBrand = html.getAttribute("data-brand") || "deepseek";
  let cutinTimer = null;
  let stageRequest = 0;
  let cutinPending = false;

  let charRight = $("#stage-char-right");
  let charLeft = $("#stage-char-left");
  const cutinBox = $("#brand-cutin");
  const cutinWord = $("#cutin-word");
  let cutinEye = $("#cutin-eye");
  const btnCyclePose = $("#btn-cycle-pose");
  const singleCharacter = matchMedia("(max-width: 1120px)");

  async function decodeCharacter(previous, brand, pose, priority = "auto") {
    if (!previous) return null;
    const src = `assets/characters/${brand}/${pose}.webp`;
    if (previous.getAttribute("src") === src) return previous;

    // Keep the current artwork in place until the replacement is decoded.
    const image = new Image();
    image.id = previous.id;
    image.className = previous.className;
    image.classList.remove("fx-enter");
    image.alt = previous.alt;
    image.decoding = "async";
    image.fetchPriority = priority;
    image.src = src;
    try {
      await image.decode();
      return image;
    } catch {
      return null;
    }
  }

  function showCharacter(previous, decoded, animate) {
    if (!decoded || decoded === previous) return previous;
    if (animate && !reduced) decoded.classList.add("fx-enter");
    previous.replaceWith(decoded);
    return decoded;
  }

  async function updateStageImages({ animate = true } = {}) {
    const request = ++stageRequest;
    const brand = currentBrand;
    const dark = html.dataset.theme === "dark";
    const showLeft = !dark && !singleCharacter.matches;
    const showCutin = cutinPending && !reduced && cutinBox && cutinEye;
    const [right, left, eye] = await Promise.all([
      decodeCharacter(charRight, brand, dark ? "f_eye" : CHAR_POSES[poseIdx], "high"),
      showLeft ? decodeCharacter(charLeft, brand, "f_profile") : null,
      showCutin ? decodeCharacter(cutinEye, brand, "f_eye") : null
    ]);
    if (request !== stageRequest || brand !== html.dataset.brand || dark !== (html.dataset.theme === "dark")) return;
    cutinPending = false;
    charRight = showCharacter(charRight, right, animate);
    if (showLeft) charLeft = showCharacter(charLeft, left, animate);

    // Insert the decoded image itself so the transition starts with a ready frame.
    if (eye && right && (!showLeft || left)) {
      cutinEye = showCharacter(cutinEye, eye, false);
      playBrandCutin(brand);
    }
  }

  function playBrandCutin(brand) {
    if (reduced || !cutinBox) return;
    if (cutinWord) cutinWord.textContent = BRAND_WORDS[brand] || brand.toUpperCase();
    cutinBox.classList.remove("active");
    void cutinBox.offsetWidth;
    cutinBox.classList.add("active");
    clearTimeout(cutinTimer);
    cutinTimer = setTimeout(() => cutinBox.classList.remove("active"), 920);
  }

  function syncPoseBtnLang() {
    if (!btnCyclePose) return;
    btnCyclePose.textContent = html.getAttribute("lang") === "en" ? "✦ Switch Pose" : "✦ 切换立绘";
    btnCyclePose.hidden = html.dataset.theme === "dark";
  }

  if (btnCyclePose) {
    btnCyclePose.addEventListener("click", () => {
      poseIdx = (poseIdx + 1) % CHAR_POSES.length;
      updateStageImages();
      emitNeuralRipple(W * 0.78, H * 0.52);
    });
  }

  // Subtle mouse parallax for character stage
  if (!reduced) {
    addEventListener("pointermove", e => {
      const nx = (e.clientX / Math.max(1, W) - 0.5);
      const ny = (e.clientY / Math.max(1, H) - 0.5);
      html.style.setProperty("--px-r", `${(-nx * 22).toFixed(1)}px`);
      html.style.setProperty("--py-r", `${(-ny * 14).toFixed(1)}px`);
      html.style.setProperty("--px-l", `${(nx * 14).toFixed(1)}px`);
      html.style.setProperty("--py-l", `${(ny * 10).toFixed(1)}px`);
    }, { passive: true });
  }

  singleCharacter.addEventListener("change", () => updateStageImages({ animate: false }));

  new MutationObserver(() => {
    requestAnimationFrame(() => {
      const previousDark = isDark;
      readTheme();
      rgb = hexToRgb(accent);
      syncPoseBtnLang();
      const nextBrand = html.getAttribute("data-brand") || "deepseek";
      if (nextBrand !== currentBrand) {
        currentBrand = nextBrand;
        cutinPending = true;
        updateStageImages();
        emitNeuralRipple(W * 0.5, H * 0.45);
      } else if (previousDark !== isDark) {
        updateStageImages();
      }
    });
  }).observe(html, { attributes: true, attributeFilter: ["data-brand", "data-theme", "lang"] });

  /* ---------------- 启动 ---------------- */
  readTheme();
  rgb = hexToRgb(accent);
  syncPoseBtnLang();
  updateStageImages();
  resize();
  addEventListener("resize", resize);
  syncRunning(); syncPct(); syncHalos();
  if (!reduced) loopFrame = requestAnimationFrame(loop);
  motion.addEventListener("change", e => {
    reduced = e.matches;
    cancelAnimationFrame(loopFrame);
    if (!reduced) loopFrame = requestAnimationFrame(loop);
  });
})();
