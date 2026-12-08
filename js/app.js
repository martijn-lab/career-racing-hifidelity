/* Game engine — you normally only need to edit story.js */
(() => {
  const ADVENTURES = { photography: PHOTOGRAPHY };

  const $ = (sel) => document.querySelector(sel);
  const screens = { home: $("#screen-home"), scene: $("#screen-scene"), checkpoint: $("#screen-checkpoint"), results: $("#screen-results") };

  const video = $("#video");
  const placeholder = $("#video-placeholder");
  const overlay = $("#choice-overlay");
  const skipBtn = $("#skip-btn");

  let adventure = null;
  let state = null;
  let current = null;

  /* ---------- helpers ---------- */
  function show(name) {
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[name].classList.add("active");
    window.scrollTo(0, 0);
  }

  function freshState() {
    return { points: 0, traits: Object.fromEntries(Object.keys(TRAITS).map((k) => [k, 0])), path: [], retries: 0, checkpoint: null };
  }

  function snapshot(s) {
    return { points: s.points, traits: { ...s.traits }, path: [...s.path] };
  }

  // Highest possible score, following the best choice at each step (ignores the checkpoint loop)
  function maxPoints(id, seen = new Set()) {
    const sc = adventure.scenes[id];
    if (!sc || seen.has(id) || sc.ending) return 0;
    seen.add(id);
    if (sc.choices) return Math.max(...sc.choices.map((c) => c.points + maxPoints(c.next, new Set(seen))));
    return sc.next ? maxPoints(sc.next, seen) : 0;
  }

  /* ---------- home ---------- */
  const LOCK_ICON = `<svg class="lane-lock" viewBox="0 0 24 30" aria-hidden="true"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="2" y="12" width="20" height="17" rx="2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="var(--bg)"/><rect x="11" y="19" width="2" height="5" fill="var(--bg)"/></svg>`;

  function renderHome() {
    const grid = $("#field-grid");
    grid.innerHTML = "";
    FIELDS.forEach((f) => {
      const btn = document.createElement("button");
      btn.className = "lane" + (f.available ? " open" : " locked");
      btn.setAttribute("role", "listitem");
      btn.disabled = !f.available;
      btn.setAttribute("aria-label", f.available ? `Start ${f.name}` : `${f.name} (locked, coming soon)`);
      btn.innerHTML = `
        <span class="lane-inner">
          <span class="lane-name">${f.name}</span>
          ${f.available ? `<span class="lane-go">Start &rarr;</span>` : LOCK_ICON}
        </span>`;
      if (f.available) btn.addEventListener("click", () => start(f.id));
      grid.appendChild(btn);
    });
    show("home");
  }

  function start(fieldId) {
    adventure = ADVENTURES[fieldId];
    state = freshState();
    show("scene");
    goTo(adventure.start);
  }

  /* ---------- scenes ---------- */
  function goTo(id) {
    const sc = adventure.scenes[id];
    if (!sc) return console.error("Unknown scene", id);
    current = { id, ...sc };

    if (sc.checkpoint) state.checkpoint = { id, ...snapshot(state) };
    if (sc.ending === "checkpoint") return showCheckpoint();

    $("#scene-code").textContent = sc.code;
    $("#scene-title").textContent = sc.title;
    $("#score-pill").textContent = `${state.points} pts`;
    overlay.classList.remove("visible");
    overlay.innerHTML = "";
    placeholder.classList.remove("visible");
    screens.scene.classList.toggle("no-video", !sc.video);

    if (sc.video) playVideo(sc.video);
    else { video.removeAttribute("src"); video.load(); video.classList.add("hidden"); afterVideo(); }
  }

  function playVideo(src) {
    video.classList.remove("hidden");
    skipBtn.hidden = false;
    video.src = src;
    video.load();
    const p = video.play();
    if (p && p.catch) p.catch(() => { /* autoplay blocked — controls let the user start it */ });
  }

  function showPlaceholder() {
    video.classList.add("hidden");
    skipBtn.hidden = true;
    placeholder.innerHTML = `
      <div class="ph-code">${current.code}</div>
      <div class="ph-title">${current.title}</div>
      <div class="ph-note">Video not found:<br><code>${current.video}</code></div>
      <button class="btn primary" id="ph-continue">Continue ▶</button>`;
    placeholder.classList.add("visible");
    $("#ph-continue").addEventListener("click", () => { placeholder.classList.remove("visible"); afterVideo(); });
  }

  function afterVideo() {
    skipBtn.hidden = true;
    const sc = current;
    if (sc.ending) return showResults(sc.ending);
    if (sc.choices) return showChoices(sc);
    if (sc.next) return goTo(sc.next);
  }

  function showChoices(sc) {
    overlay.innerHTML = `<p class="prompt">${sc.prompt || "What do you do?"}</p>`;
    const list = document.createElement("div");
    list.className = "choices";
    sc.choices.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "btn choice";
      b.innerHTML = `<span class="choice-num">${String.fromCharCode(65 + i)}</span>${c.label}`;
      b.addEventListener("click", () => choose(sc, c));
      list.appendChild(b);
    });
    overlay.appendChild(list);
    overlay.classList.add("visible");
  }

  function choose(sc, c) {
    state.points += c.points || 0;
    Object.entries(c.traits || {}).forEach(([k, v]) => (state.traits[k] = (state.traits[k] || 0) + v));
    state.path.push({ scene: sc.code, choice: c.label });
    goTo(c.next);
  }

  /* ---------- checkpoint (6A1) ---------- */
  function showCheckpoint() {
    video.pause();
    $("#checkpoint-text").textContent = ENDINGS.checkpoint.text;
    show("checkpoint");
  }

  function retryFromCheckpoint() {
    const cp = state.checkpoint;
    state.points = cp.points;
    state.traits = { ...cp.traits };
    state.path = [...cp.path];
    state.retries += 1;
    show("scene");
    goTo(cp.id);
  }

  /* ---------- results ---------- */
  function showResults(endingKey) {
    video.pause();
    const ending = ENDINGS[endingKey];
    const max = maxPoints(adventure.start);
    const pct = max ? Math.round((state.points / max) * 100) : 0;

    // Personality = highest trait (ties go to the trait listed first in TRAITS)
    const topTrait = Object.keys(TRAITS).reduce((best, k) => (state.traits[k] > state.traits[best] ? k : best));
    const persona = PERSONALITIES[topTrait];

    $("#result-badge").textContent = ending.badge;
    $("#result-ending").textContent = ending.text;
    $("#result-score").textContent = state.points;
    $("#result-max").textContent = max;
    $("#result-bar").style.width = pct + "%";
    $("#result-retries").textContent = state.retries ? `Restarted from checkpoint ${state.retries}×` : "";

    $("#persona-name").textContent = persona.name;
    $("#persona-text").textContent = persona.text;
    $("#persona-roles").innerHTML = persona.roles.map((r) => `<li>${r}</li>`).join("");

    const maxTrait = Math.max(1, ...Object.values(state.traits));
    $("#trait-bars").innerHTML = Object.entries(TRAITS).map(([k, t]) => `
      <div class="trait">
        <span class="trait-label">${t.label}</span>
        <span class="trait-track"><span class="trait-fill${k === topTrait ? " top" : ""}" style="width:${(state.traits[k] / maxTrait) * 100}%"></span></span>
      </div>`).join("");

    const jobs = [...JOBS].sort((a, b) => (b.traits || []).includes(topTrait) - (a.traits || []).includes(topTrait));
    $("#job-list").innerHTML = jobs.map((j) => `
      <a class="job" href="${j.url}" target="_blank" rel="noopener">
        <span class="job-title">${j.title}</span>
        <span class="job-source">${j.source} ↗</span>
      </a>`).join("");

    $("#path-list").innerHTML = state.path.map((p) => `<li><b>${p.scene}</b> ${p.choice}</li>`).join("");

    show("results");
  }

  /* ---------- wiring ---------- */
  video.addEventListener("ended", afterVideo);
  video.addEventListener("error", () => { if (current && current.video) showPlaceholder(); });
  skipBtn.addEventListener("click", () => { video.pause(); afterVideo(); });
  $("#btn-retry-checkpoint").addEventListener("click", retryFromCheckpoint);
  $("#btn-quit").addEventListener("click", renderHome);
  $("#btn-play-again").addEventListener("click", () => start("photography"));
  $("#btn-home").addEventListener("click", renderHome);
  $("#btn-exit").addEventListener("click", () => { video.pause(); renderHome(); });

  renderHome();
})();
