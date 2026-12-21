import * as THREE from 'three';

export const POWERUP_TYPES = {
  LIGHTNING: 'lightning', // Mega Speed Boost (5s)
  MAGNET: 'magnet', // Coin Magnet (8s)
  SHIELD: 'shield', // Energy Shield (12s / 1 hit)
  BOOST_PAD: 'boost_pad', // Track Speed Jump Pad
  HOVERBOARD: 'hoverboard', // Glowing Hoverboard / Skates (15s + crash protection)
  JETPACK: 'jetpack', // Twin-thruster Jetpack Sky Coin Run (8s)
  SUPER_SNEAKERS: 'super_sneakers', // Super Sneakers High Jump Boots (10s)
};

let sharedPowerUpMats = null;

function getSharedPowerUpMats() {
  if (sharedPowerUpMats) return sharedPowerUpMats;
  sharedPowerUpMats = {
    padBase: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.7 }),
    padRamp: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.35 }),
    padGlow: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
    bottle: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.18,
    }),
    brass: new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.22 }),
    magnetRed: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      metalness: 0.65,
      roughness: 0.28,
    }),
    silverMetal: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }),
    boardDeck: new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.16 }),
    neonCyan: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.1,
    }),
    jetPack: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.25,
    }),
    jetFlame: new THREE.MeshBasicMaterial({ color: 0xfde047 }),
    bootBlue: new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.5,
      metalness: 0.35,
      roughness: 0.35,
    }),
    bootSole: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    }),
    shieldFace: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x047857,
      emissiveIntensity: 0.4,
      metalness: 0.65,
      roughness: 0.32,
    }),
    haloCyan: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    haloRed: new THREE.MeshBasicMaterial({ color: 0xfca5a5 }),
    haloGold: new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    haloBlue: new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
    haloGreen: new THREE.MeshBasicMaterial({ color: 0x34d399 }),
  };
  return sharedPowerUpMats;
}

/**
 * Floating 3D Power-Up collectibles and Speed Boost Jump Pads.
 */
export class PowerUp {
  /**
   * @param {string} [type=POWERUP_TYPES.LIGHTNING]
   */
  constructor(type = POWERUP_TYPES.LIGHTNING) {
    this.type = Object.values(POWERUP_TYPES).includes(type) ? type : POWERUP_TYPES.LIGHTNING;
    this.active = false;
    this.group = new THREE.Group();
    this.group.name = `PowerUp_${this.type}`;
    this.group.visible = false;

    this.visual = new THREE.Group();
    this.group.add(this.visual);
    this._buildMesh();
  }

