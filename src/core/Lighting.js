import * as THREE from 'three';

/**
 * Biome lighting themes paired with SceneManager atmosphere presets.
 */
export const LIGHTING_THEMES = {
  biomeForest: {
    skyColor: 0xfdba74,
    groundColor: 0x3d1410,
    hemisphereIntensity: 1.02,
    keyColor: 0xffedd5,
    keyIntensity: 2.3,
    rimColor: 0xef4444,
    rimIntensity: 1.25,
  },
  biomeSnow: {
    skyColor: 0xcbd5e1,
    groundColor: 0x1e293b,
    hemisphereIntensity: 1.08,
    keyColor: 0xf8fafc,
    keyIntensity: 2.1,
    rimColor: 0x38bdf8,
    rimIntensity: 0.95,
  },
  biomeDesert: {
    skyColor: 0xfed7aa,
    groundColor: 0x5c1d0c,
    hemisphereIntensity: 1.0,
    keyColor: 0xffedd5,
    keyIntensity: 2.4,
    rimColor: 0xf97316,
    rimIntensity: 1.35,
  },
  biomeRiver: {
    skyColor: 0xfdba74,
    groundColor: 0x450a0a,
    hemisphereIntensity: 1.05,
    keyColor: 0xffe4b8,
    keyIntensity: 2.3,
    rimColor: 0xf59e0b,
    rimIntensity: 1.35,
  },
  midgardFimbulwinter: {
    skyColor: 0xcbe4f9,
    groundColor: 0x1e2c3a,
    hemisphereIntensity: 1.05,
    keyColor: 0xe0f2fe,
    keyIntensity: 2.05,
    rimColor: 0xf59e0b,
    rimIntensity: 1.45,
  },
  muspelheimAsh: {
    skyColor: 0xfdba74,
    groundColor: 0x3d0909,
    hemisphereIntensity: 0.95,
    keyColor: 0xfb923c,
    keyIntensity: 2.25,
    rimColor: 0xef4444,
    rimIntensity: 1.65,
  },
  alfheimLight: {
    skyColor: 0xe0f2fe,
    groundColor: 0x1e3a5f,
    hemisphereIntensity: 1.15,
    keyColor: 0xfef9c3,
    keyIntensity: 2.15,
    rimColor: 0x38bdf8,
    rimIntensity: 1.4,
  },
  vanaheimMystic: {
    skyColor: 0xfde68a,
    groundColor: 0x163826,
    hemisphereIntensity: 1.05,
    keyColor: 0xfef08a,
    keyIntensity: 2.2,
    rimColor: 0x34d399,
    rimIntensity: 1.3,
  },
  asgardBifrost: {
    skyColor: 0xe9d5ff,
    groundColor: 0x17122b,
    hemisphereIntensity: 1.0,
    keyColor: 0xfef3c7,
    keyIntensity: 2.1,
    rimColor: 0xa855f7,
    rimIntensity: 1.55,
  },
  palmHeat: {
    skyColor: 0x22d3ee,
    groundColor: 0x3b0764,
    hemisphereIntensity: 1.0,
    keyColor: 0xff9e7d,
    keyIntensity: 2.1,
    rimColor: 0xf43f5e,
    rimIntensity: 1.75,
  },
  cyberTokyo: {
    skyColor: 0x67e8f9,
    groundColor: 0x090d16,
    hemisphereIntensity: 0.95,
    keyColor: 0xe0f2fe,
    keyIntensity: 1.95,
    rimColor: 0xd946ef,
    rimIntensity: 1.65,
  },
  volcanoObsidian: {
    skyColor: 0xfdba74,
    groundColor: 0x450a0a,
    hemisphereIntensity: 0.95,
    keyColor: 0xfb923c,
    keyIntensity: 2.2,
    rimColor: 0xef4444,
    rimIntensity: 1.5,
  },
  arcticAurora: {
    skyColor: 0xa5f3fc,
    groundColor: 0x0f172a,
    hemisphereIntensity: 1.15,
    keyColor: 0xf0f9ff,
    keyIntensity: 2.15,
    rimColor: 0x34d399,
    rimIntensity: 1.3,
  },
  templeSunset: {
    skyColor: 0xffe4b8,
    groundColor: 0x3b4a26,
    hemisphereIntensity: 1.05,
    keyColor: 0xffdf9e,
    keyIntensity: 2.25,
    rimColor: 0xff8c42,
    rimIntensity: 0.95,
  },
  sunsetJungle: {
    skyColor: 0xffe4b8,
    groundColor: 0x3b4a26,
    hemisphereIntensity: 1.05,
    keyColor: 0xffdf9e,
    keyIntensity: 2.25,
    rimColor: 0xff8c42,
    rimIntensity: 0.95,
  },
  goldenDusk: {
    skyColor: 0xfde68a,
    groundColor: 0x451a03,
    hemisphereIntensity: 0.98,
    keyColor: 0xfbbf24,
    keyIntensity: 2.3,
    rimColor: 0xf97316,
    rimIntensity: 1.1,
  },
  twilightMystic: {
    skyColor: 0xd8b4fe,
    groundColor: 0x2e1065,
    hemisphereIntensity: 0.92,
    keyColor: 0xe9d5ff,
    keyIntensity: 1.95,
    rimColor: 0x38bdf8,
    rimIntensity: 1.25,
  },
  crimsonEmber: {
    skyColor: 0xfca5a5,
    groundColor: 0x450a0a,
    hemisphereIntensity: 0.95,
    keyColor: 0xfdba74,
    keyIntensity: 2.15,
    rimColor: 0xef4444,
    rimIntensity: 1.35,
  },
  neonTemple: {
    skyColor: 0x67e8f9,
    groundColor: 0x0f172a,
    hemisphereIntensity: 0.95,
    keyColor: 0xe0f2fe,
    keyIntensity: 2.0,
    rimColor: 0xf472b6,
    rimIntensity: 1.3,
  },
  neonNight: {
    skyColor: 0x9bc4ff,
    groundColor: 0x1b2238,
    hemisphereIntensity: 0.85,
    keyColor: 0xffffff,
    keyIntensity: 1.8,
    rimColor: 0x38bdf8,
    rimIntensity: 0.9,
  },
  sunsetCanyon: {
    skyColor: 0xffb38a,
    groundColor: 0x3b1d2e,
    hemisphereIntensity: 0.95,
    keyColor: 0xffd2a6,
    keyIntensity: 2.0,
    rimColor: 0xf472b6,
    rimIntensity: 1.0,
  },
  cyberArena: {
    skyColor: 0x67e8f9,
    groundColor: 0x0f172a,
    hemisphereIntensity: 0.9,
    keyColor: 0xe0f2fe,
    keyIntensity: 1.85,
    rimColor: 0x22d3ee,
    rimIntensity: 1.15,
  },
};

