/* Game engine — you normally only need to edit story.js */
(() => {
  const ADVENTURES = { photography: PHOTOGRAPHY };

  const $ = (sel) => document.querySelector(sel);
  // The adventure runs in a full-screen layer (#uyl-app) on top of the homepage;
  // the field choice ("home") is the Unlock Your Lane section on the page itself.
  const app = $("#uyl-app");
  const section = $("#unlock-your-lane");
  const screens = { scene: $("#screen-scene"), checkpoint: $("#screen-checkpoint"), results: $("#screen-results") };

  const video = $("#video");
  const placeholder = $("#video-placeholder");
  const overlay = $("#choice-overlay");
  const skipBtn = $("#skip-btn");

  let adventure = null;
  let state = null;
  let current = null;

  /* ---------- helpers ---------- */
  function show(name) {
    if (name !== "results") stopScoreRing();
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    if (name === "home") return closeApp();
    openApp();
    screens[name].classList.add("active");
    app.scrollTop = 0;
  }

  let lastFocus = null;
  function openApp() {
    if (!app.hidden) return;
    lastFocus = document.activeElement;
    app.hidden = false;
    document.body.classList.add("app-open"); // the page behind stops scrolling
  }

  function closeApp() {
    clearTimeout(imageTimer);
    stopIntro();
    video.pause();
    video.removeAttribute("src"); video.load();
    if (app.hidden) return;
    app.hidden = true;
    document.body.classList.remove("app-open");
    section.scrollIntoView({ block: "start" });
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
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

  // Most points one skill (trait) can earn on any single route, e.g. Technical Skill = 4
  function maxTraitPoints(trait, id = adventure.start, seen = new Set()) {
    const sc = adventure.scenes[id];
    if (!sc || seen.has(id) || sc.ending) return 0;
    seen.add(id);
    if (sc.choices) return Math.max(...sc.choices.map((c) => ((c.traits || {})[trait] || 0) + maxTraitPoints(trait, c.next, new Set(seen))));
    return sc.next ? maxTraitPoints(trait, sc.next, seen) : 0;
  }

  /* ---------- home ---------- */
  const LOCK_ICON = `<svg class="lane-lock" viewBox="0 0 24 30" aria-hidden="true"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="2" y="12" width="20" height="17" rx="2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="var(--bg)"/><rect x="11" y="19" width="2" height="5" fill="var(--bg)"/></svg>`;

  /* ---------- hover backgrounds / slideshow ---------- */
  const bgLayers = [$("#home-bg-a"), $("#home-bg-b")];
  let bgFront = 0, bgTimer = null, bgField = null;
  const loadedImages = {}; // field id -> list of image paths that actually loaded

  function preloadImages() {
    FIELDS.forEach((f) => {
      loadedImages[f.id] = [];
      (f.images || []).forEach((src) => {
        const img = new Image();
        img.onload = () => {
          // keep the order from story.js
          loadedImages[f.id].push(src);
          loadedImages[f.id].sort((x, y) => f.images.indexOf(x) - f.images.indexOf(y));
        };
        img.src = src;
      });
    });
  }

  function showBg(src) {
    const next = 1 - bgFront;
    bgLayers[next].style.backgroundImage = `url("${src}")`;
    bgLayers[next].classList.add("visible");
    bgLayers[bgFront].classList.remove("visible");
    bgFront = next;
  }

  function startBackground(fieldId) {
    if (bgField === fieldId) return;
    stopBackground();
    const imgs = loadedImages[fieldId] || [];
    if (!imgs.length) return;
    bgField = fieldId;
    let i = 0;
    showBg(imgs[0]);
    section.classList.add("has-bg");
    if (imgs.length > 1) {
      bgTimer = setInterval(() => { i = (i + 1) % imgs.length; showBg(imgs[i]); }, SLIDESHOW_SECONDS * 1000);
    }
  }

  function stopBackground() {
    clearInterval(bgTimer);
    bgTimer = null;
    bgField = null;
    bgLayers.forEach((l) => l.classList.remove("visible"));
    section.classList.remove("has-bg");
  }

  function renderHome() {
    const grid = $("#field-grid");
    grid.innerHTML = "";
    stopBackground();
    FIELDS.forEach((f) => {
      const btn = document.createElement("button");
      btn.className = "lane" + (f.available ? " open" : " locked");
      btn.setAttribute("role", "listitem");
      // aria-disabled (not disabled) so locked lanes still react to hover
      if (!f.available) btn.setAttribute("aria-disabled", "true");
      btn.setAttribute("aria-label", f.available ? `Start ${f.name}` : `${f.name} (locked, coming soon)`);
      btn.innerHTML = `
        <span class="lane-inner">
          <span class="lane-name">${f.name}</span>
          ${f.available ? `<span class="lane-go">Start &rarr;</span>` : LOCK_ICON}
        </span>`;
      btn.addEventListener("click", () => { if (f.available) start(f.id); });
      btn.addEventListener("mouseenter", () => startBackground(f.id));
      btn.addEventListener("focus", () => startBackground(f.id));
      btn.addEventListener("blur", stopBackground);
      grid.appendChild(btn);
    });
    grid.onmouseleave = stopBackground;
  }

  function goHome() {
    stopBackground();
    show("home");
  }

  function start(fieldId) {
    stopBackground();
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
    clearTimeout(imageTimer);
    stopIntro();

    if (sc.checkpoint) state.checkpoint = { id, ...snapshot(state) };
    if (sc.ending === "checkpoint") return showCheckpoint();

    $("#scene-code").textContent = sc.code;
    $("#scene-title").textContent = sc.title;
    $("#score-pill").textContent = `${state.points} pts`;
    overlay.classList.remove("visible");
    overlay.innerHTML = "";
    placeholder.classList.remove("visible");
    sceneImage.classList.add("hidden");
    screens.scene.classList.toggle("no-video", !sc.video && !sc.image);

    if (sc.image) showImage(sc);
    else if (sc.video) playVideo(sc.video);
    else { video.removeAttribute("src"); video.load(); video.classList.add("hidden"); afterVideo(); }
  }

  /* Gentle video start: show the first frame in black and white, fade it into colour,
     then start playing (VIDEO_INTRO_SECONDS in story.js sets the length of the fade). */
  const INTRO_HOLD_MS = 400; // how long the black-and-white first frame stays before fading
  let introTimer = null;
  let introToken = 0;

  function stopIntro() {
    introToken++;
    soundBtn.hidden = true;
    clearTimeout(introTimer);
    introTimer = null;
    video.classList.remove("pre");
  }

  // Videos have no play button. If a browser blocks playback with sound,
  // play muted instead and offer a "Tap for sound" button.
  const soundBtn = $("#sound-btn");
  function startPlaying() {
    const p = video.play();
    if (!p || !p.catch) return;
    p.then(() => { if (video.muted) soundBtn.hidden = false; }).catch(() => {
      if (!video.getAttribute("src")) return; // player already moved on
      video.muted = true;
      video.play().then(() => { soundBtn.hidden = false; }).catch(() => showPlaceholder());
    });
  }
  soundBtn.addEventListener("click", () => { video.muted = false; soundBtn.hidden = true; });

  function playVideo(src) {
    stopIntro();
    const token = introToken;
    const fadeMs = (typeof VIDEO_INTRO_SECONDS === "number" ? VIDEO_INTRO_SECONDS : 1.2) * 1000;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    video.classList.remove("hidden");
    skipBtn.textContent = "Skip ⏭";
    skipBtn.hidden = false;
    if (reduceMotion || fadeMs <= 0) {
      video.src = src; video.load(); startPlaying();
      return;
    }
    video.style.setProperty("--intro-ms", fadeMs + "ms");
    video.classList.add("pre"); // black and white, no transition
    // "#t=0.001" makes iPhones draw the first frame before playing
    video.src = src + "#t=0.001";
    video.load();
    video.addEventListener("loadeddata", () => {
      if (token !== introToken) return; // player already moved on
      introTimer = setTimeout(() => {
        if (token !== introToken) return;
        video.classList.remove("pre"); // fades into colour
        introTimer = setTimeout(() => {
          if (token === introToken && video.paused) startPlaying();
        }, fadeMs);
      }, INTRO_HOLD_MS);
    }, { once: true });
  }

  /* ---------- photo scenes (image instead of video) ---------- */
  const sceneImage = $("#scene-image");
  const shutterFlash = $("#shutter-flash");
  let imageTimer = null;

  // camera click, played together with the flash when a photo is taken
  const shutterSound = new Audio("sounds/camera-click.mp3");
  shutterSound.preload = "auto";
  function playShutter() {
    shutterSound.currentTime = 0;
    const p = shutterSound.play();
    if (p && p.catch) p.catch(() => { /* sound blocked or unavailable: the flash still shows */ });
  }

  function showImage(sc) {
    video.pause();
    video.removeAttribute("src"); video.load();
    video.classList.add("hidden");
    sceneImage.onload = () => {
      if (current.image !== sc.image) return; // player already moved on
      sceneImage.classList.remove("hidden");
      // camera-flash effect, as if the photo has just been taken
      shutterFlash.classList.remove("flash"); void shutterFlash.offsetWidth; shutterFlash.classList.add("flash");
      playShutter();
      skipBtn.textContent = "Continue ⏭";
      skipBtn.hidden = false;
      imageTimer = setTimeout(afterVideo, (sc.imageSeconds || 5) * 1000);
    };
    sceneImage.onerror = () => { if (current.image === sc.image) showPlaceholder(); };
    sceneImage.alt = sc.title;
    sceneImage.src = sc.image;
  }

  function showPlaceholder() {
    video.classList.add("hidden");
    skipBtn.hidden = true;
    placeholder.innerHTML = `
      <div class="ph-code">${current.code}</div>
      <div class="ph-title">${current.title}</div>
      <div class="ph-note">${current.image ? "Photo" : "Video"} not found:<br><code>${current.image || current.video}</code></div>
      <button class="btn primary" id="ph-continue">Continue ▶</button>`;
    placeholder.classList.add("visible");
    $("#ph-continue").addEventListener("click", () => { placeholder.classList.remove("visible"); afterVideo(); });
  }

  function afterVideo() {
    clearTimeout(imageTimer);
    stopIntro();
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
    // sceneId + index let the journey on the results page show every option of this decision
    state.path.push({ sceneId: sc.id, index: sc.choices.indexOf(c), scene: sc.code, choice: c.label, points: c.points || 0 });
    goTo(c.next);
  }

  /* ---------- checkpoint (6A1) ---------- */
  function showCheckpoint() {
    video.pause();
    // the choice that led here keeps its points, so a penalty sticks
    const last = state.path[state.path.length - 1];
    if (last) last.checkpoint = true;
    const lost = last && last.points < 0 ? ` That cost you ${-last.points} points.` : "";
    $("#checkpoint-text").textContent = ENDINGS.checkpoint.text + lost;
    show("checkpoint");
  }

  function retryFromCheckpoint() {
    // points, traits and the choice list are kept as they are,
    // so the choice that led to the checkpoint (and its penalty) still counts
    state.retries += 1;
    show("scene");
    goTo(state.checkpoint.id);
  }

  /* ---------- results ---------- */
  function showResults(endingKey) {
    video.pause();
    const ending = ENDINGS[endingKey];
    const max = maxPoints(adventure.start);

    // Personality = highest trait (ties go to the trait listed first in TRAITS)
    const topTrait = Object.keys(TRAITS).reduce((best, k) => (state.traits[k] > state.traits[best] ? k : best));
    const persona = PERSONALITIES[topTrait];

    $("#result-badge").textContent = ending.badge;
    $("#result-ending").textContent = ending.text;
    $("#result-max").textContent = max;
    $("#result-retries").textContent = state.retries ? `Restarted from checkpoint ${state.retries}×` : "";

    renderJourney(ending, persona, topTrait, max);
    renderJobs();

    show("results");
    animateScoreRing(state.points, max);
  }

  /* ---------- section 2: the journey as a flow chart ---------- */
  const fmtPts = (n) => (n > 0 ? "+" : n < 0 ? "−" : "±") + Math.abs(n);
  const ptsClass = (n) => (n > 0 ? "gain" : n < 0 ? "loss" : "zero");

  function traitChips(traits) {
    const list = Object.entries(traits || {}).filter(([, v]) => v > 0);
    if (!list.length) return `<span class="j-chip none">No skill points</span>`;
    return list.map(([k, v]) => `<span class="j-chip">+${v} ${TRAITS[k].label}</span>`).join("");
  }

  function renderJourney(ending, persona, topTrait, max) {
    let running = 0;
    const steps = [];
    state.path.forEach((p, n) => {
      const sc = adventure.scenes[p.sceneId];
      running += p.points;
      const options = sc.choices.map((c, i) => {
        const chosen = i === p.index;
        return `
          <button type="button" class="j-opt${chosen ? " chosen" : ""}" data-step="${n}" data-i="${i}" aria-expanded="false">
            ${chosen ? `<span class="j-yours">Your choice</span>` : ""}
            <span class="j-opt-label">${c.label}</span>
            <span class="j-pts ${ptsClass(c.points || 0)}">${fmtPts(c.points || 0)} pts</span>
          </button>`;
      }).join("");
      steps.push(`
        <li class="j-step">
          <div class="j-head">
            <span class="j-num">${n + 1}</span>
            <span class="j-name">${sc.step || sc.title}</span>
            <span class="j-running">${running} pts</span>
          </div>
          <p class="j-q">${sc.prompt}</p>
          <div class="j-options" style="--cols:${sc.choices.length}">${options}</div>
          <div class="j-detail" id="j-detail-${n}" hidden></div>
        </li>`);
      if (p.checkpoint) {
        steps.push(`
        <li class="j-step j-checkpoint">
          <span class="j-cp-icon" aria-hidden="true">↺</span>
          <div><b>Checkpoint</b><p>The sponsor's moment passed without you, so you went back to the sponsor request.</p></div>
        </li>`);
      }
    });

    // each bar is full only at the most points that skill can earn on any route
    const traitMax = Object.fromEntries(Object.keys(TRAITS).map((k) => [k, Math.max(1, maxTraitPoints(k))]));
    steps.push(`
      <li class="j-step j-end">
        <p class="j-end-label">Finish</p>
        <p class="j-end-badge">${ending.badge}</p>
        <p class="j-end-score">${state.points} of ${max} pts</p>
      </li>
      <li class="j-step j-persona">
        <p class="eyebrow">Your photographer personality</p>
        <h3 class="j-persona-name">${persona.name}</h3>
        <p class="j-persona-text">${persona.text}</p>
        <div class="traits">${Object.entries(TRAITS).map(([k, t]) => `
          <div class="trait">
            <span class="trait-label">${t.label}</span>
            <span class="trait-track"><span class="trait-fill${k === topTrait ? " top" : ""}" style="width:${Math.min(100, (state.traits[k] / traitMax[k]) * 100)}%"></span></span>
            <span class="trait-val">${state.traits[k]}<small> / ${traitMax[k]}</small></span>
          </div>`).join("")}
        </div>
        <p class="j-roles-title">Roles that could suit you</p>
        <ul class="roles">${persona.roles.map((r) => `<li>${r}</li>`).join("")}</ul>
      </li>`);
    $("#journey").innerHTML = steps.join("");
    // steps appear one after another once the results are revealed
    $("#journey").querySelectorAll(".j-step").forEach((li, n) => li.style.setProperty("--d", n));
  }

  // click a choice in the journey: explain its points and skill points
  $("#journey").addEventListener("click", (e) => {
    const btn = e.target.closest(".j-opt");
    if (!btn) return;
    const n = +btn.dataset.step, i = +btn.dataset.i;
    const p = state.path[n];
    const c = adventure.scenes[p.sceneId].choices[i];
    const detail = $(`#j-detail-${n}`);
    const row = btn.parentElement;
    const wasOpen = btn.getAttribute("aria-expanded") === "true";
    row.querySelectorAll(".j-opt").forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (wasOpen) { detail.hidden = true; return; }
    btn.setAttribute("aria-expanded", "true");
    const pts = c.points || 0;
    detail.innerHTML = `
      <div class="j-detail-head">
        <span class="j-detail-tag">${i === p.index ? "Your choice" : "Not chosen"}</span>
        <b>${c.label}</b>
        <span class="j-pts ${ptsClass(pts)}">${fmtPts(pts)} pts</span>
      </div>
      <p>${c.why || ""}</p>
      <div class="j-chips">${traitChips(c.traits)}</div>`;
    detail.hidden = false;
  });

  /* ---------- section 3: the six best-matching vacancies ---------- */
  function renderJobs() {
    // a job scores the player's points in the traits it suits; ties keep the order from story.js
    const scored = JOBS.map((j, order) => ({
      j, order, score: (j.traits || []).reduce((sum, t) => sum + (state.traits[t] || 0), 0),
    })).sort((a, b) => b.score - a.score || a.order - b.order).slice(0, 6);
    $("#job-list").innerHTML = scored.map(({ j }) => {
      const matches = (j.traits || []).filter((t) => state.traits[t] > 0).map((t) => TRAITS[t].label);
      return `
      <a class="job" href="${j.url}" target="_blank" rel="noopener">
        <h3>${j.title}</h3>
        <p class="company">${j.company}</p>
        <p class="meta"><span class="ico-pin">${j.location}</span><span class="ico-clock">${j.date}</span></p>
        <p class="tags">${j.tags}</p>
        ${matches.length ? `<p class="job-match">✓ Matches your ${matches.join(" and ")}</p>` : ""}
      </a>`;
    }).join("");
  }

  /* ---------- score ring animation ---------- */
  const RING_SECONDS = 2.2;   // how long the ring takes to fill
  const BADGE_SECONDS = 2;    // how long the ending title + text show before scrolling is allowed
  const ringFill = $("#ring-fill");
  const RING_LENGTH = 2 * Math.PI * 88; // circumference of the ring (r = 88)
  let ringFrame = null;
  let badgeTimer = null;

  function animateScoreRing(points, max) {
    cancelAnimationFrame(ringFrame);
    clearTimeout(badgeTimer);
    const target = max ? Math.max(0, Math.min(1, points / max)) : 0;
    const rest = $("#results-rest");
    const hint = $("#scroll-hint");
    const badge = $("#result-ending-wrap");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduceMotion ? 0 : RING_SECONDS * 1000;

    // lock scrolling and hide the rest until the ring is full
    app.classList.add("scroll-locked");
    rest.classList.remove("revealed");
    hint.classList.remove("visible");
    badge.classList.remove("visible");
    ringFill.style.strokeDasharray = RING_LENGTH;
    ringFill.style.strokeDashoffset = RING_LENGTH;
    $("#result-score").textContent = 0;

    const t0 = performance.now();
    const tick = (now) => {
      const t = duration ? Math.min(1, (now - t0) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3); // ease-out
      ringFill.style.strokeDashoffset = RING_LENGTH * (1 - target * eased);
      $("#result-score").textContent = Math.round(points * eased);
      if (t < 1) { ringFrame = requestAnimationFrame(tick); return; }
      ringFrame = null;
      // 1) ring is full: show the ending title, then its text, under it
      badge.classList.add("visible");
      // 2) after a moment, allow scrolling to the rest of the results
      badgeTimer = setTimeout(() => {
        app.classList.remove("scroll-locked");
        rest.classList.add("revealed");
        hint.classList.add("visible");
      }, reduceMotion ? 0 : BADGE_SECONDS * 1000);
    };
    ringFrame = requestAnimationFrame(tick);
  }

  function stopScoreRing() {
    cancelAnimationFrame(ringFrame);
    clearTimeout(badgeTimer);
    ringFrame = null;
    app.classList.remove("scroll-locked");
  }

  /* ---------- wiring ---------- */
  $("#scroll-hint").addEventListener("click", () => $("#results-rest").scrollIntoView({ behavior: "smooth" }));
  video.addEventListener("ended", afterVideo);
  video.addEventListener("error", () => { if (current && current.video) showPlaceholder(); });
  skipBtn.addEventListener("click", () => { video.pause(); afterVideo(); });
  $("#btn-retry-checkpoint").addEventListener("click", retryFromCheckpoint);
  $("#btn-quit").addEventListener("click", goHome);
  $("#btn-play-again").addEventListener("click", () => start("photography"));
  $("#btn-home").addEventListener("click", goHome);
  $("#btn-exit").addEventListener("click", goHome);
  $("#btn-close-results").addEventListener("click", goHome);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !app.hidden) goHome(); });

  preloadImages();
  renderHome();
})();
