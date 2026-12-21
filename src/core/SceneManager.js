import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'alphaMap',
];

/**
 * Recursively disposes geometries, materials, and textures owned by an Object3D subtree.
 * @param {THREE.Object3D} root
 * @returns {{ geometries: number, materials: number, textures: number }}
 */
export function disposeObject3DResources(root) {
  const counts = { geometries: 0, materials: 0, textures: 0 };
  if (!root || typeof root.traverse !== 'function') {
    return counts;
  }

  const disposedMaterials = new Set();
  const disposedTextures = new Set();

  root.traverse((child) => {
    if (child.geometry && typeof child.geometry.dispose === 'function') {
      child.geometry.dispose();
      counts.geometries += 1;
    }

    const materials = Array.isArray(child.material)
      ? child.material
      : child.material
        ? [child.material]
        : [];

    for (const mat of materials) {
      if (!mat || disposedMaterials.has(mat)) {
        continue;
      }
      disposedMaterials.add(mat);

      for (const key of TEXTURE_KEYS) {
        const tex = mat[key];
        if (tex && !disposedTextures.has(tex) && typeof tex.dispose === 'function') {
          disposedTextures.add(tex);
          tex.dispose();
          counts.textures += 1;
        }
      }

      if (typeof mat.dispose === 'function') {
        mat.dispose();
        counts.materials += 1;
      }
    }
  });

  return counts;
}

/**
 * Renderer quality presets for Low/Medium/High performance tiers.
 */
export const QUALITY_TIERS = {
  low: {
    maxPixelRatio: 1,
    shadowsEnabled: false,
    shadowType: THREE.BasicShadowMap,
    toneMappingExposure: 1.0,
  },
  medium: {
    maxPixelRatio: 1.25,
    shadowsEnabled: true,
    shadowType: THREE.PCFShadowMap,
    toneMappingExposure: 1.05,
  },
  high: {
    maxPixelRatio: 1.5,
    shadowsEnabled: true,
    shadowType: THREE.PCFShadowMap,
    toneMappingExposure: 1.06,
  },
};

/**
 * Atmosphere presets combining sky gradient colors and distance fog parameters.
 */
export const SCENE_PRESETS = {
  biomeForest: {
    topColor: 0x160910,
    bottomColor: 0xea580c,
    fogColor: 0x7c2d12,
    fogNear: 58,
    fogFar: 185,
  },
  biomeSnow: {
    topColor: 0x0f172a,
    bottomColor: 0x94a3b8,
    fogColor: 0x64748b,
    fogNear: 54,
    fogFar: 178,
  },
  biomeDesert: {
    topColor: 0x260808,
    bottomColor: 0xf97316,
    fogColor: 0x9a3412,
    fogNear: 56,
    fogFar: 182,
  },
  biomeRiver: {
    topColor: 0x140505,
    bottomColor: 0xfb923c,
    fogColor: 0x7c2d12,
    fogNear: 58,
    fogFar: 188,
  },
  midgardFimbulwinter: {
    topColor: 0x0b1628,
    bottomColor: 0x6f93ad,
    fogColor: 0x385166,
    fogNear: 26,
    fogFar: 118,
  },
  muspelheimAsh: {
    topColor: 0x170606,
    bottomColor: 0xea580c,
    fogColor: 0x5c1410,
    fogNear: 24,
    fogFar: 112,
  },
  alfheimLight: {
    topColor: 0x16223f,
    bottomColor: 0x67e8f9,
    fogColor: 0x264b6e,
    fogNear: 28,
    fogFar: 124,
  },
  vanaheimMystic: {
    topColor: 0x0b2217,
    bottomColor: 0xd97706,
    fogColor: 0x1c4532,
    fogNear: 28,
    fogFar: 120,
  },
  asgardBifrost: {
    topColor: 0x090b16,
    bottomColor: 0x9333ea,
    fogColor: 0x2e1065,
    fogNear: 26,
    fogFar: 118,
  },
  palmHeat: {
    topColor: 0x0b0624,
    bottomColor: 0xf43f5e,
    fogColor: 0x3b0764,
    fogNear: 28,
    fogFar: 122,
  },
  cyberTokyo: {
    topColor: 0x030712,
    bottomColor: 0x06b6d4,
    fogColor: 0x0f172a,
    fogNear: 26,
    fogFar: 118,
  },
  volcanoObsidian: {
    topColor: 0x1c0505,
    bottomColor: 0xf97316,
    fogColor: 0x450a0a,
    fogNear: 28,
    fogFar: 115,
  },
  arcticAurora: {
    topColor: 0x022c22,
    bottomColor: 0x38bdf8,
    fogColor: 0x0c4a6e,
    fogNear: 30,
    fogFar: 128,
  },
  templeSunset: {
    topColor: 0x26547c,
    bottomColor: 0xffb26b,
    fogColor: 0xe69f66,
    fogNear: 34,
    fogFar: 130,
  },
  sunsetJungle: {
    topColor: 0x26547c,
    bottomColor: 0xffb26b,
    fogColor: 0xe69f66,
    fogNear: 34,
    fogFar: 130,
  },
  goldenDusk: {
    topColor: 0x432359,
    bottomColor: 0xf59e0b,
    fogColor: 0xd97706,
    fogNear: 32,
    fogFar: 125,
  },
  twilightMystic: {
    topColor: 0x1e1b4b,
    bottomColor: 0x7e22ce,
    fogColor: 0x4c1d95,
    fogNear: 28,
    fogFar: 118,
  },
  crimsonEmber: {
    topColor: 0x280909,
    bottomColor: 0xef4444,
    fogColor: 0x7f1d1d,
    fogNear: 28,
    fogFar: 115,
  },
  neonTemple: {
    topColor: 0x041b2d,
    bottomColor: 0x06b6d4,
    fogColor: 0x0f172a,
    fogNear: 30,
    fogFar: 122,
  },
  neonNight: {
    topColor: 0x050816,
    bottomColor: 0x16224a,
    fogColor: 0x0b1020,
    fogNear: 25,
    fogFar: 110,
  },
  sunsetCanyon: {
    topColor: 0x1f1135,
    bottomColor: 0xe96443,
    fogColor: 0x5c2745,
    fogNear: 28,
    fogFar: 120,
  },
  cyberArena: {
    topColor: 0x041b2d,
    bottomColor: 0x0e7490,
    fogColor: 0x082f49,
    fogNear: 30,
    fogFar: 125,
  },
};

