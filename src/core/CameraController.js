import * as THREE from 'three';

/**
 * Named camera view presets for Runner, Arena, and Character Showcase views.
 */
export const CAMERA_MODES = {
  menu: {
    offset: { x: 0, y: 2.05, z: 6.1 },
    lookOffset: { x: 0, y: 0.78, z: -2.0 },
    fov: 48,
    followDamping: 5.5,
  },
  runner: {
    offset: { x: 0, y: 4.8, z: 9.2 },
    lookOffset: { x: 0, y: 1.5, z: -6.5 },
    fov: 62,
    followDamping: 8.5,
  },
  chaseFar: {
    offset: { x: 0, y: 5.1, z: 10.2 },
    lookOffset: { x: 0, y: 1.4, z: -7.5 },
    fov: 64,
    followDamping: 8.5,
  },
  chaseClose: {
    offset: { x: 0.72, y: 2.35, z: 4.1 },
    lookOffset: { x: 0.15, y: 1.35, z: -6.5 },
    fov: 56,
    followDamping: 11.5,
  },
  firstPerson: {
    offset: { x: 0, y: 1.72, z: -0.35 },
    lookOffset: { x: 0, y: 1.45, z: -12.0 },
    fov: 74,
    followDamping: 16,
  },
  arena: {
    offset: { x: 0, y: 12.5, z: 14 },
    lookOffset: { x: 0, y: 0.8, z: 0 },
    fov: 55,
    followDamping: 6,
  },
  showcase: {
    offset: { x: 0, y: 2.3, z: 5.2 },
    lookOffset: { x: 0, y: 1.1, z: 0 },
    fov: 46,
    followDamping: 8,
  },
};

/**
 * Controls the PerspectiveCamera with smooth damped chase-following and resize handling.
 */
export class CameraController {
  /**
   * @param {object} [options]
   * @param {number} [options.fov=60]
   * @param {number} [options.aspect=16/9]
   * @param {number} [options.near=0.1]
   * @param {number} [options.far=250]
   * @param {THREE.Vector3|{x:number,y:number,z:number}} [options.offset]
   * @param {THREE.Vector3|{x:number,y:number,z:number}} [options.lookOffset]
   * @param {number} [options.followDamping=8]
   * @param {string} [options.mode='runner']
   */
  constructor(options = {}) {
    const modePreset = CAMERA_MODES[options.mode] || CAMERA_MODES.runner;
    const {
      fov = modePreset.fov,
      aspect = typeof window !== 'undefined' && window.innerHeight > 0
        ? window.innerWidth / window.innerHeight
        : 16 / 9,
      near = 0.1,
      far = 250,
      offset = modePreset.offset,
      lookOffset = modePreset.lookOffset,
      followDamping = modePreset.followDamping,
      mode = 'runner',
    } = options;

    this._mode = CAMERA_MODES[mode] ? mode : 'runner';
    this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    this.offset = new THREE.Vector3(offset.x, offset.y, offset.z);
    this.lookOffset = new THREE.Vector3(lookOffset.x, lookOffset.y, lookOffset.z);
    this._targetOffset = new THREE.Vector3().copy(this.offset);
    this._targetLookOffset = new THREE.Vector3().copy(this.lookOffset);
    this.followDamping = followDamping;

    this._basePosition = new THREE.Vector3().copy(this.offset);
    this._desiredPosition = new THREE.Vector3();
    this._currentLookAt = new THREE.Vector3();
    this._desiredLookAt = new THREE.Vector3();
    this._focusPoint = new THREE.Vector3();
    this._rotatedOffset = new THREE.Vector3();
    this._target = null;
    this._secondaryTarget = null;
    this._arenaMaxFollowRadius = 8;
    this._orbitAngle = 0;

    this._trauma = 0;
    this._shakeDecay = 2.4;
    this._maxShakeOffset = 0.65;
    this._shakeTime = 0;

    this._baseFov = fov;
    this._fovBoost = 0;
    this._fovDamping = 7;

    this.camera.position.copy(this.offset);
    this._currentLookAt.copy(this.lookOffset);
    this.camera.lookAt(this._currentLookAt);
  }

