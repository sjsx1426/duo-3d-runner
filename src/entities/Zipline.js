import * as THREE from 'three';

/**
 * Overhead Temple Run Zipline Rope spanning wide river/canyon gaps.
 * Players jump near the start anchor to grab the rope and glide smoothly across.
 */
export class Zipline {
  constructor() {
    this.active = false;
    this.length = 22;
    this.ropeHeight = 4.15;
    this.grabHeight = 2.55; // player root y when hanging on rope

    this.group = new THREE.Group();
    this.group.name = 'Zipline';
    this.group.visible = false;

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.38,
      metalness: 0.72,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.88,
      metalness: 0.05,
    });
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.78,
    });
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.42,
      metalness: 0.25,
    });

    const buildSteelPylon = () => {
      const pylon = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.45, 10), concreteMat);
      base.position.y = 0.22;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 4.4, 10), steelMat);
      mast.position.y = 2.35;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.16), steelMat);
      arm.position.set(-0.62, 4.25, 0);
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8), steelMat);
      brace.rotation.z = -0.82;
      brace.position.set(-0.55, 3.72, 0);
      const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), gripMat);
      sheave.rotation.z = Math.PI / 2;
      sheave.position.set(-1.25, 4.16, 0);
      pylon.add(base, mast, arm, brace, sheave);
      return pylon;
    };

    // Front & back steel gantry anchor pylons
    this.startPost = buildSteelPylon();
    this.endPost = buildSteelPylon();

    // Braided steel overhead zipline cable
    this.cable = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 10), ropeMat);
    this.cable.rotation.x = Math.PI / 2;

    // Detailed dual-sheave steel pulley carriage + ergonomic grip handlebar
    this.pulley = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.34), steelMat);
    const wheelF = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), gripMat);
    wheelF.rotation.z = Math.PI / 2;
    wheelF.position.set(0, 0.05, 0.11);
    const wheelB = wheelF.clone();
    wheelB.position.z = -0.11;
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6), steelMat);
    strap.position.y = -0.22;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.62, 10), gripMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.y = -0.36;
    this.pulley.add(housing, wheelF, wheelB, strap, handle);

    this.group.add(this.startPost, this.endPost, this.cable, this.pulley);
    this.group.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
      }
    });
  }

  getObject3D() {
    return this.group;
  }

  /**
   * Spawns a zipline centered at `(x, z)` spanning `length` meters along Z.
   * @param {number} x
   * @param {number} z
   * @param {number} [length=22]
   */
  spawn(x, z, length = 22) {
    this.length = length;
    this.active = true;
    this.group.position.set(x, 0, z);
    this.group.visible = true;

    const half = length * 0.5;
    this.startPost.position.set(1.25, 0, half);
    this.endPost.position.set(1.25, 0, -half);

    this.cable.scale.set(1, length, 1);
    this.cable.position.set(0, this.ropeHeight, 0);
    this.pulley.position.set(0, this.ropeHeight - 0.08, half - 0.6);
  }

  /**
   * Scrolls the zipline toward the player.
   * @param {number} dt
   * @param {number} speed
   */
  update(dt, speed) {
    if (!this.active) return;
    this.group.position.z += speed * dt;
  }

  /**
   * Returns world start & end Z boundaries (`startZ > endZ`).
   */
  getWorldSpan() {
    const cz = this.group.position.z;
    const half = this.length * 0.5;
    return {
      startZ: cz + half,
      endZ: cz - half,
    };
  }

  /**
   * Checks whether an airborne runner is in range to grab the rope near its start.
   * @param {object} player
   * @param {number} [bonusGrabRadius=0]
   * @returns {boolean}
   */
  canGrab(player, bonusGrabRadius = 0) {
    if (!this.active || player.isZiplining) {
      return false;
    }
    const { startZ, endZ } = this.getWorldSpan();
    const px = player.position.x;
    const py = player.position.y;
    const pz = player.position.z;

    const nearLane = Math.abs(px - this.group.position.x) <= 1.65 + bonusGrabRadius;
    const nearStart = pz <= startZ + 1.8 + bonusGrabRadius && pz >= endZ + 3.0;
    const isAirborne = !player.isGrounded || py >= 0.45;
    return nearLane && nearStart && isAirborne;
  }

  /**
   * Keeps the pulley aligned over the player while ziplining.
   * @param {number} playerZ
   */
  syncPulleyToWorldZ(playerZ) {
    const localZ = playerZ - this.group.position.z;
    const half = this.length * 0.5;
    this.pulley.position.z = Math.max(-half, Math.min(half, localZ));
  }

  reset() {
    this.active = false;
    this.group.visible = false;
    this.group.position.set(0, 0, -240);
  }
}

export default Zipline;
