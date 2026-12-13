// Echo has a separate local save. A simulation never depends on the panel or its clocks.
(() => {
  "use strict";
  const root = document.documentElement;
  const panel = document.getElementById("echo-panel");
  const arena = panel.querySelector(".echo-playground");
  const portrait = panel.querySelector(".echo-portrait");
  const line = document.getElementById("echo-line");
  const bond = document.getElementById("echo-bond");
  const key = "deepidle_echo_v1";
  const prices = [0, 8, 24, 50];
  const symbols = ["✦", "☾", "✿", "◆"];
  const dictionary = () => window.I18N[root.lang.startsWith("zh") ? "zh" : "en"];
  const copy = () => dictionary().echo;
  const isOpen = () => panel.matches(":popover-open");
  const running = () => document.body.classList.contains("is-running");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let save = { stars: 0, sky: 0, catch: 0, memory: 0, date: "" };
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data) {
      for (const k of ["stars", "sky", "catch", "memory"]) {
        if (Number.isSafeInteger(data[k]) && data[k] >= 0) save[k] = data[k];
      }
      if (!(save.stars >= prices[save.sky])) save.sky = 0;
      save.date = data.date;
    }
  } catch {}

  let game = null, frame, timer, pats = 0, reaction, lastLang;
  function sync() {
    const lang = dictionary();
    document.querySelectorAll("[data-echo-art]").forEach(img => {
      const src = "assets/characters/" + root.dataset.brand + "/cat_paws.webp";
      if (img.getAttribute("src") !== src) img.src = src;
    });
    document.querySelectorAll(".echo-launch").forEach(btn => {
      btn.title = lang.echoPlay;
      btn.setAttribute("aria-label", lang.echoPlay);
    });
    portrait.setAttribute("aria-label", lang.echo.pet);
    portrait.title = lang.echo.reward;
    document.getElementById("echo-close").setAttribute("aria-label", lang.echo.close);
    panel.dataset.sky = root.dataset.echoSky = String(save.sky);
    bond.textContent = "✦ " + save.stars + " " + lang.echo.stars;
    if (lastLang !== root.lang && game?.state === "paused") {
      const c = lang.echo;
      line.textContent = c.paused;
      arena.querySelector("[data-back]").textContent = "‹ " + c.back;
      arena.querySelector("[data-resume]").textContent = c.continue;
      arena.querySelector(".echo-stats b").textContent = c[game.mode];
      if (game.mode === "catch") {
        arena.querySelector(".echo-track").setAttribute("aria-label", c.hit);
        arena.querySelector(".echo-primary[data-hit]").innerHTML = c.hit + " <kbd>" + c.space + "</kbd>";
      } else arena.querySelector("[data-replay]").textContent = c.replay;
      updateScore();
    }
    lastLang = root.lang;
  }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(save)); } catch {}
    sync();
  }
  function respond(message, win = true) {
    line.textContent = message;
    if (reduced.matches || !isOpen()) return;
    reaction?.cancel();
    reaction = portrait.animate(win ? [
      {transform: "translateY(0)"}, {transform: "translateY(-9px) rotate(-6deg)"}, {transform: "rotate(3deg)"}, {transform: "none"}
    ] : [{translate: "-5px"}, {translate: "4px"}, {translate: "0"}], {duration: 460, easing: "ease-out"});
    if (win) document.dispatchEvent(new CustomEvent("deepidle:spark", {detail:{element:portrait}}));
  }
  function tone(index) {
    document.dispatchEvent(new CustomEvent("deepidle:tone", {detail:{index}}));
  }
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  }
  function goHome() {
    stop();
    game = null;
    portrait.disabled = false;
    const c = copy();
    line.textContent = running() ? c.running : c.greeting;
    const icon = [
      '<path d="m2 19 7-7m-3 10 6-6M2 13l3-3M15 2l2.1 4.9L22 9l-4.9 2.1L15 16l-2.1-4.9L8 9l4.9-2.1Z"/>',
      '<circle cx="5" cy="16" r="2.5"/><circle cx="10" cy="5" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="m6 13.5 3-6m3 0 5 3M7.5 16 17 13"/>'
    ];
    arena.innerHTML = ["catch","memory"].map((name,i) =>
      `<button type="button" class="echo-choice" data-play="${name}">
        <svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon[i]}</svg>
        <span><b>${c[name]}</b><small>${c[name+"Hint"]}</small></span><span class="echo-record">${c.best} ${save[name]}<br>↗</span>
      </button>`).join("") +
      `<div class="echo-skies"><span>${c.sky}</span>${prices.map((cost, i) =>
        `<button type="button" data-sky="${i}" aria-pressed="${i === save.sky}" title="${c.skies[i]} · ${save.stars >= cost ? c.choose : c.unlock(cost-save.stars)}"><i></i>${save.stars >= cost ? c.skies[i] : "✦ " + cost}</button>`).join("")}</div>`;
  }
  function play(mode) {
    stop();
    portrait.disabled = true;
    const c = copy();
    game = {mode, score:0, combo:0, earned:0, step:0, sequence:[], lives:2, replay:true, state:"ready"};
    arena.innerHTML = `<div class="echo-stats"><button type="button" data-back>‹ ${c.back}</button><b>${c[mode]}</b><span></span></div>
      <div class="echo-progress" aria-hidden="true">${"<i></i>".repeat(mode === "catch" ? 8 : 5)}</div>` +
      (mode === "catch" ? `<button type="button" class="echo-track" data-hit aria-label="${c.hit}"><i></i><span>✦</span></button>
        <button type="button" class="echo-primary" data-hit>${c.hit} <kbd>${c.space}</kbd></button>` :
      `<div class="echo-keys">${symbols.map((s,i)=>`<button type="button" data-key="${i}">${s}<small>${i+1}</small></button>`).join("")}</div>
        <div class="echo-hint"><span></span><button type="button" data-replay>${c.replay}</button></div>`);
    if (mode === "catch") {
      arena.querySelector(".echo-primary").focus({preventScroll:true});
      launch();
    } else {
      game.sequence = [pick(), pick(), pick()];
      arena.querySelector("[data-back]").focus({preventScroll:true});
      showSequence();
    }
  }
  function updateScore() {
    const c = copy();
    arena.querySelector(".echo-stats span").textContent = game.score + " " + c.points;
    arena.querySelectorAll(".echo-progress i").forEach((bar,i) => {
      bar.classList.toggle("filled", i < game.step);
      bar.classList.toggle("now", i === game.step);
    });
  }
  function end() {
    stop();
    portrait.disabled = false;
    const c = copy(), g = game;
    g.state = "done";
    const best = g.score > save[g.mode];
    const unlocks = prices.map((n,i) => n > save.stars && n <= save.stars + g.earned ? c.skies[i] : "").filter(Boolean);
    save.stars += g.earned;
    save[g.mode] = Math.max(g.score, save[g.mode]);
    persist();
    respond(g.lives === 0 ? c.wrong + "  " + g.sequence.map(i => symbols[i]).join(" ") :
      g.mode === "memory" ? c.clear : best ? c.record : c.end, g.score > 0);
    arena.innerHTML = `<div class="echo-result"><b>${g.score} ${c.points}</b>
      <span>${best ? c.record : c.best+" "+save[g.mode]} · +${g.earned} ${c.stars}</span>
      ${unlocks.length ? `<small>${c.unlocked} · ${unlocks.join(" + ")}</small>` : ""}</div>
      <div class="echo-actions"><button type="button" data-back>${c.back}</button>
      <button type="button" class="echo-primary" data-play="${g.mode}">${c.again}</button></div>`;
    arena.querySelector(".echo-primary").focus({preventScroll:true});
  }

  // Each flight bounces until caught. Only an explicit attempt consumes a turn.
  function launch() {
    const g = game;
    updateScore();
    const track = arena.querySelector(".echo-track");
    const star = track.querySelector("span");
    const width = 30 - g.step * 1.65;
    g.target = g.step === 0 ? 50 : 22 + Math.random()*56;
    g.radius = width/2;
    track.style.setProperty("--target", g.target + "%");
    track.style.setProperty("--width", width + "%");
    track.dataset.grade = "";
    g.state = "flight";
    if (!g.step) line.textContent = copy().catchHint;
    const start = performance.now(), span = (1450 - g.step*91) * (reduced.matches ? 1.4 : 1);
    function fly(now) {
      const turn = Math.abs((Math.max(0,now-start)/span)%2 - 1);
      g.position = 5 + (g.step%2 ? turn : 1-turn) * 90;
      star.style.left = g.position + "%";
      frame = requestAnimationFrame(fly);
    }
    fly(start);
  }
  function hit() {
    const c = copy(), g = game;
    if (g.state !== "flight") return;
    cancelAnimationFrame(frame);
    g.state = "caught";
    const error = Math.abs(g.position - g.target) / g.radius;
    const grade = error <= .36 ? "perfect" : error <= 1 ? "good" : "miss";
    g.combo = error <= 1 ? g.combo + 1 : 0;
    if (g.combo) {
      g.score += (grade === "perfect" ? 100 : 50) + (g.combo-1)*10;
      g.earned += grade === "perfect" ? 2 : 1;
      tone(Math.min(3,g.combo-1));
    }
    arena.querySelector(".echo-track").dataset.grade = grade;
    respond(c[grade] + (g.combo > 1 ? " " + g.combo + " " + c.combo : ""), !!g.combo);
    g.step++;
    updateScore();
    timer = setTimeout(g.step === 8 ? end : launch, 620);
  }
  const pick = () => Math.floor(Math.random()*4);
  function showSequence() {
    const g = game;
    g.state = "watch";
    g.input = 0;
    updateScore();
    const pads = Array.from(arena.querySelectorAll("[data-key]"));
    const hint = arena.querySelector(".echo-hint span");
    const replay = arena.querySelector("[data-replay]");
    hint.textContent = copy().stage + " " + (g.step+1) + "/5  " + "♥".repeat(g.lives);
    replay.disabled = true;
    line.textContent = copy().watch;
    pads.forEach(p => {p.disabled = true; p.classList.remove("lit","bad");});
    let i = 0;
    function light() {
      if (i === g.sequence.length) {
        g.state = "input";
        line.textContent = copy().repeat;
        pads.forEach(p => p.disabled = false);
        replay.disabled = !g.replay;
        return;
      }
      const idx = g.sequence[i++];
      pads[idx].classList.add("lit");
      tone(idx);
      timer = setTimeout(() => {
        pads[idx].classList.remove("lit");
        timer = setTimeout(light, 165);
      }, 465 - g.step*34);
    }
    timer = setTimeout(light, 460);
  }
  function select(idx) {
    const g = game;
    if (g.state !== "input") return;
    const key = arena.querySelectorAll("[data-key]")[idx];
    if (idx !== g.sequence[g.input]) {
      g.lives--;
      g.state = "retry";
      key.classList.add("bad");
      respond(g.lives ? copy().retry : copy().end, false);
      timer = setTimeout(g.lives ? showSequence : end, 800);
      return;
    }
    tone(idx);
    key.classList.add("lit");
    setTimeout(() => key.classList.remove("lit"), 145);
    g.input++;
    line.textContent = g.sequence.slice(0, g.input).map(i => symbols[i]).join("  ") + "  ·  " + g.input + "/" + g.sequence.length;
    if (g.input === g.sequence.length) {
      g.state = "pass";
      g.step++;
      g.score += g.sequence.length * 20 * g.lives;
      g.earned += g.step;
      g.sequence.push(pick());
      updateScore();
      respond(g.step === 5 ? copy().clear : copy().next);
      timer = setTimeout(g.step === 5 ? end : showSequence, 830);
    }
  }

  function pause() {
    if (!game || ["done", "paused"].includes(game.state)) return;
    stop();
    if (!game.lives || game.step === (game.mode === "catch" ? 8 : 5)) return end();
    game.state = "paused";
    line.textContent = copy().paused;
    arena.insertAdjacentHTML("beforeend", `<div class="echo-paused"><button type="button" class="echo-primary" data-resume>${copy().continue}</button></div>`);
    Array.from(arena.children).forEach(child => child.inert = !child.matches(".echo-paused,.echo-stats"));
  }
  arena.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn || btn.disabled) return;
    const d = btn.dataset;
    if ("back" in d) goHome();
    else if (d.play) play(d.play);
    else if ("hit" in d) hit();
    else if ("key" in d) select(Number(d.key));
    else if ("replay" in d && game.state === "input" && game.replay) {
      game.replay = false;
      showSequence();
    } else if ("resume" in d) {
      arena.querySelector(".echo-paused").remove();
      Array.from(arena.children).forEach(child => child.inert = false);
      if (game.mode === "catch") launch();
      else showSequence();
      arena.querySelector(game.mode === "catch" ? ".echo-primary" : "[data-back]").focus({preventScroll:true});
    } else if ("sky" in d) {
      const next = Number(d.sky);
      if (save.stars < prices[next]) return respond(copy().unlock(prices[next]-save.stars),false);
      save.sky = next;
      persist();
      goHome();
      respond(copy().skies[next] + " ✦");
    }
  });
  portrait.addEventListener("click", () => {
    if (game && game.state !== "done") return;
    const today = new Date().toDateString();
    const award = today !== save.date;
    if (award) {
      save.date = today;
      save.stars++;
      persist();
      if (!game) goHome();
    }
    tone(pats % 4);
    respond(copy().talk[pats++ % 4] + (award ? "  +1 ✦" : ""));
  });
  panel.addEventListener("beforetoggle", e => {
    if (e.newState === "closed") return pause();
    if (!game || game.state === "done") goHome();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && isOpen()) pause(); });
  document.addEventListener("keydown", e => {
    if (!isOpen() || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      panel.hidePopover();
    } else if (game && !["paused","done"].includes(game.state) && (panel.contains(e.target) || e.target === document.body)) {
      const star = game.mode === "catch" && e.code === "Space";
      const pad = game.mode === "memory" && /^[1-4]$/.test(e.key);
      if (!star && !pad) return;
      e.preventDefault();
      if (!e.repeat) star ? hit() : select(Number(e.key)-1);
    }
  }, true);
  document.addEventListener("deepidle:round", e => {
    if (!e.detail.completed) return;
    save.stars += 3;
    persist();
    if (isOpen() && !game) { goHome(); respond(copy().round); }
  });
  new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:["lang","data-brand"]});
  const guard = new MutationObserver(() => {
    if (isOpen() && document.body.classList.contains("in-workspace") && document.getElementById("hud-panel").inert) panel.hidePopover();
  });
  guard.observe(document.getElementById("hud-panel"), {attributes:true, attributeFilter:["inert"]});
  guard.observe(document.body, {attributes:true, attributeFilter:["class"]});
  sync();
})();
