/**
 * Eco Village – Collision Detection & Resolution Utilities
 */
window.EcoVillage = window.EcoVillage || {};

window.EcoVillage.CollisionSystem = {
  distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  },

  circleCircle(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const rSum = a.radius + b.radius;
    return dx * dx + dy * dy <= rSum * rSum;
  },

  circleRect(cx, cy, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < radius * radius;
  },

  resolveCircleRect(entity, rect) {
    const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
    let dx = entity.x - closestX;
    let dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= entity.radius * entity.radius) return false;

    if (distSq === 0) {
      // Entity center is inside rect: push out along nearest edge
      const leftPen = entity.x - rect.x;
      const rightPen = rect.x + rect.w - entity.x;
      const topPen = entity.y - rect.y;
      const bottomPen = rect.y + rect.h - entity.y;
      const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
      if (minPen === leftPen) entity.x = rect.x - entity.radius;
      else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
      else if (minPen === topPen) entity.y = rect.y - entity.radius;
      else entity.y = rect.y + rect.h + entity.radius;
      return true;
    }

    const dist = Math.sqrt(distSq);
    const overlap = entity.radius - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
    return true;
  },

  resolveCircleCircle(entity, obs) {
    const dx = entity.x - obs.x;
    const dy = entity.y - obs.y;
    const distSq = dx * dx + dy * dy;
    const minDist = entity.radius + obs.radius;
    if (distSq >= minDist * minDist) return false;

    const dist = Math.sqrt(distSq) || 0.001;
    const overlap = minDist - dist;
    entity.x += (dx / dist) * overlap;
    entity.y += (dy / dist) * overlap;
    return true;
  },

  resolveObstacles(entity, obstacles) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (obs.passable) continue;
      if (obs.shape === "rect") {
        this.resolveCircleRect(entity, obs);
      } else {
        this.resolveCircleCircle(entity, obs);
      }
    }
  },

  clampToBounds(entity, worldW, worldH, padding = {}) {
    const minX = (padding.left || 16) + entity.radius;
    const maxX = worldW - (padding.right || 16) - entity.radius;
    const minY = (padding.top || 110) + entity.radius;
    const maxY = worldH - (padding.bottom || 18) - entity.radius;
    entity.x = Math.max(minX, Math.min(maxX, entity.x));
    entity.y = Math.max(minY, Math.min(maxY, entity.y));
  }
};
