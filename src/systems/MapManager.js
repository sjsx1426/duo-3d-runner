export const MAPS = [
  {
    id: 'midgard',
    name: 'Midgard • Fimbulwinter',
    subtitle: 'Frostbitten Nordic basalt, falling snow & Runic torchlight',
    tag: 'FIMBULWINTER',
    theme: 'midgardFimbulwinter',
    trackColor: 0x4b5563,
    trackRoughness: 0.42,
    trackMetalness: 0.24,
    curbColor: 0x1f2937,
    inlayColor: 0x38bdf8,
    inlayEmissive: 0x0284c7,
    flameColor: 0xfbbf24,
    waterColor: 0x0c4a6e,
    waterEmissive: 0x0369a1,
    foliageColor: 0x1e3a2f,
    accentFoliage: 0xdbeafe,
    cliffColor: 0x26323d,
    particleColor: 0xe0f2fe,
    useWetRoad: false,
    accentSwatch: ['#38bdf8', '#fbbf24', '#334155'],
  },
  {
    id: 'muspelheim',
    name: 'Muspelheim • Crucible',
    subtitle: 'Volcanic obsidian bridge suspended above molten magma',
    tag: 'SURTR EMBER',
    theme: 'muspelheimAsh',
    trackColor: 0x2d2424,
    trackRoughness: 0.65,
    trackMetalness: 0.22,
    curbColor: 0x180f0e,
    inlayColor: 0xf97316,
    inlayEmissive: 0xdc2626,
    flameColor: 0xfb923c,
    waterColor: 0xea580c,
    waterEmissive: 0xdc2626,
    foliageColor: 0x450a0a,
    accentFoliage: 0x991b1b,
    cliffColor: 0x24110f,
    particleColor: 0xfb923c,
    useWetRoad: false,
    accentSwatch: ['#ef4444', '#f97316', '#24110f'],
  },
  {
    id: 'alfheim',
    name: 'Alfheim • Light Sanctum',
    subtitle: 'Polished pale stone bridge bathed in Radiant Light Beams',
    tag: 'LIGHT OF ALFHEIM',
    theme: 'alfheimLight',
    trackColor: 0x94a3b8,
    trackRoughness: 0.22,
    trackMetalness: 0.42,
    curbColor: 0x334155,
    inlayColor: 0x67e8f9,
    inlayEmissive: 0x06b6d4,
    flameColor: 0x7dd3fc,
    waterColor: 0x0e7490,
    waterEmissive: 0x22d3ee,
    foliageColor: 0x0f766e,
    accentFoliage: 0xa5f3fc,
    cliffColor: 0x1e293b,
    particleColor: 0xbae6fd,
    useWetRoad: true,
    accentSwatch: ['#67e8f9', '#f8fafc', '#1e293b'],
  },
  {
    id: 'vanaheim',
    name: 'Vanaheim • Mystic Wilds',
    subtitle: 'Overgrown ancient monoliths, waterfalls & golden twilight',
    tag: 'FREYA WILDS',
    theme: 'vanaheimMystic',
    trackColor: 0x6f685a,
    trackRoughness: 0.82,
    trackMetalness: 0.08,
    curbColor: 0x3b352c,
    inlayColor: 0xf59e0b,
    inlayEmissive: 0xb45309,
    flameColor: 0xfacc15,
    waterColor: 0x0d9488,
    waterEmissive: 0x047857,
    foliageColor: 0x14532d,
    accentFoliage: 0x22c55e,
    cliffColor: 0x292524,
    particleColor: 0xfde68a,
    useWetRoad: false,
    accentSwatch: ['#22c55e', '#f59e0b', '#292524'],
  },
  {
    id: 'asgard',
    name: 'Asgard • Bifrost Bridge',
    subtitle: 'Iridescent wet obsidian & radiant Bifrost Runic rails',
    tag: 'ODIN REALM',
    theme: 'asgardBifrost',
    trackColor: 0x1e1b2e,
    trackRoughness: 0.14,
    trackMetalness: 0.62,
    curbColor: 0x0f0d1a,
    inlayColor: 0xfacc15,
    inlayEmissive: 0xa855f7,
    flameColor: 0xe879f9,
    waterColor: 0x1e1b4b,
    waterEmissive: 0x7e22ce,
    foliageColor: 0x312e81,
    accentFoliage: 0xc084fc,
    cliffColor: 0x110e1c,
    particleColor: 0xfef08a,
    useWetRoad: true,
    accentSwatch: ['#facc15', '#a855f7', '#1e1b2e'],
  },
];

/**
 * Manages the selectable Nine Realms (God of War Ragnarök style worlds) and persists preference.
 */
export class MapManager {
  /**
   * @param {object} [options]
   * @param {string} [options.storageKey='ragnarok-runner:realm']
   * @param {Storage|null} [options.storage]
   */
  constructor(options = {}) {
    const {
      storageKey = 'ragnarok-runner:realm',
      storage = typeof localStorage !== 'undefined' ? localStorage : null,
    } = options;

    this.storageKey = storageKey;
    this._storage = storage;
    this.selectedMapId = MAPS[0].id; // Default to Midgard • Fimbulwinter!
    this._load();
  }

  _load() {
    if (!this._storage || typeof this._storage.getItem !== 'function') {
      return;
    }
    try {
      const saved = this._storage.getItem(this.storageKey);
      if (saved && MAPS.some((m) => m.id === saved)) {
        this.selectedMapId = saved;
      }
    } catch {
      // Ignore storage error
    }
  }

  _save() {
    if (!this._storage || typeof this._storage.setItem !== 'function') {
      return;
    }
    try {
      this._storage.setItem(this.storageKey, this.selectedMapId);
    } catch {
      // Ignore storage error
    }
  }

  /**
   * @returns {object[]}
   */
  getAllMaps() {
    return MAPS;
  }

  /**
   * @param {string} [mapId=this.selectedMapId]
   * @returns {object}
   */
  getMapConfig(mapId = this.selectedMapId) {
    return MAPS.find((m) => m.id === mapId) || MAPS[0];
  }

  /**
   * Selects active Realm and saves preference.
   * @param {string} mapId
   * @returns {object}
   */
  selectMap(mapId) {
    const map = this.getMapConfig(mapId);
    this.selectedMapId = map.id;
    this._save();
    return map;
  }
}

export default MapManager;
