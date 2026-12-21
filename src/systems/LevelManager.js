export const MAX_LEVEL = 1000;

const BIOME_ROTATION = [
  { theme: 'sunsetJungle', themeLabel: 'Sunset Jungle', prefix: 'Temple Gate' },
  { theme: 'goldenDusk', themeLabel: 'Golden Dusk', prefix: 'Ancient Bridge' },
  { theme: 'twilightMystic', themeLabel: 'Twilight Mystic', prefix: 'Cursed Ruins' },
  { theme: 'crimsonEmber', themeLabel: 'Crimson Ember', prefix: 'Volcano Sanctum' },
  { theme: 'neonTemple', themeLabel: 'Obsidian Sanctum', prefix: 'Relic Citadel' },
];

const STAGE_SUFFIXES = [
  'Outskirts',
  'Causeway',
  'Crossing',
  'Gorge',
  'Vault',
  'Spire',
  'Chasm',
  'Sanctuary',
  'Gauntlet',
  'Abyss',
];

/**
 * Computes difficulty tier label and progressive gameplay tuning for levels 1..1000.
 * @param {number} levelNumber
 * @returns {object}
 */
export function buildLevelConfig(levelNumber) {
  const level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(levelNumber || 1)));
  const progress = level - 1;
  const sqrtP = Math.sqrt(progress);

  const biome = BIOME_ROTATION[Math.floor(progress / 2) % BIOME_ROTATION.length];
  const suffix = STAGE_SUFFIXES[progress % STAGE_SUFFIXES.length];
  const name =
    level === 1
      ? 'Temple Gate'
      : level === 2
        ? 'Ancient Bridge'
        : `${biome.prefix}: ${suffix}`;

  let difficultyLabel = 'EXPLORER';
  if (level >= 500) difficultyLabel = 'MYTHIC';
  else if (level >= 200) difficultyLabel = 'NIGHTMARE';
  else if (level >= 75) difficultyLabel = 'MASTER';
  else if (level >= 20) difficultyLabel = 'ELITE';
  else if (level >= 5) difficultyLabel = 'VETERAN';

  // Distance scales smoothly from 200m (Lvl 1) up to 2400m (high levels)
  const targetDistance =
    level === 1
      ? 200
      : 200 + Math.round(Math.min(2200, progress * 14 + sqrtP * 42) / 10) * 10;

  // Speeds, obstacle density, turn frequency, and gap hazards tighten continuously to Lvl 1000
  const baseSpeed = Number((14.5 + Math.min(18.5, progress * 0.012 + sqrtP * 0.34)).toFixed(2));
  const maxSpeed = Number((baseSpeed + 5.5 + Math.min(7.5, progress * 0.006 + sqrtP * 0.12)).toFixed(2));
  const obstacleRate = Number((1.0 + Math.min(1.75, progress * 0.0014 + sqrtP * 0.042)).toFixed(2));
  const doubleObstacleChance = Number(Math.min(0.95, 0.25 + progress * 0.002 + sqrtP * 0.04).toFixed(2));
  const waterGapChance = Number(Math.min(0.42, 0.16 + sqrtP * 0.011).toFixed(2));
  const turnInterval = Math.round(Math.max(36, 72 - Math.min(36, progress * 0.025 + sqrtP * 0.75)));
  const bonusCoins = 50 + Math.min(450, Math.floor(progress * 1.2 + sqrtP * 7));

  return {
    level,
    name,
    difficultyLabel,
    targetDistance,
    baseSpeed,
    maxSpeed,
    obstacleRate,
    doubleObstacleChance,
    waterGapChance,
    turnInterval,
    bonusCoins,
    theme: biome.theme,
    themeLabel: biome.themeLabel,
  };
}

/**
 * First 5 featured levels precomputed for fast inspection and backwards compatibility.
 */
export const LEVELS = Array.from({ length: 5 }, (_, idx) => buildLevelConfig(idx + 1));

/**
 * Manages 1,000-level progression, progressive difficulty scaling, unlock persistence,
 * and distance completion checks.
 */
export class LevelManager {
  /**
   * @param {object} [options]
   * @param {string} [options.storageKey='temple-duo-runner:progress']
   * @param {Storage|null} [options.storage]
   */
  constructor(options = {}) {
    const {
      storageKey = 'temple-duo-runner:progress',
      storage = typeof localStorage !== 'undefined' ? localStorage : null,
    } = options;

    this.storageKey = storageKey;
    this._storage = storage;
    this.maxLevel = MAX_LEVEL;

    this.highestUnlockedLevel = 1;
    this.currentLevel = 1;
    this._load();
  }