  /**
   * Sets the target object or position holder to follow.
   * @param {THREE.Object3D|{position: THREE.Vector3}|null} target
   * @param {boolean} [snap=false]
   */
  setTarget(target, snap = false) {
    this._target = target;
    if (snap && target) {
      this.snapTo(target);
    }
  }

  /**
   * Sets an optional secondary target (e.g., partner or arena anchor) to frame midpoint.
   * @param {THREE.Object3D|{position: THREE.Vector3}|null} target
   */
  setSecondaryTarget(target) {
    this._secondaryTarget = target;
  }

  /**
   * Configures circular follow clamping and optional orbit angle for arena mode.
   * @param {{maxRadius?: number, orbitAngle?: number}} config
   */
  setArenaFollowBounds({ maxRadius, orbitAngle } = {}) {
    if (typeof maxRadius === 'number') {
      this._arenaMaxFollowRadius = Math.max(1, maxRadius);
    }
    if (typeof orbitAngle === 'number') {
      this._orbitAngle = orbitAngle;
    }
  }

  /**
   * Rotates the arena camera orbit angle by delta radians.
   * @param {number} deltaRadians
   */
  rotateOrbit(deltaRadians) {
    this._orbitAngle += deltaRadians;
  }

  /**
   * Computes the framed focus point (midpoint if secondary target set, clamped in arena mode).
   * @param {THREE.Vector3} rawPos
   * @returns {THREE.Vector3}
   * @private
   */
  _computeFocusPoint(rawPos) {
    this._focusPoint.copy(rawPos);
    const secondPos = this._secondaryTarget?.position;
    if (secondPos) {
      this._focusPoint.add(secondPos).multiplyScalar(0.5);
    }

    if (this._mode === 'arena') {
      const horizDistSq =
        this._focusPoint.x * this._focusPoint.x + this._focusPoint.z * this._focusPoint.z;
      const maxR = this._arenaMaxFollowRadius;
      if (horizDistSq > maxR * maxR) {
        const horizDist = Math.sqrt(horizDistSq);
        this._focusPoint.x = (this._focusPoint.x / horizDist) * maxR;
        this._focusPoint.z = (this._focusPoint.z / horizDist) * maxR;
      }
    }

    return this._focusPoint;
  }

  /**
   * Immediately snaps the camera and lookAt target to the given target without damping.
   * @param {THREE.Object3D|{position: THREE.Vector3}} [target=this._target]
   */
  snapTo(target = this._target) {
    const pos = target?.position;
    if (!pos) {
      return;
    }

    this._basePosition.set(
      pos.x + this.offset.x,
      pos.y + this.offset.y,
      pos.z + this.offset.z,
    );
    this.camera.position.copy(this._basePosition);
    this._currentLookAt.set(
      pos.x + this.lookOffset.x,
      pos.y + this.lookOffset.y,
      pos.z + this.lookOffset.z,
    );
    this.camera.lookAt(this._currentLookAt);
  }

  /**
   * Adds trauma-based camera shake in the [0, 1] range.
   * @param {number} amount
   */
  addShake(amount = 0.5) {
    this._trauma = Math.min(1, Math.max(0, this._trauma + amount));
  }

  /**
   * Sets the baseline field of view in degrees.
   * @param {number} fov
   */
  setBaseFov(fov) {
    this._baseFov = Math.max(30, Math.min(110, fov));
  }

  /**
   * Sets an additional temporary FOV boost in degrees (e.g. during sprint or dash).
   * @param {number} boost
   */
  setFovBoost(boost = 0) {
    this._fovBoost = Math.max(-15, Math.min(30, boost));
  }

