import * as THREE from 'three';
import { describe, it, expect } from 'vitest';
import {
  ALL_CHARACTER_IDS,
  CharacterLoader,
  SIGNATURE_CHARACTER_CONFIGS,
  createProceduralChar1,
  createProceduralChar2,
} from '../src/entities/CharacterLoader.js';
import { CosmeticManager } from '../src/systems/CosmeticManager.js';
import { AssetManager } from '../src/entities/AssetManager.js';
import { CHARACTER_PROFILES, Player } from '../src/entities/Player.js';
import { ChaserBeast } from '../src/entities/ChaserBeast.js';
import { PowerUp, POWERUP_TYPES } from '../src/entities/PowerUp.js';
import { Collectible } from '../src/entities/Collectible.js';
import { PhysicsSystem } from '../src/systems/PhysicsSystem.js';
import { SpawnManager, createProceduralTextures, BIOMES } from '../src/systems/SpawnManager.js';
import { AudioManager } from '../src/systems/AudioManager.js';
import { ScoreManager } from '../src/systems/ScoreManager.js';
import { MissionManager } from '../src/systems/MissionManager.js';
import { Obstacle, OBSTACLE_TYPES } from '../src/entities/Obstacle.js';

import { CameraController } from '../src/core/CameraController.js';

describe('Free Fire x Subway Surfers 3D Overhaul, Hoverboard, Jetpack, Missions & Luxury Cars', () => {
  it('creates sculpted Free Fire characters with pelvis joint and supports all 10 unique powers', async () => {
    const male = createProceduralChar1();
    const female = createProceduralChar2();
    expect(male.getObjectByName('pelvis')).toBeTruthy();
    expect(male.getObjectByName('leftKnee')).toBeTruthy();
    expect(female.getObjectByName('ponytail')).toBeTruthy();

    expect(ALL_CHARACTER_IDS).toEqual([
      'alok',
      'chrono',
      'kelly',
      'hayato',
      'skyler',
      'k',
      'moco',
      'caroline',
      'maxim',
      'kla',
    ]);
    expect(ALL_CHARACTER_IDS.length).toBe(10);
    expect(CHARACTER_PROFILES.alok.skateCooldownMultiplier).toBeLessThan(0.7);
    expect(CHARACTER_PROFILES.chrono.startsWithShield).toBe(true);
    expect(CHARACTER_PROFILES.kelly.laneSwitchSpeed).toBeGreaterThan(20);
    expect(CHARACTER_PROFILES.hayato.secondChanceCharges).toBe(1);
    expect(CHARACTER_PROFILES.skyler.smashBonusCoins).toBe(25);
    expect(CHARACTER_PROFILES.k.powerUpDurationMultiplier).toBeGreaterThan(1.3);
    expect(CHARACTER_PROFILES.moco.passiveMagnetRadius).toBeGreaterThan(6);
    expect(CHARACTER_PROFILES.caroline.jumpForce).toBeGreaterThan(14);
    expect(CHARACTER_PROFILES.maxim.coinBonusMultiplier).toBeGreaterThan(1.2);
    expect(CHARACTER_PROFILES.kla.baseMultiplier).toBe(2);

    const loader = new CharacterLoader();
    const roster = await loader.preloadAll(ALL_CHARACTER_IDS);
    expect(roster.length).toBe(10);

    // Every single character keeps its own unique 3D costume mesh & signature colors
    const cm = new CosmeticManager({ storage: null });
    const seenPrimaryHex = new Set();
    for (const entry of roster) {
      cm.applyBundleToModel(entry.model, 'classic');
      expect(entry.model.name).toBe(`Procedural_${entry.id}`);
      const sig = SIGNATURE_CHARACTER_CONFIGS[entry.id];
      expect(entry.model.userData.cosmeticParts.primaryMat.color.getHex()).toBe(sig.primary);
      seenPrimaryHex.add(entry.model.userData.cosmeticParts.primaryMat.color.getHex());
    }
    expect(seenPrimaryHex.size).toBe(10);

    const alokEntry = await loader.load('alok');
    const hayatoEntry = await loader.load('hayato');
    const kellyEntry = await loader.load('kelly');
    expect(kellyEntry.model.getObjectByName('ponytail')).toBeTruthy();

    const player = new Player({ soloMode: true, activeCharacterId: 'hayato' });
    expect(player.secondChanceRemaining).toBe(1);
    player.setSoloCharacter('alok', alokEntry.model, []);
    expect(player.model.name).toBe('Procedural_alok');
    player.setSoloCharacter('hayato', hayatoEntry.model, []);
    expect(player.model.name).toBe('Procedural_hayato');
    expect(player.group.children.includes(alokEntry.model)).toBe(false);
    player.setFirstPersonHidden(true);
    expect(player.hideModelForFirstPerson).toBe(true);
  });

  it('cycles through Far Chase, Close Action, and First-Person POV camera views cleanly', () => {
    const cam = new CameraController();
    cam.setMode('chaseFar', true);
    expect(cam.cycleRunnerCamera()).toEqual({ mode: 'chaseClose', label: 'CAM: CLOSE' });
    expect(cam.cycleRunnerCamera()).toEqual({ mode: 'firstPerson', label: 'CAM: POV' });
    expect(cam.cycleRunnerCamera()).toEqual({ mode: 'chaseFar', label: 'CAM: FAR' });
  });

  it('activates Hoverboard (Skates), Jetpack sky flight, and Super Sneakers high jump cleanly', async () => {
    const assetMgr = new AssetManager();
    const kaiju = await assetMgr.loadModel('godzilla', {
      fallbackBuilder: () => new THREE.Group(),
    });
    expect(kaiju.isFallback).toBe(true);
    expect(assetMgr.hasCached('godzilla')).toBe(true);

    const player = new Player({ soloMode: true });
    expect(player.tryActivateSkate(15)).toBe(true);
    expect(player.hoverboardTimer).toBe(15);
    expect(player.hoverboardMesh.visible).toBe(true);
    expect(player.getAnimationState()).toBe('skate');

    player.activateSuperSneakers(10);
    expect(player.sneakersFxMesh.visible).toBe(true);
    player.jump();
    expect(player.velocity.y).toBeGreaterThan(player.jumpForce * 1.3);

    player.activateJetpack(8);
    expect(player.jetpackMesh.visible).toBe(true);
    expect(player.getAnimationState()).toBe('jetpack');
    for (let i = 0; i < 20; i += 1) {
      player.update(0.05);
    }
    expect(player.position.y).toBeGreaterThan(5.0);
  });

  it('tracks rolling Live Missions, completions, rewards, and cycle progression', () => {
    const missions = new MissionManager();
    const first = missions.getActiveMission();
    expect(first.event).toBe('coins');
    expect(first.target).toBe(25);

    const prog = missions.recordEvent('coins', 10);
    expect(prog.completed).toBe(false);
    expect(prog.active.current).toBe(10);

    const done = missions.recordEvent('coins', 15);
    expect(done.completed).toBe(true);
    expect(done.rewardCoins).toBe(150);
    expect(done.active.event).toBe('distance');

    // Regression check: Mission completion multiplier boost must not throw on ScoreManager
    const scoreMgr = new ScoreManager();
    scoreMgr.reset({ baseMultiplier: 1 });
    expect(scoreMgr.setMultiplier(Math.min(6, scoreMgr.multiplier + 1))).toBe(2);
    scoreMgr.update(0.1, 15);
    expect(scoreMgr.multiplier).toBeGreaterThanOrEqual(2);
  });

  it('updates Kaiju Godzilla 100m retreat rule, stumble surge, and AudioManager cues safely', () => {
    const godzilla = new ChaserBeast({ normalGap: 7.2, surgeGap: 4.4 });
    godzilla.resetForRun(0);
    expect(godzilla.getObject3D().visible).toBe(true);
    expect(godzilla.isActiveThreat()).toBe(true);

    // Beyond 100m Godzilla retreats and becomes inactive threat
    for (let i = 0; i < 40; i += 1) {
      godzilla.update(0.1, new THREE.Vector3(0, 0, 0), 120);
    }
    expect(godzilla.isActiveThreat()).toBe(false);
    expect(godzilla.getObject3D().visible).toBe(false);

    // Stumble surges Godzilla back for ~70m
    godzilla.surgeCloser(120, 70);
    expect(godzilla.isActiveThreat()).toBe(true);
    expect(godzilla.getObject3D().visible).toBe(true);
    for (let i = 0; i < 20; i += 1) {
      godzilla.update(0.05, new THREE.Vector3(0, 0, 0), 130);
    }
    expect(godzilla.getObject3D().position.z).toBeLessThan(6.0);

    godzilla.pounce();
    for (let i = 0; i < 6; i += 1) {
      godzilla.update(0.1, new THREE.Vector3(0, 0, 0), 130);
    }
    expect(godzilla.getObject3D().position.z).toBeLessThan(3.5);

    const audio = new AudioManager();
    expect(() => {
      audio.unlock();
      audio.playGodzillaRoar();
      audio.playCharacterHurt();
      audio.setMusicMode('lobby');
      audio.setMusicMode('playing', 2);
      audio.dispose();
    }).not.toThrow();
  });

  it('transitions biomes seamlessly every 100m with open sides and no side walls', () => {
    const textures = createProceduralTextures();
    expect(textures).toHaveProperty('stoneTile');
    expect(BIOMES.map((b) => b.id)).toEqual(['forest', 'snow', 'desert', 'river']);

    const seenBiomes = [];
    const scene = new THREE.Scene();
    const sm = new SpawnManager(scene, {
      onBiomeChange: (b) => seenBiomes.push(b.id),
    });

    expect(sm.getCurrentBiome().id).toBe('forest');
    // Advance past 100m -> Snow
    for (let i = 0; i < 80; i += 1) {
      sm.update(0.1, i * 0.1, 1);
    }
    expect(sm.distanceTraveled).toBeGreaterThan(100);
    expect(seenBiomes).toContain('snow');
  });

  it('supports ScoreManager baseMultiplier for Kabir and PowerUp/waterGap checks', () => {
    const scoreMgr = new ScoreManager();
    scoreMgr.reset({ baseMultiplier: 2 });
    expect(scoreMgr.multiplier).toBe(2);

    const physics = new PhysicsSystem();
    const player = new Player({ soloMode: true });
    const coin = new Collectible();
    coin.spawn(3, 1, -6);
    coin.pullToward(player.position, 0.1, 25);
    expect(coin.getObject3D().position.distanceTo(player.position)).toBeLessThan(6.5);

    const pu = new PowerUp(POWERUP_TYPES.LIGHTNING);
    pu.spawn(0, 0);
    expect(physics.checkPowerUps(player, [pu]).length).toBe(1);
    expect(physics.isOverWaterGap(player, [{ minZ: -2, maxZ: 2 }])).toBe(true);
  });

  it('constructs luxury sports cars (Lambo, Porsche, Jaguar), coins, Hoverboard, Jetpack & Sneakers', () => {
    for (const type of [
      OBSTACLE_TYPES.CAR_LAMBORGHINI,
      OBSTACLE_TYPES.CAR_PORSCHE,
      OBSTACLE_TYPES.CAR_JAGUAR,
    ]) {
      const car = new Obstacle(type);
      expect(car.isRideable).toBe(true);
      expect(car.roofHeight).toBeGreaterThan(1.3);
      expect(car.mesh.children.length).toBeGreaterThanOrEqual(8);
    }
    const coin = new Collectible();
    expect(coin.visual.children.length).toBeGreaterThanOrEqual(3);
    for (const pType of Object.values(POWERUP_TYPES)) {
      const pu = new PowerUp(pType);
      expect(pu.visual.children.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('supports Subway Surfers car roof-running groundY and 100% Shield collision absorption', () => {
    const physics = new PhysicsSystem();
    const lambo = new Obstacle(OBSTACLE_TYPES.CAR_LAMBORGHINI);
    lambo.spawn(1, 0, 0, { hasRamp: true });

    // 1. Jumping/landing above car roof sets elevated supportGroundY without crashing
    const runner = new Player({ soloMode: true });
    runner.position.set(0, lambo.roofHeight + 0.05, 0);
    runner.velocity.y = -1;
    const roofRes = physics.checkCollisions(runner, [lambo], []);
    expect(roofRes.hitObstacle).toBeNull();
    expect(roofRes.supportGroundY).toBeCloseTo(lambo.roofHeight, 2);

    runner.setGroundY(roofRes.supportGroundY);
    runner.update(0.1);
    expect(runner.groundY).toBeCloseTo(lambo.roofHeight, 2);
    expect(runner.position.y).toBeCloseTo(lambo.roofHeight, 2);
    expect(runner.isGrounded).toBe(true);

    // Leaving the car drops groundY back to 0 and engages gravity
    runner.setGroundY(0);
    expect(runner.groundY).toBe(0);
    expect(runner.isGrounded).toBe(false);

    // 2. Front bumper hit while grounded triggers hitObstacle, absorbed 100% by active Shield
    const shieldRunner = new Player({ soloMode: true });
    shieldRunner.activateTempleShield(12);
    expect(shieldRunner.hasShield).toBe(true);
    expect(shieldRunner.shieldMesh.visible).toBe(true);

    const bumperRes = physics.checkCollisions(shieldRunner, [lambo], []);
    expect(bumperRes.hitObstacle).toBe(lambo);

    const hitOutcome = shieldRunner.takeDamage();
    expect(hitOutcome).toEqual({ damaged: false, shielded: true, remainingLives: 3 });
    expect(shieldRunner.hasShield).toBe(false);
    expect(shieldRunner.isInvulnerable()).toBe(true);
  });
});
