import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { disposeObject3DResources } from '../core/SceneManager.js';

export const ASSET_MODEL_PATHS = {
  godzilla: 'assets/models/godzilla.glb',
  lamborghini: 'assets/models/cars/lamborghini.glb',
  porsche: 'assets/models/cars/porsche.glb',
  jaguar: 'assets/models/cars/jaguar.glb',
  house1: 'assets/models/env/house1.glb',
  house2: 'assets/models/env/house2.glb',
  tree1: 'assets/models/env/tree1.glb',
  plant1: 'assets/models/env/plant1.glb',
  tree_forest: 'assets/models/tree_forest.glb',
  tree_snow: 'assets/models/tree_snow.glb',
  palm_desert: 'assets/models/palm_desert.glb',
  alok: 'assets/models/characters/alok.glb',
  chrono: 'assets/models/characters/chrono.glb',
  kelly: 'assets/models/characters/kelly.glb',
  hayato: 'assets/models/characters/hayato.glb',
  skyler: 'assets/models/characters/skyler.glb',
  k: 'assets/models/characters/k.glb',
  moco: 'assets/models/characters/moco.glb',
  caroline: 'assets/models/characters/caroline.glb',
  maxim: 'assets/models/characters/maxim.glb',
  kla: 'assets/models/characters/kla.glb',
  char1: 'assets/models/char1.glb',
  char2: 'assets/models/char2.glb',
};

function resolveAssetUrl(relativePath) {
  const clean = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}

function normalizeAndMatte(root, targetHeight = 2.0) {
  const wrapper = new THREE.Group();
  wrapper.name = root.name ? `Asset_${root.name}` : 'NormalizedAsset';
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  if (size.y > 0.001 && Number.isFinite(size.y)) {
    const scale = targetHeight / size.y;
    root.scale.multiplyScalar(scale);
    root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  }

  root.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  wrapper.add(root);
  return wrapper;
}

/**
 * Unified GLB Asset Loader for Kaiju, Biome Trees, and Characters placed in `public/assets/models/`,
 * falling back cleanly to matte procedural 3D meshes when GLBs are absent.
 */
export class AssetManager {
  constructor(options = {}) {
    this.paths = { ...ASSET_MODEL_PATHS, ...(options.paths || {}) };
    this.loader = options.loader || new GLTFLoader();
    this._cache = new Map();
    this._pending = new Map();
    this._disposed = false;
  }

  /**
   * Loads a `.glb` model from `public/assets/models/` or invokes `fallbackBuilder()`.
   * @param {string} assetId
   * @param {object} [options]
   * @param {number} [options.targetHeight=4.5]
   * @param {() => THREE.Object3D} [options.fallbackBuilder]
   * @returns {Promise<{ id: string, model: THREE.Object3D, animations: THREE.AnimationClip[], isFallback: boolean } | null>}
   */
  async loadModel(assetId, options = {}) {
    if (this._disposed) {
      return null;
    }

    const { targetHeight = 4.5, fallbackBuilder = null } = options;

    if (this._cache.has(assetId)) {
      const cached = this._cache.get(assetId);
      return {
        id: assetId,
        model: cloneSkeleton(cached.template),
        animations: cached.animations,
        isFallback: cached.isFallback,
      };
    }

    if (!this._pending.has(assetId)) {
      const promise = (async () => {
        const relPath = this.paths[assetId];
        if (relPath && typeof fetch === 'function') {
          const url = resolveAssetUrl(relPath);
          try {
            const head = await fetch(url, { method: 'HEAD' });
            const ct = head.headers?.get('content-type') || '';
            if (head.ok && !ct.includes('text/html')) {
              const gltf = await this.loader.loadAsync(url);
              return {
                id: assetId,
                template: normalizeAndMatte(gltf.scene, targetHeight),
                animations: gltf.animations || [],
                isFallback: false,
              };
            }
          } catch {
            // Fall through cleanly to procedural fallback
          }
        }

        const fb = typeof fallbackBuilder === 'function' ? fallbackBuilder() : new THREE.Group();
        return {
          id: assetId,
          template: fb,
          animations: [],
          isFallback: true,
        };
      })()
        .then((entry) => {
        if (this._disposed) {
          disposeObject3DResources(entry.template);
          return null;
        }
          this._cache.set(assetId, entry);
          return entry;
        })
        .finally(() => {
          this._pending.delete(assetId);
        });
      this._pending.set(assetId, promise);
    }

    const entry = await this._pending.get(assetId);
    if (!entry || this._disposed) {
      return null;
    }
    return {
      id: assetId,
      model: cloneSkeleton(entry.template),
      animations: entry.animations,
      isFallback: entry.isFallback,
    };
  }

  hasCached(assetId) {
    return this._cache.has(assetId);
  }

  dispose() {
    if (this._disposed) {
      return;
    }

    this._disposed = true;
    for (const { template } of this._cache.values()) {
      disposeObject3DResources(template);
    }
    this._cache.clear();
    this._pending.clear();
  }
}

export default AssetManager;
