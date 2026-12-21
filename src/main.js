import { SceneManager } from './core/SceneManager.js';
import { CameraController } from './core/CameraController.js';
import { Lighting } from './core/Lighting.js';
import { GameLoop } from './core/GameLoop.js';
import {
  CharacterLoader,
  ALL_CHARACTER_IDS,
  createSignatureCharacter,
} from './entities/CharacterLoader.js';
import { AssetManager } from './entities/AssetManager.js';
import { Player } from './entities/Player.js';
import { ChaserBeast } from './entities/ChaserBeast.js';
import { POWERUP_TYPES } from './entities/PowerUp.js';
import { InputManager } from './systems/InputManager.js';
import { PhysicsSystem } from './systems/PhysicsSystem.js';
import { SpawnManager, BIOMES } from './systems/SpawnManager.js';
import { ScoreManager } from './systems/ScoreManager.js';
import { CosmeticManager } from './systems/CosmeticManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { MissionManager } from './systems/MissionManager.js';
import { SplashScreen } from './ui/SplashScreen.js';
import { MainMenu } from './ui/MainMenu.js';
import { HUD } from './ui/HUD.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { GameOver } from './ui/GameOver.js';
import { WardrobeModal } from './ui/WardrobeModal.js';

export const GAME_STATES = {
  SPLASH: 'SPLASH',
  MENU: 'MENU',
  WARDROBE: 'WARDROBE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  CRASHING: 'CRASHING',
  GAME_OVER: 'GAME_OVER',
};

/**
 * Assembles the core 3D engine subsystems (SceneManager, CameraController, Lighting, GameLoop).
 * @param {object} options
 * @param {HTMLCanvasElement} options.canvas
 * @param {string} [options.preset='sunsetJungle']
 * @param {string} [options.quality='high']
 * @param {string} [options.cameraMode='menu']
 * @returns {object}
 */
export function createEngine({
  canvas,
  preset = 'sunsetJungle',
  quality = 'high',
  cameraMode = 'menu',
}) {
  const sceneManager = new SceneManager({ canvas, preset, quality });
  const cameraController = new CameraController({ mode: cameraMode });
  const lighting = new Lighting(sceneManager.getScene(), { theme: preset });
  const updateHooks = new Set();
  let followTarget = null;

  sceneManager.setResizeCallback((width, height) => {
    cameraController.setAspect(width, height);
  });
  if (typeof window !== 'undefined') {
    cameraController.setAspect(window.innerWidth, window.innerHeight);
  }

  const loop = new GameLoop({
    onUpdate: (dt, elapsed) => {
      for (const hook of updateHooks) {
        hook(dt, elapsed);
      }
      sceneManager.updateAtmosphere(dt);
      cameraController.update(dt);
      if (followTarget?.position) {
        lighting.updateFollow(followTarget.position);
      }
    },
    onRender: () => {
      sceneManager.render(cameraController.getCamera());
    },
  });

  return {
    sceneManager,
    cameraController,
    lighting,
    loop,
    setFollowTarget: (target, snap = false) => {
      followTarget = target;
      cameraController.setTarget(target, snap);
    },
    setBiome: (themeName, transitionDuration = 0.8) => {
      sceneManager.setAtmospherePreset(themeName, transitionDuration);
      lighting.setTheme(themeName);
    },
    setQuality: (tierName) => {
      sceneManager.setQualityTier(tierName);
    },
    addUpdateHook: (fn) => {
      updateHooks.add(fn);
      return () => updateHooks.delete(fn);
    },
    dispose: () => {
      updateHooks.clear();
      loop.dispose();
      lighting.dispose();
      sceneManager.dispose();
    },
  };
}

/**
 * Connects InputManager actions and continuous arena directional input to the Player controller.
 * @param {object} params
 * @param {InputManager} params.inputManager
 * @param {Player} params.player
 * @param {GameLoop} params.loop
 * @param {CameraController} params.cameraController
 * @param {() => boolean} [params.canControl]
 * @param {() => void} [params.onPauseToggle]
 * @param {(dir: 'left'|'right') => boolean} [params.onTurnAttempt]
 * @returns {{ update: (dt: number) => void, unbind: () => void }}
 */
