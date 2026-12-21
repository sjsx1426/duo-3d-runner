/**
 * Selectable Costume Bundles for Temple Duo Run with colors, trails, and 3D props.
 */
export const COSTUME_BUNDLES = [
  {
    id: 'classic',
    name: 'Classic Explorer',
    description: 'Khaki & crimson expedition gear with amber accents.',
    cost: 0,
    primaryColor: 0xc2410c,
    secondaryColor: 0xd6b88a,
    accentColor: 0xf59e0b,
    emissiveColor: 0x78350f,
    emissiveIntensity: 0.3,
    trailColor: 0xf59e0b,
    prop: 'none',
    swatch: ['#c2410c', '#d6b88a', '#f59e0b'],
  },
  {
    id: 'royalGold',
    name: 'Royal Temple Gold',
    description: 'Gleaming gold armor, golden sparkle trail & Royal Crown.',
    cost: 100,
    primaryColor: 0xfacc15,
    secondaryColor: 0x78350f,
    accentColor: 0xfef08a,
    emissiveColor: 0xd97706,
    emissiveIntensity: 0.65,
    trailColor: 0xfde047,
    prop: 'crown',
    swatch: ['#facc15', '#78350f', '#fef08a'],
  },
  {
    id: 'cyberNeon',
    name: 'Cyber Neon',
    description: 'Glowing cyan/magenta suit, neon speed trail & Cyber Visor.',
    cost: 250,
    primaryColor: 0x06b6d4,
    secondaryColor: 0x1e1b4b,
    accentColor: 0xf472b6,
    emissiveColor: 0x0891b2,
    emissiveIntensity: 0.9,
    trailColor: 0x22d3ee,
    prop: 'visor',
    swatch: ['#06b6d4', '#1e1b4b', '#f472b6'],
  },
  {
    id: 'shadowNinja',
    name: 'Shadow Ninja',
    description: 'Obsidian & emerald stealth outfit, mist trail & Shadow Cape.',
    cost: 400,
    primaryColor: 0x1e293b,
    secondaryColor: 0x090d16,
    accentColor: 0x10b981,
    emissiveColor: 0x047857,
    emissiveIntensity: 0.75,
    trailColor: 0x34d399,
    prop: 'cape',
    swatch: ['#1e293b', '#090d16', '#10b981'],
  },
];

/**
 * Manages coin bank, unlocked bundles, equipped character/costume, and 3D model styling.
 */
export class CosmeticManager {
  /**
   * @param {object} [options]
   * @param {string} [options.storageKey='temple-duo-runner:cosmetics']
   * @param {Storage|null} [options.storage]
   */
  constructor(options = {}) {
    const {
      storageKey = 'temple-duo-runner:cosmetics',
      storage = typeof localStorage !== 'undefined' ? localStorage : null,
    } = options;

    this.storageKey = storageKey;
    this._storage = storage;

    this.coinBank = 0;
    this.unlockedBundles = new Set(['classic']);
    this.equippedBundleId = 'classic';
    this.equippedCharacterId = 'alok';
    this.previewBundleId = null;

    this._load();
  }

