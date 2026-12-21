/**
 * Checks whether two axis-aligned bounding boxes overlap in 3D space.
 * @param {{minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number}} a
 * @param {{minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number}} b
 * @returns {boolean}
 */
export function aabbIntersects(a, b) {
  return (
    a.minX <= b.maxX &&
    a.maxX >= b.minX &&
    a.minY <= b.maxY &&
    a.maxY >= b.minY &&
    a.minZ <= b.maxZ &&
    a.maxZ >= b.minZ
  );
}

/**
 * Handles AABB collision detection between the Player, Obstacles, and Gold Coins.
 */
export class PhysicsSystem {
  /**
   * @param {object} [options]
   * @param {{x?: number, y?: number, z?: number}} [options.playerPadding] Forgiving inset on obstacle hits
   * @param {number} [options.cullWindowZ=6] Skip checks for entities outside +-Z window
   */
  constructor(options = {}) {
    const {
      playerPadding = { x: 0.14, y: 0.08, z: 0.14 },
      cullWindowZ = 8,
    } = options;

    this.playerPadding = {
      x: playerPadding.x ?? 0.14,
      y: playerPadding.y ?? 0.08,
      z: playerPadding.z ?? 0.14,
    };
    this.cullWindowZ = cullWindowZ;
  }

  /**
   * Applies forgiving padding to player AABB for fair obstacle collision feel.
   * @param {{minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number}} bounds
   * @returns {{minX:number,maxX:number,minY:number,maxY:number,minZ:number,maxZ:number}}
   */
  getForgivingBounds(bounds) {
    return {
      minX: bounds.minX + this.playerPadding.x,
      maxX: bounds.maxX - this.playerPadding.x,
      minY: bounds.minY + this.playerPadding.y,
      maxY: bounds.maxY - this.playerPadding.y,
      minZ: bounds.minZ + this.playerPadding.z,
      maxZ: bounds.maxZ - this.playerPadding.z,
    };
  }

  /**
   * Evaluates obstacle hits and collectible pickups against the player.
   * @param {object} player
   * @param {Array} obstacles
   * @param {Array} collectibles
   * @returns {{ hitObstacle: object|null, collectedCoins: Array }}
   */
  checkCollisions(player, obstacles = [], collectibles = []) {
    const rawBounds = player.getBounds();
    const obstaclePlayerBounds = this.getForgivingBounds(rawBounds);
    const playerZ = player.position.z;
    const playerY = player.position.y;

    let hitObstacle = null;
    let supportGroundY = 0;
    let ridingCar = null;

    for (const obstacle of obstacles) {
      if (!obstacle.active) {
        continue;
      }
      if (Math.abs(obstacle.getObject3D().position.z - playerZ) > this.cullWindowZ) {
        continue;
      }

      const obsBounds = obstacle.getBounds();

      if (obstacle.isRideable && obstacle.roofHeight > 0) {
        const overlapsX =
          obstaclePlayerBounds.maxX >= obsBounds.minX + 0.14 &&
          obstaclePlayerBounds.minX <= obsBounds.maxX - 0.14;

        // 1. Climbable front ramp surface (in front of car bumper along +Z)
        if (obstacle.hasRamp && overlapsX) {
          const rampMinZ = obsBounds.maxZ - 0.15;
          const rampMaxZ = obsBounds.maxZ + 2.75;
          if (playerZ <= rampMaxZ && playerZ >= rampMinZ) {
            const t = Math.max(0, Math.min(1, (rampMaxZ - playerZ) / 2.75));
            const rampY = t * obstacle.roofHeight;
            if (playerY >= rampY - 0.55) {
              if (rampY >= supportGroundY) {
                supportGroundY = rampY;
                ridingCar = obstacle;
              }
              continue;
            }
          }
        }

        // 2. Car roof-running check vs front/side bumper collision
        const overlapsZ =
          obstaclePlayerBounds.maxZ >= obsBounds.minZ &&
          obstaclePlayerBounds.minZ <= obsBounds.maxZ;
        if (overlapsX && overlapsZ) {
          if (playerY >= obstacle.roofHeight - 0.35) {
            supportGroundY = Math.max(supportGroundY, obstacle.roofHeight);
            ridingCar = obstacle;
            continue;
          }
          if (!hitObstacle) {
            hitObstacle = obstacle;
          }
        }
        continue;
      }

      if (!hitObstacle && aabbIntersects(obstaclePlayerBounds, obsBounds)) {
        hitObstacle = obstacle;
      }
    }

    const collectedCoins = [];
    for (const coin of collectibles) {
      if (!coin.active || coin.collecting) {
        continue;
      }
      if (Math.abs(coin.getObject3D().position.z - playerZ) > this.cullWindowZ) {
        continue;
      }
      if (aabbIntersects(rawBounds, coin.getBounds())) {
        collectedCoins.push(coin);
      }
    }

    return { hitObstacle, collectedCoins, supportGroundY, ridingCar };
  }

  /**
   * Checks AABB intersection between the player and active Power-Ups / Boost Pads.
   * @param {object} player
   * @param {Array} powerUps
   * @returns {Array}
   */
  checkPowerUps(player, powerUps = []) {
    const rawBounds = player.getBounds();
    const playerZ = player.position.z;
    const picked = [];

    for (const powerUp of powerUps) {
      if (!powerUp.active) {
        continue;
      }
      if (Math.abs(powerUp.getObject3D().position.z - playerZ) > this.cullWindowZ) {
        continue;
      }
      if (aabbIntersects(rawBounds, powerUp.getBounds())) {
        picked.push(powerUp);
      }
    }

    return picked;
  }

  /**
   * Checks whether the grounded runner has stepped onto a broken-bridge water gap.
   * @param {object} player
   * @param {Array<{minZ:number,maxZ:number}>} waterGaps
   * @returns {boolean}
   */
  isOverWaterGap(player, waterGaps = []) {
    const vy = player.velocity?.y ?? player.velocityY ?? 0;
    if (!waterGaps.length || player.position.y > 0.3 || vy > 0.5) {
      return false;
    }
    const pz = player.position.z;
    for (const gap of waterGaps) {
      if (pz >= gap.minZ && pz <= gap.maxZ) {
        return true;
      }
    }
    return false;
  }
}

export default PhysicsSystem;