export function bindPlayerControls({
  inputManager,
  player,
  loop,
  cameraController,
  canControl = () => true,
  onPauseToggle = null,
  onTurnAttempt = null,
}) {
  const unsubs = [
    inputManager.on('left', () => {
      if (canControl() && player.getMovementMode() === 'runner') {
        if (typeof onTurnAttempt === 'function' && onTurnAttempt('left')) {
          return;
        }
        player.moveLeft();
      }
    }),
    inputManager.on('right', () => {
      if (canControl() && player.getMovementMode() === 'runner') {
        if (typeof onTurnAttempt === 'function' && onTurnAttempt('right')) {
          return;
        }
        player.moveRight();
      }
    }),
    inputManager.on('jump', () => {
      if (canControl() && player.getMovementMode() === 'runner' && player.jump()) {
        inputManager.consumeBufferedAction('jump');
      }
    }),
    inputManager.on('slide', () => {
      if (canControl() && player.getMovementMode() === 'runner') {
        player.slide();
      }
    }),
    inputManager.on('dash', () => {
      if (canControl()) {
        player.dash();
      }
    }),
    inputManager.on('swap', () => {
      if (canControl()) {
        player.swapCharacter();
      }
    }),
    inputManager.on('pause', () => {
      if (typeof onPauseToggle === 'function') {
        onPauseToggle();
      } else {
        loop.togglePause();
      }
    }),
  ];

  const update = (dt) => {
    inputManager.update(dt);
    if (!canControl()) {
      return;
    }

    if (player.getMovementMode() === 'arena') {
      const moveX =
        (inputManager.isActionPressed('right') ? 1 : 0) -
        (inputManager.isActionPressed('left') ? 1 : 0);
      const moveZ =
        (inputManager.isActionPressed('slide') ? 1 : 0) -
        (inputManager.isActionPressed('jump') ? 1 : 0);
      player.setMoveInput(moveX, moveZ);
    } else if (player.isGrounded && inputManager.consumeBufferedAction('jump')) {
      player.jump();
    }

    player.update(dt);
    const fovBoost = player.isDashing ? 10 : player.isGrounded ? 0 : 4;
    cameraController.setFovBoost(fovBoost);
  };

  const unbind = () => {
    for (const off of unsubs) {
      off();
    }
  };

  return { update, unbind };
}

/**
 * Application entry point for Temple Duo Run.
 */
