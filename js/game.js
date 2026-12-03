/**
 * Eco Village – Core Game Engine & State Machine
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.Game = class Game {
  constructor({ gameCanvas, menuBgCanvas, storage, audio, ui }) {
    this.canvas = gameCanvas;
    this.ctx = gameCanvas.getContext("2d");
    this.menuCanvas = menuBgCanvas;
    this.menuCtx = menuBgCanvas.getContext("2d");

    this.storage = storage;
    this.audio = audio;
    this.ui = ui;

    this.renderer = new window.EcoVillage.Renderer();
    this.player = new window.EcoVillage.Player(400, 360);
    this.resources = new window.EcoVillage.ResourceManager(window.EcoVillage.LEVELS[0]);

    this.state = "MAIN_MENU";
    this.currentLevel = null;
    this.selectedLevelId = 1;

    // Level dynamic entities
    this.stations = [];
    this.collectibles = [];
    this.spawnTimers = [];
    this.treePlots = [];
    this.pollutionZones = [];
    this.wasteBarrels = [];
    this.hazards = [];
    this.particles = [];
    this.floatingTexts = [];
    this.nearestPrompt = null;

    // Progress & score metrics
    this.timeRemaining = 120;
    this.actionScore = 0;
    this.hazardHits = 0;
    this.overflows = 0;
    this.progress = {};
    this.stationActivationSet = new Set();

    // Tutorial hint rotation
    this.hintIndex = 0;
    this.hintTimer = 0;

    // Input state
    this.keys = new Set();
    this.touchDir = { x: 0, y: 0 };

    // Loop timing
    this.rafId = null;
    this.lastTime = 0;
    this.elapsedTime = 0;

    this.bindInputs();
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.elapsedTime += dt;

      this.update(dt);
      this.render();

      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  bindInputs() {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        if (this.state === "PLAYING" || this.state === "PAUSED") {
          e.preventDefault();
        }
      }

      if (!e.repeat) {
        if (code === "KeyP" || code === "Escape") {
          if (this.state === "PLAYING") {
            this.pauseGame();
            return;
          } else if (this.state === "PAUSED") {
            this.resumeGame();
            return;
          }
        }
        if (this.state === "PLAYING") {
          if (code === "Space") this.handleInteractSpace();
          if (code === "KeyE") this.handleStationE();
        }
      }
      this.keys.add(code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.touchDir = { x: 0, y: 0 };
    });
  }

  setState(newState) {
    this.state = newState;
    this.ui.syncScreen(newState, this);
  }

  openLevelIntro(levelId) {
    const lvl = window.EcoVillage.LEVELS.find((l) => l.id === levelId);
    if (!lvl) return;
    this.selectedLevelId = levelId;
    this.ui.populateLevelIntro(lvl);
    this.setState("LEVEL_INTRO");
  }

  startLevel(levelId) {
    const template = window.EcoVillage.LEVELS.find((l) => l.id === levelId);
    if (!template) return;

    this.currentLevel = template;
    this.selectedLevelId = levelId;
    this.resources.reset(template);
    this.player.reset(template.playerStart.x, template.playerStart.y);

    // Clone interactive objects cleanly
    this.stations = template.stations.map((s) => ({ ...s, cooldownTimer: 0 }));
    this.treePlots = template.treePlots.map((p) => ({ ...p, planted: false }));
    this.pollutionZones = template.pollutionZones.map((z) => ({ ...z, cleaned: false }));
    this.wasteBarrels = template.wasteBarrels.map((b) => ({ ...b }));
    this.hazards = template.hazards.map((h) => ({
      ...h,
      waypointIndex: 0
    }));

    this.collectibles = [];
    this.spawnTimers = template.spawnZones.map((z) => ({
      zone: z,
      timer: 0.2
    }));

    // Pre-populate 1 item per spawn zone so player has immediate targets
    for (const st of this.spawnTimers) {
      this.spawnItemInZone(st.zone);
    }

    this.particles = [];
    this.floatingTexts = [];
    this.nearestPrompt = null;
    this.keys.clear();
    this.touchDir = { x: 0, y: 0 };

    this.timeRemaining = template.timeLimit;
    this.actionScore = 0;
    this.hazardHits = 0;
    this.overflows = 0;
    this.stationActivationSet = new Set();
    this.progress = {
      waterDelivered: 0,
      foodDelivered: 0,
      energyGenerated: 0,
      treesPlanted: 0,
      zonesCleaned: 0
    };

    this.hintIndex = 0;
    this.hintTimer = 7.5;
    if (template.tutorialHints && template.tutorialHints.length > 0) {
      this.ui.showToast(template.tutorialHints[0], 5500);
    }

    this.setState("PLAYING");
    this.ui.updateHUD(this);
  }

  pauseGame() {
    if (this.state !== "PLAYING") return;
    this.audio.playClick();
    this.keys.clear();
    this.setState("PAUSED");
  }

  resumeGame() {
    if (this.state !== "PAUSED") return;
    this.audio.playClick();
    this.setState("PLAYING");
  }

  restartLevel() {
    if (!this.currentLevel) return;
    this.audio.playClick();
    this.startLevel(this.currentLevel.id);
  }

  getMoveInput() {
    let x = this.touchDir.x;
    let y = this.touchDir.y;

    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) x -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) x += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) y -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) y += 1;

    return { x, y };
  }

  update(dt) {
    if (this.state !== "PLAYING") {
      return;
    }

    // Timer countdown
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.triggerGameOver("Time expired before all mission objectives were completed.");
      return;
    }

    // Tutorial hints rotation
    if (this.currentLevel.tutorialHints && this.hintIndex < this.currentLevel.tutorialHints.length - 1) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) {
        this.hintIndex += 1;
        this.hintTimer = 9;
        this.ui.showToast(this.currentLevel.tutorialHints[this.hintIndex], 4800);
      }
    }

    // Player movement & collisions
    const move = this.getMoveInput();
    this.player.update(
      dt,
      move,
      this.renderer.width,
      this.renderer.height,
      this.currentLevel.obstacles,
      this.currentLevel.river
    );

    // Station cooldowns
    for (const s of this.stations) {
      if (s.cooldownTimer > 0) {
        s.cooldownTimer = Math.max(0, s.cooldownTimer - dt);
      }
    }

    // Spawn collectibles
    this.updateSpawners(dt);

    // Update moving hazards & check hazard collisions
    this.updateHazards(dt);
    this.checkHazardContacts();

    // Update resource balance & pollution
    const activeZones = this.pollutionZones.filter((z) => !z.cleaned).length;
    this.resources.update(dt, activeZones);

    const failureReason = this.resources.checkFailure();
    if (failureReason) {
      this.triggerGameOver(failureReason);
      return;
    }

    // Update contextual prompt
    this.nearestPrompt = this.computeNearestPrompt();

    // Update particles & floating texts
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    // Refresh HUD
    this.ui.updateHUD(this);

    // Check win conditions
    if (this.checkVictory()) {
      this.triggerLevelComplete();
    }
  }

  updateSpawners(dt) {
    for (const st of this.spawnTimers) {
      const z = st.zone;
      const countInZone = this.collectibles.filter((c) => c.zoneRef === z).length;
      if (countInZone >= z.maxActive) continue;
      st.timer -= dt;
      if (st.timer <= 0) {
        st.timer = z.interval;
        this.spawnItemInZone(z);
      }
    }
  }

  spawnItemInZone(zone) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const x = zone.x + 20 + Math.random() * Math.max(10, zone.w - 40);
      const y = zone.y + 20 + Math.random() * Math.max(10, zone.h - 40);
      const tooClose = this.collectibles.some((c) => Math.hypot(c.x - x, c.y - y) < 40);
      if (!tooClose) {
        this.collectibles.push({
          type: zone.type,
          x,
          y,
          radius: 16,
          zoneRef: zone
        });
        return;
      }
    }
  }

  updateHazards(dt) {
    for (const h of this.hazards) {
      const target = h.waypoints[h.waypointIndex];
      const dx = target.x - h.x;
      const dy = target.y - h.y;
      const dist = Math.hypot(dx, dy);
      const step = h.speed * dt;
      if (dist <= Math.max(6, step + 1)) {
        h.x = target.x;
        h.y = target.y;
        h.waypointIndex = (h.waypointIndex + 1) % h.waypoints.length;
      } else {
        h.x += (dx / dist) * step;
        h.y += (dy / dist) * step;
      }
    }
  }

  checkHazardContacts() {
    if (this.player.isInvulnerable()) return;

    // Moving smog & machinery hazards
    for (const h of this.hazards) {
      const dist = Math.hypot(this.player.x - h.x, this.player.y - h.y);
      if (dist < this.player.radius + h.radius - 3) {
        this.applyHazardHit(
          h.type === "smog_cloud" ? "Hit by Smog Cloud!" : "Hit by Machinery Hazard!",
          8,
          6
        );
        return;
      }
    }

    // Static hazardous waste barrels
    for (const b of this.wasteBarrels) {
      const dist = Math.hypot(this.player.x - b.x, this.player.y - b.y);
      if (dist < this.player.radius + b.radius + 3) {
        this.applyHazardHit("Touched Hazardous Waste!", 7, 5);
        return;
      }
    }
  }

  applyHazardHit(label, pollutionIncrease, envDamage) {
    this.player.triggerHurt();
    this.hazardHits += 1;
    this.actionScore = Math.max(0, this.actionScore - 50);
    this.resources.adjustPollution(pollutionIncrease);
    this.resources.adjustEnvironment(-envDamage);
    this.audio.playHazard();
    this.spawnParticles(this.player.x, this.player.y, "#B56576", 14);
    this.addFloatingText(this.player.x, this.player.y - 26, "-50 pts!", "#FF6B6B");
    this.ui.showToast(`${label} +${pollutionIncrease}% Pollution, -${envDamage}% Eco Health!`, 2600);
  }

  /* ========================================================================
     INTERACTIONS: SPACEBAR (COLLECT / PLANT / CLEAN) & E (STATIONS)
     ======================================================================== */
  handleInteractSpace() {
    // 1. Clean pollution zone if nearby
    const pZone = this.findNearest(this.pollutionZones, (z) => !z.cleaned, 56);
    if (pZone) {
      pZone.cleaned = true;
      this.progress.zonesCleaned += 1;
      this.actionScore += 300;
      this.resources.adjustPollution(-7);
      this.resources.adjustEnvironment(5);
      this.player.triggerActionAnim();
      this.audio.playClean();
      this.spawnParticles(pZone.x, pZone.y, "#74C69D", 20);
      this.addFloatingText(pZone.x, pZone.y - 20, "+300 Cleaned!", "#95D5B2");
      this.ui.showToast("Pollution zone restored to blooming wildflowers!", 2200);
      return;
    }

    // 2. Plant tree if near empty soil plot
    const plot = this.findNearest(this.treePlots, (p) => !p.planted, 48);
    if (plot) {
      plot.planted = true;
      this.progress.treesPlanted += 1;
      this.actionScore += 250;
      this.resources.adjustPollution(-4);
      this.resources.adjustEnvironment(4);
      this.player.triggerActionAnim();
      this.audio.playPlant();
      this.spawnParticles(plot.x, plot.y, "#52B788", 18);
      this.addFloatingText(plot.x, plot.y - 20, "+250 Tree Planted!", "#D8F3DC");
      return;
    }

    // 3. Collect nearby resource
    const item = this.findNearest(this.collectibles, () => true, 48);
    if (item) {
      if (!this.player.canCarry()) {
        this.audio.playOverflow();
        this.ui.showToast("Backpack full (5/5)! Deliver resources at a station with E.", 2400);
        return;
      }
      this.player.addItem(item.type);
      this.collectibles = this.collectibles.filter((c) => c !== item);
      this.actionScore += 30;
      this.player.triggerActionAnim();
      this.audio.playCollect();
      this.spawnParticles(item.x, item.y, item.type === "water" ? "#48CAE4" : "#FB8500", 12);
      this.addFloatingText(item.x, item.y - 14, "+30", "#FFFDF7");
      return;
    }

    // Friendly tip if standing next to a station
    const station = this.findNearest(this.stations, () => true, 64);
    if (station) {
      this.ui.showToast(`Press E to interact with ${station.label}!`, 1800);
    }
  }

  /**
   * Unified context-aware action for mobile touch play (collect, plant, clean, or station).
   */
  handleSmartAction() {
    const pZone = this.findNearest(this.pollutionZones, (z) => !z.cleaned, 56);
    if (pZone) {
      this.handleInteractSpace();
      return;
    }
    const plot = this.findNearest(this.treePlots, (p) => !p.planted, 48);
    if (plot) {
      this.handleInteractSpace();
      return;
    }
    const item = this.findNearest(this.collectibles, () => true, 48);
    if (item && this.player.canCarry()) {
      this.handleInteractSpace();
      return;
    }
    const station = this.findNearest(this.stations, () => true, 72);
    if (station) {
      this.handleStationE();
      return;
    }
    this.handleInteractSpace();
  }

  handleStationE() {
    const station = this.findNearest(this.stations, () => true, 72);
    if (!station) {
      this.ui.showToast("Move closer to a village station to press E.", 1600);
      return;
    }

    if (station.type === "water_tank") {
      const carried = this.player.backpack.water;
      if (carried <= 0) {
        this.ui.showToast("No Water in backpack! Collect blue droplets near the river.", 2200);
        return;
      }
      let deliveredCount = 0;
      let overflowed = false;
      for (let i = 0; i < carried; i++) {
        const res = this.resources.deliverResource("water", 1);
        if (res.overflow) {
          overflowed = true;
        } else {
          deliveredCount += 1;
          this.progress.waterDelivered += 1;
        }
      }
      this.player.backpack.water = 0;
      this.player.triggerActionAnim();

      if (deliveredCount > 0) {
        const pts = deliveredCount * 120;
        this.actionScore += pts;
        this.audio.playDeliver();
        this.spawnParticles(station.x, station.y, "#48CAE4", 16);
        this.addFloatingText(station.x, station.y - 28, `+${pts} Water!`, "#90E0EF");
      }
      if (overflowed) {
        this.overflows += 1;
        this.actionScore = Math.max(0, this.actionScore - 15);
        this.audio.playOverflow();
        this.addFloatingText(station.x, station.y - 46, "-15 Overflow!", "#FFD166");
        this.ui.showToast("Water Tank full! Avoid wasting surplus resources.", 2400);
      }
      return;
    }

    if (station.type === "food_barn") {
      const carried = this.player.backpack.food;
      if (carried <= 0) {
        this.ui.showToast("No Food in backpack! Harvest crops from the garden first.", 2200);
        return;
      }
      let deliveredCount = 0;
      let overflowed = false;
      for (let i = 0; i < carried; i++) {
        const res = this.resources.deliverResource("food", 1);
        if (res.overflow) {
          overflowed = true;
        } else {
          deliveredCount += 1;
          this.progress.foodDelivered += 1;
        }
      }
      this.player.backpack.food = 0;
      this.player.triggerActionAnim();

      if (deliveredCount > 0) {
        const pts = deliveredCount * 120;
        this.actionScore += pts;
        this.audio.playDeliver();
        this.spawnParticles(station.x, station.y, "#FB8500", 16);
        this.addFloatingText(station.x, station.y - 28, `+${pts} Food!`, "#FFD166");
      }
      if (overflowed) {
        this.overflows += 1;
        this.actionScore = Math.max(0, this.actionScore - 15);
        this.audio.playOverflow();
        this.addFloatingText(station.x, station.y - 46, "-15 Overflow!", "#FFD166");
        this.ui.showToast("Food Barn full! Balance other village needs first.", 2400);
      }
      return;
    }

    if (station.type === "solar_panel" || station.type === "wind_turbine") {
      if (station.cooldownTimer > 0) {
        this.ui.showToast(`${station.label} recharging (${Math.ceil(station.cooldownTimer)}s)...`, 1600);
        return;
      }
      const yieldAmt = station.energyYield || 2;
      const res = this.resources.deliverResource("energy", yieldAmt);
      station.cooldownTimer = station.cooldown || 5.5;
      this.player.triggerActionAnim();

      if (res.overflow) {
        this.overflows += 1;
        this.actionScore = Math.max(0, this.actionScore - 15);
        this.audio.playOverflow();
        this.addFloatingText(station.x, station.y - 32, "-15 Grid Full!", "#FFD166");
        this.ui.showToast("Energy grid is full! Wait until village uses power.", 2200);
      } else {
        const units = Math.max(1, Math.round(res.added));
        this.progress.energyGenerated += units;
        this.stationActivationSet.add(station.type);
        const pts = units * 110;
        this.actionScore += pts;
        this.resources.adjustEnvironment(1.5);
        this.audio.playActivate();
        this.spawnParticles(station.x, station.y, "#FFD166", 18);
        this.addFloatingText(station.x, station.y - 28, `+${pts} Clean Energy!`, "#FFD166");
      }
      return;
    }

    if (station.type === "recycler") {
      if (station.cooldownTimer > 0) {
        this.ui.showToast(`Eco Purifier recharging (${Math.ceil(station.cooldownTimer)}s)...`, 1600);
        return;
      }
      station.cooldownTimer = station.cooldown || 8.0;
      this.resources.adjustPollution(-8);
      this.resources.adjustEnvironment(4);
      this.actionScore += 160;
      this.player.triggerActionAnim();
      this.audio.playClean();
      this.spawnParticles(station.x, station.y, "#52B788", 18);
      this.addFloatingText(station.x, station.y - 28, "+160 Purifier!", "#95D5B2");
      this.ui.showToast("Eco Purifier filtered -8% Pollution & boosted +4% Eco Health!", 2400);
    }
  }

  findNearest(list, predicate, maxDist) {
    let best = null;
    let bestDist = maxDist;
    for (const item of list) {
      if (!predicate(item)) continue;
      const d = Math.hypot(this.player.x - item.x, this.player.y - item.y);
      if (d <= bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  }

  computeNearestPrompt() {
    const pZone = this.findNearest(this.pollutionZones, (z) => !z.cleaned, 56);
    if (pZone) return { x: pZone.x, y: pZone.y, text: "[SPACE] Scrub Pollution", mobileLabel: "CLEAN" };

    const plot = this.findNearest(this.treePlots, (p) => !p.planted, 48);
    if (plot) return { x: plot.x, y: plot.y, text: "[SPACE] Plant Tree", mobileLabel: "PLANT" };

    const item = this.findNearest(this.collectibles, () => true, 48);
    if (item) {
      return {
        x: item.x,
        y: item.y,
        text: item.type === "water" ? "[SPACE] Collect Water" : "[SPACE] Harvest Food",
        mobileLabel: "GRAB"
      };
    }

    const station = this.findNearest(this.stations, () => true, 72);
    if (station) {
      if (station.type === "water_tank") return { x: station.x, y: station.y, text: "[E] Deliver Water", mobileLabel: "DELIVER" };
      if (station.type === "food_barn") return { x: station.x, y: station.y, text: "[E] Deliver Food", mobileLabel: "DELIVER" };
      if (station.cooldownTimer > 0) {
        return { x: station.x, y: station.y, text: `Recharging ${Math.ceil(station.cooldownTimer)}s`, mobileLabel: "WAIT" };
      }
      return { x: station.x, y: station.y, text: `[E] Activate ${station.label}`, mobileLabel: "ACTIVATE" };
    }
    return null;
  }

  checkVictory() {
    const obj = this.currentLevel.objectives;
    if (this.progress.waterDelivered < obj.waterDelivered) return false;
    if (this.progress.foodDelivered < obj.foodDelivered) return false;
    if (this.progress.energyGenerated < obj.energyGenerated) return false;
    if (this.progress.treesPlanted < obj.treesPlanted) return false;
    if (this.progress.zonesCleaned < obj.zonesCleaned) return false;

    if (obj.requireSolarAndWind) {
      if (!this.stationActivationSet.has("solar_panel") || !this.stationActivationSet.has("wind_turbine")) {
        return false;
      }
    }

    if (this.resources.environment < this.currentLevel.minEnvHealth) return false;
    if (this.resources.pollution >= this.currentLevel.maxPollution) return false;

    return true;
  }

  triggerLevelComplete() {
    const lvl = this.currentLevel;
    const timeBonus = Math.round(this.timeRemaining * 15);
    const ecoBonus = Math.round(this.resources.environment * 10);
    const totalScore = Math.max(0, Math.round(this.actionScore + timeBonus + ecoBonus));

    let stars = 1;
    if (
      this.timeRemaining >= lvl.timeLimit * 0.22 &&
      this.resources.environment >= lvl.minEnvHealth + 8 &&
      this.hazardHits <= 2
    ) {
      stars = 2;
    }
    if (
      this.timeRemaining >= lvl.timeLimit * 0.36 &&
      this.resources.environment >= Math.max(84, lvl.minEnvHealth + 10) &&
      this.hazardHits <= 1 &&
      this.overflows <= 1
    ) {
      stars = 3;
    }

    const resourcesDelivered =
      this.progress.waterDelivered +
      this.progress.foodDelivered +
      this.progress.energyGenerated;

    this.storage.recordLevelWin(lvl.id, totalScore, stars, {
      zonesCleaned: this.progress.zonesCleaned,
      treesPlanted: this.progress.treesPlanted,
      resourcesDelivered
    });

    this.audio.playLevelComplete();
    this.ui.populateLevelComplete({
      level: lvl,
      actionScore: this.actionScore,
      timeBonus,
      ecoBonus,
      totalScore,
      stars,
      timeRemaining: this.timeRemaining
    });
    this.setState("LEVEL_COMPLETE");
  }

  triggerGameOver(reason) {
    this.audio.playGameOver();
    this.ui.populateGameOver({
      reason,
      score: Math.max(0, Math.round(this.actionScore)),
      ecoHealth: Math.round(this.resources.environment),
      pollution: Math.round(this.resources.pollution)
    });
    this.setState("GAME_OVER");
  }

  spawnParticles(x, y, color, count = 12) {
    const quality = this.storage.data.settings.particles === "standard" ? 0.5 : 1;
    const n = Math.max(4, Math.round(count * quality));
    for (let i = 0; i < n; i++) {
      if (this.particles.length >= 120) this.particles.shift();
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 3 + Math.random() * 3.5,
        color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9
      });
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 80 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  addFloatingText(x, y, text, color) {
    if (this.floatingTexts.length >= 25) this.floatingTexts.shift();
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15
    });
  }

  updateFloatingTexts(dt) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y -= 28 * dt;
      t.life -= dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  render() {
    if (this.state === "PLAYING" || this.state === "PAUSED" || this.state === "LEVEL_COMPLETE" || this.state === "GAME_OVER") {
      this.renderer.renderGame(this.ctx, this, this.elapsedTime);
    } else {
      this.renderer.drawMenuBackground(this.menuCtx, this.elapsedTime);
    }
  }
};
