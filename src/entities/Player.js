import * as THREE from 'three';

export const DEFAULT_LANES = [-3, 0, 3];
export const PLAYER_COLLIDER_DEFAULTS = {
  width: 0.85,
  height: 1.85,
  depth: 0.85,
};

export const ROSTER_CHARACTER_IDS = [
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
];

const DEFAULT_POWER_FLAGS = {
  startsWithShield: false,
  passiveMagnetRadius: 0,
  baseMultiplier: 1,
  secondChanceCharges: 0,
  slideDuration: 0.6,
  powerUpDurationMultiplier: 1,
  coinBonusMultiplier: 1,
  smashBonusCoins: 0,
  skateCooldownMultiplier: 1,
  speedMultiplier: 1,
};

/**
 * Distinct gameplay stat profiles and unique Free Fire powers for all 10 roster characters
 * (plus legacy char1/char2 aliases for backwards-compatible unit tests).
 */
export const CHARACTER_PROFILES = {
  alok: {
    ...DEFAULT_POWER_FLAGS,
    id: 'alok',
    name: 'DJ Alok',
    title: 'DJ Alok — Drop the Beat',
    role: 'Male • Drop the Beat',
    powerName: 'Drop the Beat',
    powerDesc: 'Faster Hoverboard charge & +8% sprint speed aura',
    gender: 'male',
    forwardSpeed: 16.2,
    laneSwitchSpeed: 17.6,
    jumpForce: 12.2,
    doubleJumpForce: 10.6,
    dashCooldown: 1.15,
    dashDuration: 0.32,
    dashSpeedMultiplier: 2.05,
    magnetRadius: 3.2,
    skateCooldownMultiplier: 0.55,
    speedMultiplier: 1.08,
  },
  chrono: {
    ...DEFAULT_POWER_FLAGS,
    id: 'chrono',
    name: 'Chrono',
    title: 'Chrono — Time Turner',
    role: 'Male • Time Turner',
    powerName: 'Time Turner',
    powerDesc: 'Starts every run with an active Energy Shield',
    gender: 'male',
    forwardSpeed: 15.4,
    laneSwitchSpeed: 17.0,
    jumpForce: 12.1,
    doubleJumpForce: 10.5,
    dashCooldown: 1.35,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.95,
    magnetRadius: 3.0,
    startsWithShield: true,
  },
  kelly: {
    ...DEFAULT_POWER_FLAGS,
    id: 'kelly',
    name: 'Kelly',
    title: 'Kelly — Dash Sprint',
    role: 'Female • Dash Sprint',
    powerName: 'Dash Sprint',
    powerDesc: '+15% faster lane-switch & agile sprint burst',
    gender: 'female',
    forwardSpeed: 16.4,
    laneSwitchSpeed: 21.0,
    jumpForce: 12.2,
    doubleJumpForce: 10.6,
    dashCooldown: 0.85,
    dashDuration: 0.36,
    dashSpeedMultiplier: 2.15,
    magnetRadius: 3.2,
  },
  hayato: {
    ...DEFAULT_POWER_FLAGS,
    id: 'hayato',
    name: 'Hayato',
    title: 'Hayato — Bushido',
    role: 'Male • Bushido',
    powerName: 'Bushido',
    powerDesc: 'Samurai resilience: survives 1 car crash per run',
    gender: 'male',
    forwardSpeed: 15.5,
    laneSwitchSpeed: 17.2,
    jumpForce: 12.4,
    doubleJumpForce: 10.7,
    dashCooldown: 1.3,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.98,
    magnetRadius: 3.0,
    secondChanceCharges: 1,
  },
  skyler: {
    ...DEFAULT_POWER_FLAGS,
    id: 'skyler',
    name: 'Skyler',
    title: 'Skyler — Riptide Rhythm',
    role: 'Male • Riptide Rhythm',
    powerName: 'Riptide Rhythm',
    powerDesc: 'Smashing cars via Shield/Skates grants +25 bonus coins',
    gender: 'male',
    forwardSpeed: 15.5,
    laneSwitchSpeed: 17.2,
    jumpForce: 12.1,
    doubleJumpForce: 10.5,
    dashCooldown: 1.25,
    dashDuration: 0.3,
    dashSpeedMultiplier: 2.0,
    magnetRadius: 3.2,
    smashBonusCoins: 25,
  },
  k: {
    ...DEFAULT_POWER_FLAGS,
    id: 'k',
    name: 'K',
    title: 'K — Master of All',
    role: 'Male • Master of All',
    powerName: 'Master of All',
    powerDesc: '+35% longer Jetpack, Skates & Power-Up duration',
    gender: 'male',
    forwardSpeed: 15.6,
    laneSwitchSpeed: 17.2,
    jumpForce: 12.2,
    doubleJumpForce: 10.5,
    dashCooldown: 1.25,
    dashDuration: 0.3,
    dashSpeedMultiplier: 2.0,
    magnetRadius: 3.2,
    powerUpDurationMultiplier: 1.35,
  },
  moco: {
    ...DEFAULT_POWER_FLAGS,
    id: 'moco',
    name: 'Moco',
    title: "Moco — Hacker's Eye",
    role: "Female • Hacker's Eye",
    powerName: "Hacker's Eye",
    powerDesc: 'Permanent wider Coin Magnet pull radius',
    gender: 'female',
    forwardSpeed: 15.4,
    laneSwitchSpeed: 17.4,
    jumpForce: 12.1,
    doubleJumpForce: 10.5,
    dashCooldown: 1.3,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.95,
    magnetRadius: 6.5,
    passiveMagnetRadius: 6.5,
  },
  caroline: {
    ...DEFAULT_POWER_FLAGS,
    id: 'caroline',
    name: 'Caroline',
    title: 'Caroline — Agility',
    role: 'Female • Agility',
    powerName: 'Agility',
    powerDesc: '+20% higher jump effortlessly onto sports car roofs',
    gender: 'female',
    forwardSpeed: 15.4,
    laneSwitchSpeed: 17.8,
    jumpForce: 14.4,
    doubleJumpForce: 12.6,
    dashCooldown: 1.3,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.96,
    magnetRadius: 3.2,
  },
  maxim: {
    ...DEFAULT_POWER_FLAGS,
    id: 'maxim',
    name: 'Maxim',
    title: 'Maxim — Gluttony',
    role: 'Male • Gluttony',
    powerName: 'Gluttony',
    powerDesc: '+25% bonus Gold Coins earned on every pickup',
    gender: 'male',
    forwardSpeed: 15.4,
    laneSwitchSpeed: 17.0,
    jumpForce: 12.1,
    doubleJumpForce: 10.5,
    dashCooldown: 1.3,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.95,
    magnetRadius: 3.6,
    coinBonusMultiplier: 1.25,
  },
  kla: {
    ...DEFAULT_POWER_FLAGS,
    id: 'kla',
    name: 'Kla',
    title: 'Kla — Muay Thai',
    role: 'Male • Muay Thai',
    powerName: 'Muay Thai',
    powerDesc: 'Starts every run at x2 Score Multiplier',
    gender: 'male',
    forwardSpeed: 15.6,
    laneSwitchSpeed: 17.0,
    jumpForce: 12.2,
    doubleJumpForce: 10.5,
    dashCooldown: 1.25,
    dashDuration: 0.3,
    dashSpeedMultiplier: 2.0,
    magnetRadius: 3.0,
    baseMultiplier: 2,
  },
  char1: {
    ...DEFAULT_POWER_FLAGS,
    id: 'char1',
    name: 'DJ Alok',
    title: 'Vikram — Shield Guardian',
    role: 'Male • Drop the Beat',
    powerName: 'Shield Mastery',
    powerDesc: 'Starts every run with a free Energy Shield',
    gender: 'male',
    forwardSpeed: 15.0,
    laneSwitchSpeed: 16.5,
    jumpForce: 12.0,
    doubleJumpForce: 10.4,
    dashCooldown: 1.5,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.9,
    magnetRadius: 2.8,
    startsWithShield: true,
  },
  char2: {
    ...DEFAULT_POWER_FLAGS,
    id: 'char2',
    name: 'Kelly',
    title: 'Maya — Treasure Seeker',
    role: 'Female • Coin Magnet',
    powerName: 'Coin Magnet',
    powerDesc: 'Permanent wide coin pickup radius',
    gender: 'female',
    forwardSpeed: 15.2,
    laneSwitchSpeed: 16.5,
    jumpForce: 11.8,
    doubleJumpForce: 10.2,
    dashCooldown: 1.4,
    dashDuration: 0.28,
    dashSpeedMultiplier: 1.95,
    magnetRadius: 5.5,
    passiveMagnetRadius: 5.5,
  },
};

