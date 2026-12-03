/**
 * Eco Village – Persistent Storage Manager
 * Handles localStorage saving/loading of progression, high scores, stats, and settings.
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.StorageManager = class StorageManager {
  constructor(storageKey = "eco_village_save_v1") {
    this.storageKey = storageKey;
    this.data = this.getDefaultData();
    this.load();
  }

  getDefaultData() {
    return {
      unlockedLevel: 1,
      levels: {
        1: { bestScore: 0, stars: 0, completed: false },
        2: { bestScore: 0, stars: 0, completed: false },
        3: { bestScore: 0, stars: 0, completed: false }
      },
      stats: {
        totalPollutionCleaned: 0,
        totalTreesPlanted: 0,
        totalResourcesBalanced: 0
      },
      settings: {
        soundEnabled: true,
        volume: 0.75,
        touchMode: "auto",
        particles: "high"
      }
    };
  }

  load() {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return this.data;
      const parsed = JSON.parse(raw);
      const def = this.getDefaultData();
      this.data = {
        unlockedLevel: Math.max(1, Math.min(3, Number(parsed.unlockedLevel) || 1)),
        levels: {
          1: { ...def.levels[1], ...(parsed.levels && parsed.levels[1]) },
          2: { ...def.levels[2], ...(parsed.levels && parsed.levels[2]) },
          3: { ...def.levels[3], ...(parsed.levels && parsed.levels[3]) }
        },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) }
      };
    } catch (err) {
      console.warn("StorageManager: failed to load save data, using defaults.", err);
      this.data = this.getDefaultData();
    }
    return this.data;
  }

  save() {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(this.data));
    } catch (err) {
      console.warn("StorageManager: failed to save data.", err);
    }
  }

  recordLevelWin(levelId, score, stars, runStats = {}) {
    const lvl = this.data.levels[levelId];
    if (!lvl) return;
    lvl.completed = true;
    lvl.bestScore = Math.max(lvl.bestScore, Math.round(score));
    lvl.stars = Math.max(lvl.stars, stars);

    if (levelId >= this.data.unlockedLevel && levelId < 3) {
      this.data.unlockedLevel = levelId + 1;
    }

    this.data.stats.totalPollutionCleaned += runStats.zonesCleaned || 0;
    this.data.stats.totalTreesPlanted += runStats.treesPlanted || 0;
    this.data.stats.totalResourcesBalanced += runStats.resourcesDelivered || 0;
    this.save();
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this.save();
  }

  getBestTotalScore() {
    return (
      (this.data.levels[1].bestScore || 0) +
      (this.data.levels[2].bestScore || 0) +
      (this.data.levels[3].bestScore || 0)
    );
  }

  getTotalStars() {
    return (
      (this.data.levels[1].stars || 0) +
      (this.data.levels[2].stars || 0) +
      (this.data.levels[3].stars || 0)
    );
  }

  resetAll() {
    const currentSettings = { ...this.data.settings };
    this.data = this.getDefaultData();
    this.data.settings = currentSettings;
    this.save();
  }
};
