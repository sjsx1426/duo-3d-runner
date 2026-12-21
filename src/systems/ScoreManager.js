const HEAT_THRESHOLDS = [0, 220, 480, 780, 1120];

/**
 * Tracks endless distance run, coins collected, dynamic Heat Level (1..5),
 * coin streak combos, multiplier scoring, and localStorage best score.
 */
export class ScoreManager {
  /**
   * @param {object} [options]
   * @param {string} [options.storageKey='temple-duo-runner:highscore']
   * @param {Storage|null} [options.storage]
   */
  constructor(options = {}) {
    const {
      storageKey = 'temple-duo-runner:highscore',
      storage = typeof localStorage !== 'undefined' ? localStorage : null,
    } = options;

    this.storageKey = storageKey;
    this._storage = storage;

    this.distance = 0;
    this.distancePoints = 0;
    this.coins = 0;
    this.coinBonusPoints = 0;
    this.heatLevel = 1;
    this.comboStreak = 0;
    this.comboTimer = 0;
    this.baseMultiplier = 1;
    this._minMultiplier = 1;
    this.multiplier = 1;
    this.highScore = this._loadHighScore();
    this.isNewHighScore = false;
  }

  /**
   * @returns {number}
   * @private
   */
  _loadHighScore() {
    if (!this._storage || typeof this._storage.getItem !== 'function') {
      return 0;
    }
    try {
      const raw = this._storage.getItem(this.storageKey);
      const parsed = Number.parseInt(raw || '0', 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Persists the best score if current score beats it.
   * @returns {boolean} True if a new high score was set
   */
  saveHighScore() {
    const current = this.getScore();
    if (current > this.highScore) {
      this.highScore = current;
      this.isNewHighScore = true;
      if (this._storage && typeof this._storage.setItem === 'function') {
        try {
          this._storage.setItem(this.storageKey, String(this.highScore));
        } catch {
          // Ignore storage quota / privacy mode errors.
        }
      }
      return true;
    }
    return false;
  }

  /**
   * Advances distance, Heat Level, and combo timer decay for the current frame.
   * @param {number} dt
   * @param {number} speed
   * @returns {{ heatIncreased: boolean, heatLevel: number }}
   */
  update(dt, speed) {
    if (dt <= 0 || speed <= 0) {
      return { heatIncreased: false, heatLevel: this.heatLevel };
    }
    this.distance += speed * dt;
    this.distancePoints += speed * dt * 10 * this.multiplier;

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) {
        this.comboStreak = 0;
        this._recomputeMultiplier();
      }
    }

    const prevHeat = this.heatLevel;
    let nextHeat = 1;
    for (let i = HEAT_THRESHOLDS.length - 1; i >= 0; i -= 1) {
      if (this.distance >= HEAT_THRESHOLDS[i]) {
        nextHeat = i + 1;
        break;
      }
    }
    this.heatLevel = nextHeat;
    this._recomputeMultiplier();

    return { heatIncreased: nextHeat > prevHeat, heatLevel: this.heatLevel };
  }

  _recomputeMultiplier() {
    const streakBonus = this.comboStreak >= 15 ? 2 : this.comboStreak >= 6 ? 1 : 0;
    const computed = Math.min(
      6,
      Math.max(this.baseMultiplier, 1) + Math.floor((this.heatLevel - 1) * 0.5) + streakBonus,
    );
    this.multiplier = Math.max(this._minMultiplier || 1, computed);
  }

  /**
   * Sets a floor/boost on the active score multiplier (e.g., on Mission completion).
   * @param {number} value
   * @returns {number} Updated multiplier
   */
  setMultiplier(value) {
    const next = Math.max(1, Math.min(6, Math.floor(value || 1)));
    this._minMultiplier = next;
    this._recomputeMultiplier();
    return this.multiplier;
  }

  /**
   * Records a collected Gold Coin and builds combo streak.
   * @param {number} [pointValue=25]
   */
  addCoin(pointValue = 25) {
    this.coins += 1;
    this.comboStreak += 1;
    this.comboTimer = 2.6;
    this._recomputeMultiplier();
    this.coinBonusPoints += pointValue * this.multiplier;
  }

  /**
   * Awards bonus points for near-misses, turns, or milestones.
   * @param {number} points
   */
  addBonus(points = 50) {
    this.coinBonusPoints += Math.max(0, points) * this.multiplier;
  }

  /**
   * Normalized [0, 1] progress toward the next Heat Level.
   * @returns {number}
   */
  getHeatProgress() {
    if (this.heatLevel >= HEAT_THRESHOLDS.length) {
      return 1;
    }
    const low = HEAT_THRESHOLDS[this.heatLevel - 1];
    const high = HEAT_THRESHOLDS[this.heatLevel];
    return Math.max(0, Math.min(1, (this.distance - low) / Math.max(1, high - low)));
  }

  /**
   * @returns {number} Integer display score
   */
  getScore() {
    return Math.floor(this.distancePoints + this.coinBonusPoints);
  }

  /**
   * @returns {number} Integer distance in meters
   */
  getDistance() {
    return Math.floor(this.distance);
  }

  /**
   * @returns {{score: number, distance: number, coins: number, heatLevel: number, highScore: number, isNewHighScore: boolean}}
   */
  getSummary() {
    const score = this.getScore();
    return {
      score,
      distance: this.getDistance(),
      coins: this.coins,
      heatLevel: this.heatLevel,
      highScore: Math.max(this.highScore, score),
      isNewHighScore: this.isNewHighScore,
    };
  }

  /**
   * Resets current run stats while keeping persisted highScore.
   */
  reset(options = {}) {
    const { baseMultiplier = 1 } = options;
    this.distance = 0;
    this.distancePoints = 0;
    this.coins = 0;
    this.coinBonusPoints = 0;
    this.heatLevel = 1;
    this.comboStreak = 0;
    this.comboTimer = 0;
    this.baseMultiplier = Math.max(1, baseMultiplier || 1);
    this._minMultiplier = this.baseMultiplier;
    this.multiplier = this.baseMultiplier;
    this.isNewHighScore = false;
  }
}

export default ScoreManager;