  /**
   * Smoothly updates camera position, trauma shake, FOV boost, and orientation.
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    const pos = this._target?.position;
    if (!pos) {
      return;
    }

    const safeDt = Math.max(0, dt || 0);
    const alpha = 1 - Math.exp(-this.followDamping * safeDt);

    this.offset.lerp(this._targetOffset, alpha);
    this.lookOffset.lerp(this._targetLookOffset, alpha);

    const focus = this._computeFocusPoint(pos);
    this._rotatedOffset.copy(this.offset);
    if (this._mode === 'arena' && this._orbitAngle !== 0) {
      const cos = Math.cos(this._orbitAngle);
      const sin = Math.sin(this._orbitAngle);
      const rx = this._rotatedOffset.x * cos - this._rotatedOffset.z * sin;
      const rz = this._rotatedOffset.x * sin + this._rotatedOffset.z * cos;
      this._rotatedOffset.x = rx;
      this._rotatedOffset.z = rz;
    }

    this._desiredPosition.set(
      focus.x + this._rotatedOffset.x,
      focus.y + this._rotatedOffset.y,
      focus.z + this._rotatedOffset.z,
    );
    this._desiredLookAt.set(
      focus.x + this.lookOffset.x,
      focus.y + this.lookOffset.y,
      focus.z + this.lookOffset.z,
    );

    this._basePosition.lerp(this._desiredPosition, alpha);
    this._currentLookAt.lerp(this._desiredLookAt, alpha);

    this.camera.position.copy(this._basePosition);
    if (this._trauma > 0) {
      this._shakeTime += safeDt * 45;
      const shakePower = this._trauma * this._trauma * this._maxShakeOffset;
      this.camera.position.x += Math.sin(this._shakeTime * 1.3) * shakePower;
      this.camera.position.y += Math.cos(this._shakeTime * 1.9) * shakePower * 0.8;
      this._trauma = Math.max(0, this._trauma - this._shakeDecay * safeDt);
    }

    const targetFov = this._baseFov + this._fovBoost;
    if (Math.abs(this.camera.fov - targetFov) > 0.01) {
      const fovAlpha = 1 - Math.exp(-this._fovDamping * safeDt);
      this.camera.fov += (targetFov - this.camera.fov) * fovAlpha;
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(this._currentLookAt);
  }

  /**
   * Updates the camera projection matrix when viewport dimensions change.
   * @param {number} width
   * @param {number} height
   */
  setAspect(width, height) {
    if (!height || height <= 0) {
      return;
    }
    this.camera.aspect = Math.max(1, width) / height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Switches between named camera presets ('runner', 'arena', 'showcase').
   * @param {string} modeName
   * @param {boolean} [snap=false]
   */
  setMode(modeName, snap = false) {
    const preset = CAMERA_MODES[modeName];
    if (!preset) {
      return;
    }

    this._mode = modeName;
    this._targetOffset.set(preset.offset.x, preset.offset.y, preset.offset.z);
    this._targetLookOffset.set(
      preset.lookOffset.x,
      preset.lookOffset.y,
      preset.lookOffset.z,
    );
    this.followDamping = preset.followDamping;
    this.setBaseFov(preset.fov);

    if (snap) {
      this.offset.copy(this._targetOffset);
      this.lookOffset.copy(this._targetLookOffset);
      this.camera.fov = this._baseFov + this._fovBoost;
      this.camera.updateProjectionMatrix();
      this.snapTo();
    }
  }

  /**
   * Cycles between the 3 Need for Speed-style runner camera perspectives (`C`).
   * @returns {{ mode: string, label: string }}
   */
  cycleRunnerCamera() {
    const order = ['chaseFar', 'chaseClose', 'firstPerson'];
    const labels = {
      chaseFar: 'CAM: FAR',
      chaseClose: 'CAM: CLOSE',
      firstPerson: 'CAM: POV',
    };
    const idx = order.indexOf(this._mode);
    const nextMode = order[(idx + 1) % order.length];
    this.setMode(nextMode, false);
    return { mode: nextMode, label: labels[nextMode] };
  }

  /**
   * @returns {string} Active camera mode name
   */
  getMode() {
    return this._mode;
  }

  /**
   * Updates follow offsets at runtime.
   * @param {{x:number,y:number,z:number}} offset
   * @param {{x:number,y:number,z:number}} [lookOffset]
   */
  setOffsets(offset, lookOffset) {
    if (offset) {
      this.offset.set(offset.x, offset.y, offset.z);
      this._targetOffset.copy(this.offset);
    }
    if (lookOffset) {
      this.lookOffset.set(lookOffset.x, lookOffset.y, lookOffset.z);
      this._targetLookOffset.copy(this.lookOffset);
    }
  }

  /**
   * @returns {THREE.PerspectiveCamera}
   */
  getCamera() {
    return this.camera;
  }
}

export default CameraController;
