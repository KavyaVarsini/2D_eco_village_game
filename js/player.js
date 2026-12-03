/**
 * Eco Village – Player Character Controller
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.Player = class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 17;
    this.speed = 240;
    this.vx = 0;
    this.vy = 0;
    this.facingX = 0;
    this.facingY = 1;
    this.animTime = 0;
    this.isMoving = false;
    this.actionTimer = 0;
    this.hurtTimer = 0;

    this.maxCarry = 5;
    this.backpack = {
      water: 0,
      food: 0
    };
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facingX = 0;
    this.facingY = 1;
    this.animTime = 0;
    this.isMoving = false;
    this.actionTimer = 0;
    this.hurtTimer = 0;
    this.backpack = { water: 0, food: 0 };
  }

  getCarryCount() {
    return this.backpack.water + this.backpack.food;
  }

  canCarry() {
    return this.getCarryCount() < this.maxCarry;
  }

  addItem(type) {
    if (!this.canCarry()) return false;
    if (type === "water" || type === "food") {
      this.backpack[type] += 1;
      return true;
    }
    return false;
  }

  triggerActionAnim() {
    this.actionTimer = 0.28;
  }

  triggerHurt() {
    this.hurtTimer = 1.25;
  }

  isInvulnerable() {
    return this.hurtTimer > 0;
  }

  update(dt, moveInput, worldW, worldH, obstacles, river) {
    const Collision = window.EcoVillage.CollisionSystem;

    if (this.actionTimer > 0) this.actionTimer = Math.max(0, this.actionTimer - dt);
    if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);

    let dx = moveInput.x;
    let dy = moveInput.y;
    const mag = Math.hypot(dx, dy);

    if (mag > 0.01) {
      const throttle = Math.min(1, mag * 1.25);
      dx /= mag;
      dy /= mag;
      this.vx = dx * this.speed * throttle;
      this.vy = dy * this.speed * throttle;
      this.facingX = dx;
      this.facingY = dy;
      this.isMoving = true;
      this.animTime += dt * 9;
    } else {
      this.vx = 0;
      this.vy = 0;
      this.isMoving = false;
      this.animTime += dt * 2.5;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    Collision.resolveObstacles(this, obstacles);
    this.resolveRiverBlocking(river);

    Collision.clampToBounds(this, worldW, worldH, {
      left: 16,
      right: 16,
      top: 112,
      bottom: 18
    });
  }

  /**
   * Smoothly pushes the player out of deep river water unless standing on a bridge.
   */
  resolveRiverBlocking(river) {
    if (!river) return;
    for (let i = 0; i < river.bridges.length; i++) {
      const b = river.bridges[i];
      if (
        this.x >= b.x - 4 &&
        this.x <= b.x + b.w + 4 &&
        this.y >= b.y - 4 &&
        this.y <= b.y + b.h + 4
      ) {
        return;
      }
    }

    const halfW = river.width * 0.5 + this.radius * 0.6;
    const pts = river.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const proj = this.closestPointOnSegment(this.x, this.y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
      const dx = this.x - proj.x;
      const dy = this.y - proj.y;
      const dist = Math.hypot(dx, dy);
      if (dist < halfW) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const ny = dist > 0.001 ? dy / dist : 0;
        this.x = proj.x + nx * halfW;
        this.y = proj.y + ny * halfW;
      }
    }
  }

  closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return { x: x1, y: y1 };
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return {
      x: x1 + t * (x2 - x1),
      y: y1 + t * (y2 - y1)
    };
  }
};