  /**
   * @private
   */
  _buildMesh() {
    const m = getSharedPowerUpMats();
    if (this.type === POWERUP_TYPES.BOOST_PAD) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 2.45), m.padBase);
      base.position.y = 0.06;

      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 2.2), m.padRamp);
      ramp.rotation.x = -0.06;
      ramp.position.y = 0.14;

      for (const offsetZ of [-0.55, 0.1, 0.75]) {
        const chevronL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.16), m.padGlow);
        chevronL.position.set(-0.28, 0.19, offsetZ);
        chevronL.rotation.y = 0.42;
        const chevronR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.16), m.padGlow);
        chevronR.position.set(0.28, 0.19, offsetZ);
        chevronR.rotation.y = -0.42;
        this.visual.add(chevronL, chevronR);
      }
      this.visual.add(base, ramp);
      return;
    }

    if (this.type === POWERUP_TYPES.LIGHTNING) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12), m.bottle);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), m.bottle);
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 8), m.brass);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 8, 20), m.haloCyan);
      halo.rotation.x = Math.PI / 3;
      tank.rotation.z = 0.24;
      dome.position.set(-0.07, 0.3, 0);
      valve.position.set(-0.13, 0.54, 0);
      this.visual.add(tank, dome, valve, halo);
      return;
    }

    if (this.type === POWERUP_TYPES.MAGNET) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 16, Math.PI), m.magnetRed);
      arch.rotation.z = Math.PI;
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.22, 8), m.silverMetal);
        leg.position.set(side * 0.28, 0.11, 0);
        this.visual.add(leg);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 8, 20), m.haloRed);
      halo.rotation.x = Math.PI / 3;
      this.visual.add(arch, halo);
      return;
    }

    if (this.type === POWERUP_TYPES.HOVERBOARD) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 1.28), m.boardDeck);
      deck.rotation.set(0.2, 0.4, 0.18);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 1.32), m.neonCyan);
      rail.rotation.copy(deck.rotation);
      rail.position.y = -0.02;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.032, 8, 20), m.haloCyan);
      halo.rotation.x = Math.PI / 3;
      this.visual.add(deck, rail, halo);
      return;
    }

    if (this.type === POWERUP_TYPES.JETPACK) {
      for (const side of [-1, 1]) {
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.66, 10), m.jetPack);
        tank.position.set(side * 0.17, 0.06, 0);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.14, 8), m.silverMetal);
        nozzle.position.set(side * 0.17, -0.32, 0);
        const jet = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), m.jetFlame);
        jet.rotation.x = Math.PI;
        jet.position.set(side * 0.17, -0.5, 0);
        this.visual.add(tank, nozzle, jet);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.14), m.silverMetal);
      bridge.position.set(0, 0.08, 0.05);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.032, 8, 20), m.haloGold);
      halo.rotation.x = Math.PI / 3;
      this.visual.add(bridge, halo);
      return;
    }

    if (this.type === POWERUP_TYPES.SUPER_SNEAKERS) {
      for (const side of [-1, 1]) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.28, 8), m.bootBlue);
        upper.position.set(side * 0.16, 0.06, 0);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.42), m.bootSole);
        sole.position.set(side * 0.16, -0.1, -0.07);
        this.visual.add(upper, sole);
      }
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 8, 20), m.haloBlue);
      halo.rotation.x = Math.PI / 3;
      this.visual.add(halo);
      return;
    }

    // SHIELD: Sculpted metallic tactical armor emblem
    const shieldPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 0.1, 6), m.shieldFace);
    shieldPlate.rotation.x = Math.PI / 2;
    const shieldBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), m.brass);
    shieldBoss.rotation.x = Math.PI / 2;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 8, 20), m.haloGreen);
    halo.rotation.x = Math.PI / 3;
    this.visual.add(shieldPlate, shieldBoss, halo);
  }

  /**
   * @returns {THREE.Group}
   */
  getObject3D() {
    return this.group;
  }

  /**
   * @param {number} x
   * @param {number} z
   */
  spawn(x, z) {
    this.active = true;
    const y = this.type === POWERUP_TYPES.BOOST_PAD ? 0 : 1.05;
    this.group.position.set(x, y, z);
    this.group.visible = true;
  }

  /**
   * @param {number} dt
   * @param {number} speed
   * @param {number} elapsed
   */
  update(dt, speed, elapsed = 0) {
    if (!this.active) {
      return;
    }
    this.group.position.z += speed * dt;
    if (this.type !== POWERUP_TYPES.BOOST_PAD) {
      this.visual.rotation.y += dt * 3.0;
      this.visual.position.y = Math.sin(elapsed * 4) * 0.16;
    }
  }

  /**
   * @returns {{minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number}}
   */
  getBounds() {
    const { x, y, z } = this.group.position;
    if (this.type === POWERUP_TYPES.BOOST_PAD) {
      return {
        minX: x - 1.0,
        maxX: x + 1.0,
        minY: 0,
        maxY: 0.45,
        minZ: z - 1.1,
        maxZ: z + 1.1,
      };
    }
    return {
      minX: x - 0.65,
      maxX: x + 0.65,
      minY: y - 0.65,
      maxY: y + 0.65,
      minZ: z - 0.65,
      maxZ: z + 0.65,
    };
  }

  reset() {
    this.active = false;
    this.group.visible = false;
    this.group.position.set(0, 0, -200);
  }
}

export default PowerUp;