export function initApp() {
  if (typeof document === 'undefined') {
    return null;
  }

  const canvas = document.getElementById('game-canvas');
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    return null;
  }

  const cosmeticManager = new CosmeticManager();
  const audioManager = new AudioManager();
  const assetManager = new AssetManager();

  const engine = createEngine({
    canvas,
    preset: BIOMES[0].preset,
    cameraMode: 'menu',
  });
  const { sceneManager, cameraController, lighting, loop } = engine;
  const characterLoader = new CharacterLoader();
  const inputManager = new InputManager();
  const physicsSystem = new PhysicsSystem();
  const scoreManager = new ScoreManager();
  const missionManager = new MissionManager();

  let gameState = GAME_STATES.SPLASH;
  let appDisposed = false;
  let characterPreloadTimer = null;
  let crashTimer = 0;
  let driftBoostTimer = 0;

  const spawnManager = new SpawnManager(sceneManager.getScene(), {
    onBiomeChange: (biome) => {
      engine.setBiome(biome.preset, 1.8);
      if (gameState === GAME_STATES.PLAYING) {
        hud.showCallout(`🌍 ${biome.name.toUpperCase()}`, 1.7);
      }
    },
  });
  spawnManager.applyHeatDifficulty(1);

  const player = new Player({
    soloMode: true,
    activeCharacterId: cosmeticManager.equippedCharacterId,
    onLand: (impactVelocity) => {
      if (gameState === GAME_STATES.PLAYING && impactVelocity > 6) {
        cameraController.addShake(0.18);
      }
    },
  });
  player.setIdlePreview(true);

  sceneManager.add(player.getObject3D());
  engine.setFollowTarget(player.getObject3D(), true);

  const chaserBeast = new ChaserBeast({ normalGap: 7.2, surgeGap: 4.4 });
  chaserBeast.hideForMenu();
  sceneManager.add(chaserBeast.getObject3D());

  // Automatically load optional custom `.glb` slots from `public/assets/models/`
  assetManager.loadModel('godzilla', { targetHeight: 4.4 }).then((res) => {
    if (!res || appDisposed) return;
    if (!res.isFallback) {
      chaserBeast.setCustomModel(res.model);
    }
  });
  assetManager.loadModel('tree_forest', { targetHeight: 6.0 }).then((res) => {
    if (!res || appDisposed) return;
    if (!res.isFallback) spawnManager.setCustomBiomeTree('forest', res.model);
  });
  assetManager.loadModel('tree_snow', { targetHeight: 6.2 }).then((res) => {
    if (!res || appDisposed) return;
    if (!res.isFallback) spawnManager.setCustomBiomeTree('snow', res.model);
  });
  assetManager.loadModel('palm_desert', { targetHeight: 6.0 }).then((res) => {
    if (!res || appDisposed) return;
    if (!res.isFallback) spawnManager.setCustomBiomeTree('desert', res.model);
  });
  for (const carBrand of ['lamborghini', 'porsche', 'jaguar']) {
    assetManager.loadModel(carBrand, { targetHeight: 1.4 }).then((res) => {
      if (!res || appDisposed) return;
      if (!res.isFallback) {
        spawnManager.setCustomCarModel(carBrand, res.model);
      }
    });
  }
  for (const envKey of ['house1', 'house2', 'tree1', 'plant1']) {
    const targetH = envKey.startsWith('house') ? 6.5 : envKey === 'tree1' ? 5.8 : 1.2;
    assetManager.loadModel(envKey, { targetHeight: targetH }).then((res) => {
      if (!res || appDisposed) return;
      if (!res.isFallback) {
        spawnManager.setCustomEnvModel(envKey, res.model);
      }
    });
  }

  let duoModels = null;
  let duoAnimations = null;
  let showcaseSpinRemaining = 0;
  let requestedCharacterId = cosmeticManager.equippedCharacterId;

  const syncCosmeticsToModels = () => {
    const activeBundle = cosmeticManager.getActiveBundle();
    player.setTrailColorOverride(activeBundle.trailColor);
    if (player.model) {
      cosmeticManager.applyBundleToModel(player.model, activeBundle.id);
    }
    if (duoModels) {
      for (const id of ALL_CHARACTER_IDS) {
        if (duoModels[id]) {
          cosmeticManager.applyBundleToModel(duoModels[id], activeBundle.id);
        }
      }
    }
  };

  const applyLeadCharacter = (charId, triggerSpin = false) => {
    cosmeticManager.setCharacter(charId);
    const targetId = cosmeticManager.equippedCharacterId;
    requestedCharacterId = targetId;

    if (duoModels && duoModels[targetId]) {
      player.setSoloCharacter(targetId, duoModels[targetId], duoAnimations?.[targetId] || []);
    } else {
      const immediateModel = createSignatureCharacter(targetId);
      player.setSoloCharacter(targetId, immediateModel, []);
      characterLoader.load(targetId).then((entry) => {
        if (!entry || appDisposed || requestedCharacterId !== targetId) return;
        duoModels = duoModels || {};
        duoAnimations = duoAnimations || {};
        duoModels[targetId] = entry.model;
        duoAnimations[targetId] = entry.animations || [];
        if (player.getActiveCharacterId() === targetId && !entry.isFallback) {
          player.setSoloCharacter(targetId, entry.model, entry.animations || []);
          syncCosmeticsToModels();
        }
      });
    }

    syncCosmeticsToModels();
    if (triggerSpin && (gameState === GAME_STATES.MENU || gameState === GAME_STATES.WARDROBE)) {
      showcaseSpinRemaining = Math.PI * 2;
      player.emitCoinBurst(player.model?.userData?.signaturePalette?.primary ?? 0xfacc15);
    }
  };

  // Mount initial 3D signature runner immediately so Splash & Lobby show the active costume on frame 0
  applyLeadCharacter(cosmeticManager.equippedCharacterId, false);

  const syncMuteState = () => {
    const muted = audioManager.toggleMute();
    audioManager.playButtonClick();
    mainMenu.setMuted(muted);
    hud.setMuted(muted);
  };

  // UI Overlays (SplashScreen -> Open Natural Lobby)
  const mainMenu = new MainMenu(uiRoot, {
    onSelectCharacter: (charId) => {
      audioManager.playButtonClick();
      applyLeadCharacter(charId, true);
    },
    onPageChange: (pageId) => {
      audioManager.playButtonClick();
      if (gameState === GAME_STATES.MENU) {
        if (pageId === 'characters') {
          cameraController.setMode('showcase', false);
        } else {
          player.getObject3D().rotation.y = 0;
          cameraController.setMode('menu', false);
        }
      }
    },
    onToggleMute: () => syncMuteState(),
    onOpenWardrobe: () => {
      audioManager.playButtonClick();
      openWardrobe();
    },
    onPlay: () => {
      audioManager.playButtonClick();
      startGame();
    },
  });

  const splashScreen = new SplashScreen(uiRoot, {
    onEnter: () => {
      audioManager.unlock();
      audioManager.playButtonClick();
      audioManager.setMusicMode('lobby', 1);
      gameState = GAME_STATES.MENU;
      mainMenu.show();
    },
  });

  const cycleCameraMode = () => {
    if (gameState !== GAME_STATES.PLAYING) return;
    const { mode, label } = cameraController.cycleRunnerCamera();
    player.setFirstPersonHidden(mode === 'firstPerson');
    hud.setCameraLabel(label.replace(/^CAM:\s*/i, ''));
    hud.showCallout(`📷 ${label}`, 1.1);
    audioManager.playButtonClick();
  };

  const handleMissionEvent = (eventType, amount = 1, refObj = null) => {
    const res = missionManager.recordEvent(eventType, amount, refObj);
    if (res.completed) {
      cosmeticManager.addCoins(res.rewardCoins);
      scoreManager.addBonus(res.rewardCoins * 2);
      scoreManager.setMultiplier(Math.min(6, scoreManager.multiplier + 1));
      audioManager.playHeatUp();
      player.emitCoinBurst(0xfacc15);
      hud.showCallout(`🏆 MISSION COMPLETE! +${res.rewardCoins} COINS`, 2.0);
    }
  };

  const activatePlayerSkate = () => {
    if (gameState !== GAME_STATES.PLAYING) return;
    if (player.tryActivateSkate(15)) {
      audioManager.playPowerUp('magnet');
      hud.showCallout('🛹 HOVERBOARD READY!', 1.4);
      handleMissionEvent('gear', 1);
    }
  };

  const hud = new HUD(uiRoot, {
    onPause: () => {
      audioManager.playButtonClick();
      togglePauseState();
    },
    onToggleMute: () => syncMuteState(),
    onCycleCamera: () => cycleCameraMode(),
    onActivateSkate: () => activatePlayerSkate(),
  });

  const refreshMainMenu = () => {
    mainMenu.setHighScore(scoreManager.highScore);
    mainMenu.setCoinBank(cosmeticManager.coinBank);
    mainMenu.setSelectedCharacter(cosmeticManager.equippedCharacterId);
    mainMenu.setBundleName(cosmeticManager.getActiveBundle().name);
    mainMenu.setMuted(audioManager.muted);
    hud.setMuted(audioManager.muted);
  };
  refreshMainMenu();

  const pauseMenu = new PauseMenu(uiRoot, {
    onResume: () => {
      audioManager.playButtonClick();
      togglePauseState();
    },
    onRestart: () => {
      audioManager.playButtonClick();
      startGame();
    },
    onMainMenu: () => {
      audioManager.playButtonClick();
      returnToMenu();
    },
  });

  const gameOverScreen = new GameOver(uiRoot, {
    onRetry: () => {
      audioManager.playButtonClick();
      startGame();
    },
    onMainMenu: () => {
      audioManager.playButtonClick();
      returnToMenu();
    },
  });

  const wardrobeModal = new WardrobeModal(uiRoot, {
    onSelectCharacter: (charId) => {
      audioManager.playButtonClick();
      applyLeadCharacter(charId, true);
      renderWardrobe();
    },
    onPreviewBundle: (bundleId) => {
      audioManager.playButtonClick();
      cosmeticManager.setPreviewBundle(bundleId);
      syncCosmeticsToModels();
      const b = cosmeticManager.getBundle(bundleId);
      wardrobeModal.setMessage(`Previewing ${b?.name || bundleId} bundle on ${player.getActiveProfile().name}!`);
      renderWardrobe();
    },
    onUnlockOrEquip: (bundleId) => {
      if (cosmeticManager.isUnlocked(bundleId)) {
        cosmeticManager.equipBundle(bundleId);
        syncCosmeticsToModels();
        audioManager.playPowerUp('shield');
        wardrobeModal.setMessage(`Equipped ${cosmeticManager.getBundle(bundleId).name}!`);
      } else {
        const res = cosmeticManager.unlockBundle(bundleId);
        if (res.ok) {
          syncCosmeticsToModels();
          audioManager.playHeatUp();
          wardrobeModal.setMessage(`Unlocked & equipped ${cosmeticManager.getBundle(bundleId).name}!`);
        } else {
          audioManager.playButtonClick();
          const needed = cosmeticManager.getBundle(bundleId).cost - cosmeticManager.coinBank;
          wardrobeModal.setMessage(`Need ${needed} more coins to unlock this bundle!`);
        }
      }
      renderWardrobe();
    },
    onClose: () => {
      audioManager.playButtonClick();
      closeWardrobe();
    },
  });

  function renderWardrobe() {
    wardrobeModal.render({
      coinBank: cosmeticManager.coinBank,
      characterId: cosmeticManager.equippedCharacterId,
      equippedBundleId: cosmeticManager.equippedBundleId,
      previewBundleId: cosmeticManager.previewBundleId,
      bundles: cosmeticManager.getAllBundles(),
      isUnlocked: (id) => cosmeticManager.isUnlocked(id),
    });
  }

  function openWardrobe() {
    cosmeticManager.flushSave();
    gameState = GAME_STATES.WARDROBE;
    cosmeticManager.setPreviewBundle(null);
    player.setVictoryPose(false);
    player.setIdlePreview(true);
    syncCosmeticsToModels();

    mainMenu.hide();
    cameraController.setMode('showcase', false);
    renderWardrobe();
    wardrobeModal.show();
  }

  function closeWardrobe() {
    cosmeticManager.setPreviewBundle(null);
    syncCosmeticsToModels();
    wardrobeModal.hide();
    player.getObject3D().rotation.y = 0;

    gameState = GAME_STATES.MENU;
    refreshMainMenu();
    mainMenu.show();
    cameraController.setMode('menu', false);
  }

  function startGame() {
    player.reset();
    applyLeadCharacter(cosmeticManager.equippedCharacterId);
    const profile = player.getActiveProfile();

    scoreManager.reset({ baseMultiplier: profile.baseMultiplier || 1 });
    missionManager.reset();
    spawnManager.reset();
    spawnManager.applyHeatDifficulty(1);
    engine.setBiome(BIOMES[0].preset, 0.45);

    if (profile.startsWithShield) {
      player.activateTempleShield(14);
    }

    driftBoostTimer = 0;
    player.setFirstPersonHidden(false);
    player.setIdlePreview(false);
    player.setVictoryPose(false);
    player.getObject3D().rotation.y = 0;
    chaserBeast.resetForRun(0);
    inputManager.clearPressed();

    gameState = GAME_STATES.PLAYING;
    crashTimer = 0;
    cameraController.setFovBoost(0);
    cameraController.setMode('chaseFar', false);
    hud.setCameraLabel('FAR');
    audioManager.unlock();
    audioManager.playGodzillaRoar();
    audioManager.setMusicMode('playing', 1);

    mainMenu.hide();
    splashScreen.hide();
    wardrobeModal.hide();
    pauseMenu.hide();
    gameOverScreen.hide();
    hud.show();
    hud.showCallout(`🦖 KAIJU INCOMING! (${profile.powerName})`, 1.8);
    hud.update({
      dt: 0,
      score: 0,
      distance: 0,
      multiplier: scoreManager.multiplier,
      biomeName: BIOMES[0].name,
      coins: 0,
      characterId: player.getActiveCharacterId(),
      powerUps: player.getActivePowerUps(),
    });
  }

  function returnToMenu() {
    cosmeticManager.flushSave();
    driftBoostTimer = 0;
    scoreManager.reset();
    missionManager.reset();
    spawnManager.reset();
    spawnManager.applyHeatDifficulty(1);
    engine.setBiome(BIOMES[0].preset, 0.65);

    player.reset();
    player.setFirstPersonHidden(false);
    applyLeadCharacter(cosmeticManager.equippedCharacterId);
    player.setIdlePreview(true);
    player.setVictoryPose(false);
    player.getObject3D().rotation.y = 0;
    chaserBeast.hideForMenu();
    inputManager.clearPressed();

    gameState = GAME_STATES.MENU;
    crashTimer = 0;
    cameraController.setFovBoost(0);
    cameraController.setMode('menu', false);
    audioManager.setMusicMode('lobby', 1);

    hud.hide();
    wardrobeModal.hide();
    pauseMenu.hide();
    gameOverScreen.hide();
    refreshMainMenu();
    mainMenu.setPage('home');
    mainMenu.show();
  }

  function togglePauseState() {
    if (gameState === GAME_STATES.PLAYING) {
      cosmeticManager.flushSave();
      gameState = GAME_STATES.PAUSED;
      audioManager.setMusicMode('lobby');
      pauseMenu.show();
    } else if (gameState === GAME_STATES.PAUSED) {
      gameState = GAME_STATES.PLAYING;
      audioManager.setMusicMode('playing', scoreManager.heatLevel);
      pauseMenu.hide();
    }
  }

  // Pre-compile WebGL shaders once upfront to eliminate mid-run freezes at 100m or first car spawn
  sceneManager.compileScene(cameraController.getCamera());

  // Stagger background optional .glb loads so first frame renders instantly
  characterPreloadTimer = setTimeout(() => {
    characterPreloadTimer = null;
    if (appDisposed) return;
    characterLoader.preloadAll(ALL_CHARACTER_IDS).then((entries) => {
      if (appDisposed) {
        return;
      }
      duoModels = {};
      duoAnimations = {};
      for (const entry of entries) {
        if (!entry) continue;
        duoModels[entry.id] = entry.model;
        duoAnimations[entry.id] = entry.animations;
      }
      applyLeadCharacter(cosmeticManager.equippedCharacterId);
    });
  }, 120);

  const triggerFatalCrash = (playStumbleAnim = true) => {
    player.setFirstPersonHidden(false);
    cameraController.setMode('chaseFar', true);
    hud.setCameraLabel('FAR');
    cameraController.addShake(0.85);
    cameraController.setFovBoost(-4);
    if (playStumbleAnim) {
      player.triggerCrashAnimation();
    }
    chaserBeast.pounce();
    audioManager.playGodzillaRoar();
    audioManager.playCharacterHurt();
    audioManager.playCrash();
    audioManager.setMusicMode('lobby');
    cosmeticManager.flushSave();
    scoreManager.saveHighScore();
    gameState = GAME_STATES.CRASHING;
    crashTimer = 0.52;
  };

  const sfxUnsubs = [
    inputManager.on('jump', () => {
      if (gameState === GAME_STATES.PLAYING) audioManager.playJump();
    }),
    inputManager.on('slide', () => {
      if (gameState === GAME_STATES.PLAYING) audioManager.playSlide();
    }),
    inputManager.on('dash', () => {
      if (gameState === GAME_STATES.PLAYING) audioManager.playPowerUp('lightning');
    }),
    inputManager.on('camera', () => {
      cycleCameraMode();
    }),
    inputManager.on('skate', () => {
      activatePlayerSkate();
    }),
  ];

  const controls = bindPlayerControls({
    inputManager,
    player,
    loop,
    cameraController,
    canControl: () => gameState === GAME_STATES.PLAYING,
    onPauseToggle: () => togglePauseState(),
    onTurnAttempt: (dir) => {
      const profile = player.getActiveProfile();
      const ts = spawnManager.getTurnZoneState({ wideWindow: Boolean(profile.driftTurnBonus) });
      if (!ts.inZone) {
        audioManager.playLaneSwap();
        return false;
      }
      if (spawnManager.commitTurn(dir)) {
        audioManager.playTurn();
        scoreManager.addBonus(50);
        if (profile.driftTurnBonus) {
          driftBoostTimer = 2.0;
          hud.showCallout('🏎 DRIFT KING BURST! +50', 1.2);
        } else {
          hud.showCallout('↪ RUNIC EVADE! +50', 1.1);
        }
        cameraController.addShake(0.16);
        player.emitCoinBurst(0x22d3ee);
        return true;
      }
      if (player.hasShield) {
        player.clearShield();
        player.setInvulnerable(1.5);
        spawnManager.commitTurn(ts.defaultDir);
        player.triggerStumble(0.4 * (profile.stumbleRecoveryFactor || 1));
        chaserBeast.surgeCloser(scoreManager.distance, 70);
        audioManager.playShieldBreak();
        audioManager.playGodzillaRoar();
        hud.showCallout('🛡 SHIELD SAVED YOU!', 1.5);
        cameraController.addShake(0.4);
        return true;
      }
      triggerFatalCrash(true);
      return true;
    },
  });

  const handleMenuKeys = (event) => {
    if (event.repeat) {
      return;
    }
    if (gameState === GAME_STATES.SPLASH && (event.code === 'Enter' || event.code === 'Space')) {
      splashScreen.enter();
    } else if (gameState === GAME_STATES.MENU && event.code === 'Enter') {
      startGame();
    } else if (gameState === GAME_STATES.WARDROBE && event.code === 'Escape') {
      closeWardrobe();
    }
  };
  window.addEventListener('keydown', handleMenuKeys);

  engine.addUpdateHook((dt, elapsed) => {
    if (gameState === GAME_STATES.SPLASH || gameState === GAME_STATES.MENU) {
      spawnManager.updateSceneryIdle(elapsed);
      player.update(dt);
      if (showcaseSpinRemaining > 0) {
        const step = Math.min(showcaseSpinRemaining, dt * 11.5);
        player.getObject3D().rotation.y += step;
        showcaseSpinRemaining -= step;
      } else if (gameState === GAME_STATES.MENU && mainMenu.activePage === 'characters') {
        player.getObject3D().rotation.y += dt * 0.75;
      } else {
        player.getObject3D().rotation.y = Math.sin(elapsed * 0.65) * 0.22;
      }
      return;
    }

    if (gameState === GAME_STATES.WARDROBE) {
      spawnManager.updateSceneryIdle(elapsed);
      player.update(dt);
      player.getObject3D().rotation.y += dt * 0.9;
      return;
    }

    if (gameState === GAME_STATES.PAUSED || gameState === GAME_STATES.GAME_OVER) {
      return;
    }

    if (gameState === GAME_STATES.CRASHING) {
      player.update(dt);
      chaserBeast.update(dt, player.position, scoreManager.distance);
      crashTimer -= dt;
      if (crashTimer <= 0) {
        chaserBeast.hideForMenu();
        gameState = GAME_STATES.GAME_OVER;
        hud.hide();
        gameOverScreen.showSummary(scoreManager.getSummary());
      }
      return;
    }

    // Active PLAYING state (Endless Heat Pursuit Mode)
    controls.update(dt);

    const activeProfile = player.getActiveProfile();
    let speedMultiplier = player.isDashing ? player.dashSpeedMultiplier * 0.72 : 1;
    if (activeProfile.speedMultiplier > 1) {
      speedMultiplier *= activeProfile.speedMultiplier;
    }
    if (driftBoostTimer > 0) {
      driftBoostTimer = Math.max(0, driftBoostTimer - dt);
      speedMultiplier *= 1.22;
    }
    if (player.jetpackTimer > 0) {
      speedMultiplier *= 1.55;
      cameraController.setFovBoost(16 + scoreManager.heatLevel);
    } else if (player.megaBoostTimer > 0) {
      speedMultiplier *= 1.48;
      cameraController.setFovBoost(14 + scoreManager.heatLevel * 1.2);
    } else {
      cameraController.setFovBoost(scoreManager.heatLevel * 1.6);
    }

    const activeRunSpeed = spawnManager.currentSpeed * speedMultiplier;
    spawnManager.update(dt, elapsed, speedMultiplier);
    const { heatIncreased, heatLevel } = scoreManager.update(dt, activeRunSpeed);
    handleMissionEvent('distance', scoreManager.distance);

    if (heatIncreased) {
      spawnManager.applyHeatDifficulty(heatLevel);
      audioManager.setHeatLevel(heatLevel);
      audioManager.playHeatUp();
      const roman = ['I', 'II', 'III', 'IV', 'MAX'][Math.min(4, Math.max(0, heatLevel - 1))];
      hud.showCallout(`🔥 HEAT WAVE ${roman}!`, 1.8);
    }

    // 90-degree Turn check (auto-turn during Mega Boost or Jetpack)
    const turnState = spawnManager.getTurnZoneState({ wideWindow: Boolean(activeProfile.driftTurnBonus) });
    let turnHint = '';
    if (turnState.inZone) {
      if ((player.megaBoostTimer > 0 || player.jetpackTimer > 0) && turnState.cornerZ >= -1.6) {
        spawnManager.commitTurn(turnState.defaultDir);
        audioManager.playTurn();
        cameraController.addShake(0.18);
      } else if (turnState.allowedDirs.length > 1) {
        turnHint = '⬅ TURN LEFT (A) OR RIGHT (D) ➡';
      } else if (turnState.allowedDirs[0] === 'left') {
        turnHint = '⬅ TURN LEFT (A / ◀)';
      } else {
        turnHint = 'TURN RIGHT (D / ▶) ➡';
      }
    } else if (turnState.missed) {
      if (player.hasShield) {
        player.clearShield();
        player.setInvulnerable(1.5);
        spawnManager.commitTurn(turnState.defaultDir);
        player.triggerStumble(0.35);
        audioManager.playShieldBreak();
        hud.showCallout('🛡 SHIELD SAVED YOUR TURN!', 1.5);
        return;
      }
      if (player.hoverboardTimer > 0) {
        player.clearHoverboard();
        player.setInvulnerable(1.5);
        spawnManager.commitTurn(turnState.defaultDir);
        player.triggerStumble(0.35);
        audioManager.playShieldBreak();
        hud.showCallout('🛹 HOVERBOARD SAVED YOUR TURN!', 1.5);
        return;
      }
      triggerFatalCrash(true);
      return;
    }

    // Coin Magnet power-up, Jetpack sky-magnet aura OR Moco's Hacker's Eye passive radius
    const magnetRange =
      player.jetpackTimer > 0
        ? 11
        : player.magnetTimer > 0
          ? 13
          : activeProfile.passiveMagnetRadius || 0;
    if (magnetRange > 0) {
      for (const coin of spawnManager.getActiveCollectibles()) {
        if (!coin.active || coin.collecting) continue;
        const dist = coin.getObject3D().position.distanceTo(player.position);
        if (dist < magnetRange && coin.getObject3D().position.z > -18) {
          coin.pullToward(player.position, dt, player.magnetTimer > 0 || player.jetpackTimer > 0 ? 32 : 20);
        }
      }
    }

    // Power-ups & Boost Pad pickups (scaled by K's Master of All duration multiplier)
    const puDurationMult = activeProfile.powerUpDurationMultiplier || 1;
    const pickedPowerUps = physicsSystem.checkPowerUps(player, spawnManager.getActivePowerUps());
    for (const pu of pickedPowerUps) {
      pu.reset();
      audioManager.playPowerUp(pu.type);
      handleMissionEvent('powerup', 1);
      if (pu.type === POWERUP_TYPES.LIGHTNING) {
        player.activateMegaBoost(5 * puDurationMult);
        cameraController.addShake(0.24);
        player.emitCoinBurst(0xef4444);
        hud.showCallout('🔥 NITRO BOOST UNLEASHED!', 1.5);
      } else if (pu.type === POWERUP_TYPES.MAGNET) {
        player.activateMagnet(8 * puDurationMult);
        player.emitCoinBurst(0x38bdf8);
        hud.showCallout('🧲 COIN MAGNET ACTIVE!', 1.5);
      } else if (pu.type === POWERUP_TYPES.SHIELD) {
        player.activateTempleShield(12 * puDurationMult);
        player.emitCoinBurst(0xfacc15);
        hud.showCallout('🛡 ENERGY SHIELD ON!', 1.5);
      } else if (pu.type === POWERUP_TYPES.HOVERBOARD) {
        player.activateHoverboard(15 * puDurationMult);
        handleMissionEvent('gear', 1);
        hud.showCallout('🛹 HOVERBOARD ACTIVE!', 1.5);
      } else if (pu.type === POWERUP_TYPES.JETPACK) {
        player.activateJetpack(8 * puDurationMult);
        spawnManager.spawnJetpackSkyCoins(16, -24);
        handleMissionEvent('gear', 1);
        hud.showCallout('🚀 JETPACK SKY COIN RUN!', 1.6);
      } else if (pu.type === POWERUP_TYPES.SUPER_SNEAKERS) {
        player.activateSuperSneakers(10 * puDurationMult);
        hud.showCallout('👟 SUPER SNEAKERS READY!', 1.5);
      } else if (pu.type === POWERUP_TYPES.BOOST_PAD) {
        player.activateMegaBoost(Math.max(player.megaBoostTimer, 2.2 * puDurationMult));
        player.velocity.y = Math.max(player.velocity.y, player.jumpForce * 0.92);
        player.isGrounded = false;
        cameraController.addShake(0.22);
        hud.showCallout('⚡ LAUNCH RAMP SURGE!', 1.3);
      }
    }

    const { hitObstacle, collectedCoins, supportGroundY, ridingCar } = physicsSystem.checkCollisions(
      player,
      spawnManager.getActiveObstacles(),
      spawnManager.getActiveCollectibles(),
    );

    if (player.jetpackTimer <= 0) {
      player.setGroundY(supportGroundY || 0);
    }
    if (ridingCar && player.position.y >= (ridingCar.roofHeight || 1) - 0.35) {
      handleMissionEvent('carRoof', 1, ridingCar);
    }

    const coinBonusMult = activeProfile.coinBonusMultiplier || 1;
    const bankCoinGain = Math.max(1, Math.round(coinBonusMult));
    for (const coin of collectedCoins) {
      coin.collect();
      scoreManager.addCoin(Math.round(coin.value * coinBonusMult));
      cosmeticManager.addCoins(bankCoinGain, { deferSave: true });
      handleMissionEvent('coins', 1);
      player.emitCoinBurst(0xfacc15);
      audioManager.playCoin(scoreManager.comboStreak);
      if (scoreManager.comboStreak > 0 && scoreManager.comboStreak % 10 === 0) {
        hud.showCallout(`🪙 ${scoreManager.comboStreak}x COIN STREAK!`, 1.3);
      }
    }

    // Water Gap hazard check (skip when flying in Jetpack or above bridge y > 0.3)
    if (
      player.jetpackTimer <= 0 &&
      !player.isInvulnerable() &&
      physicsSystem.isOverWaterGap(player, spawnManager.getActiveWaterGaps())
    ) {
      player.fallIntoWater();
      triggerFatalCrash(false);
      return;
    }

    // Luxury Car & Obstacle collision check:
    // Priority: Jetpack immune -> MegaBoost smash -> Energy Shield -> Hoverboard smash -> Invuln -> Hayato SecondChance -> Kaiju/Crash!
    if (player.jetpackTimer <= 0 && hitObstacle) {
      const smashBonus = activeProfile.smashBonusCoins || 0;
      if (player.megaBoostTimer > 0) {
        hitObstacle.reset();
        cameraController.addShake(0.22);
        player.emitCoinBurst(0x38bdf8);
        scoreManager.addBonus(40 + smashBonus);
        if (smashBonus > 0) cosmeticManager.addCoins(smashBonus);
      } else if (player.hasShield) {
        player.clearShield();
        player.setInvulnerable(1.5);
        hitObstacle.reset();
        player.triggerStumble(0.32);
        player.emitCoinBurst(0x38bdf8);
        player.emitCoinBurst(0xfacc15);
        if (smashBonus > 0) cosmeticManager.addCoins(smashBonus);
        audioManager.playShieldBreak();
        hud.showCallout('🛡 SHIELD SAVED YOU!', 1.5);
        cameraController.addShake(0.42);
      } else if (player.hoverboardTimer > 0) {
        player.clearHoverboard();
        player.setInvulnerable(1.5);
        hitObstacle.reset();
        player.triggerStumble(0.35);
        player.emitCoinBurst(0x22d3ee);
        player.emitCoinBurst(0xf97316);
        if (smashBonus > 0) cosmeticManager.addCoins(smashBonus);
        audioManager.playShieldBreak();
        hud.showCallout('🛹 HOVERBOARD SAVED YOU!', 1.6);
        cameraController.addShake(0.48);
      } else if (player.isInvulnerable()) {
        hitObstacle.reset();
      } else if (player.secondChanceRemaining > 0) {
        player.secondChanceRemaining -= 1;
        player.setInvulnerable(1.5);
        hitObstacle.reset();
        player.triggerStumble(0.42);
        chaserBeast.surgeCloser(scoreManager.distance, 70);
        audioManager.playShieldBreak();
        audioManager.playGodzillaRoar();
        hud.showCallout('⚔️ BUSHIDO SECOND CHANCE!', 1.7);
        cameraController.addShake(0.45);
      } else if (!chaserBeast.isActiveThreat()) {
        player.setInvulnerable(1.2);
        hitObstacle.reset();
        player.triggerStumble(0.45);
        chaserBeast.surgeCloser(scoreManager.distance, 70);
        audioManager.playGodzillaRoar();
        audioManager.playCharacterHurt();
        hud.showCallout('🦖 STUMBLE! GODZILLA SURGING BACK!', 1.7);
        cameraController.addShake(0.42);
      } else {
        triggerFatalCrash(true);
        return;
      }
    }

    chaserBeast.update(dt, player.position, scoreManager.distance);
    const beastDanger =
      chaserBeast.isActiveThreat() && chaserBeast.currentGap < 6.0
        ? Math.min(0.82, Math.max(0, (6.0 - chaserBeast.currentGap) / 2.0))
        : 0;

    hud.update({
      dt,
      score: scoreManager.getScore(),
      distance: scoreManager.getDistance(),
      multiplier: scoreManager.multiplier,
      biomeName: spawnManager.getCurrentBiome().name,
      coins: scoreManager.coins,
      characterId: player.getActiveCharacterId(),
      powerUps: player.getActivePowerUps(),
      mission: missionManager.getActiveMission(),
      turnHint,
      beastDanger,
    });
  });

  loop.start();

  return {
    canvas,
    engine,
    sceneManager,
    cameraController,
    lighting,
    characterLoader,
    assetManager,
    inputManager,
    physicsSystem,
    spawnManager,
    scoreManager,
    cosmeticManager,
    audioManager,
    player,
    loop,
    ui: { splashScreen, mainMenu, hud, pauseMenu, gameOverScreen, wardrobeModal },
    getState: () => gameState,
    dispose: () => {
      if (appDisposed) return;
      appDisposed = true;
      if (characterPreloadTimer !== null) {
        clearTimeout(characterPreloadTimer);
        characterPreloadTimer = null;
      }
      window.removeEventListener('keydown', handleMenuKeys);
      for (const off of sfxUnsubs) off();
      controls.unbind();
      audioManager.dispose();
      inputManager.dispose();
      splashScreen.dispose();
      mainMenu.dispose();
      hud.dispose();
      pauseMenu.dispose();
      gameOverScreen.dispose();
      wardrobeModal.dispose();
      engine.dispose();
      assetManager.dispose();
      characterLoader.dispose();
    },
  };
}

if (typeof document !== 'undefined') {
  initApp();
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
      console.error('Failed to register the Temple Duo Run service worker:', error);
    });
  }
}
