import * as THREE from 'three';

/**
 * Medium-scale Godzilla Kaiju chaser with realistic Temple Run pacing:
 * chases for the first 100m, retreats out of sight, surges back for ~70m on a stumble,
 * and triggers Game Over if the player stumbles again while Godzilla is active.
 */
export class ChaserBeast {
  /**
   * @param {object} [options]
   * @param {number} [options.normalGap=7.2]
   * @param {number} [options.surgeGap=4.4]
   */
  constructor(options = {}) {
    const { normalGap = 7.2, surgeGap = 4.4 } = options;

    this.normalGap = normalGap;
    this.surgeGap = surgeGap;
    this.currentGap = 5.4;
    this._currentGap = 5.4;
    this.targetGap = 5.4;
    this._animTime = 0;
    this._pouncing = false;

    this.activeUntilDistance = 100;
    this.isChasing = false;
    this.isRetreating = false;
    this._retreatGap = 19;

    this.group = new THREE.Group();
    this.group.name = 'ChaserBeast';
    this.group.position.set(0, 0, this.currentGap);

    this._customModel = null;
    this._buildMesh();
  }

  _buildMesh() {
    const scaleMat = new THREE.MeshStandardMaterial({
      color: 0x2a3236,
      roughness: 0.88,
      metalness: 0.06,
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: 0x434d47,
      roughness: 0.9,
      metalness: 0.04,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xdc2626,
      emissiveIntensity: 0.95,
      roughness: 0.35,
    });
    this._spineMat = spineMat;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff6b35 });
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

    this.bodyPivot = new THREE.Group();
    // Medium proportional Kaiju scale so runner remains the clear visual hero
    this.bodyPivot.scale.setScalar(0.92);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.54, 0.88, 6, 12), scaleMat);
    torso.position.set(0, 1.34, 0.05);
    torso.rotation.x = 0.28;
    torso.scale.set(1.08, 1.0, 0.95);

    const chestArmor = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 0.62, 6, 10), bellyMat);
    chestArmor.position.set(0, 1.28, -0.14);
    chestArmor.rotation.x = 0.25;

    for (let s = 0; s < 6; s += 1) {
      const size = s === 2 || s === 3 ? 1.12 : 0.76;
      const spine = new THREE.Mesh(
        new THREE.ConeGeometry(0.1 * size, 0.4 * size, 5),
        spineMat,
      );
      spine.rotation.x = 0.65;
      spine.position.set(0, 1.98 - s * 0.23, 0.16 + s * 0.14);
      this.bodyPivot.add(spine);
    }

    const head = new THREE.Group();
    head.position.set(0, 2.1, -0.42);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), scaleMat);
    skull.scale.set(0.95, 0.85, 1.18);
    const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.28, 6, 10), scaleMat);
    snout.rotation.x = Math.PI / 2;
    snout.scale.set(1.1, 0.82, 1.0);
    snout.position.set(0, -0.05, -0.36);
    const jaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.24, 5, 8), bellyMat);
    jaw.rotation.x = Math.PI / 2;
    jaw.scale.set(1.05, 0.58, 1.0);
    jaw.position.set(0, -0.2, -0.32);

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), eyeMat);
      eye.position.set(side * 0.19, 0.06, -0.32);
      const ridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.18, 4, 8), scaleMat);
      ridge.rotation.x = Math.PI / 2 + 0.12;
      ridge.position.set(side * 0.2, 0.14, -0.22);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 6), scaleMat);
      horn.rotation.x = -0.35;
      horn.position.set(side * 0.21, 0.22, 0.05);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.11, 5), toothMat);
      fang.rotation.x = Math.PI;
      fang.position.set(side * 0.11, -0.16, -0.48);
      head.add(eye, ridge, horn, fang);
    }
    head.add(skull, snout, jaw);

    const makeKaijuArm = (side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.54, 1.52, -0.14);
      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), scaleMat);
      upper.rotation.x = -0.6;
      upper.position.set(side * 0.05, -0.14, -0.14);
      for (const c of [-0.05, 0, 0.05]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.12, 5), toothMat);
        claw.rotation.x = -Math.PI * 0.65;
        claw.position.set(side * 0.06 + c, -0.32, -0.34);
        arm.add(claw);
      }
      arm.add(upper);
      return arm;
    };
    this.leftArm = makeKaijuArm(-1);
    this.rightArm = makeKaijuArm(1);

    const makeKaijuLeg = (x) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.9, 0.05);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.44, 6, 10), scaleMat);
      thigh.position.y = -0.26;
      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.32, 10), bellyMat);
      ankle.position.set(0, -0.64, -0.02);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bellyMat);
      foot.scale.set(1.0, 0.45, 1.38);
      foot.position.set(0, -0.78, -0.08);
      for (const tx of [-0.11, 0, 0.11]) {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), toothMat);
        toeClaw.rotation.x = -Math.PI * 0.46;
        toeClaw.position.set(tx, -0.82, -0.36);
        pivot.add(toeClaw);
      }
      pivot.add(thigh, ankle, foot);
      return pivot;
    };
    this.leftLeg = makeKaijuLeg(-0.34);
    this.rightLeg = makeKaijuLeg(0.34);

    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0.76, 0.5);
    const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.5, 8), scaleMat);
    tailBase.rotation.x = Math.PI / 2 - 0.15;
    tailBase.position.set(0, 0.08, 0.7);
    this.tailPivot.add(tailBase);

    this.bodyPivot.add(
      torso,
      chestArmor,
      head,
      this.leftArm,
      this.rightArm,
      this.leftLeg,
      this.rightLeg,
      this.tailPivot,
    );
    this.group.add(this.bodyPivot);

    this.group.traverse((c) => {
      if (c.isMesh) c.castShadow = true;
    });
  }

  setCustomModel(model) {
    if (!model) return;
    if (this._customModel && this._customModel.parent === this.group) {
      this.group.remove(this._customModel);
    }
    this.bodyPivot.visible = false;
    this._customModel = model;
    this._customModel.rotation.y = Math.PI;
    this._customModel.scale.setScalar(0.92);
    this.group.add(this._customModel);
  }

  getObject3D() {
    return this.group;
  }

  /**
   * Starts a run with Godzilla visible behind the player for the first 100 meters.
   * @param {number} [startDistance=0]
   */
  resetForRun(startDistance = 0) {
    this._pouncing = false;
    this.isChasing = true;
    this.isRetreating = false;
    this.activeUntilDistance = startDistance + 100;
    this.currentGap = 5.4;
    this._currentGap = 5.4;
    this.targetGap = this.normalGap;
    this.group.position.set(0, 0, this.currentGap);
    this.group.visible = true;
  }

  hideForMenu() {
    this.isChasing = false;
    this.isRetreating = false;
    this.group.visible = false;
  }

  /**
   * @returns {boolean} True while Godzilla is actively menacing the runner
   */
  isActiveThreat() {
    return this.isChasing && !this.isRetreating;
  }

  /**
   * Called when the player stumbles: Godzilla charges back into view for `durationMeters` (~70m).
   * @param {number} [currentDistance=0]
   * @param {number} [durationMeters=70]
   */
  surgeCloser(currentDistance = 0, durationMeters = 70) {
    this._pouncing = false;
    this.isChasing = true;
    this.isRetreating = false;
    this.activeUntilDistance = currentDistance + durationMeters;
    this.targetGap = this.surgeGap;
    if (!this.group.visible) {
      this.currentGap = 15;
      this._currentGap = 15;
      this.group.position.z = 15;
      this.group.visible = true;
    }
  }

  pounce() {
    this._pouncing = true;
    this.isChasing = true;
    this.isRetreating = false;
    this.targetGap = 1.1;
    this.group.visible = true;
  }

  /**
   * Updates stomping Kaiju chase animation and handles 100m / stumble retreat rule.
   * @param {number} dt
   * @param {{x: number, y: number, z: number}} playerPos
   * @param {number} [runDistance=0]
   */
  update(dt, playerPos, runDistance = 0) {
    if (!this.group.visible) {
      return;
    }

    const safeDt = Math.max(0, dt || 0);
    this._animTime += safeDt;

    if (!this._pouncing) {
      if (this.isChasing && !this.isRetreating && runDistance >= this.activeUntilDistance) {
        this.isRetreating = true;
        this.targetGap = this._retreatGap;
      } else if (!this.isRetreating) {
        // Settle gently toward normalGap from closer initial surge
        this.targetGap += (this.normalGap - this.targetGap) * Math.min(1, safeDt * 0.45);
      }
    }

    const followAlpha = 1 - Math.exp(-6.5 * safeDt);
    const gapSpeed = this.isRetreating ? 2.2 : 3.4;
    this.currentGap += (this.targetGap - this.currentGap) * (1 - Math.exp(-gapSpeed * safeDt));
    this._currentGap = this.currentGap;

    if (this.isRetreating && this.currentGap >= this._retreatGap - 1.0) {
      this.isChasing = false;
      this.isRetreating = false;
      this.group.visible = false;
      return;
    }

    const targetX = playerPos?.x ?? 0;
    this.group.position.x += (targetX - this.group.position.x) * followAlpha;
    this.group.position.z = (playerPos?.z ?? 0) + this.currentGap;

    const stomp = Math.sin(this._animTime * 11);
    const stompCos = Math.cos(this._animTime * 11);
    this.leftLeg.rotation.x = stomp * 0.7;
    this.rightLeg.rotation.x = -stomp * 0.7;
    this.leftArm.rotation.x = -stomp * 0.45;
    this.rightArm.rotation.x = stomp * 0.45;
    this.bodyPivot.position.y = Math.abs(stompCos) * 0.16;
    this.bodyPivot.rotation.z = stomp * 0.04;
    this.tailPivot.rotation.y = Math.sin(this._animTime * 6.5) * 0.36;
    if (this._spineMat) {
      this._spineMat.emissiveIntensity = 0.8 + Math.sin(this._animTime * 9) * 0.35;
    }
  }
}

export default ChaserBeast;