/**
 * Core Player entity managing 3-lane lateral movement, velocity, bounds, and character mesh attachment.
 */
export class Player {
  /**
   * @param {object} [options]
   * @param {number[]} [options.lanes]
   * @param {number} [options.laneIndex=1]
   * @param {number} [options.laneSwitchSpeed=14]
   * @param {number} [options.forwardSpeed=14]
   * @param {{width?: number, height?: number, depth?: number}} [options.colliderSize]
   */
  constructor(options = {}) {
    const {
      lanes = DEFAULT_LANES,
      laneIndex = 1,
      laneSwitchSpeed = 14,
      forwardSpeed = 14,
      jumpForce = 11.5,
      doubleJumpForce = 10,
      gravity = 28,
      maxJumps = 2,
      coyoteTime = 0.1,
      groundY = 0,
      slideDuration = 0.6,
      slideHeightRatio = 0.48,
      fastFallVelocity = -18,
      dashDuration = 0.25,
      dashCooldown = 1.6,
      dashSpeedMultiplier = 1.85,
      activeCharacterId = 'char1',
      partnerOffset = { x: 1.15, y: 0, z: 1.5 },
      swapCooldown = 0.35,
      maxLives = 3,
      invulnerabilityDuration = 1.5,
      movementMode = 'runner',
      arenaRadius = 14,
      arenaMoveSpeed = 10,
      onLand = null,
      onSwap = null,
      colliderSize = PLAYER_COLLIDER_DEFAULTS,
    } = options;

    this.lanes = [...lanes];
    this.laneIndex = this._clampLaneIndex(laneIndex);
    this.laneSwitchSpeed = laneSwitchSpeed;
    this.forwardSpeed = forwardSpeed;
    this.jumpForce = jumpForce;
    this.doubleJumpForce = doubleJumpForce;
    this.gravity = gravity;
    this.maxJumps = maxJumps;
    this.coyoteTime = coyoteTime;
    this.groundY = groundY;
    this.slideDuration = slideDuration;
    this.slideHeightRatio = slideHeightRatio;
    this.fastFallVelocity = fastFallVelocity;
    this.dashDuration = dashDuration;
    this.dashCooldown = dashCooldown;
    this.dashSpeedMultiplier = dashSpeedMultiplier;
    this.swapCooldown = swapCooldown;
    this.maxLives = maxLives;
    this.lives = maxLives;
    this.invulnerabilityDuration = invulnerabilityDuration;
    this.movementMode = movementMode === 'arena' ? 'arena' : 'runner';
    this.arenaRadius = arenaRadius;
    this.arenaMoveSpeed = arenaMoveSpeed;
    this._arenaInput = new THREE.Vector2(0, 0);
    this.onLand = onLand;
    this.onSwap = onSwap;

    this.isGrounded = true;
    this.jumpsUsed = 0;
    this._coyoteTimer = 0;
    this.isSliding = false;
    this._slideTimer = 0;
    this._pendingSlideOnLand = false;
    this.isDashing = false;
    this._dashTimer = 0;
    this._dashCooldownTimer = 0;
    this._swapCooldownTimer = 0;
    this.hasShield = false;
    this._shieldTimer = 0;
    this._invulnTimer = 0;

    this._baseColliderHeight = colliderSize.height ?? PLAYER_COLLIDER_DEFAULTS.height;
    this.colliderSize = {
      width: colliderSize.width ?? PLAYER_COLLIDER_DEFAULTS.width,
      height: this._baseColliderHeight,
      depth: colliderSize.depth ?? PLAYER_COLLIDER_DEFAULTS.depth,
    };

    this.group = new THREE.Group();
    this.group.name = 'Player';
    this.group.position.set(this.getTargetX(), 0, 0);

    this.soloMode = Boolean(options.soloMode);
    this.partnerOffset = new THREE.Vector3(
      partnerOffset.x ?? 1.15,
      partnerOffset.y ?? 0,
      partnerOffset.z ?? 1.5,
    );
    this.partnerGroup = new THREE.Group();
    this.partnerGroup.name = 'DuoPartner';
    this.partnerGroup.position.copy(this.partnerOffset);
    this.partnerGroup.scale.setScalar(0.88);
    this.partnerGroup.visible = !this.soloMode;
    this.group.add(this.partnerGroup);

    this.shieldMesh = new THREE.Group();
    this.shieldMesh.name = 'PlayerShield';
    this.shieldMesh.position.y = 0.98;
    const shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 24, 18),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.72,
        transparent: true,
        opacity: 0.28,
        roughness: 0.12,
        metalness: 0.2,
        depthWrite: false,
      }),
    );
    const shieldRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.036, 10, 32),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      }),
    );
    shieldRing.rotation.x = Math.PI / 2;
    this.shieldMesh.add(shieldBubble, shieldRing);
    this.shieldMesh.visible = false;
    this.group.add(this.shieldMesh);

    // Sleek 3D Hoverboard / Skates mounted beneath the player's feet when active
    this.hoverboardMesh = new THREE.Group();
    this.hoverboardMesh.name = 'PlayerHoverboard';
    const boardDeck = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.08, 1.45),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        clearcoat: 1.0,
        metalness: 0.78,
        roughness: 0.18,
      }),
    );
    const boardRim = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.04, 1.5),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.15,
      }),
    );
    boardRim.position.y = -0.02;
    this.hoverboardMesh.add(boardDeck, boardRim);
    this.hoverboardMesh.position.y = 0.07;
    this.hoverboardMesh.visible = false;
    this.group.add(this.hoverboardMesh);

    // Twin-thruster 3D Jetpack with roaring fire cones behind the player's back
    this.jetpackMesh = new THREE.Group();
    this.jetpackMesh.name = 'PlayerJetpack';
    const packMat = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.75, roughness: 0.25 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    this._jetpackFlames = [];
    for (const side of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.56, 12), packMat);
      tank.position.set(side * 0.14, 1.18, 0.26);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 10), nozzleMat);
      nozzle.position.set(side * 0.14, 0.85, 0.26);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.42, 8), flameMat);
      flame.rotation.x = Math.PI;
      flame.position.set(side * 0.14, 0.6, 0.26);
      this._jetpackFlames.push(flame);
      this.jetpackMesh.add(tank, nozzle, flame);
    }
    this.jetpackMesh.visible = false;
    this.group.add(this.jetpackMesh);

    // Super Sneakers glowing high-jump aura cuffs
    this.sneakersFxMesh = new THREE.Group();
    this.sneakersFxMesh.name = 'PlayerSuperSneakers';
    const sneakerRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (const side of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 16), sneakerRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(side * 0.14, 0.14, 0);
      this.sneakersFxMesh.add(ring);
    }
    this.sneakersFxMesh.visible = false;
    this.group.add(this.sneakersFxMesh);

    this.duoBoostActive = false;
    this.trailGroup = new THREE.Group();
    this.trailGroup.name = 'PlayerTrailFX';
    this.group.add(this.trailGroup);
    this._trailPool = [];
    this._trailSpawnTimer = 0;
    const trailGeo = new THREE.BoxGeometry(0.14, 0.14, 0.5);
    for (let i = 0; i < 14; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      });
      const mesh = new THREE.Mesh(trailGeo, mat);
      mesh.visible = false;
      this.trailGroup.add(mesh);
      this._trailPool.push({ mesh, life: 0, maxLife: 0.35, vx: 0, vy: 0 });
    }

    this._burstPool = [];
    const burstGeo = new THREE.OctahedronGeometry(0.12, 0);
    for (let i = 0; i < 16; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(burstGeo, mat);
      mesh.visible = false;
      this.trailGroup.add(mesh);
      this._burstPool.push({ mesh, life: 0, maxLife: 0.45, vx: 0, vy: 0, vz: 0 });
    }

    // Doomsday Ground Impact Shockwave Ring (zero per-frame allocations)
    this._shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this._shockwaveRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.72, 24), this._shockwaveMat);
    this._shockwaveRing.rotation.x = -Math.PI / 2;
    this._shockwaveRing.position.y = 0.06;
    this._shockwaveRing.visible = false;
    this._shockwaveTimer = 0;
    this.group.add(this._shockwaveRing);

    this.velocity = new THREE.Vector3(0, 0, 0);
    this.model = null;
    this.partnerModel = null;
    this.activeCharacterId = activeCharacterId;
    this.partnerCharacterId = activeCharacterId === 'char1' ? 'char2' : 'char1';
    this.magnetRadius = CHARACTER_PROFILES[activeCharacterId]?.magnetRadius ?? 2.5;
    this._customOverrides = {
      forwardSpeed: options.forwardSpeed,
      laneSwitchSpeed: options.laneSwitchSpeed,
      jumpForce: options.jumpForce,
      doubleJumpForce: options.doubleJumpForce,
      dashCooldown: options.dashCooldown,
      dashSpeedMultiplier: options.dashSpeedMultiplier,
    };
    this._duoModels = {};
    this._duoAnimations = {};
    this._mixer = null;
    this._partnerMixer = null;
    this._activeAction = null;
    this._mixerActions = {};
    this._activeClipName = null;
    this._animTime = 0;
    this._landSquashTimer = 0;
    this._hitAnimTimer = 0;
    this._jumpFlipProgress = 0;
    this._isJumpFlipping = false;
    this.isIdlePreview = false;
    this.isVictory = false;
    this.isCrashed = false;
    this.isFalling = false;
    this.trailColorOverride = null;
    this.megaBoostTimer = 0;
    this.magnetTimer = 0;
    this.hoverboardTimer = 0;
    this.hoverboardCooldown = 0;
    this.jetpackTimer = 0;
    this._wasJetpacking = false;
    this.superSneakersTimer = 0;
    this._stumbleTimer = 0;
    this.isZiplining = false;
    this._ziplineY = 2.55;
    this.secondChanceRemaining = 0;
    this.hideModelForFirstPerson = false;

    this.applyCharacterProfile(this.activeCharacterId);
  }

  /**
   * Controls whether the lead runner mesh should stay hidden in First-Person POV camera mode.
   * @param {boolean} hidden
   */
  setFirstPersonHidden(hidden) {
    this.hideModelForFirstPerson = Boolean(hidden);
    if (this.model) {
      this.model.visible = !this.hideModelForFirstPerson;
    }
  }

  /**
   * Mounts ONLY a single selected character (disables partner companion completely).
   * @param {string} characterId
   * @param {THREE.Object3D|null} model
   * @param {THREE.AnimationClip[]} [animations=[]]
   */
  setSoloCharacter(characterId, model, animations = []) {
    this.soloMode = true;
    this.partnerGroup.visible = false;
    this.setPartnerModel(null);
    this.partnerCharacterId = null;
    this.activeCharacterId = CHARACTER_PROFILES[characterId] ? characterId : 'char1';
    this._duoModels = { [this.activeCharacterId]: model };
    this._duoAnimations = { [this.activeCharacterId]: animations };
    this.applyCharacterProfile(this.activeCharacterId);
    this.setModel(model, animations);
  }

  /**
   * Activates Mega Speed Boost (5s): fast surge, temporary invincibility, auto-turns.
   * @param {number} [duration=5]
   */
  activateMegaBoost(duration = 5) {
    this.megaBoostTimer = Math.max(this.megaBoostTimer, duration);
    this.emitCoinBurst(0xf97316);
  }

  /**
   * Activates Coin Magnet (8s): pulls nearby gold coins straight into the player.
   * @param {number} [duration=8]
   */
  activateMagnet(duration = 8) {
    this.magnetTimer = Math.max(this.magnetTimer, duration);
    this.emitCoinBurst(0xef4444);
  }

  /**
   * Activates Temple Shield (absorbs 1 obstacle hit).
   * @param {number} [duration=12]
   */
  activateTempleShield(duration = 12) {
    this.grantShield(duration);
    this.emitCoinBurst(0xfacc15);
    this.triggerShockwave(0xfacc15);
  }

  /**
   * Activates Hoverboard / Skates (15s): surfing stance, neon ground trail & car-crash shield!
   * @param {number} [duration=15]
   */
  activateHoverboard(duration = 15) {
    this.hoverboardTimer = Math.max(this.hoverboardTimer, duration);
    this.hoverboardMesh.visible = true;
    this.emitCoinBurst(0x22d3ee);
    this.triggerShockwave(0x22d3ee);
  }

  /**
   * Manually triggers Hoverboard / Skates via F key or Double-Tap Space if off cooldown.
   * @param {number} [duration=15]
   * @returns {boolean}
   */
  tryActivateSkate(duration = 15) {
    if (this.hoverboardTimer > 0 || this.hoverboardCooldown > 0 || this.jetpackTimer > 0) {
      return false;
    }
    const profile = this.getActiveProfile();
    this.activateHoverboard(duration * (profile.powerUpDurationMultiplier || 1));
    this.hoverboardCooldown = 22 * (profile.skateCooldownMultiplier || 1);
    return true;
  }

  clearHoverboard() {
    this.hoverboardTimer = 0;
    this.hoverboardMesh.visible = false;
  }

  /**
   * Equips Jetpack (8s): launches runner high above cars/houses (`y = 7.5`) for aerial Coin Run!
   * @param {number} [duration=8]
   */
  activateJetpack(duration = 8) {
    this.jetpackTimer = Math.max(this.jetpackTimer, duration);
    this._wasJetpacking = true;
    this.isGrounded = false;
    this._endSlide();
    this.jetpackMesh.visible = true;
    this.emitCoinBurst(0xf97316);
  }

  /**
   * Equips Super Sneakers (10s): high-jump boost onto sports car roofs.
   * @param {number} [duration=10]
   */
  activateSuperSneakers(duration = 10) {
    this.superSneakersTimer = Math.max(this.superSneakersTimer, duration);
    this.sneakersFxMesh.visible = true;
    this.emitCoinBurst(0x38bdf8);
  }

  /**
   * @returns {{ megaBoost: number, magnet: number, shield: number, hoverboard: number, jetpack: number, superSneakers: number, skateCooldown: number }}
   */
  getActivePowerUps() {
    return {
      megaBoost: Math.max(0, this.megaBoostTimer),
      magnet: Math.max(0, this.magnetTimer),
      shield: this.hasShield ? Math.max(0, this._shieldTimer) : 0,
      hoverboard: Math.max(0, this.hoverboardTimer),
      jetpack: Math.max(0, this.jetpackTimer),
      superSneakers: Math.max(0, this.superSneakersTimer),
      skateCooldown: Math.max(0, this.hoverboardCooldown),
    };
  }

  /**
   * Hooks player onto an overhead Zipline Rope at `grabY`.
   * @param {number} [grabY=2.55]
   */
  startZipline(grabY = 2.55) {
    this.isZiplining = true;
    this._ziplineY = grabY;
    this.velocity.y = 0;
    this.isGrounded = false;
    this._isJumpFlipping = false;
    this.group.position.y = grabY;
  }

  /**
   * Updates dynamic ground surface elevation (e.g. road y = 0 or luxury car roof / ramp height).
   * Dropping below a car roof sets `isGrounded = false` so gravity drops the runner smoothly.
   * @param {number} [nextGroundY=0]
   */
  setGroundY(nextGroundY = 0) {
    this.groundY = Math.max(0, nextGroundY || 0);
    if (this.isZiplining) {
      return;
    }
    if (this.group.position.y > this.groundY + 0.03) {
      this.isGrounded = false;
    } else if (this.group.position.y <= this.groundY + 0.03 && this.velocity.y <= 0 && !this.isFalling) {
      this.group.position.y = this.groundY;
      this.velocity.y = 0;
      this.isGrounded = true;
      this.jumpsUsed = 0;
    }
  }

  /**
   * Releases the player cleanly from the zipline to drop back to track.
   */
  endZipline() {
    if (!this.isZiplining) return;
    this.isZiplining = false;
    this.velocity.y = -2.0;
  }

  /**
   * Plays a brief stumble animation when clipping an edge or absorbing a hit.
   * @param {number} [duration=0.45]
   */
  triggerStumble(duration = 0.45) {
    this._stumbleTimer = Math.max(this._stumbleTimer, duration);
    this.triggerHitAnimation(duration);
  }

  /**
   * Initiates a fall into a broken-bridge river gap.
   */
  fallIntoWater() {
    this.isFalling = true;
    this.isGrounded = false;
    this.velocity.y = -4;
    this.triggerCrashAnimation();
  }

  /**
   * Applies the stat profile for the given character ID while respecting explicit constructor overrides.
   * @param {string} characterId
   */
  applyCharacterProfile(characterId) {
    const profile = CHARACTER_PROFILES[characterId] || CHARACTER_PROFILES.char1;
    this.forwardSpeed = this._customOverrides?.forwardSpeed ?? profile.forwardSpeed;
    this.laneSwitchSpeed = this._customOverrides?.laneSwitchSpeed ?? profile.laneSwitchSpeed;
    this.jumpForce = this._customOverrides?.jumpForce ?? profile.jumpForce;
    this.doubleJumpForce = this._customOverrides?.doubleJumpForce ?? profile.doubleJumpForce;
    this.dashCooldown = this._customOverrides?.dashCooldown ?? profile.dashCooldown;
    this.dashDuration = profile.dashDuration ?? 0.28;
    this.slideDuration = profile.slideDuration ?? 0.6;
    this.dashSpeedMultiplier =
      this._customOverrides?.dashSpeedMultiplier ?? profile.dashSpeedMultiplier;
    this.magnetRadius = profile.magnetRadius;
    this.secondChanceRemaining = profile.secondChanceCharges ?? 0;
  }

  /**
   * @returns {object}
   */
  getActiveProfile() {
    return CHARACTER_PROFILES[this.activeCharacterId] || CHARACTER_PROFILES.char1;
  }

  /**
   * @returns {number}
   */
  getMagnetRadius() {
    return this.magnetRadius;
  }

  /**
   * @returns {THREE.Vector3}
   */
  get position() {
    return this.group.position;
  }

  /**
   * @returns {THREE.Group}
   */
  getObject3D() {
    return this.group;
  }

  /**
   * Attaches a loaded or procedural 3D model and optional animation clips to the active lead player.
   * @param {THREE.Object3D|null} model
   * @param {THREE.AnimationClip[]} [animations=[]]
   */
  setModel(model, animations = []) {
    if (this._mixer) {
      this._mixer.stopAllAction();
      this._mixer = null;
      this._activeAction = null;
      this._mixerActions = {};
      this._activeClipName = null;
    }
    if (this.model && this.model.parent === this.group) {
      this.group.remove(this.model);
    }
    this.model = model || null;
    if (this.model) {
      this.model.position.set(0, 0, 0);
      this.model.rotation.set(0, 0, 0);
      this.model.scale.set(1, 1, 1);
      this.group.add(this.model);
      if (Array.isArray(animations) && animations.length > 0) {
        this._mixer = new THREE.AnimationMixer(this.model);
      }
    }
  }

  /**
   * Attaches the duo partner companion model inside the trailing partner group.
   * @param {THREE.Object3D|null} model
   * @param {THREE.AnimationClip[]} [animations=[]]
   */
  setPartnerModel(model, animations = []) {
    if (this._partnerMixer) {
      this._partnerMixer.stopAllAction();
      this._partnerMixer = null;
    }
    if (this.partnerModel && this.partnerModel.parent === this.partnerGroup) {
      this.partnerGroup.remove(this.partnerModel);
    }
    this.partnerModel = model || null;
    if (this.partnerModel) {
      this.partnerModel.position.set(0, 0, 0);
      this.partnerModel.rotation.set(0, 0, 0);
      this.partnerModel.scale.set(1, 1, 1);
      this.partnerGroup.add(this.partnerModel);
      if (Array.isArray(animations) && animations.length > 0) {
        this._partnerMixer = new THREE.AnimationMixer(this.partnerModel);
        const runClip = animations[0];
        if (runClip) {
          this._partnerMixer.clipAction(runClip).play();
        }
      }
    }
  }

  /**
   * Registers both duo character models (and optional animation clip arrays) and mounts lead + partner.
   * @param {{char1?: THREE.Object3D, char2?: THREE.Object3D}} models
   * @param {string} [primaryId='char1']
   * @param {{char1?: THREE.AnimationClip[], char2?: THREE.AnimationClip[]}} [animationsMap={}]
   */
  setDuoModels(models = {}, primaryId = 'char1', animationsMap = {}) {
    this._duoModels = { ...models };
    this._duoAnimations = { ...animationsMap };
    const ids = Object.keys(this._duoModels).filter((id) => Boolean(this._duoModels[id]));
    if (ids.length === 0) {
      return;
    }

    const activeId = this._duoModels[primaryId] ? primaryId : ids[0];
    const partnerId = ids.find((id) => id !== activeId) || null;

    this.activeCharacterId = activeId;
    this.partnerCharacterId = partnerId;
    this.applyCharacterProfile(activeId);
    this.setModel(this._duoModels[activeId] || null, this._duoAnimations[activeId] || []);
    this.setPartnerModel(
      partnerId ? this._duoModels[partnerId] : null,
      partnerId ? this._duoAnimations[partnerId] || [] : [],
    );
  }

  /**
   * Swaps the active lead character with the trailing duo partner.
   * @returns {boolean} True if swap occurred
   */
  swapCharacter() {
    if (this._swapCooldownTimer > 0 || !this.partnerCharacterId) {
      return false;
    }
    const nextLeadModel = this._duoModels[this.partnerCharacterId];
    const nextPartnerModel = this._duoModels[this.activeCharacterId];
    if (!nextLeadModel || !nextPartnerModel) {
      return false;
    }

    const prevActive = this.activeCharacterId;
    this.activeCharacterId = this.partnerCharacterId;
    this.partnerCharacterId = prevActive;

    this.applyCharacterProfile(this.activeCharacterId);
    this.setModel(nextLeadModel, this._duoAnimations[this.activeCharacterId] || []);
    this.setPartnerModel(nextPartnerModel, this._duoAnimations[this.partnerCharacterId] || []);
    this._swapCooldownTimer = this.swapCooldown;

    if (typeof this.onSwap === 'function') {
      this.onSwap(this.activeCharacterId, this.partnerCharacterId);
    }
    return true;
  }

  /**
   * Activates a protective energy shield bubble for the specified duration.
   * @param {number} [duration=10]
   */
  grantShield(duration = 10) {
    this.hasShield = true;
    this._shieldTimer = Math.max(this._shieldTimer, duration);
    this.shieldMesh.visible = true;
  }

  /**
   * Consumes any active shield.
   */
  clearShield() {
    this.hasShield = false;
    this._shieldTimer = 0;
    this.shieldMesh.visible = false;
  }

  /**
   * Grants temporary invulnerability frames with flicker feedback.
   * @param {number} [duration=this.invulnerabilityDuration]
   */
  setInvulnerable(duration = this.invulnerabilityDuration) {
    this._invulnTimer = Math.max(this._invulnTimer, duration);
  }

  /**
   * @returns {boolean}
   */
  isInvulnerable() {
    return this._invulnTimer > 0 || this.isDashing || this.megaBoostTimer > 0;
  }

  /**
   * Processes incoming obstacle damage, prioritizing invulnerability and shield absorption.
   * @param {number} [amount=1]
   * @returns {{damaged: boolean, shielded: boolean, remainingLives: number}}
   */
  takeDamage(amount = 1) {
    if (this.isInvulnerable()) {
      return { damaged: false, shielded: false, remainingLives: this.lives };
    }

    if (this.hasShield) {
      this.clearShield();
      this.setInvulnerable(1.2);
      this.triggerHitAnimation(0.25);
      return { damaged: false, shielded: true, remainingLives: this.lives };
    }

    this.lives = Math.max(0, this.lives - Math.max(1, amount));
    this.setInvulnerable(this.invulnerabilityDuration);
    this.triggerHitAnimation(0.35);
    return { damaged: true, shielded: false, remainingLives: this.lives };
  }

  /**
   * Toggles Duo Boost trail intensity.
   * @param {boolean} active
   */
  setDuoBoost(active) {
    this.duoBoostActive = Boolean(active);
  }

  /**
   * Returns count of currently visible speed trail particles.
   * @returns {number}
   */
  getActiveTrailCount() {
    let count = 0;
    for (const item of this._trailPool) {
      if (item.mesh.visible) {
        count += 1;
      }
    }
    return count;
  }

  /**
   * @param {number} dt
   * @private
   */
  _updateTrailFx(dt) {
    const isJet = this.jetpackTimer > 0;
    const isSkate = this.hoverboardTimer > 0;
    const isBoosted = isJet || isSkate || this.isDashing || this.duoBoostActive || this.megaBoostTimer > 0;
    const spawnInterval = isJet || isSkate ? 0.022 : this.isSliding ? 0.03 : isBoosted ? 0.025 : 0.075;
    const defaultTrail = this.activeCharacterId === 'char2' ? 0xf97316 : 0x38bdf8;
    const trailColor = isJet
      ? (Math.random() < 0.6 ? 0xf97316 : 0x94a3b8)
      : isSkate
        ? 0x22d3ee
        : this.megaBoostTimer > 0
          ? 0xf97316
          : this.isSliding
            ? 0xe2c799
            : this.trailColorOverride !== null
              ? this.trailColorOverride
              : defaultTrail;

    this._trailSpawnTimer += dt;
    if (!this.isIdlePreview && !this.isVictory && !this.isCrashed && this._trailSpawnTimer >= spawnInterval) {
      this._trailSpawnTimer = 0;
      const slot = this._trailPool.find((p) => !p.mesh.visible);
      if (slot) {
        slot.life = isBoosted ? 0.42 : 0.28;
        slot.maxLife = slot.life;
        slot.vx = (Math.random() - 0.5) * (this.isSliding ? 1.4 : 0.6);
        slot.vy = isJet ? -2.2 - Math.random() * 1.4 : this.isSliding ? 0.5 + Math.random() * 0.7 : Math.random() * 0.4;
        slot.mesh.visible = true;
        slot.mesh.material.color.setHex(trailColor);
        slot.mesh.position.set(
          (Math.random() - 0.5) * 0.45,
          isJet ? 0.65 : isSkate || this.isSliding ? 0.1 + Math.random() * 0.14 : 0.45 + Math.random() * 0.75,
          0.35,
        );
        slot.mesh.scale.set(1, 1, isBoosted ? 1.8 : 1);
      }
    }

    const driftSpeed = this.getEffectiveForwardSpeed() * 0.7;
    for (const item of this._trailPool) {
      if (!item.mesh.visible) {
        continue;
      }
      item.life -= dt;
      if (item.life <= 0) {
        item.mesh.visible = false;
        continue;
      }
      const ratio = item.life / item.maxLife;
      item.mesh.position.x += item.vx * dt;
      item.mesh.position.y += item.vy * dt;
      item.mesh.position.z += driftSpeed * dt;
      item.mesh.material.opacity = ratio * (isBoosted ? 0.85 : 0.48);
      item.mesh.scale.x = ratio;
      item.mesh.scale.y = ratio;
    }

    for (const b of this._burstPool) {
      if (!b.mesh.visible) {
        continue;
      }
      b.life -= dt;
      if (b.life <= 0) {
        b.mesh.visible = false;
        continue;
      }
      const ratio = b.life / b.maxLife;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.vy -= 6 * dt;
      b.mesh.rotation.y += dt * 10;
      b.mesh.material.opacity = ratio;
      b.mesh.scale.setScalar(ratio * 1.2);
    }

    if (this._shockwaveTimer > 0 && this._shockwaveRing) {
      this._shockwaveTimer = Math.max(0, this._shockwaveTimer - dt);
      const t = 1 - this._shockwaveTimer / 0.28;
      this._shockwaveRing.scale.setScalar(0.6 + t * 2.1);
      this._shockwaveMat.opacity = (1 - t) * 0.8;
      if (this._shockwaveTimer === 0) {
        this._shockwaveRing.visible = false;
      }
    }
  }

  /**
   * Triggers a crisp expanding Doomsday ground shockwave ring beneath the runner.
   * @param {number} [color=0xf97316]
   */
  triggerShockwave(color = 0xf97316) {
    if (!this._shockwaveRing || !this._shockwaveMat) return;
    this._shockwaveMat.color.setHex(color);
    this._shockwaveMat.opacity = 0.85;
    this._shockwaveRing.scale.setScalar(0.6);
    this._shockwaveRing.visible = true;
    this._shockwaveTimer = 0.28;
  }

  /**
   * Emits a golden sparkle particle burst around the player (e.g. on Gold Coin pickup).
   * @param {number} [color=0xfacc15]
   */
  emitCoinBurst(color = 0xfacc15) {
    let spawned = 0;
    for (const b of this._burstPool) {
      if (b.mesh.visible) {
        continue;
      }
      const angle = (spawned / 8) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.2 + Math.random() * 1.8;
      b.life = 0.36;
      b.maxLife = 0.36;
      b.vx = Math.cos(angle) * speed;
      b.vy = 1.6 + Math.random() * 1.8;
      b.vz = Math.sin(angle) * speed;
      b.mesh.visible = true;
      b.mesh.material.color.setHex(color);
      b.mesh.position.set(0, 0.95, 0);
      b.mesh.scale.setScalar(1);
      spawned += 1;
      if (spawned >= 8) {
        break;
      }
    }
  }

  /**
   * Overrides the character's speed trail color (used by equipped Costume Bundles).
   * @param {number|null} colorHex
   */
  setTrailColorOverride(colorHex) {
    this.trailColorOverride = typeof colorHex === 'number' ? colorHex : null;
  }

  /**
   * Toggles calm showcase idle pose on the Start Menu.
   * @param {boolean} active
   */
  setIdlePreview(active) {
    this.isIdlePreview = Boolean(active);
  }

  /**
   * Toggles celebratory Level Complete victory pose.
   * @param {boolean} active
   */
  setVictoryPose(active) {
    this.isVictory = Boolean(active);
    if (this.isVictory) {
      this.emitCoinBurst(0xfacc15);
    }
  }

  /**
   * Plays crash recoil pose on obstacle collision / Game Over.
   */
  triggerCrashAnimation() {
    this.isCrashed = true;
    this._isJumpFlipping = false;
    this._jumpFlipProgress = 0;
    this.triggerHitAnimation(1.2);
    this.emitCoinBurst(0xf97316);
  }

  /**
   * Triggers a brief hit recoil animation state.
   * @param {number} [duration=0.35]
   */
  triggerHitAnimation(duration = 0.35) {
    this._hitAnimTimer = Math.max(this._hitAnimTimer, duration);
  }

  /**
   * Returns current semantic animation state.
   * @returns {'hit'|'idle'|'slide'|'jump'|'dash'|'run'}
   */
  getAnimationState() {
    if (this.isCrashed || this._hitAnimTimer > 0) {
      return 'hit';
    }
    if (this.isVictory) {
      return 'victory';
    }
    if (this.isIdlePreview) {
      return 'idle';
    }
    if (this.jetpackTimer > 0) {
      return 'jetpack';
    }
    if (this.isSliding) {
      return 'slide';
    }
    if (!this.isGrounded) {
      return 'jump';
    }
    if (this.hoverboardTimer > 0) {
      return 'skate';
    }
    if (this.isDashing) {
      return 'dash';
    }
    return 'run';
  }

  /**
   * @returns {string}
   */
  getActiveCharacterId() {
    return this.activeCharacterId;
  }

  /**
   * @returns {string|null}
   */
  getPartnerCharacterId() {
    return this.partnerCharacterId;
  }

  /**
   * @returns {THREE.Object3D|null}
   */
  getPartnerModel() {
    return this.partnerModel;
  }

  /**
   * @param {number} index
   * @returns {number}
   * @private
   */
  _clampLaneIndex(index) {
    return Math.max(0, Math.min(this.lanes.length - 1, index));
  }

  /**
   * Shifts target lane one step to the left.
   * @returns {boolean} True if the lane changed
   */
  moveLeft() {
    const next = this._clampLaneIndex(this.laneIndex - 1);
    if (next === this.laneIndex) {
      return false;
    }
    this.laneIndex = next;
    return true;
  }

  /**
   * Shifts target lane one step to the right.
   * @returns {boolean} True if the lane changed
   */
  moveRight() {
    const next = this._clampLaneIndex(this.laneIndex + 1);
    if (next === this.laneIndex) {
      return false;
    }
    this.laneIndex = next;
    return true;
  }

  /**
   * Sets target lane index directly.
   * @param {number} index
   */
  setLane(index) {
    this.laneIndex = this._clampLaneIndex(index);
  }

  /**
   * @returns {number}
   */
  getLaneIndex() {
    return this.laneIndex;
  }

  /**
   * @returns {number} Target X coordinate for the active lane
   */
  getTargetX() {
    return this.lanes[this.laneIndex] ?? 0;
  }

  /**
   * Returns current axis-aligned bounding extents in world space.
   * @returns {{minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number}}
   */
  getBounds() {
    const { x, y, z } = this.group.position;
    const halfW = this.colliderSize.width * 0.5;
    const halfD = this.colliderSize.depth * 0.5;
    return {
      minX: x - halfW,
      maxX: x + halfW,
      minY: y,
      maxY: y + this.colliderSize.height,
      minZ: z - halfD,
      maxZ: z + halfD,
    };
  }

  /**
   * Triggers a primary jump (including coyote window) or an aerial double-jump.
   * Cancels any active slide state for responsive jump-out-of-slide control.
   * @returns {boolean} True if a jump was executed
   */
  jump() {
    if (this.jetpackTimer > 0) {
      return false;
    }
    const jumpBoost = this.superSneakersTimer > 0 ? 1.42 : 1;
    const canCoyoteJump = !this.isGrounded && this.jumpsUsed === 0 && this._coyoteTimer > 0;
    if (this.isGrounded || canCoyoteJump) {
      this._endSlide();
      this.velocity.y = this.jumpForce * jumpBoost;
      this.isGrounded = false;
      this.jumpsUsed = 1;
      this._coyoteTimer = 0;
      this._isJumpFlipping = true;
      this._jumpFlipProgress = 0;
      return true;
    }

    if (this.jumpsUsed < this.maxJumps) {
      this._endSlide();
      this.velocity.y = this.doubleJumpForce * jumpBoost;
      this.jumpsUsed += 1;
      this._isJumpFlipping = true;
      this._jumpFlipProgress = 0;
      return true;
    }

    return false;
  }

  /**
   * Initiates a timed slide with lowered collider height, or a fast-fall into slide if airborne.
   * @returns {boolean} True if slide or fast-fall began
   */
  slide() {
    if (this.isGrounded) {
      this.isSliding = true;
      this._slideTimer = this.slideDuration;
      this.colliderSize.height = this._baseColliderHeight * this.slideHeightRatio;
      return true;
    }

    this._pendingSlideOnLand = true;
    if (this.velocity.y > this.fastFallVelocity) {
      this.velocity.y = this.fastFallVelocity;
    }
    return true;
  }

  /**
   * Triggers a short speed/invulnerability dash burst, optionally shifting a lane.
   * @param {number} [direction=0] Negative for left lane dash, positive for right, 0 for forward dash
   * @returns {boolean} True if dash triggered
   */
  dash(direction = 0) {
    if (this.isDashing || this._dashCooldownTimer > 0) {
      return false;
    }

    if (direction < 0) {
      this.moveLeft();
    } else if (direction > 0) {
      this.moveRight();
    }

    this.isDashing = true;
    this._dashTimer = this.dashDuration;
    this._dashCooldownTimer = this.dashCooldown;
    this.triggerShockwave(0xf97316);
    return true;
  }

  /**
   * Returns current forward speed factoring in any active dash burst.
   * @returns {number}
   */
  getEffectiveForwardSpeed() {
    if (this.megaBoostTimer > 0) {
      return this.forwardSpeed * 1.65;
    }
    return this.isDashing
      ? this.forwardSpeed * this.dashSpeedMultiplier
      : this.forwardSpeed;
  }

  /**
   * Returns normalized dash readiness from 0 (just used) to 1 (ready).
   * @returns {number}
   */
  getDashCooldownProgress() {
    if (this.dashCooldown <= 0) {
      return 1;
    }
    return 1 - Math.max(0, Math.min(1, this._dashCooldownTimer / this.dashCooldown));
  }

  /**
   * @private
   */
  _endSlide() {
    this.isSliding = false;
    this._slideTimer = 0;
    this._pendingSlideOnLand = false;
    this.colliderSize.height = this._baseColliderHeight;
  }

  /**
   * Switches between 3-lane endless runner movement and 360-degree arena movement.
   * @param {'runner'|'arena'} mode
   */
  setMovementMode(mode) {
    this.movementMode = mode === 'arena' ? 'arena' : 'runner';
    if (this.movementMode === 'runner') {
      this._arenaInput.set(0, 0);
      this.group.position.z = 0;
      this.group.rotation.y = 0;
      this.velocity.z = 0;
    }
  }

  /**
   * @returns {'runner'|'arena'}
   */
  getMovementMode() {
    return this.movementMode;
  }

  /**
   * Sets the circular boundary radius used in arena movement mode.
   * @param {number} radius
   */
  setArenaBounds(radius) {
    this.arenaRadius = Math.max(2, radius);
  }

  /**
   * Sets normalized 2D free-roam input vector for arena movement (x: right, z: backward/forward).
   * @param {number} x
   * @param {number} z
   */
  setMoveInput(x = 0, z = 0) {
    this._arenaInput.set(x, z);
    if (this._arenaInput.lengthSq() > 1) {
      this._arenaInput.normalize();
    }
  }

  /**
   * Advances lateral/arena movement, jump gravity, slide timer, dash burst, and banking tilt.
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    const safeDt = Math.max(0, dt || 0);
    const targetX = this.getTargetX();
    const prevX = this.group.position.x;
    const laneSpeed = this.isDashing ? this.laneSwitchSpeed * 1.5 : this.laneSwitchSpeed;
    const alpha = 1 - Math.exp(-laneSpeed * safeDt);

    if (this.movementMode === 'arena') {
      const moveSpeed =
        this.arenaMoveSpeed * (this.isDashing ? this.dashSpeedMultiplier * 0.85 : 1);
      const vx = this._arenaInput.x * moveSpeed;
      const vz = this._arenaInput.y * moveSpeed;

      this.group.position.x += vx * safeDt;
      this.group.position.z += vz * safeDt;
      this.velocity.x = vx;
      this.velocity.z = vz;

      const distSq =
        this.group.position.x * this.group.position.x +
        this.group.position.z * this.group.position.z;
      const maxR = Math.max(1, this.arenaRadius - this.colliderSize.width * 0.5);
      if (distSq > maxR * maxR) {
        const dist = Math.sqrt(distSq);
        this.group.position.x = (this.group.position.x / dist) * maxR;
        this.group.position.z = (this.group.position.z / dist) * maxR;
      }

      if (this._arenaInput.lengthSq() > 0.01) {
        const targetYaw = Math.atan2(-vx, -vz);
        let deltaYaw = targetYaw - this.group.rotation.y;
        while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
        while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
        this.group.rotation.y += deltaYaw * Math.min(1, safeDt * 12);
      }
    } else {
      this.group.position.x += (targetX - prevX) * alpha;
      this.velocity.x = safeDt > 0 ? (this.group.position.x - prevX) / safeDt : 0;
      this.velocity.z = 0;
    }

    if (!this.isZiplining && this.isGrounded && this.group.position.y > this.groundY + 0.03) {
      this.isGrounded = false;
    }

    if (this.jetpackTimer > 0) {
      this.jetpackTimer = Math.max(0, this.jetpackTimer - safeDt);
      const targetSkyY = 7.5;
      this.group.position.y += (targetSkyY - this.group.position.y) * Math.min(1, safeDt * 6.5);
      this.velocity.y = 0;
      this.isGrounded = false;
      for (let f = 0; f < this._jetpackFlames.length; f += 1) {
        const flick = 0.8 + Math.sin(this._animTime * 28 + f) * 0.35;
        this._jetpackFlames[f].scale.set(1, flick, 1);
      }
      if (this.jetpackTimer === 0 && this._wasJetpacking) {
        this._wasJetpacking = false;
        this.jetpackMesh.visible = false;
        this.setInvulnerable(1.6);
      }
    } else if (this.isZiplining) {
      this.group.position.y = this._ziplineY;
      this.velocity.y = 0;
    } else if (this.isGrounded) {
      this._coyoteTimer = this.coyoteTime;
    } else {
      this._coyoteTimer = Math.max(0, this._coyoteTimer - safeDt);
      this.velocity.y -= this.gravity * safeDt;
      this.group.position.y += this.velocity.y * safeDt;

      if (!this.isFalling && this.group.position.y <= this.groundY) {
        this.group.position.y = this.groundY;
        const impactVelocity = Math.abs(this.velocity.y);
        const wasAirborne = !this.isGrounded;
        this.velocity.y = 0;
        this.isGrounded = true;
        this.jumpsUsed = 0;
        this._coyoteTimer = this.coyoteTime;
        this._isJumpFlipping = false;
        this._jumpFlipProgress = 0;
        if (wasAirborne && impactVelocity > 3.5) {
          this._landSquashTimer = 0.16;
          this.emitCoinBurst(0xf97316);
          this.triggerShockwave(0xf97316);
        }
        if (this._pendingSlideOnLand) {
          this._pendingSlideOnLand = false;
          this.slide();
        }
        if (typeof this.onLand === 'function') {
          this.onLand(impactVelocity);
        }
      }
    }

    if (this.isSliding) {
      this._slideTimer -= safeDt;
      if (this._slideTimer <= 0) {
        this._endSlide();
      }
    }

    if (this.isDashing) {
      this._dashTimer -= safeDt;
      if (this._dashTimer <= 0) {
        this.isDashing = false;
        this._dashTimer = 0;
      }
    }
    if (this._dashCooldownTimer > 0) {
      this._dashCooldownTimer = Math.max(0, this._dashCooldownTimer - safeDt);
    }
    if (this._swapCooldownTimer > 0) {
      this._swapCooldownTimer = Math.max(0, this._swapCooldownTimer - safeDt);
    }
    if (this._hitAnimTimer > 0) {
      this._hitAnimTimer = Math.max(0, this._hitAnimTimer - safeDt);
    }
    if (this._stumbleTimer > 0) {
      this._stumbleTimer = Math.max(0, this._stumbleTimer - safeDt);
    }
    if (this._landSquashTimer > 0) {
      this._landSquashTimer = Math.max(0, this._landSquashTimer - safeDt);
    }
    if (this.megaBoostTimer > 0) {
      this.megaBoostTimer = Math.max(0, this.megaBoostTimer - safeDt);
    }
    if (this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - safeDt);
    }
    if (this.hoverboardCooldown > 0) {
      this.hoverboardCooldown = Math.max(0, this.hoverboardCooldown - safeDt);
    }
    if (this.hoverboardTimer > 0) {
      this.hoverboardTimer = Math.max(0, this.hoverboardTimer - safeDt);
      this.hoverboardMesh.visible = this.hoverboardTimer > 0;
      this.hoverboardMesh.position.y = 0.07 + Math.sin(this._animTime * 8) * 0.025;
      if (this.hoverboardTimer === 0) {
        this.clearHoverboard();
      }
    }
    if (this.superSneakersTimer > 0) {
      this.superSneakersTimer = Math.max(0, this.superSneakersTimer - safeDt);
      this.sneakersFxMesh.visible = this.superSneakersTimer > 0;
    }

    if (this.hasShield) {
      this._shieldTimer -= safeDt;
      if (this._shieldTimer <= 0) {
        this.clearShield();
      } else {
        this.shieldMesh.rotation.y += safeDt * 1.6;
        const pulse = 1 + Math.sin(this._animTime * 5) * 0.04;
        this.shieldMesh.scale.setScalar(pulse);
      }
    }

    if (this._invulnTimer > 0) {
      this._invulnTimer = Math.max(0, this._invulnTimer - safeDt);
      if (this.model) {
        this.model.visible =
          !this.hideModelForFirstPerson &&
          (this._invulnTimer === 0 || Math.floor(this._invulnTimer * 16) % 2 === 0);
      }
    } else if (this.model) {
      const shouldBeVisible = !this.hideModelForFirstPerson;
      if (this.model.visible !== shouldBeVisible) {
        this.model.visible = shouldBeVisible;
      }
    }

    this._animTime += safeDt * (this.isDashing ? 1.55 : 1);
    this._updateAnimations(safeDt, prevX, targetX, alpha);
    this._updateTrailFx(safeDt);

    if (this.partnerModel) {
      const targetPartnerX =
        (this.group.position.x > 1.5 ? -Math.abs(this.partnerOffset.x) : this.partnerOffset.x) +
        (prevX - targetX) * 0.15;
      const partnerAlpha = 1 - Math.exp(-9 * safeDt);
      this.partnerGroup.position.x += (targetPartnerX - this.partnerGroup.position.x) * partnerAlpha;
      this.partnerGroup.position.y +=
        (this.partnerOffset.y - this.group.position.y * 0.25 - this.partnerGroup.position.y) *
        partnerAlpha;
      this.partnerGroup.position.z = this.partnerOffset.z;
    }
  }

  /**
   * Drives GLTF AnimationMixer clips when present or procedural joint animations otherwise.
   * @param {number} dt
   * @param {number} prevX
   * @param {number} targetX
   * @param {number} alpha
   * @private
   */
  _updateAnimations(dt, prevX, targetX, alpha) {
    const animState = this.getAnimationState();

    if (this._mixer) {
      const clips = this._duoAnimations[this.activeCharacterId] || [];
      if (clips.length > 0 && this._activeClipName !== animState) {
        const aliasMap = {
          hit: ['stumble', 'hit', 'fall'],
          dash: ['sprint', 'dash', 'run'],
          zipline: ['hang', 'zipline', 'jump'],
        };
        const candidates = aliasMap[animState] || [animState];
        let clip = null;
        for (const candidate of candidates) {
          clip =
            THREE.AnimationClip.findByName(clips, candidate) ||
            clips.find((c) => c.name.toLowerCase().includes(candidate.toLowerCase()));
          if (clip) break;
        }
        clip = clip || clips.find((c) => c.name.toLowerCase().includes('run')) || clips[0];
        if (clip) {
          if (!this._mixerActions[clip.name]) {
            this._mixerActions[clip.name] = this._mixer.clipAction(clip);
          }
          const nextAction = this._mixerActions[clip.name];
          nextAction.reset();
          nextAction.setEffectiveWeight(1);
          nextAction.play();
          if (this._activeAction && this._activeAction !== nextAction) {
            this._activeAction.crossFadeTo(nextAction, 0.16, true);
          }
          this._activeAction = nextAction;
          this._activeClipName = animState;
        }
      }
      this._mixer.update(dt);
    }
    if (this._partnerMixer) {
      this._partnerMixer.update(dt);
    }

    if (this.model) {
      const targetBank = THREE.MathUtils.clamp((prevX - targetX) * 0.11, -0.32, 0.32);
      this.model.rotation.z += (targetBank - this.model.rotation.z) * alpha;
      const targetYaw = THREE.MathUtils.clamp((prevX - targetX) * 0.08, -0.25, 0.25);
      this.model.rotation.y += (targetYaw - this.model.rotation.y) * alpha;

      if (this._isJumpFlipping && !this.isGrounded && this.jumpsUsed >= 2) {
        this._jumpFlipProgress = Math.min(1, this._jumpFlipProgress + dt * 2.3);
        this.model.rotation.x = -this._jumpFlipProgress * Math.PI * 2;
        if (this._jumpFlipProgress >= 1) {
          this._isJumpFlipping = false;
        }
      } else {
        const targetPitch = animState === 'hit'
          ? 0.42
          : this.isDashing || this.megaBoostTimer > 0
            ? -0.24
            : !this.isGrounded
              ? THREE.MathUtils.clamp(this.velocity.y * 0.018, -0.22, 0.16)
              : 0;
        this.model.rotation.x += (targetPitch - this.model.rotation.x) * Math.min(1, dt * 14);
      }
      const targetScaleY = this.isSliding ? 0.58 : 1;
      this.model.scale.y += (targetScaleY - this.model.scale.y) * Math.min(1, dt * 18);

      this._animateProceduralJoints(this.model, animState, 0);
    }

    if (this.partnerModel && !this.soloMode) {
      this._animateProceduralJoints(
        this.partnerModel,
        this.isIdlePreview ? 'idle' : animState === 'hit' ? 'hit' : 'run',
        0.85,
      );
    }
  }

  /**
   * Applies fluid, articulated pose and sprint cycles to procedural humanoid joints.
   * @param {THREE.Object3D} model
   * @param {'hit'|'victory'|'idle'|'slide'|'jump'|'dash'|'run'} state
   * @param {number} phaseOffset
   * @private
   */
  _animateProceduralJoints(model, state, phaseOffset) {
    const joints = model?.userData?.joints;
    if (!joints) {
      return;
    }

    const resetKneesElbows = () => {
      if (joints.leftKnee) joints.leftKnee.rotation.x = 0.08;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 0.08;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.25;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.25;
    };

    const landDip = this._landSquashTimer > 0 ? Math.sin((this._landSquashTimer / 0.16) * Math.PI) * 0.14 : 0;

    if (joints.pelvis) {
      joints.pelvis.position.set(0, -landDip, 0);
      joints.pelvis.rotation.set(0, 0, 0);
    }

    if (state === 'victory') {
      const cheer = Math.sin(this._animTime * 6 + phaseOffset);
      joints.leftLeg.rotation.x = 0.08;
      joints.rightLeg.rotation.x = -0.08;
      joints.leftArm.rotation.x = -2.4 + cheer * 0.25;
      joints.rightArm.rotation.x = -2.4 - cheer * 0.25;
      resetKneesElbows();
      joints.torso.rotation.set(0, 0, 0);
      joints.torso.position.y = 1.08 + Math.abs(cheer) * 0.08;
      return;
    }

    if (state === 'idle') {
      const breath = Math.sin(this._animTime * 2.2 + phaseOffset);
      joints.leftLeg.rotation.x = 0.08;
      joints.rightLeg.rotation.x = -0.08;
      // Grounded battle-ready stance & slow wary head scan
      joints.leftArm.rotation.x = -0.18 + breath * 0.05;
      joints.rightArm.rotation.x = 0.14 - breath * 0.05;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.58;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.52;
      if (joints.leftKnee) joints.leftKnee.rotation.x = 0.12;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 0.12;
      if (joints.head) {
        joints.head.rotation.y = Math.sin(this._animTime * 1.1 + phaseOffset) * 0.14;
        joints.head.rotation.x = 0;
      }
      if (joints.ponytail) {
        joints.ponytail.rotation.x = breath * 0.08;
      }
      if (joints.pelvis) {
        joints.pelvis.position.y = breath * 0.014;
      }
      joints.torso.rotation.set(0.05, Math.sin(this._animTime * 0.8) * 0.05, 0);
      joints.torso.position.y = 1.04 + breath * 0.022;
      return;
    }

    if (state === 'jetpack') {
      // Heroic sky flight pose with knees bent slightly & arms balanced forward
      joints.leftArm.rotation.x = -0.55;
      joints.rightArm.rotation.x = -0.55;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.65;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.65;
      joints.leftLeg.rotation.x = 0.22;
      joints.rightLeg.rotation.x = 0.35;
      if (joints.leftKnee) joints.leftKnee.rotation.x = 0.45;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 0.55;
      joints.torso.rotation.set(-0.36, 0, 0);
      return;
    }

    if (state === 'skate') {
      // Hoverboard / Skates surfing stance
      const carve = Math.sin(this._animTime * 4.5 + phaseOffset) * 0.14;
      joints.leftLeg.rotation.x = -0.25;
      joints.rightLeg.rotation.x = 0.32;
      if (joints.leftKnee) joints.leftKnee.rotation.x = 0.45;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 0.42;
      joints.leftArm.rotation.x = -0.4 + carve;
      joints.rightArm.rotation.x = 0.35 - carve;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.5;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.5;
      joints.torso.rotation.set(-0.1, 0.52 + carve, 0);
      return;
    }

    if (state === 'jump') {
      joints.leftLeg.rotation.x = -0.72;
      joints.rightLeg.rotation.x = 0.38;
      if (joints.leftKnee) joints.leftKnee.rotation.x = 1.05;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 0.48;
      joints.leftArm.rotation.x = -1.05;
      joints.rightArm.rotation.x = 0.45;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.75;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.9;
      if (joints.ponytail) joints.ponytail.rotation.x = 0.55;
      joints.torso.rotation.set(-0.14, 0, 0);
      return;
    }

    if (state === 'slide') {
      joints.leftLeg.rotation.x = -1.25;
      joints.rightLeg.rotation.x = -0.45;
      if (joints.leftKnee) joints.leftKnee.rotation.x = 0.22;
      if (joints.rightKnee) joints.rightKnee.rotation.x = 1.15;
      joints.leftArm.rotation.x = 0.55;
      joints.rightArm.rotation.x = 0.55;
      if (joints.leftElbow) joints.leftElbow.rotation.x = -0.4;
      if (joints.rightElbow) joints.rightElbow.rotation.x = -0.4;
      if (joints.ponytail) joints.ponytail.rotation.x = 0.45;
      joints.torso.rotation.set(0.58, 0, 0);
      return;
    }

    if (state === 'hit') {
      joints.torso.rotation.set(0.38, 0, 0);
      joints.leftArm.rotation.x = -0.95;
      joints.rightArm.rotation.x = -0.95;
      resetKneesElbows();
      return;
    }

    const cycleSpeed = this.megaBoostTimer > 0 || state === 'dash' ? 16.5 : 13.5;
    const phase = this._animTime * cycleSpeed + phaseOffset;
    const stride = Math.sin(phase);
    const cosStride = Math.cos(phase);

    // Weight-driven hip sway, vertical center-of-mass bounce & landing knee compression
    if (joints.pelvis) {
      joints.pelvis.position.y = Math.abs(cosStride) * 0.065 - landDip;
      joints.pelvis.position.x = stride * 0.035;
      joints.pelvis.rotation.z = -stride * 0.055;
    }

    // Realistic deep knee-drive + trailing shin bend
    joints.leftLeg.rotation.x = stride * 0.94;
    joints.rightLeg.rotation.x = -stride * 0.94;
    if (joints.leftKnee) {
      joints.leftKnee.rotation.x = 0.22 + Math.max(0, -cosStride) * 1.12 + landDip * 2.2;
    }
    if (joints.rightKnee) {
      joints.rightKnee.rotation.x = 0.22 + Math.max(0, cosStride) * 1.12 + landDip * 2.2;
    }

    // Natural bent-elbow arm pumping opposite the legs
    joints.leftArm.rotation.x = -stride * 0.84;
    joints.rightArm.rotation.x = stride * 0.84;
    if (joints.leftElbow) {
      joints.leftElbow.rotation.x = -1.02 - Math.max(0, -stride) * 0.38;
    }
    if (joints.rightElbow) {
      joints.rightElbow.rotation.x = -1.02 - Math.max(0, stride) * 0.38;
    }

    // Weighty athletic forward sprint lean, counter-rotation & stabilized head focus
    const rageCharge = state === 'dash' || this.megaBoostTimer > 0;
    joints.torso.rotation.x = rageCharge ? -0.34 : -0.22;
    joints.torso.rotation.y = stride * 0.16;
    joints.torso.position.y = 1.04 + Math.abs(cosStride) * 0.045;
    if (joints.head) {
      joints.head.rotation.y = -stride * 0.1;
      joints.head.rotation.x = rageCharge ? 0.24 : 0.16;
    }

    if (joints.ponytail) {
      joints.ponytail.rotation.x = 0.32 + Math.sin(phase * 2) * 0.16;
      joints.ponytail.rotation.z = stride * 0.12;
    }
  }

  /**
   * Resets player position, jump, slide, dash, and animation state to center spawn.
   */
  reset() {
    this.groundY = 0;
    this.laneIndex = this._clampLaneIndex(Math.floor(this.lanes.length / 2));
    this.group.position.set(this.movementMode === 'arena' ? 0 : this.getTargetX(), this.groundY, 0);
    this.group.rotation.y = 0;
    this._arenaInput.set(0, 0);
    this.velocity.set(0, 0, 0);
    this.isGrounded = true;
    this.jumpsUsed = 0;
    this._coyoteTimer = this.coyoteTime;
    this.isDashing = false;
    this._dashTimer = 0;
    this._dashCooldownTimer = 0;
    this._swapCooldownTimer = 0;
    this._hitAnimTimer = 0;
    this._animTime = 0;
    this.lives = this.maxLives;
    this._invulnTimer = 0;
    this.isCrashed = false;
    this.isVictory = false;
    this.isFalling = false;
    this.megaBoostTimer = 0;
    this.magnetTimer = 0;
    this.hoverboardTimer = 0;
    this.hoverboardCooldown = 0;
    this.jetpackTimer = 0;
    this._wasJetpacking = false;
    this.superSneakersTimer = 0;
    this.hoverboardMesh.visible = false;
    this.jetpackMesh.visible = false;
    this.sneakersFxMesh.visible = false;
    if (this._shockwaveRing) {
      this._shockwaveRing.visible = false;
    }
    this._shockwaveTimer = 0;
    this._stumbleTimer = 0;
    this.isZiplining = false;
    this.applyCharacterProfile(this.activeCharacterId);
    this._isJumpFlipping = false;
    this._jumpFlipProgress = 0;
    this.duoBoostActive = false;
    this._trailSpawnTimer = 0;
    for (const item of this._trailPool) {
      item.life = 0;
      item.mesh.visible = false;
    }
    for (const b of this._burstPool) {
      b.life = 0;
      b.mesh.visible = false;
    }
    this.clearShield();
    this.partnerGroup.position.copy(this.partnerOffset);
    this._endSlide();
    if (this.model) {
      this.model.visible = true;
      this.model.rotation.set(0, 0, 0);
      this.model.scale.y = 1;
    }
  }
}

export default Player;
