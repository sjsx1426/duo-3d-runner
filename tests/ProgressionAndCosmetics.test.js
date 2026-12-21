import { describe, expect, it } from 'vitest';
import { CosmeticManager, COSTUME_BUNDLES } from '../src/systems/CosmeticManager.js';
import { LevelManager, LEVELS, MAX_LEVEL } from '../src/systems/LevelManager.js';
import { CharacterLoader } from '../src/entities/CharacterLoader.js';
import { Obstacle, OBSTACLE_TYPES } from '../src/entities/Obstacle.js';
import { Collectible } from '../src/entities/Collectible.js';
import { PhysicsSystem } from '../src/systems/PhysicsSystem.js';
import { Player } from '../src/entities/Player.js';

function createMemoryStorage() {
  const store = {};
  return {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => {
      store[k] = String(v);
    },
  };
}

describe('CosmeticManager and Male/Female characters', () => {
  it('unlocks, equips, previews, and persists costume bundles with coin bank', async () => {
    const storage = createMemoryStorage();
    const cm = new CosmeticManager({ storage });

    expect(COSTUME_BUNDLES.length).toBe(4);
    expect(cm.isUnlocked('classic')).toBe(true);
    expect(cm.unlockBundle('royalGold').ok).toBe(false);

    cm.addCoins(120);
    const unlockRes = cm.unlockBundle('royalGold');
    expect(unlockRes.ok).toBe(true);
    expect(cm.coinBank).toBe(20);
    expect(cm.equippedBundleId).toBe('royalGold');

    const loader = new CharacterLoader();
    const [arjun, maya] = await loader.preloadAll(['char1', 'char2']);
    cm.applyBundleToModel(arjun.model, 'royalGold');
    expect(arjun.model.userData.cosmeticParts.props.crown.visible).toBe(true);
    expect(arjun.model.userData.cosmeticParts.props.cape.visible).toBe(false);

    cm.setPreviewBundle('shadowNinja');
    cm.applyBundleToModel(maya.model);
    expect(maya.model.userData.cosmeticParts.props.cape.visible).toBe(true);
    expect(maya.model.getObjectByName('ponytail')).toBeTruthy();

    const cmReloaded = new CosmeticManager({ storage });
    expect(cmReloaded.isUnlocked('royalGold')).toBe(true);
    expect(cmReloaded.coinBank).toBe(20);
  });
});

describe('LevelManager and Temple collisions', () => {
  it('tracks 1000-level progression with scaling difficulty, distance targets, unlocks, and bonus coins', () => {
    const storage = createMemoryStorage();
    const lm = new LevelManager({ storage });

    expect(MAX_LEVEL).toBe(1000);
    expect(LEVELS.length).toBe(5);
    expect(lm.getLevelConfig().targetDistance).toBe(200);
    expect(lm.selectLevel(2)).toBe(false);
    expect(lm.isLevelComplete(199)).toBe(false);
    expect(lm.isLevelComplete(200)).toBe(true);

    // Progressive difficulty increases smoothly across 1..1000
    const s1 = lm.getLevelConfig(1);
    const s2 = lm.getLevelConfig(2);
    const s50 = lm.getLevelConfig(50);
    const s500 = lm.getLevelConfig(500);
    const s1000 = lm.getLevelConfig(1000);
    expect(s2.baseSpeed).toBeGreaterThan(s1.baseSpeed);
    expect(s50.baseSpeed).toBeGreaterThan(s2.baseSpeed);
    expect(s500.obstacleRate).toBeGreaterThan(s50.obstacleRate);
    expect(s1000.baseSpeed).toBeGreaterThan(s500.baseSpeed);
    expect(s1000.turnInterval).toBeLessThan(s1.turnInterval);
    expect(s1000.difficultyLabel).toBe('MYTHIC');

    const completion = lm.completeCurrentLevel();
    expect(completion).toEqual({
      completedLevel: 1,
      nextLevel: 2,
      bonusCoins: 50,
      hasNextLevel: true,
    });
    expect(lm.highestUnlockedLevel).toBe(2);
    lm.advanceToNextLevel();
    expect(lm.currentLevel).toBe(2);

    const lmReloaded = new LevelManager({ storage });
    expect(lmReloaded.highestUnlockedLevel).toBe(2);
    expect(lmReloaded.currentLevel).toBe(2);

    // Paginated window works cleanly around Stage 1000
    expect(lm.getLevelsWindow(1000, 5).map((l) => l.level)).toEqual([996, 997, 998, 999, 1000]);
  });

  it('detects high-beam hits while standing and clears them while sliding', () => {
    const player = new Player();
    const beam = new Obstacle(OBSTACLE_TYPES.HIGH_BEAM);
    beam.spawn(1, 0, 0);
    const coin = new Collectible();
    coin.spawn(0, 0.85, 0);

    const physics = new PhysicsSystem();
    const standing = physics.checkCollisions(player, [beam], [coin]);
    expect(standing.hitObstacle).toBe(beam);
    expect(standing.collectedCoins.length).toBe(1);

    player.slide();
    const sliding = physics.checkCollisions(player, [beam], [coin]);
    expect(sliding.hitObstacle).toBeNull();
  });
});
