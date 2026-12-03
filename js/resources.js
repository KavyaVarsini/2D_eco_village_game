/**
 * Eco Village – Resource Management & Environmental Balance System
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.ResourceManager = class ResourceManager {
  constructor(levelConfig) {
    this.reset(levelConfig);
  }

  reset(levelConfig) {
    const init = levelConfig.initialResources;
    this.maxCapacity = levelConfig.resourceCapacity || 10;

    this.water = init.water;
    this.energy = init.energy;
    this.food = init.food;
    this.environment = init.environment; // 0..100
    this.pollution = init.pollution;     // 0..100

    this.drainRates = levelConfig.drainRates || { water: 0.03, energy: 0.03, food: 0.03 };
    this.minEnvHealth = levelConfig.minEnvHealth ?? 60;
    this.maxPollution = levelConfig.maxPollution ?? 100;
    this.lowThreshold = 2.2;
  }

  update(dt, activePollutionZonesCount = 0) {
    // Natural village consumption
    this.water = Math.max(0, this.water - this.drainRates.water * dt);
    this.energy = Math.max(0, this.energy - this.drainRates.energy * dt);
    this.food = Math.max(0, this.food - this.drainRates.food * dt);

    // Uncleaned pollution zones slowly increase pollution
    if (activePollutionZonesCount > 0) {
      this.pollution = Math.min(100, this.pollution + activePollutionZonesCount * 0.28 * dt);
    } else if (this.pollution > 2) {
      // Nature slowly filters mild ambient pollution when no active spills remain
      this.pollution = Math.max(0, this.pollution - 0.18 * dt);
    }

    // Resource shortages or high pollution hurt environmental/village health
    let envDelta = 0;
    if (this.water <= 0.05) envDelta -= 1.6;
    if (this.energy <= 0.05) envDelta -= 1.4;
    if (this.food <= 0.05) envDelta -= 1.6;

    if (this.pollution > 25) {
      envDelta -= (this.pollution - 25) * 0.045;
    } else if (this.pollution < 15 && this.water > 2 && this.energy > 2 && this.food > 2) {
      envDelta += 0.35;
    }

    this.environment = Math.max(0, Math.min(100, this.environment + envDelta * dt));
  }

  deliverResource(type, amount = 1) {
    if (!["water", "energy", "food"].includes(type)) {
      return { overflow: false, added: 0 };
    }
    const current = this[type];
    if (current >= this.maxCapacity - 0.05) {
      return { overflow: true, added: 0 };
    }
    const space = this.maxCapacity - current;
    const added = Math.min(amount, space);
    this[type] = Math.min(this.maxCapacity, current + amount);
    return { overflow: false, added };
  }

  adjustPollution(delta) {
    this.pollution = Math.max(0, Math.min(100, this.pollution + delta));
  }

  adjustEnvironment(delta) {
    this.environment = Math.max(0, Math.min(100, this.environment + delta));
  }

  isLow(type) {
    if (type === "environment") return this.environment < this.minEnvHealth + 8;
    if (type === "pollution") return this.pollution > this.maxPollution - 10;
    return this[type] <= this.lowThreshold;
  }

  checkFailure() {
    if (this.environment < this.minEnvHealth) {
      return `Environmental health dropped below ${this.minEnvHealth}%!`;
    }
    if (this.pollution >= this.maxPollution) {
      return `Pollution reached ${this.maxPollution}%! The village ecosystem was overwhelmed.`;
    }
    return null;
  }
};