/**
 * Creates a lightweight sky dome mesh with a vertical gradient shader.
 * @param {number} topColor
 * @param {number} bottomColor
 * @returns {THREE.Mesh}
 */
function createSkyDome(topColor, bottomColor) {
  const geometry = new THREE.SphereGeometry(200, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(topColor) },
      uBottomColor: { value: new THREE.Color(bottomColor) },
      uSunDir: { value: new THREE.Vector3(0.42, 0.36, -0.83).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPosition;
      void main() {
        vec3 dir = normalize(vWorldPosition);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 sky = mix(uBottomColor, uTopColor, smoothstep(0.45, 0.92, h));
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        sky += vec3(1.0, 0.78, 0.45) * pow(sunAmt, 14.0) * 0.36;
        sky += vec3(1.0, 0.94, 0.78) * pow(sunAmt, 180.0) * 0.85;
        float cloud = smoothstep(0.05, 0.55, dir.y) * smoothstep(0.65, 0.15, dir.y);
        float wisps = sin(dir.x * 9.0 + dir.z * 5.0) * cos(dir.z * 11.0 - dir.x * 4.0);
        sky = mix(sky, vec3(1.0, 0.96, 0.92), clamp(cloud * (wisps * 0.5 + 0.25) * 0.24, 0.0, 0.24));
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'SkyDome';
  mesh.renderOrder = -1;
  return mesh;
}

/**
 * Manages the Three.js Scene, WebGLRenderer, fog/background, and viewport resizing.
 */
export class SceneManager {
  /**
   * @param {object} [options]
   * @param {HTMLCanvasElement} [options.canvas]
   * @param {HTMLElement} [options.container]
   * @param {boolean} [options.antialias=true]
   * @param {number} [options.backgroundColor=0x0b1020]
   * @param {number} [options.fogColor=0x0b1020]
   * @param {number} [options.fogNear=25]
   * @param {number} [options.fogFar=110]
   * @param {number} [options.maxPixelRatio=2]
   * @param {(width: number, height: number) => void} [options.onResize]
   * @param {string} [options.preset='neonNight']
   * @param {string} [options.quality='high']
   */
  constructor(options = {}) {
    const {
      canvas = null,
      container = null,
      antialias = true,
      backgroundColor = 0x0b1020,
      fogColor = 0x0b1020,
      fogNear = 25,
      fogFar = 110,
      maxPixelRatio = 2,
      onResize = null,
      preset = 'neonNight',
      quality = 'high',
    } = options;

    this.maxPixelRatio = maxPixelRatio;
    this.onResizeCallback = onResize;
    this._qualityTier = QUALITY_TIERS[quality] ? quality : 'high';
    this._mountedInContainer = false;
    this._disposed = false;

    const initialPreset = SCENE_PRESETS[preset] || SCENE_PRESETS.neonNight;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(backgroundColor);
    this.scene.fog = new THREE.Fog(fogColor, fogNear, fogFar);

    this.skyDome = createSkyDome(initialPreset.topColor, initialPreset.bottomColor);
    this.scene.add(this.skyDome);

    this._atmosphereTarget = {
      topColor: new THREE.Color(initialPreset.topColor),
      bottomColor: new THREE.Color(initialPreset.bottomColor),
      fogColor: new THREE.Color(fogColor),
      fogNear,
      fogFar,
    };
    this._atmosphereTransitionSpeed = 0;

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas || undefined,
      antialias,
      powerPreference: 'high-performance',
    });

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this._envTarget = null;
    try {
      if (this.renderer.getContext()) {
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const roomEnv = new RoomEnvironment();
        this._envTarget = pmrem.fromScene(roomEnv, 0.04);
        this.scene.environment = this._envTarget.texture;
        this.scene.environmentIntensity = 0.88;
        roomEnv.dispose();
        pmrem.dispose();
      }
    } catch {
      // Headless / WebGL-less test environments continue cleanly without PMREM.
    }

    this.setQualityTier(this._qualityTier);

    if (!canvas && container && this.renderer.domElement) {
      container.appendChild(this.renderer.domElement);
      this._mountedInContainer = true;
    }

    this._handleWindowResize = () => {
      this.resize();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this._handleWindowResize);
      this.resize(window.innerWidth, window.innerHeight);
    }
  }

  /**
   * Updates renderer dimensions and pixel ratio, then notifies any resize listener.
   * @param {number} [width]
   * @param {number} [height]
   */
  resize(width, height) {
    if (this._disposed) {
      return;
    }

    const targetWidth =
      typeof width === 'number'
        ? width
        : typeof window !== 'undefined'
          ? window.innerWidth
          : 1280;
    const targetHeight =
      typeof height === 'number'
        ? height
        : typeof window !== 'undefined'
          ? window.innerHeight
          : 720;

    const safeWidth = Math.max(1, targetWidth);
    const safeHeight = Math.max(1, targetHeight);
    const pixelRatio =
      typeof window !== 'undefined'
        ? Math.min(window.devicePixelRatio || 1, this.maxPixelRatio)
        : 1;

    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(safeWidth, safeHeight, false);

    if (typeof this.onResizeCallback === 'function') {
      this.onResizeCallback(safeWidth, safeHeight);
    }
  }

  /**
   * Registers a callback invoked whenever the viewport resizes.
   * @param {(width: number, height: number) => void} callback
   */
  setResizeCallback(callback) {
    this.onResizeCallback = callback;
  }

  /**
   * Applies a performance quality tier ('low', 'medium', 'high') for shadows, pixel ratio, and exposure.
   * @param {string} tierName
   */
  setQualityTier(tierName) {
    const tier = QUALITY_TIERS[tierName];
    if (!tier || this._disposed) {
      return;
    }

    this._qualityTier = tierName;
    this.maxPixelRatio = tier.maxPixelRatio;
    this.renderer.shadowMap.enabled = tier.shadowsEnabled;
    this.renderer.shadowMap.type = tier.shadowType;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMappingExposure = tier.toneMappingExposure;

    if (typeof window !== 'undefined') {
      this.resize(window.innerWidth, window.innerHeight);
    }
  }

  /**
   * @returns {string} Active quality tier name
   */
  getQualityTier() {
    return this._qualityTier;
  }

  /**
   * Updates ACESFilmic tone mapping exposure directly.
   * @param {number} exposure
   */
  setToneMappingExposure(exposure) {
    if (this._disposed || typeof exposure !== 'number') {
      return;
    }
    this.renderer.toneMappingExposure = Math.max(0.2, Math.min(2.5, exposure));
  }

  /**
   * Adds one or more Object3D instances to the scene.
   * @param {...THREE.Object3D} objects
   */
  add(...objects) {
    this.scene.add(...objects);
  }

  /**
   * Removes one or more Object3D instances from the scene.
   * @param {...THREE.Object3D} objects
   */
  remove(...objects) {
    this.scene.remove(...objects);
  }

  /**
   * Applies a named sky/fog atmosphere preset, immediately or over transitionDuration seconds.
   * @param {string} presetName
   * @param {number} [transitionDuration=0]
   */
  setAtmospherePreset(presetName, transitionDuration = 0) {
    const preset = SCENE_PRESETS[presetName];
    if (!preset) {
      return;
    }
    this.setAtmosphere(preset, transitionDuration);
  }

  /**
   * Configures sky gradient and distance fog parameters.
   * @param {object} config
   * @param {number} [config.topColor]
   * @param {number} [config.bottomColor]
   * @param {number} [config.fogColor]
   * @param {number} [config.fogNear]
   * @param {number} [config.fogFar]
   * @param {number} [transitionDuration=0]
   */
  setAtmosphere(config = {}, transitionDuration = 0) {
    const { topColor, bottomColor, fogColor, fogNear, fogFar } = config;

    if (topColor !== undefined) {
      this._atmosphereTarget.topColor.set(topColor);
    }
    if (bottomColor !== undefined) {
      this._atmosphereTarget.bottomColor.set(bottomColor);
    }
    if (fogColor !== undefined) {
      this._atmosphereTarget.fogColor.set(fogColor);
    }
    if (typeof fogNear === 'number') {
      this._atmosphereTarget.fogNear = fogNear;
    }
    if (typeof fogFar === 'number') {
      this._atmosphereTarget.fogFar = fogFar;
    }

    if (transitionDuration <= 0) {
      this._atmosphereTransitionSpeed = 0;
      this.skyDome.material.uniforms.uTopColor.value.copy(this._atmosphereTarget.topColor);
      this.skyDome.material.uniforms.uBottomColor.value.copy(this._atmosphereTarget.bottomColor);
      if (this.scene.background instanceof THREE.Color) {
        this.scene.background.copy(this._atmosphereTarget.fogColor);
      }
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.copy(this._atmosphereTarget.fogColor);
        this.scene.fog.near = this._atmosphereTarget.fogNear;
        this.scene.fog.far = this._atmosphereTarget.fogFar;
      }
      return;
    }

    this._atmosphereTransitionSpeed = 1 / transitionDuration;
  }

  /**
   * Smoothly advances any active sky/fog atmosphere transition.
   * @param {number} dt Delta time in seconds
   */
  updateAtmosphere(dt) {
    if (this._atmosphereTransitionSpeed <= 0) {
      return;
    }
    const alpha = Math.min(1, Math.max(0, dt || 0) * this._atmosphereTransitionSpeed * 3);
    const { uTopColor, uBottomColor } = this.skyDome.material.uniforms;

    uTopColor.value.lerp(this._atmosphereTarget.topColor, alpha);
    uBottomColor.value.lerp(this._atmosphereTarget.bottomColor, alpha);

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this._atmosphereTarget.fogColor, alpha);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.color.lerp(this._atmosphereTarget.fogColor, alpha);
      this.scene.fog.near += (this._atmosphereTarget.fogNear - this.scene.fog.near) * alpha;
      this.scene.fog.far += (this._atmosphereTarget.fogFar - this.scene.fog.far) * alpha;
    }
  }

  /**
   * Renders the scene from the provided camera.
   * @param {THREE.Camera} camera
   */
  render(camera) {
    if (this._disposed || !camera) {
      return;
    }
    if (this.skyDome) {
      this.skyDome.position.copy(camera.position);
    }
    this.renderer.render(this.scene, camera);
  }

  /**
   * Pre-compiles ALL WebGL shader programs (including hidden biome props, cars,
   * power-ups, hoverboard, jetpack, and trails) upfront to eliminate mid-run hitches.
   * @param {THREE.Camera} camera
   */
  compileScene(camera) {
    if (this._disposed || !camera || typeof this.renderer.compile !== 'function') {
      return;
    }
    const hiddenNodes = [];
    try {
      this.scene.traverse((obj) => {
        if (!obj.visible) {
          hiddenNodes.push(obj);
          obj.visible = true;
        }
      });
      this.renderer.compile(this.scene, camera);
    } catch {
      // Ignore in headless test environments
    } finally {
      for (let i = 0; i < hiddenNodes.length; i += 1) {
        hiddenNodes[i].visible = false;
      }
    }
  }

  /**
   * @returns {THREE.Scene}
   */
  getScene() {
    return this.scene;
  }

  /**
   * @returns {THREE.WebGLRenderer}
   */
  getRenderer() {
    return this.renderer;
  }

  /**
   * Cleans up event listeners, scene geometries/materials/textures, and WebGL resources.
   */
  dispose() {
    if (this._disposed) {
      return;
    }
    this._disposed = true;
    this.onResizeCallback = null;

    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this._handleWindowResize);
    }

    disposeObject3DResources(this.scene);
    this.scene.clear();

    if (this._mountedInContainer && this.renderer.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }

    if (this._envTarget) {
      this._envTarget.dispose();
      this._envTarget = null;
    }

    this.renderer.renderLists?.dispose();
    this.renderer.dispose();
  }
}

export default SceneManager;
