/**
 * Eco Village – UI & HUD Controller (with DOM dirty-checking for smooth 60fps play)
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.UIManager = class UIManager {
  constructor(storage, audio) {
    this.storage = storage;
    this.audio = audio;
    this.game = null;
    this.toastTimer = null;
    this.resetArmTimer = null;
    this.isResetArmed = false;
    this.hudCache = {};

    this.screens = {
      MAIN_MENU: document.getElementById("screen-main-menu"),
      HOW_TO_PLAY: document.getElementById("screen-how-to-play"),
      LEVEL_SELECT: document.getElementById("screen-level-select"),
      LEVEL_INTRO: document.getElementById("screen-level-intro"),
      SETTINGS: document.getElementById("screen-settings"),
      PAUSED: document.getElementById("screen-pause"),
      LEVEL_COMPLETE: document.getElementById("screen-level-complete"),
      GAME_OVER: document.getElementById("screen-game-over"),
      FINAL_VICTORY: document.getElementById("screen-final-victory")
    };

    this.gameShell = document.getElementById("game-shell");
    this.menuCanvas = document.getElementById("menu-bg-canvas");
    this.gameCanvas = document.getElementById("game-canvas");
    this.hud = document.getElementById("hud");
    this.touchControls = document.getElementById("touch-controls");
    this.touchActBtn = document.getElementById("btn-touch-interact");
    this.touchActLabel = document.getElementById("touch-act-label");
    this.toastEl = document.getElementById("hud-toast");
    this.resetJoystick = () => {};

    // Cached HUD element references
    this.dom = {
      levelBadge: document.getElementById("hud-level-badge"),
      levelName: document.getElementById("hud-level-name"),
      timer: document.getElementById("hud-timer"),
      timerPill: document.getElementById("hud-timer-pill"),
      score: document.getElementById("hud-score"),
      envMark: document.getElementById("res-threshold-env"),
      polMark: document.getElementById("res-threshold-pollution"),
      bpCount: document.getElementById("bp-count"),
      bpItems: document.getElementById("bp-items"),
      objList: document.getElementById("hud-objectives-list"),
      res: {
        water: {
          bar: document.getElementById("res-bar-water"),
          val: document.getElementById("res-val-water"),
          card: document.getElementById("res-card-water")
        },
        energy: {
          bar: document.getElementById("res-bar-energy"),
          val: document.getElementById("res-val-energy"),
          card: document.getElementById("res-card-energy")
        },
        food: {
          bar: document.getElementById("res-bar-food"),
          val: document.getElementById("res-val-food"),
          card: document.getElementById("res-card-food")
        },
        env: {
          bar: document.getElementById("res-bar-env"),
          val: document.getElementById("res-val-env"),
          card: document.getElementById("res-card-env")
        },
        pollution: {
          bar: document.getElementById("res-bar-pollution"),
          val: document.getElementById("res-val-pollution"),
          card: document.getElementById("res-card-pollution")
        }
      }
    };
  }

  attachGame(game) {
    this.game = game;
    this.bindUIEvents();
    this.refreshSoundButtons();
    this.refreshMainMenuStats();
    this.syncSettingsUI();
  }

  bindUIEvents() {
    const g = this.game;

    document.getElementById("btn-start-game").addEventListener("click", () => {
      this.audio.playClick();
      const targetLevel = this.storage.data.unlockedLevel || 1;
      g.openLevelIntro(targetLevel);
    });

    document.getElementById("btn-level-select").addEventListener("click", () => {
      this.audio.playClick();
      this.renderLevelCards();
      g.setState("LEVEL_SELECT");
    });

    document.getElementById("btn-how-to-play").addEventListener("click", () => {
      this.audio.playClick();
      g.setState("HOW_TO_PLAY");
    });

    document.getElementById("btn-settings").addEventListener("click", () => {
      this.audio.playClick();
      this.syncSettingsUI();
      g.setState("SETTINGS");
    });

    document.getElementById("btn-howto-play-now").addEventListener("click", () => {
      this.audio.playClick();
      g.openLevelIntro(this.storage.data.unlockedLevel || 1);
    });

    document.querySelectorAll(".btn-back-menu").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.audio.playClick();
        this.refreshMainMenuStats();
        g.setState("MAIN_MENU");
      });
    });

    const toggleSound = () => {
      this.audio.toggle();
      this.refreshSoundButtons();
      this.syncSettingsUI();
    };
    document.getElementById("btn-menu-sound").addEventListener("click", toggleSound);
    document.getElementById("btn-hud-sound").addEventListener("click", toggleSound);
    document.getElementById("btn-pause-sound").addEventListener("click", toggleSound);
    document.getElementById("setting-sound-toggle").addEventListener("click", toggleSound);

    const volSlider = document.getElementById("setting-volume");
    volSlider.addEventListener("input", (e) => {
      const val = Number(e.target.value) / 100;
      this.audio.setVolume(val);
      document.getElementById("setting-volume-val").textContent = `${e.target.value}%`;
    });

    document.getElementById("setting-touch-mode").addEventListener("change", (e) => {
      this.storage.updateSettings({ touchMode: e.target.value });
      this.updateTouchVisibility();
    });

    document.getElementById("setting-particles").addEventListener("change", (e) => {
      this.storage.updateSettings({ particles: e.target.value });
    });

    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      const msg = document.getElementById("reset-confirm-msg");
      if (!this.isResetArmed) {
        this.isResetArmed = true;
        msg.classList.remove("hidden");
        clearTimeout(this.resetArmTimer);
        this.resetArmTimer = setTimeout(() => {
          this.isResetArmed = false;
          msg.classList.add("hidden");
        }, 4000);
      } else {
        this.isResetArmed = false;
        clearTimeout(this.resetArmTimer);
        msg.classList.add("hidden");
        this.storage.resetAll();
        this.audio.playClean();
        this.refreshMainMenuStats();
        this.renderLevelCards();
        this.showToast("Saved progress cleared.", 2400);
      }
    });

    document.getElementById("btn-intro-back").addEventListener("click", () => {
      this.audio.playClick();
      this.renderLevelCards();
      g.setState("LEVEL_SELECT");
    });

    document.getElementById("btn-begin-level").addEventListener("click", () => {
      this.audio.playClick();
      this.hudCache = {};
      g.startLevel(g.selectedLevelId);
    });

    document.getElementById("btn-hud-pause").addEventListener("click", () => {
      g.pauseGame();
    });

    document.getElementById("btn-toggle-obj").addEventListener("click", (e) => {
      const collapsed = this.dom.objList.classList.toggle("collapsed");
      e.target.textContent = collapsed ? "▸" : "▾";
    });

    document.getElementById("btn-resume").addEventListener("click", () => g.resumeGame());
    document.getElementById("btn-pause-restart").addEventListener("click", () => {
      this.hudCache = {};
      g.restartLevel();
    });
    document.getElementById("btn-pause-menu").addEventListener("click", () => {
      this.audio.playClick();
      this.refreshMainMenuStats();
      g.setState("MAIN_MENU");
    });

    document.getElementById("btn-complete-menu").addEventListener("click", () => {
      this.audio.playClick();
      this.refreshMainMenuStats();
      g.setState("MAIN_MENU");
    });

    document.getElementById("btn-complete-replay").addEventListener("click", () => {
      this.audio.playClick();
      this.hudCache = {};
      g.startLevel(g.currentLevel.id);
    });

    document.getElementById("btn-next-level").addEventListener("click", () => {
      this.audio.playClick();
      const nextId = g.currentLevel.id + 1;
      if (nextId <= 3) {
        g.openLevelIntro(nextId);
      } else {
        this.populateFinalVictory();
        g.setState("FINAL_VICTORY");
      }
    });

    document.getElementById("btn-retry-level").addEventListener("click", () => {
      this.hudCache = {};
      g.restartLevel();
    });

    document.getElementById("btn-gameover-menu").addEventListener("click", () => {
      this.audio.playClick();
      this.refreshMainMenuStats();
      g.setState("MAIN_MENU");
    });

    document.getElementById("btn-victory-menu").addEventListener("click", () => {
      this.audio.playClick();
      this.refreshMainMenuStats();
      g.setState("MAIN_MENU");
    });

    document.getElementById("btn-play-again").addEventListener("click", () => {
      this.audio.playClick();
      g.openLevelIntro(1);
    });

    this.bindTouchControls();
  }

  bindTouchControls() {
    const g = this.game;
    const zone = document.getElementById("joystick-zone");
    const base = document.getElementById("joystick-base");
    const knob = document.getElementById("joystick-knob");

    let activePointerId = null;

    const resetStick = () => {
      activePointerId = null;
      g.touchDir = { x: 0, y: 0 };
      if (knob) knob.style.transform = "translate(0px, 0px)";
    };
    this.resetJoystick = resetStick;

    const updateStick = (clientX, clientY) => {
      if (!base || !knob) return;
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxDist = Math.max(24, rect.width * 0.38);

      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;

      const norm = Math.min(1, dist / maxDist);
      if (norm < 0.14) {
        g.touchDir = { x: 0, y: 0 };
      } else {
        const len = Math.hypot(dx, dy) || 1;
        g.touchDir = { x: (dx / len) * norm, y: (dy / len) * norm };
      }
    };

    if (zone) {
      zone.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        activePointerId = e.pointerId;
        if (typeof zone.setPointerCapture === "function") {
          try { zone.setPointerCapture(e.pointerId); } catch {}
        }
        updateStick(e.clientX, e.clientY);
      });

      zone.addEventListener("pointermove", (e) => {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();
        updateStick(e.clientX, e.clientY);
      });

      const onEnd = (e) => {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();
        resetStick();
      };
      zone.addEventListener("pointerup", onEnd);
      zone.addEventListener("pointercancel", onEnd);
    }

    document.getElementById("btn-touch-interact").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (g.state === "PLAYING") g.handleSmartAction();
    });

    document.getElementById("btn-touch-station").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (g.state === "PLAYING") g.handleStationE();
    });
  }

  syncScreen(state) {
    Object.values(this.screens).forEach((el) => {
      if (el) el.classList.remove("active");
    });

    if (this.screens[state]) {
      this.screens[state].classList.add("active");
    }

    const inGameplay = ["PLAYING", "PAUSED", "LEVEL_COMPLETE", "GAME_OVER"].includes(state);
    this.menuCanvas.classList.toggle("hidden", inGameplay);
    this.gameCanvas.classList.toggle("hidden", !inGameplay);
    this.hud.classList.toggle("hidden", state !== "PLAYING" && state !== "PAUSED");
    if (this.gameShell) this.gameShell.classList.toggle("playing-mode", inGameplay);

    if (state !== "PLAYING") this.resetJoystick();
    this.updateTouchVisibility(state);
  }

  updateTouchVisibility(state = this.game ? this.game.state : "MAIN_MENU") {
    const mode = this.storage.data.settings.touchMode || "auto";
    const isTouchCapable = "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
    const shouldShow = state === "PLAYING" && (mode === "on" || (mode === "auto" && isTouchCapable));
    this.touchControls.classList.toggle("hidden", !shouldShow);
  }

  refreshSoundButtons() {
    const on = this.audio.enabled;
    document.getElementById("menu-sound-label").textContent = `Sound: ${on ? "ON" : "OFF"}`;
    document.getElementById("btn-pause-sound").textContent = `Sound: ${on ? "ON" : "OFF"}`;
    document.getElementById("setting-sound-toggle").textContent = on ? "ON" : "OFF";

    const hudSoundSvg = document.getElementById("hud-sound-svg");
    if (hudSoundSvg) {
      hudSoundSvg.innerHTML = on
        ? '<path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/>'
        : '<path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm11.5 3l3.2 3.2-1.4 1.4L14.1 13.4l-3.2 3.2-1.4-1.4 3.2-3.2-3.2-3.2 1.4-1.4 3.2 3.2 3.2-3.2 1.4 1.4-3.2 3.2z"/>';
    }
  }

  syncSettingsUI() {
    const s = this.storage.data.settings;
    const pct = Math.round((typeof s.volume === "number" ? s.volume : 0.75) * 100);
    document.getElementById("setting-volume").value = pct;
    document.getElementById("setting-volume-val").textContent = `${pct}%`;
    document.getElementById("setting-touch-mode").value = s.touchMode || "auto";
    document.getElementById("setting-particles").value = s.particles || "high";
    this.refreshSoundButtons();
  }

  refreshMainMenuStats() {
    document.getElementById("menu-best-score").textContent = this.storage.getBestTotalScore().toLocaleString();
    document.getElementById("menu-best-stars").textContent = `${this.storage.getTotalStars()} / 9 ★`;
  }

  renderStarsHtml(stars) {
    return `${"★".repeat(stars)}<span class="star-empty">${"★".repeat(3 - stars)}</span>`;
  }

  renderLevelCards() {
    const container = document.getElementById("level-cards-container");
    container.innerHTML = "";
    const unlocked = this.storage.data.unlockedLevel;

    for (const lvl of window.EcoVillage.LEVELS) {
      const save = this.storage.data.levels[lvl.id] || { bestScore: 0, stars: 0, completed: false };
      const isLocked = lvl.id > unlocked;

      const card = document.createElement("article");
      card.className = `level-card${isLocked ? " locked" : ""}`;

      card.innerHTML = `
        <div>
          <div class="level-card-top">
            <span class="pill pill-forest">STAGE ${lvl.id}</span>
            <span class="pill pill-mint">${lvl.difficulty}</span>
          </div>
          <h3 style="margin-top:10px">${lvl.name}</h3>
          <p style="margin-top:6px">${lvl.theme}</p>
        </div>
        <div class="level-stars" aria-label="${save.stars} out of 3 stars">${isLocked ? "LOCKED" : this.renderStarsHtml(save.stars)}</div>
        <div class="level-meta">
          <span>Best: ${save.bestScore}</span>
          <span>Time: ${this.formatTime(lvl.timeLimit)}</span>
        </div>
        <button class="btn ${isLocked ? "btn-outline" : "btn-primary"}" ${isLocked ? "disabled" : ""}>
          ${isLocked ? "Clear Stage " + (lvl.id - 1) : save.completed ? "Replay" : "Play"}
        </button>
      `;

      if (!isLocked) {
        card.querySelector("button").addEventListener("click", () => {
          this.audio.playClick();
          this.game.openLevelIntro(lvl.id);
        });
      }
      container.appendChild(card);
    }
  }

  populateLevelIntro(lvl) {
    document.getElementById("intro-level-badge").textContent = `STAGE ${lvl.id}`;
    document.getElementById("intro-difficulty-badge").textContent = lvl.difficulty;
    document.getElementById("intro-timer-badge").textContent = this.formatTime(lvl.timeLimit);
    document.getElementById("intro-title").textContent = lvl.name;
    document.getElementById("intro-theme").textContent = lvl.theme;
    document.getElementById("intro-learning").textContent = lvl.learningObjective;

    const list = document.getElementById("intro-objectives");
    list.innerHTML = "";
    const obj = lvl.objectives;
    const rows = [];
    if (obj.waterDelivered > 0) rows.push({ cls: "dot-water", text: `Deliver ${obj.waterDelivered} Water to the Water Tank` });
    if (obj.energyGenerated > 0) rows.push({ cls: "dot-energy", text: `Generate ${obj.energyGenerated} Clean Energy (Solar & Wind)` });
    if (obj.foodDelivered > 0) rows.push({ cls: "dot-food", text: `Deliver ${obj.foodDelivered} Food to the Food Barn` });
    if (obj.treesPlanted > 0) rows.push({ cls: "dot-tree", text: `Plant ${obj.treesPlanted} Trees on soil plots` });
    if (obj.zonesCleaned > 0) rows.push({ cls: "dot-clean", text: `Scrub ${obj.zonesCleaned} Pollution Zones` });
    rows.push({ cls: "dot-eco", text: `Keep Eco Health at ${lvl.minEnvHealth}%+ and Pollution under ${lvl.maxPollution}%` });

    for (const r of rows) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="obj-dot ${r.cls}"></span><span>${r.text}</span>`;
      list.appendChild(li);
    }
  }

  updateHUD(game) {
    const lvl = game.currentLevel;
    const res = game.resources;
    if (!lvl) return;

    const c = this.hudCache;
    if (c.levelId !== lvl.id) {
      c.levelId = lvl.id;
      this.dom.levelBadge.textContent = `LVL ${lvl.id}`;
      this.dom.levelName.textContent = lvl.name;
      this.dom.envMark.style.display = "block";
      this.dom.envMark.style.left = `${lvl.minEnvHealth}%`;
      this.dom.polMark.style.display = "block";
      this.dom.polMark.style.left = `${lvl.maxPollution}%`;
    }

    // Timer (only mutate DOM when second/state changes)
    const timerStr = this.formatTime(game.timeRemaining);
    if (c.timerStr !== timerStr) {
      c.timerStr = timerStr;
      this.dom.timer.textContent = timerStr;
      const tier = game.timeRemaining <= 20 ? "critical" : game.timeRemaining <= 40 ? "warning" : "normal";
      if (c.timerTier !== tier) {
        c.timerTier = tier;
        this.dom.timerPill.classList.remove("warning", "critical");
        if (tier !== "normal") this.dom.timerPill.classList.add(tier);
      }
    }

    // Score
    const scoreStr = String(Math.max(0, Math.round(game.actionScore)));
    if (c.scoreStr !== scoreStr) {
      c.scoreStr = scoreStr;
      this.dom.score.textContent = scoreStr;
    }

    // Resource bars (only mutate DOM when displayed text or integer % changes)
    this.setResBar("water", res.water, res.maxCapacity, `${res.water.toFixed(1)}/${res.maxCapacity}`, res.isLow("water"));
    this.setResBar("energy", res.energy, res.maxCapacity, `${res.energy.toFixed(1)}/${res.maxCapacity}`, res.isLow("energy"));
    this.setResBar("food", res.food, res.maxCapacity, `${res.food.toFixed(1)}/${res.maxCapacity}`, res.isLow("food"));
    this.setResBar("env", res.environment, 100, `${Math.round(res.environment)}%`, res.isLow("environment"));
    this.setResBar("pollution", res.pollution, 100, `${Math.round(res.pollution)}%`, res.isLow("pollution"));

    // Backpack
    const bp = game.player.backpack;
    const bpCount = `${game.player.getCarryCount()}/${game.player.maxCarry}`;
    const parts = [];
    if (bp.water > 0) parts.push(`Water x${bp.water}`);
    if (bp.food > 0) parts.push(`Food x${bp.food}`);
    const bpItemsStr = parts.length ? parts.join(", ") : "Empty";
    if (c.bpCount !== bpCount || c.bpItemsStr !== bpItemsStr) {
      c.bpCount = bpCount;
      c.bpItemsStr = bpItemsStr;
      this.dom.bpCount.textContent = bpCount;
      this.dom.bpItems.textContent = bpItemsStr;
    }

    // Objective Checklist (only rebuild HTML if values actually changed)
    const obj = lvl.objectives;
    const p = game.progress;
    const rows = [];
    if (obj.waterDelivered > 0) {
      rows.push({
        label: "Water",
        val: `${Math.min(p.waterDelivered, obj.waterDelivered)}/${obj.waterDelivered}`,
        done: p.waterDelivered >= obj.waterDelivered
      });
    }
    if (obj.energyGenerated > 0) {
      rows.push({
        label: "Clean Power",
        val: `${Math.min(p.energyGenerated, obj.energyGenerated)}/${obj.energyGenerated}`,
        done: p.energyGenerated >= obj.energyGenerated
      });
    }
    if (obj.foodDelivered > 0) {
      rows.push({
        label: "Food",
        val: `${Math.min(p.foodDelivered, obj.foodDelivered)}/${obj.foodDelivered}`,
        done: p.foodDelivered >= obj.foodDelivered
      });
    }
    if (obj.requireSolarAndWind) {
      const sOk = game.stationActivationSet.has("solar_panel");
      const wOk = game.stationActivationSet.has("wind_turbine");
      rows.push({
        label: "Solar & Wind",
        val: `${(sOk ? 1 : 0) + (wOk ? 1 : 0)}/2`,
        done: sOk && wOk
      });
    }
    if (obj.treesPlanted > 0) {
      rows.push({
        label: "Plant Trees",
        val: `${p.treesPlanted}/${obj.treesPlanted}`,
        done: p.treesPlanted >= obj.treesPlanted
      });
    }
    if (obj.zonesCleaned > 0) {
      rows.push({
        label: "Clean Zones",
        val: `${p.zonesCleaned}/${obj.zonesCleaned}`,
        done: p.zonesCleaned >= obj.zonesCleaned
      });
    }
    const envRounded = Math.round(res.environment);
    rows.push({
      label: `Eco ${lvl.minEnvHealth}%+`,
      val: `${envRounded}%`,
      done: res.environment >= lvl.minEnvHealth,
      alert: res.environment < lvl.minEnvHealth + 6
    });
    if (lvl.maxPollution < 100) {
      const polRounded = Math.round(res.pollution);
      rows.push({
        label: `Pol <${lvl.maxPollution}%`,
        val: `${polRounded}%`,
        done: res.pollution < lvl.maxPollution,
        alert: res.pollution > lvl.maxPollution - 8
      });
    }

    const objHtml = rows
      .map((r) => {
        const cls = r.done ? (r.alert ? "obj-item alert" : "obj-item done") : "obj-item";
        return `<li class="${cls}"><span>${r.label}</span><span>${r.val}${r.done ? " ✓" : ""}</span></li>`;
      })
      .join("");

    if (c.objHtml !== objHtml) {
      c.objHtml = objHtml;
      this.dom.objList.innerHTML = objHtml;
    }

    // Update mobile smart action button cue
    const nextMobileLabel = game.nearestPrompt ? game.nearestPrompt.mobileLabel : "COLLECT";
    const hasTarget = Boolean(game.nearestPrompt && game.nearestPrompt.mobileLabel !== "WAIT");
    if (c.mobileLabel !== nextMobileLabel || c.hasTarget !== hasTarget) {
      c.mobileLabel = nextMobileLabel;
      c.hasTarget = hasTarget;
      if (this.touchActLabel) this.touchActLabel.textContent = nextMobileLabel;
      if (this.touchActBtn) this.touchActBtn.classList.toggle("has-target", hasTarget);
    }
  }

  setResBar(id, val, max, text, isLow) {
    const pct = Math.round(Math.max(0, Math.min(100, (val / max) * 100)));
    const key = `${pct}|${text}|${Boolean(isLow)}`;
    if (this.hudCache[id] === key) return;
    this.hudCache[id] = key;

    const refs = this.dom.res[id];
    refs.bar.style.width = `${pct}%`;
    refs.val.textContent = text;
    refs.card.classList.toggle("low-warning", Boolean(isLow));
  }

  populateLevelComplete({ level, actionScore, timeBonus, ecoBonus, totalScore, stars, timeRemaining }) {
    document.getElementById("complete-title").textContent = `${level.name} Cleared!`;
    document.getElementById("complete-stars").innerHTML = this.renderStarsHtml(stars);

    const ratings = {
      1: "Stage Cleared!",
      2: "Solid Resource Balance!",
      3: "Flawless Eco Run!"
    };
    document.getElementById("complete-rating-text").textContent = ratings[stars];

    document.getElementById("complete-breakdown").innerHTML = `
      <div class="breakdown-row"><span>Stage Score</span><strong>+${Math.round(actionScore)}</strong></div>
      <div class="breakdown-row"><span>Time Bonus (${Math.ceil(timeRemaining)}s left)</span><strong>+${timeBonus}</strong></div>
      <div class="breakdown-row"><span>Eco Health Bonus</span><strong>+${ecoBonus}</strong></div>
      <div class="breakdown-row total"><span>Total Score</span><strong>${totalScore.toLocaleString()}</strong></div>
    `;

    const nextBtn = document.getElementById("btn-next-level");
    nextBtn.textContent = level.id === 3 ? "Final Results" : "Next Stage";
  }

  populateGameOver({ reason, score, ecoHealth, pollution }) {
    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("gameover-score").textContent = score.toLocaleString();
    document.getElementById("gameover-eco").textContent = `${ecoHealth}%`;
    document.getElementById("gameover-pollution").textContent = `${pollution}%`;
  }

  populateFinalVictory() {
    const totalScore = this.storage.getBestTotalScore();
    const totalStars = this.storage.getTotalStars();
    const stats = this.storage.data.stats;

    document.getElementById("victory-total-score").textContent = totalScore.toLocaleString();
    document.getElementById("victory-impact").textContent = `${Math.min(100, 65 + totalStars * 4)}%`;
    document.getElementById("victory-resources").textContent = stats.totalResourcesBalanced || 25;

    let rating = "Green Steward";
    if (totalStars >= 8) rating = "Legend Eco Guardian";
    else if (totalStars >= 6) rating = "Master Eco Guardian";
    document.getElementById("victory-rating").textContent = rating;

    const row = document.getElementById("victory-levels-summary");
    row.innerHTML = window.EcoVillage.LEVELS.map((lvl) => {
      const s = this.storage.data.levels[lvl.id];
      return `
        <div class="victory-lvl-pill">
          <div>Stage ${lvl.id}: ${lvl.name}</div>
          <div>${this.renderStarsHtml(s.stars)} • ${s.bestScore} pts</div>
        </div>
      `;
    }).join("");
  }

  showToast(message, duration = 2600) {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove("hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.add("hidden");
    }, duration);
  }

  formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
};