  /**
   * @private
   */
  _load() {
    if (!this._storage || typeof this._storage.getItem !== 'function') {
      return;
    }
    const validIds = new Set([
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
      'char1',
      'char2',
    ]);
    try {
      const raw = this._storage.getItem(this.storageKey);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (typeof parsed.coinBank === 'number' && parsed.coinBank >= 0) {
        this.coinBank = Math.floor(parsed.coinBank);
      }
      if (Array.isArray(parsed.unlockedBundles)) {
        this.unlockedBundles = new Set(['classic', ...parsed.unlockedBundles]);
      }
      if (
        typeof parsed.equippedBundleId === 'string' &&
        this.unlockedBundles.has(parsed.equippedBundleId) &&
        this.getBundle(parsed.equippedBundleId)
      ) {
        this.equippedBundleId = parsed.equippedBundleId;
      }
      if (typeof parsed.equippedCharacterId === 'string' && validIds.has(parsed.equippedCharacterId)) {
        this.equippedCharacterId = parsed.equippedCharacterId;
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
          coinBank: this.coinBank,
          unlockedBundles: Array.from(this.unlockedBundles),
          equippedBundleId: this.equippedBundleId,
          equippedCharacterId: this.equippedCharacterId,
        }),
      );
    } catch {
      // Ignore storage write errors.
    }
  }

  /**
   * @param {string} bundleId
   * @returns {object|null}
   */
  getBundle(bundleId) {
    return COSTUME_BUNDLES.find((b) => b.id === bundleId) || null;
  }

  /**
   * @returns {object[]}
   */
  getAllBundles() {
    return COSTUME_BUNDLES;
  }

  /**
   * @returns {object}
   */
  getActiveBundle() {
    return (
      this.getBundle(this.previewBundleId) ||
      this.getBundle(this.equippedBundleId) ||
      COSTUME_BUNDLES[0]
    );
  }

  /**
   * @param {number} amount
   * @param {object} [options]
   * @param {boolean} [options.deferSave=false]
   * @returns {number} Updated coin balance
   */
  addCoins(amount, { deferSave = false } = {}) {
    const safeAmount = Math.max(0, Math.floor(amount || 0));
    if (safeAmount > 0) {
      this.coinBank += safeAmount;
      if (!deferSave) {
        this._save();
      }
    }
    return this.coinBank;
  }

  /**
   * Flushes current coin bank & cosmetic state to storage.
   */
  flushSave() {
    this._save();
  }

  /**
   * @param {string} bundleId
   * @returns {boolean}
   */
  isUnlocked(bundleId) {
    return this.unlockedBundles.has(bundleId);
  }

  /**
   * Attempts to unlock a bundle using stored coins and equips it on success.
   * @param {string} bundleId
   * @returns {{ ok: boolean, reason?: string, coinBank: number }}
   */
  unlockBundle(bundleId) {
    const bundle = this.getBundle(bundleId);
    if (!bundle) {
      return { ok: false, reason: 'not_found', coinBank: this.coinBank };
    }
    if (this.unlockedBundles.has(bundleId)) {
      this.equipBundle(bundleId);
      return { ok: true, coinBank: this.coinBank };
    }
    if (this.coinBank < bundle.cost) {
      return { ok: false, reason: 'insufficient_coins', coinBank: this.coinBank };
    }

    this.coinBank -= bundle.cost;
    this.unlockedBundles.add(bundleId);
    this.equippedBundleId = bundleId;
    this.previewBundleId = null;
    this._save();
    return { ok: true, coinBank: this.coinBank };
  }

  /**
   * Equips an already-unlocked bundle.
   * @param {string} bundleId
   * @returns {boolean}
   */
  equipBundle(bundleId) {
    if (!this.unlockedBundles.has(bundleId) || !this.getBundle(bundleId)) {
      return false;
    }
    this.equippedBundleId = bundleId;
    this.previewBundleId = null;
    this._save();
    return true;
  }

  /**
   * Temporarily previews any bundle in the 3D showcase without unlocking it.
   * @param {string|null} bundleId
   */
  setPreviewBundle(bundleId) {
    this.previewBundleId = bundleId && this.getBundle(bundleId) ? bundleId : null;
  }

  /**
   * Saves the player's chosen runner character ID.
   * @param {string} characterId
   */
  setCharacter(characterId) {
    this.equippedCharacterId =
      typeof characterId === 'string' && characterId.length > 0 ? characterId : 'alok';
    this._save();
  }

  /**
   * Dynamically applies bundle outfit colors and accessory props onto a procedural 3D character rig.
   * @param {THREE.Object3D|null} model
   * @param {string} [bundleId]
   */
  applyBundleToModel(model, bundleId = this.getActiveBundle().id) {
    const parts = model?.userData?.cosmeticParts;
    const bundle = this.getBundle(bundleId) || COSTUME_BUNDLES[0];
    if (!parts) {
      return;
    }

    const sig = model?.userData?.signaturePalette;
    if (bundle.id === 'classic' && sig) {
      if (parts.primaryMat) {
        parts.primaryMat.color.setHex(sig.primary);
      }
      if (parts.secondaryMat) {
        parts.secondaryMat.color.setHex(sig.secondary);
      }
      if (parts.accentMat) {
        parts.accentMat.color.setHex(sig.accent);
        parts.accentMat.emissive.setHex(0x000000);
        parts.accentMat.emissiveIntensity = 0;
      }
    } else {
      if (parts.primaryMat) {
        parts.primaryMat.color.setHex(bundle.primaryColor);
      }
      if (parts.secondaryMat) {
        parts.secondaryMat.color.setHex(bundle.secondaryColor);
      }
      if (parts.accentMat) {
        parts.accentMat.color.setHex(bundle.accentColor);
        parts.accentMat.emissive.setHex(bundle.emissiveColor);
        parts.accentMat.emissiveIntensity = bundle.emissiveIntensity;
      }
    }

    if (parts.props) {
      if (parts.props.crown) {
        parts.props.crown.visible = bundle.prop === 'crown';
      }
      if (parts.props.visor) {
        parts.props.visor.visible = bundle.prop === 'visor';
      }
      if (parts.props.cape) {
        parts.props.cape.visible = bundle.prop === 'cape';
      }
    }
  }
}

export default CosmeticManager;