/**
 * Sets up hemisphere fill, shadow-casting key sunlight, and rim lighting for the 3D runner.
 */
export class Lighting {
  /**
   * @param {THREE.Scene} [scene]
   * @param {object} [options]
   * @param {string} [options.theme='neonNight']
   * @param {number} [options.skyColor]
   * @param {number} [options.groundColor]
   * @param {number} [options.hemisphereIntensity]
   * @param {number} [options.keyColor]
   * @param {number} [options.keyIntensity]
   * @param {number} [options.rimColor]
   * @param {number} [options.rimIntensity]
   * @param {number} [options.shadowMapSize=2048]
   */
  constructor(scene = null, options = {}) {
    const themeName = LIGHTING_THEMES[options.theme] ? options.theme : 'neonNight';
    const baseTheme = LIGHTING_THEMES[themeName];

    const {
      skyColor = baseTheme.skyColor,
      groundColor = baseTheme.groundColor,
      hemisphereIntensity = baseTheme.hemisphereIntensity,
      keyColor = baseTheme.keyColor,
      keyIntensity = baseTheme.keyIntensity,
      rimColor = baseTheme.rimColor,
      rimIntensity = baseTheme.rimIntensity,
      shadowMapSize = 1024,
    } = options;

    this._theme = themeName;
    this.group = new THREE.Group();
    this.group.name = 'LightingRig';

    this.hemisphereLight = new THREE.HemisphereLight(
      skyColor,
      groundColor,
      hemisphereIntensity,
    );

    this.keyLight = new THREE.DirectionalLight(keyColor, keyIntensity);
    this._keyOffset = new THREE.Vector3(14, 24, 12);
    this.keyLight.position.copy(this._keyOffset);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(shadowMapSize, shadowMapSize);
    this.keyLight.shadow.radius = 2.4;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 90;
    this.keyLight.shadow.camera.left = -22;
    this.keyLight.shadow.camera.right = 22;
    this.keyLight.shadow.camera.top = 22;
    this.keyLight.shadow.camera.bottom = -22;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.025;

    this.rimLight = new THREE.DirectionalLight(rimColor, rimIntensity);
    this._rimOffset = new THREE.Vector3(-12, 10, -18);
    this.rimLight.position.copy(this._rimOffset);

    this.group.add(
      this.hemisphereLight,
      this.keyLight,
      this.keyLight.target,
      this.rimLight,
      this.rimLight.target,
    );

    if (scene) {
      scene.add(this.group);
    }
  }