  /**
   * @private
   */
  _load() {
    if (!this._storage || typeof this._storage.getItem !== 'function') {
      return;
    }
    try {
      const raw = this._storage.getItem(this.storageKey);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (typeof parsed.highestUnlockedLevel === 'number') {
        this.highestUnlockedLevel = Math.max(
          1,
          Math.min(this.maxLevel, Math.floor(parsed.highestUnlockedLevel)),
        );
      }
      if (typeof parsed.currentLevel === 'number') {
        this.currentLevel = Math.max(
          1,
          Math.min(this.highestUnlockedLevel, Math.floor(parsed.currentLevel)),
        );
      }
    } catch {
      // Ignore malformed storage data.
    }
  }

  /**
   * @private
   */
  _save() {
    if (!this._storage || typeof this._storage.setItem !== 'function') {
      return;
    }
    try {
      this._storage.setItem(
        this.storageKey,
        JSON.stringify({
          highestUnlockedLevel: this.highestUnlockedLevel,
          currentLevel: this.currentLevel,
        }),
      );
    } catch {
      // Ignore storage write errors.
    }
  }

  /**
   * @param {number} [levelNumber=this.currentLevel]
   * @returns {object}
   */
  getLevelConfig(levelNumber = this.currentLevel) {
    return buildLevelConfig(levelNumber);
  }

  /**
   * Returns a slice of levels around `centerLevel` for paginated UI pickers (supports 1..1000 cleanly).
   * @param {number} [centerLevel=this.currentLevel]
   * @param {number} [windowSize=5]
   * @returns {object[]}
   */
  getLevelsWindow(centerLevel = this.currentLevel, windowSize = 5) {
    const safeCenter = Math.max(1, Math.min(this.maxLevel, Math.floor(centerLevel)));
    const half = Math.floor(windowSize / 2);
    let start = Math.max(1, safeCenter - half);
    const end = Math.min(this.maxLevel, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);

    const list = [];
    for (let lvl = start; lvl <= end; lvl += 1) {
      list.push(buildLevelConfig(lvl));
    }
    return list;
  }

  /**
   * @returns {object[]}
   */
  getAllLevels() {
    return this.getLevelsWindow(this.currentLevel, 5);
  }

  /**
   * @param {number} levelNumber
   * @returns {boolean}
   */
  isUnlocked(levelNumber) {
    return levelNumber >= 1 && levelNumber <= this.highestUnlockedLevel;
  }

  /**
   * Selects an unlocked level to play.
   * @param {number} levelNumber
   * @returns {boolean}
   */
  selectLevel(levelNumber) {
    if (!this.isUnlocked(levelNumber)) {
      return false;
    }
    this.currentLevel = levelNumber;
    this._save();
    return true;
  }

  /**
   * Returns normalized [0, 1] progress toward the current level's target distance.
   * @param {number} distance
   * @returns {number}
   */
  getProgress(distance) {
    const cfg = this.getLevelConfig();
    if (!cfg || cfg.targetDistance <= 0) {
      return 1;
    }
    return Math.max(0, Math.min(1, distance / cfg.targetDistance));
  }

  /**
   * @param {number} distance
   * @returns {boolean}
   */
  isLevelComplete(distance) {
    return distance >= this.getLevelConfig().targetDistance;
  }

  /**
   * Marks the active level complete, unlocks the next level (up to 1000), and returns bonus coins.
   * @returns {{ completedLevel: number, nextLevel: number|null, bonusCoins: number, hasNextLevel: boolean }}
   */
  completeCurrentLevel() {
    const cfg = this.getLevelConfig();
    const hasNextLevel = cfg.level < this.maxLevel;
    const nextLevel = hasNextLevel ? cfg.level + 1 : null;

    if (hasNextLevel && nextLevel > this.highestUnlockedLevel) {
      this.highestUnlockedLevel = nextLevel;
    }
    this._save();

    return {
      completedLevel: cfg.level,
      nextLevel,
      bonusCoins: cfg.bonusCoins,
      hasNextLevel,
    };
  }

  /**
   * Advances currentLevel to the next unlocked level when user clicks NEXT LEVEL.
   * @returns {object} New active level config
   */
  advanceToNextLevel() {
    if (this.currentLevel < this.highestUnlockedLevel) {
      this.currentLevel += 1;
      this._save();
    }
    return this.getLevelConfig();
  }
}

export default LevelManager;
