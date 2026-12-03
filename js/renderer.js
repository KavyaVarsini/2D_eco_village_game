/**
 * Eco Village – 2D Canvas Art & Animation Renderer
 * Draws layered landscapes, eco buildings, animated characters, hazards, wildlife, and particles.
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.Renderer = class Renderer {
  constructor() {
    this.width = 1200;
    this.height = 720;
    this.decorSeeds = this.generateDecorSeeds();
    this.menuBackdropCache = null;
    this.levelTerrainCache = { levelId: null, canvas: null };
  }

  createOffscreenCanvas() {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = this.width;
    c.height = this.height;
    return c;
  }

  generateDecorSeeds() {
    const tufts = [];
    const flowers = [];
    const palette = ["#FFD166", "#FF8FA3", "#FFFDF7", "#90E0EF", "#F4A261"];
    for (let i = 0; i < 120; i++) {
      tufts.push({
        x: ((i * 197 + 43) % 1160) + 20,
        y: ((i * 131 + 89) % 580) + 120,
        scale: 0.8 + (i % 4) * 0.15
      });
    }
    for (let i = 0; i < 48; i++) {
      flowers.push({
        x: ((i * 251 + 71) % 1140) + 30,
        y: ((i * 173 + 115) % 570) + 125,
        color: palette[i % palette.length],
        size: 3.2 + (i % 3) * 0.8
      });
    }
    return { tufts, flowers };
  }

  /* ========================================================================
     MAIN MENU ANIMATED NATURE BACKGROUND (Offscreen Cached Static Layer)
     ======================================================================== */
  buildMenuBackdropCache() {
    const off = this.createOffscreenCanvas();
    if (!off || typeof off.getContext !== "function") return null;
    const octx = off.getContext("2d");
    const w = this.width;
    const h = this.height;

    const sky = octx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, "#6CD4EC");
    sky.addColorStop(0.6, "#ADE8F4");
    sky.addColorStop(1, "#EAF9F0");
    octx.fillStyle = sky;
    octx.fillRect(0, 0, w, h);

    const sunX = 990;
    const sunY = 125;
    const glow = octx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 110);
    glow.addColorStop(0, "rgba(255, 225, 115, 0.95)");
    glow.addColorStop(0.45, "rgba(255, 225, 115, 0.35)");
    glow.addColorStop(1, "rgba(255, 225, 115, 0)");
    octx.fillStyle = glow;
    octx.beginPath();
    octx.arc(sunX, sunY, 110, 0, Math.PI * 2);
    octx.fill();

    octx.fillStyle = "#FFD166";
    octx.beginPath();
    octx.arc(sunX, sunY, 40, 0, Math.PI * 2);
    octx.fill();

    octx.fillStyle = "#52796F";
    octx.beginPath();
    octx.moveTo(0, 440);
    octx.lineTo(170, 235);
    octx.lineTo(350, 395);
    octx.lineTo(570, 195);
    octx.lineTo(790, 385);
    octx.lineTo(980, 220);
    octx.lineTo(1200, 410);
    octx.lineTo(1200, 720);
    octx.lineTo(0, 720);
    octx.closePath();
    octx.fill();

    octx.fillStyle = "#FAF6EE";
    this.drawSnowCap(octx, 170, 235, 58, 70);
    this.drawSnowCap(octx, 570, 195, 72, 85);
    this.drawSnowCap(octx, 980, 220, 62, 74);

    octx.fillStyle = "#52B788";
    octx.beginPath();
    octx.moveTo(0, 440);
    octx.quadraticCurveTo(300, 360, 620, 430);
    octx.quadraticCurveTo(920, 490, 1200, 395);
    octx.lineTo(1200, 720);
    octx.lineTo(0, 720);
    octx.closePath();
    octx.fill();

    octx.fillStyle = "#74C69D";
    octx.beginPath();
    octx.moveTo(0, 515);
    octx.quadraticCurveTo(360, 455, 720, 520);
    octx.quadraticCurveTo(990, 565, 1200, 500);
    octx.lineTo(1200, 720);
    octx.lineTo(0, 720);
    octx.closePath();
    octx.fill();

    octx.save();
    octx.lineCap = "round";
    octx.strokeStyle = "#48CAE4";
    octx.lineWidth = 46;
    octx.beginPath();
    octx.moveTo(640, 445);
    octx.bezierCurveTo(560, 530, 820, 600, 680, 735);
    octx.stroke();
    octx.restore();

    this.drawEcoHouse(octx, 845, 470, 92, 76);
    this.drawEcoHouse(octx, 100, 530, 88, 72);

    return off;
  }

  drawMenuBackground(ctx, time) {
    const w = this.width;

    if (!this.menuBackdropCache) {
      this.menuBackdropCache = this.buildMenuBackdropCache();
    }
    if (this.menuBackdropCache && typeof ctx.drawImage === "function") {
      ctx.drawImage(this.menuBackdropCache, 0, 0);
    } else {
      ctx.fillStyle = "#ADE8F4";
      ctx.fillRect(0, 0, w, this.height);
    }

    // Drifting clouds
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 290 + time * (12 + i * 3)) % (w + 220)) - 110;
      const cy = 85 + (i % 3) * 48;
      this.drawCloud(ctx, cx, cy, 0.85 + (i % 2) * 0.25);
    }

    // River ripples
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 22]);
    ctx.lineDashOffset = -time * 32;
    ctx.beginPath();
    ctx.moveTo(640, 445);
    ctx.bezierCurveTo(560, 530, 820, 600, 680, 735);
    ctx.stroke();
    ctx.restore();

    // Wind turbines on hills
    this.drawWindTurbineShape(ctx, 185, 420, 1.05, time * 2.2);
    this.drawWindTurbineShape(ctx, 275, 445, 0.85, time * 2.5 + 1);
    this.drawWindTurbineShape(ctx, 1055, 430, 1.0, time * 2.1 + 2);

    // Swaying trees
    const treePositions = [
      [60, 470, 0.9], [360, 490, 1.0], [455, 530, 0.85],
      [810, 585, 1.0], [975, 565, 1.1], [1135, 535, 0.95]
    ];
    for (let i = 0; i < treePositions.length; i++) {
      const [tx, ty, sc] = treePositions[i];
      this.drawTree(ctx, tx, ty, 28 * sc, time + i);
    }

    // Animated birds & butterflies
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 260 + time * 42) % (w + 80)) - 40;
      const by = 140 + Math.sin(time * 2 + i) * 18 + (i % 3) * 35;
      this.drawBird(ctx, bx, by, time * 6 + i);
    }
    for (let i = 0; i < 4; i++) {
      const fx = 180 + i * 240 + Math.sin(time * 1.4 + i * 2) * 35;
      const fy = 550 + Math.cos(time * 2.1 + i) * 24;
      this.drawButterfly(ctx, fx, fy, time * 9 + i, i % 2 === 0 ? "#FFD166" : "#FF8FA3");
    }
  }

  drawSnowCap(ctx, peakX, peakY, halfW, dropH) {
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + halfW, peakY + dropH);
    ctx.lineTo(peakX + halfW * 0.35, peakY + dropH * 0.72);
    ctx.lineTo(peakX, peakY + dropH * 0.95);
    ctx.lineTo(peakX - halfW * 0.35, peakY + dropH * 0.72);
    ctx.lineTo(peakX - halfW, peakY + dropH);
    ctx.closePath();
    ctx.fill();
  }

  drawCloud(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 253, 247, 0.88)";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.arc(24, -8, 28, 0, Math.PI * 2);
    ctx.arc(54, -2, 22, 0, Math.PI * 2);
    ctx.arc(26, 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     ACTIVE GAMEPLAY RENDERER (Offscreen Cached Static Terrain)
     ======================================================================== */
  buildLevelTerrainCache(level) {
    const off = this.createOffscreenCanvas();
    if (!off || typeof off.getContext !== "function") return null;
    const octx = off.getContext("2d");

    this.drawTerrain(octx, level, 100, 0);
    if (level.river) {
      this.drawRiverBase(octx, level.river);
      this.drawBridges(octx, level.river.bridges);
    }
    this.drawSpawnZoneGrounds(octx, level.spawnZones, 0);

    // Pre-draw static non-animated obstacles (rocks, houses, mountains)
    for (const o of level.obstacles) {
      if (o.type === "rock") this.drawRock(octx, o.x, o.y, o.radius);
      else if (o.type === "house") this.drawEcoHouse(octx, o.x, o.y, o.w, o.h);
      else if (o.type === "mountain") this.drawMountainPeak(octx, o.x, o.y, o.radius);
    }

    return off;
  }

  renderGame(ctx, game, time) {
    const level = game.currentLevel;
    if (!level) return;

    if (this.levelTerrainCache.levelId !== level.id) {
      this.levelTerrainCache = {
        levelId: level.id,
        canvas: this.buildLevelTerrainCache(level)
      };
    }

    // 1. Blit cached static terrain, river bed, bridges, paths, houses, rocks
    if (this.levelTerrainCache.canvas && typeof ctx.drawImage === "function") {
      ctx.drawImage(this.levelTerrainCache.canvas, 0, 0);
    } else {
      this.drawTerrain(ctx, level, game.resources.environment, time);
      if (level.river) {
        this.drawRiverBase(ctx, level.river);
        this.drawBridges(ctx, level.river.bridges);
      }
      this.drawSpawnZoneGrounds(ctx, level.spawnZones, time);
    }

    // 2. Animated river ripples
    if (level.river) {
      this.drawRiverRipples(ctx, level.river, time);
    }

    // 3. Tree plots & Pollution zones (ground layer)
    this.drawTreePlots(ctx, game.treePlots, time);
    this.drawPollutionZones(ctx, game.pollutionZones, time);

    // 4. Collectibles
    this.drawCollectibles(ctx, game.collectibles, time);

    // 5. Stations
    this.drawStations(ctx, game.stations, time);

    // 6. Swaying trees, scenery turbines & waste barrels
    this.drawAnimatedObstacles(ctx, level.obstacles, time);
    this.drawWasteBarrels(ctx, game.wasteBarrels, time);

    // 7. Moving Hazards
    this.drawHazards(ctx, game.hazards, time);

    // 8. Player Explorer
    this.drawPlayer(ctx, game.player, time);

    // 9. Ambient wildlife (birds & butterflies)
    this.drawWildlife(ctx, time);

    // 10. Interaction prompt bubble
    if (game.nearestPrompt) {
      this.drawPromptBubble(ctx, game.nearestPrompt);
    }

    // 11. Particles & Floating Score Popups
    this.drawParticles(ctx, game.particles);
    this.drawFloatingTexts(ctx, game.floatingTexts);
  }

  drawTerrain(ctx, level, envHealth, time) {
    // Rich green grass gradient tinted slightly by environmental health
    const healthRatio = Math.max(0, Math.min(1, envHealth / 100));
    const grassTop = healthRatio > 0.65 ? "#80D69A" : "#95C787";
    const grassBot = healthRatio > 0.65 ? "#5BB97B" : "#78A971";

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#9AE0B0");
    grad.addColorStop(0.18, grassTop);
    grad.addColorStop(1, grassBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle northern sky/horizon band behind HUD
    const skyStrip = ctx.createLinearGradient(0, 0, 0, 118);
    skyStrip.addColorStop(0, "#7BDFF2");
    skyStrip.addColorStop(0.75, "#B2F7EF");
    skyStrip.addColorStop(1, "rgba(154, 224, 176, 0)");
    ctx.fillStyle = skyStrip;
    ctx.fillRect(0, 0, this.width, 118);

    // Soft dirt paths connecting bridges & stations
    ctx.save();
    ctx.strokeStyle = "rgba(212, 163, 115, 0.42)";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (level.river && level.river.bridges) {
      for (const b of level.river.bridges) {
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        ctx.beginPath();
        if (b.orientation === "horizontal") {
          ctx.moveTo(cx - 170, cy);
          ctx.lineTo(cx + 170, cy);
        } else {
          ctx.moveTo(cx, cy - 140);
          ctx.lineTo(cx, cy + 140);
        }
        ctx.stroke();
      }
    }
    ctx.restore();

    // Grass tufts
    ctx.strokeStyle = "rgba(27, 67, 50, 0.17)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (const t of this.decorSeeds.tufts) {
      const sway = Math.sin(time * 2 + t.x * 0.05) * 2;
      ctx.beginPath();
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x - 4 * t.scale + sway, t.y - 8 * t.scale);
      ctx.moveTo(t.x, t.y);
      ctx.lineTo(t.x + 3 * t.scale + sway, t.y - 9 * t.scale);
      ctx.stroke();
    }

    // Wildflowers
    for (const f of this.decorSeeds.flowers) {
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFB703";
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawRiverBase(ctx, river) {
    const pts = river.points;
    if (!pts || pts.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#E9C46A";
    ctx.lineWidth = river.width + 18;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = "#219EBC";
    ctx.lineWidth = river.width;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.strokeStyle = "#48CAE4";
    ctx.lineWidth = river.width - 14;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.restore();
  }

  drawRiverRipples(ctx, river, time) {
    const pts = river.points;
    if (!pts || pts.length < 2) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 26]);
    ctx.lineDashOffset = -time * 42;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.restore();
  }

  drawBridges(ctx, bridges) {
    for (const b of bridges) {
      ctx.save();
      // Shadow on river
      ctx.fillStyle = "rgba(11, 79, 108, 0.35)";
      ctx.fillRect(b.x + 4, b.y + 6, b.w, b.h);

      // Wooden deck
      ctx.fillStyle = "#A67C52";
      ctx.strokeStyle = "#5C3D28";
      ctx.lineWidth = 3;
      this.roundRect(ctx, b.x, b.y, b.w, b.h, 8, true, true);

      // Planks
      ctx.strokeStyle = "rgba(92, 61, 40, 0.55)";
      ctx.lineWidth = 2;
      if (b.orientation === "horizontal") {
        for (let px = b.x + 12; px < b.x + b.w - 6; px += 14) {
          ctx.beginPath();
          ctx.moveTo(px, b.y + 4);
          ctx.lineTo(px, b.y + b.h - 4);
          ctx.stroke();
        }
        // Railings top & bottom
        ctx.fillStyle = "#6F4E37";
        ctx.fillRect(b.x - 2, b.y - 4, b.w + 4, 8);
        ctx.fillRect(b.x - 2, b.y + b.h - 4, b.w + 4, 8);
      } else {
        for (let py = b.y + 12; py < b.y + b.h - 6; py += 14) {
          ctx.beginPath();
          ctx.moveTo(b.x + 4, py);
          ctx.lineTo(b.x + b.w - 4, py);
          ctx.stroke();
        }
        ctx.fillStyle = "#6F4E37";
        ctx.fillRect(b.x - 4, b.y - 2, 8, b.h + 4);
        ctx.fillRect(b.x + b.w - 4, b.y - 2, 8, b.h + 4);
      }
      ctx.restore();
    }
  }

  drawSpawnZoneGrounds(ctx, spawnZones, time) {
    for (const z of spawnZones) {
      ctx.save();
      if (z.type === "food") {
        // Raised garden plot background
        ctx.fillStyle = "rgba(139, 94, 60, 0.28)";
        ctx.strokeStyle = "rgba(111, 78, 55, 0.5)";
        ctx.lineWidth = 2;
        this.roundRect(ctx, z.x - 10, z.y - 10, z.w + 20, z.h + 20, 18, true, true);
        // Soil rows
        ctx.strokeStyle = "rgba(111, 78, 55, 0.25)";
        ctx.lineWidth = 6;
        for (let ry = z.y + 20; ry < z.y + z.h; ry += 36) {
          ctx.beginPath();
          ctx.moveTo(z.x + 12, ry);
          ctx.lineTo(z.x + z.w - 12, ry);
          ctx.stroke();
        }
      } else if (z.type === "water") {
        // Pure spring meadow shimmer
        ctx.fillStyle = "rgba(144, 224, 239, 0.24)";
        ctx.strokeStyle = "rgba(72, 202, 228, 0.45)";
        ctx.lineWidth = 2;
        this.roundRect(ctx, z.x - 10, z.y - 10, z.w + 20, z.h + 20, 24, true, true);
        const cx = z.x + z.w * 0.5;
        const cy = z.y + z.h * 0.5;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 28 + Math.sin(time * 2) * 5, 16 + Math.sin(time * 2) * 3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawTreePlots(ctx, plots, time) {
    for (const p of plots) {
      if (p.planted) {
        // Glow halo + planted swaying tree
        ctx.save();
        ctx.fillStyle = "rgba(82, 183, 136, 0.25)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        this.drawTree(ctx, p.x, p.y, 26, time + p.x * 0.01);
      } else {
        ctx.save();
        ctx.fillStyle = "#8B5E3C";
        ctx.strokeStyle = "#5C3D28";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dashed eco target ring
        ctx.strokeStyle = "#D8F3DC";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 5 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Tiny sprout emblem
        ctx.fillStyle = "#74C69D";
        ctx.beginPath();
        ctx.ellipse(p.x - 4, p.y - 2, 6, 3.5, -0.5, 0, Math.PI * 2);
        ctx.ellipse(p.x + 4, p.y - 2, 6, 3.5, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawPollutionZones(ctx, zones, time) {
    for (const z of zones) {
      ctx.save();
      if (z.cleaned) {
        // Restored blooming meadow ring
        ctx.fillStyle = "rgba(183, 228, 199, 0.55)";
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius * 0.85, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          const fx = z.x + Math.cos(ang) * 18;
          const fy = z.y + Math.sin(ang) * 18;
          ctx.fillStyle = i % 2 === 0 ? "#FFD166" : "#FF8FA3";
          ctx.beginPath();
          ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Bubbling toxic sludge puddle
        const pulse = 1 + Math.sin(time * 4 + z.x) * 0.05;
        ctx.fillStyle = "rgba(109, 89, 122, 0.82)";
        ctx.strokeStyle = "#4A3556";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(z.x, z.y, z.radius * pulse, z.radius * 0.78 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Toxic green bubbles
        for (let i = 0; i < 4; i++) {
          const bx = z.x + Math.cos(i * 1.7 + time * 1.5) * 16;
          const by = z.y + Math.sin(i * 2.1 + time * 2) * 10 - ((time * 14 + i * 7) % 12);
          ctx.fillStyle = "#B5E48C";
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Warning ring
        ctx.strokeStyle = "rgba(255, 183, 3, 0.75)";
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawCollectibles(ctx, collectibles, time) {
    for (const item of collectibles) {
      const bob = Math.sin(time * 4 + item.x * 0.04) * 4;
      ctx.save();
      // Ground shadow
      ctx.fillStyle = "rgba(27, 67, 50, 0.22)";
      ctx.beginPath();
      ctx.ellipse(item.x, item.y + 13, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glow aura
      ctx.fillStyle = item.type === "water" ? "rgba(72, 202, 228, 0.28)" : "rgba(251, 133, 0, 0.25)";
      ctx.beginPath();
      ctx.arc(item.x, item.y + bob, 20, 0, Math.PI * 2);
      ctx.fill();

      if (item.type === "water") {
        // Water droplet
        ctx.fillStyle = "#219EBC";
        ctx.strokeStyle = "#0B4F6C";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(item.x, item.y - 15 + bob);
        ctx.bezierCurveTo(item.x + 14, item.y - 1 + bob, item.x + 12, item.y + 14 + bob, item.x, item.y + 14 + bob);
        ctx.bezierCurveTo(item.x - 12, item.y + 14 + bob, item.x - 14, item.y - 1 + bob, item.x, item.y - 15 + bob);
        ctx.fill();
        ctx.stroke();

        // Highlight
        ctx.fillStyle = "#CAF0F8";
        ctx.beginPath();
        ctx.ellipse(item.x - 4, item.y + 4 + bob, 3, 5, -0.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Fresh eco food (apple/harvest fruit)
        ctx.fillStyle = "#FB8500";
        ctx.strokeStyle = "#8D4004";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(item.x, item.y + 2 + bob, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Stem & leaf
        ctx.strokeStyle = "#5C3D28";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(item.x, item.y - 9 + bob);
        ctx.lineTo(item.x + 2, item.y - 15 + bob);
        ctx.stroke();

        ctx.fillStyle = "#52B788";
        ctx.beginPath();
        ctx.ellipse(item.x + 6, item.y - 12 + bob, 6, 3.2, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawStations(ctx, stations, time) {
    for (const s of stations) {
      ctx.save();
      // Base pad
      ctx.fillStyle = "rgba(250, 246, 238, 0.72)";
      ctx.strokeStyle = "rgba(45, 106, 79, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (s.type === "water_tank") {
        // Wooden platform + cylindrical blue tank
        ctx.fillStyle = "#8B5E3C";
        ctx.fillRect(s.x - 24, s.y + 12, 48, 12);
        ctx.fillStyle = "#90E0EF";
        ctx.strokeStyle = "#1B4332";
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, s.x - 22, s.y - 24, 44, 40, 8, true, true);
        // Animated water fill level
        ctx.fillStyle = "#219EBC";
        const wave = Math.sin(time * 3) * 2;
        this.roundRect(ctx, s.x - 19, s.y - 4 + wave * 0.4, 38, 17, 5, true, false);
        // Cap
        ctx.fillStyle = "#2D6A4F";
        this.roundRect(ctx, s.x - 25, s.y - 29, 50, 9, 4, true, true);
      } else if (s.type === "food_barn") {
        // Cute rustic eco barn
        ctx.fillStyle = "#FAF6EE";
        ctx.strokeStyle = "#6F4E37";
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, s.x - 26, s.y - 10, 52, 34, 5, true, true);
        ctx.fillStyle = "#E76F51";
        ctx.beginPath();
        ctx.moveTo(s.x - 32, s.y - 8);
        ctx.lineTo(s.x, s.y - 34);
        ctx.lineTo(s.x + 32, s.y - 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Barn door
        ctx.fillStyle = "#8B5E3C";
        this.roundRect(ctx, s.x - 10, s.y + 4, 20, 20, 3, true, true);
      } else if (s.type === "solar_panel") {
        const ready = (s.cooldownTimer || 0) <= 0;
        // Stand
        ctx.fillStyle = "#5C6B73";
        ctx.fillRect(s.x - 5, s.y + 6, 10, 18);
        // Tilted blue solar panel
        ctx.save();
        ctx.translate(s.x, s.y - 6);
        ctx.fillStyle = ready ? "#0077B6" : "#4A6FA5";
        ctx.strokeStyle = "#1B4332";
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, -28, -18, 56, 32, 5, true, true);
        // Grid lines
        ctx.strokeStyle = "#90E0EF";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-28, -2); ctx.lineTo(28, -2);
        ctx.moveTo(-9, -18); ctx.lineTo(-9, 14);
        ctx.moveTo(9, -18); ctx.lineTo(9, 14);
        ctx.stroke();
        ctx.restore();
        this.drawStationStatusRing(ctx, s, ready, time, "#FFB703");
      } else if (s.type === "wind_turbine") {
        const ready = (s.cooldownTimer || 0) <= 0;
        this.drawWindTurbineShape(ctx, s.x, s.y + 20, 1.05, time * (ready ? 4.5 : 1.3));
        this.drawStationStatusRing(ctx, s, ready, time, "#48CAE4");
      } else if (s.type === "recycler") {
        const ready = (s.cooldownTimer || 0) <= 0;
        ctx.fillStyle = "#52B788";
        ctx.strokeStyle = "#1B4332";
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, s.x - 24, s.y - 20, 48, 40, 8, true, true);
        ctx.fillStyle = "#FAF6EE";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("♻", s.x, s.y + 1);
        this.drawStationStatusRing(ctx, s, ready, time, "#52B788");
      }

      // Label tag below station
      ctx.fillStyle = "rgba(27, 67, 50, 0.88)";
      const labelW = ctx.measureText(s.label).width + 16;
      this.roundRect(ctx, s.x - labelW / 2, s.y + s.radius + 4, labelW, 18, 8, true, false);
      ctx.fillStyle = "#FFFDF7";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.label, s.x, s.y + s.radius + 13);
      ctx.restore();
    }
  }

  drawStationStatusRing(ctx, station, ready, time, readyColor) {
    if (ready) {
      ctx.strokeStyle = readyColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(station.x, station.y, station.radius + 9 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (station.cooldown) {
      const ratio = 1 - Math.max(0, station.cooldownTimer) / station.cooldown;
      ctx.strokeStyle = "rgba(27, 67, 50, 0.45)";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(station.x, station.y, station.radius + 9, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2);
      ctx.stroke();
    }
  }

  drawWindTurbineShape(ctx, x, baseY, scale = 1, angle = 0) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // Pole
    ctx.fillStyle = "#FAF6EE";
    ctx.strokeStyle = "#344E41";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-2.5, -48);
    ctx.lineTo(2.5, -48);
    ctx.lineTo(5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blades
    ctx.translate(0, -48);
    ctx.rotate(angle);
    ctx.fillStyle = "#FFFFFF";
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(24, -4);
      ctx.lineTo(26, 2);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#48CAE4";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawAnimatedObstacles(ctx, obstacles, time) {
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (o.type === "tree") {
        this.drawTree(ctx, o.x, o.y, o.radius, time + i);
      } else if (o.type === "scenery_turbine") {
        this.drawWindTurbineShape(ctx, o.x, o.y + 18, 1.0, time * 2.5);
      }
    }
  }

  drawTree(ctx, x, y, radius, swayPhase = 0) {
    const sway = Math.sin(swayPhase * 1.8) * 2.2;
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(27, 67, 50, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x + 3, y + radius * 0.72, radius * 0.85, radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = "#6F4E37";
    ctx.strokeStyle = "#4A3222";
    ctx.lineWidth = 2;
    this.roundRect(ctx, x - 6, y - 4, 12, radius * 0.8, 3, true, true);

    // Multi-layered canopy
    ctx.fillStyle = "#2D6A4F";
    ctx.beginPath();
    ctx.arc(x + sway, y - 10, radius * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#40916C";
    ctx.beginPath();
    ctx.arc(x - radius * 0.35 + sway, y - 4, radius * 0.62, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.35 + sway, y - 4, radius * 0.62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#52B788";
    ctx.beginPath();
    ctx.arc(x + sway, y - 16, radius * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRock(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = "rgba(27, 67, 50, 0.2)";
    ctx.beginPath();
    ctx.ellipse(x + 2, y + r * 0.55, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8D99AE";
    ctx.strokeStyle = "#4A5759";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.4);
    ctx.lineTo(x - r * 0.6, y - r * 0.65);
    ctx.lineTo(x + r * 0.25, y - r * 0.8);
    ctx.lineTo(x + r, y + r * 0.2);
    ctx.lineTo(x + r * 0.45, y + r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#EDF2F4";
    ctx.beginPath();
    ctx.ellipse(x - r * 0.2, y - r * 0.3, r * 0.35, r * 0.16, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawEcoHouse(ctx, x, y, w, h) {
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(27, 67, 50, 0.2)";
    this.roundRect(ctx, x + 5, y + 8, w, h, 8, true, false);

    // Cream walls
    ctx.fillStyle = "#FAF6EE";
    ctx.strokeStyle = "#6F4E37";
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, x, y + h * 0.32, w, h * 0.68, 6, true, true);

    // Green eco roof
    ctx.fillStyle = "#2D6A4F";
    ctx.strokeStyle = "#1B4332";
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h * 0.36);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w + 6, y + h * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Solar shingle on roof
    ctx.fillStyle = "#48CAE4";
    ctx.fillRect(x + w * 0.34, y + h * 0.14, w * 0.32, h * 0.12);

    // Door & Windows
    ctx.fillStyle = "#8B5E3C";
    this.roundRect(ctx, x + w * 0.4, y + h * 0.62, w * 0.2, h * 0.38, 3, true, true);
    ctx.fillStyle = "#90E0EF";
    ctx.fillRect(x + w * 0.14, y + h * 0.55, w * 0.18, h * 0.2);
    ctx.fillRect(x + w * 0.68, y + h * 0.55, w * 0.18, h * 0.2);
    ctx.restore();
  }

  drawMountainPeak(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = "#52796F";
    ctx.strokeStyle = "#2F3E46";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.65);
    ctx.lineTo(x, y - r * 0.95);
    ctx.lineTo(x + r, y + r * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FAF6EE";
    this.drawSnowCap(ctx, x, y - r * 0.95, r * 0.42, r * 0.65);
    ctx.restore();
  }

  drawWasteBarrels(ctx, barrels, time) {
    for (const b of barrels) {
      ctx.save();
      // Ooze puddle
      ctx.fillStyle = "rgba(158, 240, 26, 0.42)";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 12, 22 + Math.sin(time * 3) * 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Barrel body
      ctx.fillStyle = "#5C6B73";
      ctx.strokeStyle = "#2B2D42";
      ctx.lineWidth = 2;
      this.roundRect(ctx, b.x - 12, b.y - 14, 24, 28, 4, true, true);

      // Hazard band
      ctx.fillStyle = "#FFB703";
      ctx.fillRect(b.x - 11, b.y - 4, 22, 8);
      ctx.fillStyle = "#2B2D42";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("☣", b.x, b.y);
      ctx.restore();
    }
  }

  drawHazards(ctx, hazards, time) {
    for (const h of hazards) {
      ctx.save();
      if (h.type === "smog_cloud") {
        const bob = Math.sin(time * 4 + h.x * 0.05) * 3;
        ctx.fillStyle = "rgba(74, 53, 86, 0.88)";
        ctx.strokeStyle = "#2F1E38";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x - 10, h.y + bob, 14, 0, Math.PI * 2);
        ctx.arc(h.x + 10, h.y + bob, 14, 0, Math.PI * 2);
        ctx.arc(h.x, h.y - 9 + bob, 16, 0, Math.PI * 2);
        ctx.arc(h.x, h.y + 6 + bob, 15, 0, Math.PI * 2);
        ctx.fill();
        // Glowing hazard eyes
        ctx.fillStyle = "#FF6B6B";
        ctx.beginPath();
        ctx.arc(h.x - 6, h.y - 2 + bob, 3, 0, Math.PI * 2);
        ctx.arc(h.x + 6, h.y - 2 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === "machinery") {
        // Rotating saw/gear hazard bot
        ctx.translate(h.x, h.y);
        ctx.save();
        ctx.rotate(time * 6);
        ctx.fillStyle = "#ADB5BD";
        ctx.strokeStyle = "#2B2D42";
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(0, -6);
          ctx.lineTo(24, 0);
          ctx.lineTo(0, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = "#D62828";
        ctx.strokeStyle = "#2B2D42";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFD166";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawPlayer(ctx, player, time) {
    ctx.save();
    // Blink when hurt invulnerable
    if (player.hurtTimer > 0 && Math.floor(player.hurtTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const step = player.isMoving ? Math.sin(player.animTime) * 4 : 0;
    const bob = player.isMoving ? Math.abs(Math.cos(player.animTime)) * 2.5 : Math.sin(player.animTime) * 1.2;

    // Ground shadow
    ctx.fillStyle = "rgba(27, 67, 50, 0.28)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 17, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Action pulse ring
    if (player.actionTimer > 0) {
      ctx.strokeStyle = "#FFD166";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius + (0.3 - player.actionTimer) * 45, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(player.x, player.y - bob);

    // Backpack (visible on side/back)
    ctx.fillStyle = "#8B5E3C";
    ctx.strokeStyle = "#4A3222";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -15, -6, 10, 16, 4, true, true);

    // Carried resource pips on backpack
    if (player.backpack.water > 0) {
      ctx.fillStyle = "#48CAE4";
      ctx.beginPath();
      ctx.arc(-11, -1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (player.backpack.food > 0) {
      ctx.fillStyle = "#FB8500";
      ctx.beginPath();
      ctx.arc(-11, 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boots (walking animation)
    ctx.fillStyle = "#5C3D28";
    this.roundRect(ctx, -8, 10 + step * 0.6, 7, 7, 2.5, true, false);
    this.roundRect(ctx, 2, 10 - step * 0.6, 7, 7, 2.5, true, false);

    // Ranger Tunic Body
    ctx.fillStyle = "#2D6A4F";
    ctx.strokeStyle = "#1B4332";
    ctx.lineWidth = 2;
    this.roundRect(ctx, -10, -4, 21, 16, 6, true, true);

    // Arms
    ctx.fillStyle = "#F4C095";
    ctx.beginPath();
    ctx.arc(-10, 4 - step * 0.5, 3.8, 0, Math.PI * 2);
    ctx.arc(11, 4 + step * 0.5, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#FFE5CC";
    ctx.strokeStyle = "#6F4E37";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1, -12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes looking slightly toward movement
    const lookX = Math.max(-2, Math.min(2, player.facingX * 2.2));
    const lookY = Math.max(-1.5, Math.min(1.5, player.facingY * 1.5));
    ctx.fillStyle = "#1B4332";
    ctx.beginPath();
    ctx.arc(-2.5 + lookX, -12 + lookY, 1.8, 0, Math.PI * 2);
    ctx.arc(4.5 + lookX, -12 + lookY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Explorer Hat with leaf badge
    ctx.fillStyle = "#D4A373";
    ctx.strokeStyle = "#6F4E37";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(1, -19, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1, -21, 8, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#52B788";
    ctx.beginPath();
    ctx.ellipse(5, -24, 4.5, 2.3, -0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawWildlife(ctx, time) {
    // 2 flying birds
    for (let i = 0; i < 2; i++) {
      const bx = ((time * (48 + i * 14) + i * 480) % (this.width + 120)) - 60;
      const by = 135 + i * 38 + Math.sin(time * 2 + i) * 14;
      this.drawBird(ctx, bx, by, time * 7 + i);
    }
    // 3 butterflies
    const colors = ["#FFD166", "#FF8FA3", "#90E0EF"];
    for (let i = 0; i < 3; i++) {
      const fx = 220 + i * 360 + Math.sin(time * 1.2 + i * 2) * 55;
      const fy = 260 + i * 130 + Math.cos(time * 1.8 + i) * 35;
      this.drawButterfly(ctx, fx, fy, time * 9 + i, colors[i]);
    }
  }

  drawBird(ctx, x, y, flap) {
    const wing = Math.sin(flap) * 5;
    ctx.save();
    ctx.strokeStyle = "#1B4332";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 8, y + wing);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 8, y + wing);
    ctx.stroke();
    ctx.restore();
  }

  drawButterfly(ctx, x, y, flap, color) {
    const spread = 0.55 + Math.abs(Math.sin(flap)) * 0.55;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-4 * spread, 0, 4.5 * spread, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(4 * spread, 0, 4.5 * spread, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPromptBubble(ctx, prompt) {
    ctx.save();
    ctx.font = "bold 12px Segoe UI, sans-serif";
    const w = ctx.measureText(prompt.text).width + 20;
    const x = Math.max(12, Math.min(this.width - w - 12, prompt.x - w / 2));
    const y = Math.max(115, prompt.y - 48);

    ctx.fillStyle = "rgba(27, 67, 50, 0.92)";
    ctx.strokeStyle = "#B7E4C7";
    ctx.lineWidth = 1.8;
    this.roundRect(ctx, x, y, w, 24, 12, true, true);

    ctx.fillStyle = "#FFFDF7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(prompt.text, x + w / 2, y + 12.5);
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFloatingTexts(ctx, texts) {
    for (const t of texts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.font = "900 15px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(27, 67, 50, 0.85)";
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color || "#FFFDF7";
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }

  roundRect(ctx, x, y, w, h, r, fill, stroke) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }
};