  /**
   * Moves the directional lights and shadow frustum with the runner's world position.
   * @param {THREE.Vector3|{x:number,y:number,z:number}} targetPosition
   */
  updateFollow(targetPosition) {
    if (!targetPosition) {
      return;
    }

    const { x = 0, y = 0, z = 0 } = targetPosition;
    this.keyLight.position.set(
      x + this._keyOffset.x,
      y + this._keyOffset.y,
      z + this._keyOffset.z,
    );
    this.keyLight.target.position.set(x, y, z);

    this.rimLight.position.set(
      x + this._rimOffset.x,
      y + this._rimOffset.y,
      z + this._rimOffset.z,
    );
    this.rimLight.target.position.set(x, y, z);
  }

  /**
   * Applies a named biome lighting theme ('neonNight', 'sunsetCanyon', 'cyberArena').
   * @param {string} themeName
   */
  setTheme(themeName) {
    const theme = LIGHTING_THEMES[themeName];
    if (!theme) {
      return;
    }

    this._theme = themeName;
    this.hemisphereLight.color.setHex(theme.skyColor);
    this.hemisphereLight.groundColor.setHex(theme.groundColor);
    this.keyLight.color.setHex(theme.keyColor);
    this.rimLight.color.setHex(theme.rimColor);
    this.setIntensities({
      hemisphere: theme.hemisphereIntensity,
      key: theme.keyIntensity,
      rim: theme.rimIntensity,
    });
  }

  /**
   * @returns {string}
   */
  getTheme() {
    return this._theme;
  }

  /**
   * Adjusts light intensities cleanly.
   * @param {{hemisphere?: number, key?: number, rim?: number}} intensities
   */
  setIntensities({ hemisphere, key, rim } = {}) {
    if (typeof hemisphere === 'number') {
      this.hemisphereLight.intensity = hemisphere;
    }
    if (typeof key === 'number') {
      this.keyLight.intensity = key;
    }
    if (typeof rim === 'number') {
      this.rimLight.intensity = rim;
    }
  }

  /**
   * @returns {THREE.Group}
   */
  getGroup() {
    return this.group;
  }

  /**
   * Detaches the lighting rig and disposes shadow maps if allocated.
   */
  dispose() {
    if (this.keyLight.shadow.map) {
      this.keyLight.shadow.map.dispose();
    }
    this.group.removeFromParent();
  }
}

export default Lighting;
