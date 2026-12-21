import * as THREE from 'three';

let sharedCoinAssets = null;

function getSharedCoinAssets() {
  if (sharedCoinAssets) return sharedCoinAssets;
  sharedCoinAssets = {
    rimMat: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
      metalness: 0.92,
      roughness: 0.16,
    }),
    coreMat: new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      metalness: 0.86,
      roughness: 0.22,
    }),
    rimGeo: new THREE.TorusGeometry(0.38, 0.065, 8, 18),
    faceGeo: new THREE.CylinderGeometry(0.35, 0.35, 0.08, 16),
    crownGeo: new THREE.OctahedronGeometry(0.16, 0),
  };
  return sharedCoinAssets;
}

/**
 * Spinning 3D Gold Coin collectible with bobbing animation and pickup pop effect.
 */
export class Collectible {
  /**
   * @param {object} [options]
   * @param {number} [options.value=25]
   */
  constructor(options = {}) {
    const { value = 25 } = options;

    this.value = value;
    this.active = false;
    this.collecting = false;
    this._collectTimer = 0;
    this._baseY = 0.85;
    this._phase = Math.random() * Math.PI * 2;

    this.group = new THREE.Group();
    this.group.name = 'GoldCoin';
    this.group.visible = false;

    const { rimMat, coreMat, rimGeo, faceGeo, crownGeo } = getSharedCoinAssets();

    const outerRim = new THREE.Mesh(rimGeo, rimMat);
    const coinFace = new THREE.Mesh(faceGeo, coreMat);
    coinFace.rotation.x = Math.PI / 2;

    const crownV = new THREE.Mesh(crownGeo, rimMat);
    crownV.scale.set(0.95, 1.2, 0.55);

    this.visual = new THREE.Group();
    this.visual.add(outerRim, coinFace, crownV);
    this.group.add(this.visual);
  }

  /**
   * @returns {THREE.Group}
   */
  getObject3D() {
    return this.group;
  }

  /**
   * Spawns the coin at world (x, y, z).
   * @param {number} x
   * @param {number} y
   * @param {number} z
   */
  spawn(x, y, z) {
    this._baseY = y;
    this._phase = Math.abs(z) * 0.25;
    this.active = true;
    this.collecting = false;
    this._collectTimer = 0;
    this.visual.scale.setScalar(1);
    this.visual.position.y = 0;
    this.group.position.set(x, y, z);
    this.group.visible = true;
  }

  /**
   * Attracts the coin smoothly toward a runner position (for Coin Magnet power-up).
   * @param {{x:number,y:number,z:number}} targetPos
   * @param {number} dt
   * @param {number} [pullSpeed=26]
   */
  pullToward(targetPos, dt, pullSpeed = 26) {
    if (!this.active || this.collecting) {
      return;
    }
    const dx = targetPos.x - this.group.position.x;
    const dy = (targetPos.y + 0.9) - this.group.position.y;
    const dz = targetPos.z - this.group.position.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > 0.001) {
      const step = Math.min(dist, pullSpeed * dt);
      this.group.position.x += (dx / dist) * step;
      this.group.position.y += (dy / dist) * step;
      this.group.position.z += (dz / dist) * step;
    }
  }

  /**
   * Triggers a quick upward sparkle-pop animation when picked up.
   */
  collect() {
    if (!this.active || this.collecting) {
      return;
    }
    this.collecting = true;
    this._collectTimer = 0.22;
  }

  /**
   * Scrolls, spins, and animates pickup pop.
   * @param {number} dt
   * @param {number} speed
   * @param {number} elapsed
   */
  update(dt, speed, elapsed = 0) {
    if (!this.active) {
      return;
    }

    if (this.collecting) {
      this._collectTimer -= dt;
      this.visual.position.y += dt * 4.5;
      this.visual.rotation.y += dt * 16;
      const s = Math.max(0.01, this._collectTimer / 0.22) * 1.45;
      this.visual.scale.setScalar(s);
      if (this._collectTimer <= 0) {
        this.reset();
      }
      return;
    }

    this.group.position.z += speed * dt;
    this.visual.rotation.y += dt * 3.8;
    this.visual.position.y = Math.sin(elapsed * 4.5 + this._phase) * 0.14;
  }

  /**
   * @returns {{minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number}}
   */
  getBounds() {
    const { x, y, z } = this.group.position;
    return {
      minX: x - 0.55,
      maxX: x + 0.55,
      minY: y - 0.55,
      maxY: y + 0.55,
      minZ: z - 0.55,
      maxZ: z + 0.55,
    };
  }

  /**
   * Deactivates the coin for pool reuse.
   */
  reset() {
    this.active = false;
    this.collecting = false;
    this._collectTimer = 0;
    this.group.visible = false;
    this.visual.scale.setScalar(1);
    this.visual.position.y = 0;
    this.group.position.set(0, 0, -200);
  }
}

export default Collectible;
