import * as THREE from 'three';

export const OBSTACLE_TYPES = {
  CAR_LAMBORGHINI: 'car_lamborghini',
  CAR_PORSCHE: 'car_porsche',
  CAR_JAGUAR: 'car_jaguar',
  LOW_BARRIER: 'low_barrier',
  HIGH_BEAM: 'high_beam',
  TALL_PILLAR: 'tall_pillar',
};

const CAR_SPECS = {
  [OBSTACLE_TYPES.CAR_LAMBORGHINI]: {
    brand: 'lamborghini',
    width: 2.08,
    minY: 0,
    maxY: 1.38,
    roofHeight: 1.38,
    depth: 4.6,
    paints: [0xfacc15, 0xf97316, 0x84cc16], // Bright yellow, orange, lime
  },
  [OBSTACLE_TYPES.CAR_PORSCHE]: {
    brand: 'porsche',
    width: 2.02,
    minY: 0,
    maxY: 1.42,
    roofHeight: 1.42,
    depth: 4.35,
    paints: [0xe2e8f0, 0xdc2626, 0x2563eb], // Metallic silver, crimson, blue
  },
  [OBSTACLE_TYPES.CAR_JAGUAR]: {
    brand: 'jaguar',
    width: 2.05,
    minY: 0,
    maxY: 1.44,
    roofHeight: 1.44,
    depth: 4.55,
    paints: [0x064e3b, 0x111827, 0xf8fafc], // British racing green, gloss black, white
  },
};

const OBSTACLE_SPECS = {
  ...CAR_SPECS,
  [OBSTACLE_TYPES.LOW_BARRIER]: {
    width: 2.2,
    minY: 0,
    maxY: 0.92,
    depth: 0.85,
  },
  [OBSTACLE_TYPES.HIGH_BEAM]: {
    width: 2.45,
    minY: 1.06,
    maxY: 2.55,
    depth: 0.85,
  },
  [OBSTACLE_TYPES.TALL_PILLAR]: {
    width: 2.05,
    minY: 0,
    maxY: 3.4,
    depth: 1.15,
  },
};

let cachedHazardTex = null;
let cachedSignTex = null;

function getHazardStripeTexture() {
  if (typeof document === 'undefined') return null;
  if (cachedHazardTex) return cachedHazardTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#f8fafc';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }
  cachedHazardTex = new THREE.CanvasTexture(c);
  cachedHazardTex.wrapS = THREE.RepeatWrapping;
  cachedHazardTex.wrapT = THREE.RepeatWrapping;
  return cachedHazardTex;
}

function getHighwaySignTexture() {
  if (typeof document === 'undefined') return null;
  if (cachedSignTex) return cachedSignTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#065f46';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VICE BAY PKWY', 128, 42);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('LOW CLEARANCE', 128, 72);
  cachedSignTex = new THREE.CanvasTexture(c);
  return cachedSignTex;
}

let sharedObstacleMats = null;
const sharedCarPaintMats = new Map();
let sharedWheelTireGeo = null;
let sharedWheelAlloyGeo = null;

function getSharedWheelGeos() {
  if (!sharedWheelTireGeo) {
    sharedWheelTireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
    sharedWheelAlloyGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.26, 12);
  }
  return { tireGeo: sharedWheelTireGeo, alloyGeo: sharedWheelAlloyGeo };
}

function getSharedCarPaintMat(hexColor) {
  if (!sharedCarPaintMats.has(hexColor)) {
    sharedCarPaintMats.set(
      hexColor,
      new THREE.MeshPhysicalMaterial({
        color: hexColor,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        metalness: 0.85,
        roughness: 0.18,
      }),
    );
  }
  return sharedCarPaintMats.get(hexColor);
}

function createObstacleMaterials() {
  if (sharedObstacleMats) {
    return sharedObstacleMats;
  }
  const hazardTex = getHazardStripeTexture();
  const signTex = getHighwaySignTexture();
  sharedObstacleMats = {
    steel: new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.42,
      metalness: 0.72,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.88,
      metalness: 0.05,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.82,
      metalness: 0.08,
    }),
    orangeCone: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.45,
      metalness: 0.05,
    }),
    reflectiveWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.15,
    }),
    hazardBoard: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: hazardTex || null,
      roughness: 0.45,
      metalness: 0.12,
    }),
    highwaySign: new THREE.MeshStandardMaterial({
      color: signTex ? 0xffffff : 0x065f46,
      map: signTex || null,
      roughness: 0.35,
      metalness: 0.2,
    }),
    amberLight: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.3,
    }),
    containerRed: new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.52,
      metalness: 0.45,
    }),
    carGlass: new THREE.MeshPhysicalMaterial({
      color: 0x0b1320,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      metalness: 0.75,
      roughness: 0.08,
    }),
    carCarbon: new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.42,
      metalness: 0.35,
    }),
    carRim: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    }),
    carHeadlight: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.1,
      roughness: 0.15,
    }),
    carTaillight: new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    }),
  };
  return sharedObstacleMats;
}

function buildTrafficCone(mats) {
  const cone = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), mats.rubber);
  base.position.y = 0.025;
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 12), mats.orangeCone);
  body.position.y = 0.31;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.12, 12), mats.reflectiveWhite);
  collar.position.y = 0.35;
  cone.add(base, body, collar);
  return cone;
}

function buildLuxurySportsCar(type, mats) {
  const spec = CAR_SPECS[type];
  const car = new THREE.Group();
  car.name = `LuxuryCar_${spec.brand}`;

  const paintColor = spec.paints[0];
  const bodyPaintMat = getSharedCarPaintMat(paintColor);
  const { tireGeo, alloyGeo } = getSharedWheelGeos();
  const glassMat = mats.carGlass;
  const carbonMat = mats.carCarbon;
  const rimMat = mats.carRim;
  const headlightMat = mats.carHeadlight;
  const taillightMat = mats.carTaillight;

  // Lower chassis + sculpted side skirts
  const lowerHull = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.94, 0.56, spec.depth * 0.92),
    bodyPaintMat,
  );
  lowerHull.position.y = 0.54;
  const frontSplitter = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.96, 0.1, 0.42),
    carbonMat,
  );
  frontSplitter.position.set(0, 0.28, spec.depth * 0.45);
  const rearDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.9, 0.16, 0.32),
    carbonMat,
  );
  rearDiffuser.position.set(0, 0.32, -spec.depth * 0.45);

  // Sloped hood facing +Z (oncoming/front toward player)
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.86, 0.2, spec.depth * 0.38),
    bodyPaintMat,
  );
  hood.position.set(0, 0.78, spec.depth * 0.25);
  hood.rotation.x = 0.14;

  // Flat runnable roof deck matching spec.roofHeight (around y = 1.38 - 1.44)
  const cabinRoofY = spec.roofHeight - 0.08;
  const roofDeck = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.72, 0.16, spec.depth * 0.38),
    bodyPaintMat,
  );
  roofDeck.position.set(0, cabinRoofY, -0.15);

  const cabinGlass = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.74, 0.48, spec.depth * 0.42),
    glassMat,
  );
  cabinGlass.position.set(0, cabinRoofY - 0.26, -0.14);

  // Sloped front windshield facing +Z & rear glass facing -Z
  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.72, 0.44, 0.65),
    glassMat,
  );
  frontGlass.position.set(0, cabinRoofY - 0.25, 0.75);
  frontGlass.rotation.x = 0.65;

  car.add(lowerHull, frontSplitter, rearDiffuser, hood, roofDeck, cabinGlass, frontGlass);

  if (spec.brand === 'lamborghini') {
    // Aventador sharp wedge intake + tall GT rear wing spoiler + Y-LED headlights
    const gtWingStanchions = [-0.55, 0.55];
    for (const sx of gtWingStanchions) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.22), carbonMat);
      strut.position.set(sx, 0.98, -spec.depth * 0.41);
      car.add(strut);
    }
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.92, 0.06, 0.34), carbonMat);
    wingBlade.position.set(0, 1.15, -spec.depth * 0.43);
    car.add(wingBlade);

    for (const sx of [-0.66, 0.66]) {
      const yBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.08), headlightMat);
      yBar.position.set(sx, 0.64, spec.depth * 0.46);
      yBar.rotation.z = sx > 0 ? -0.35 : 0.35;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.08), taillightMat);
      tail.position.set(sx, 0.68, -spec.depth * 0.46);
      car.add(yBar, tail);
    }
  } else if (spec.brand === 'porsche') {
    // Porsche 911 curved fastback arch + classic rounded headlights + sleek ducktail
    const fastback = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.width * 0.34, spec.width * 0.38, spec.depth * 0.38, 14),
      bodyPaintMat,
    );
    fastback.rotation.x = Math.PI / 2;
    fastback.scale.set(1.05, 1.0, 0.42);
    fastback.position.set(0, cabinRoofY - 0.14, -0.95);
    car.add(fastback);

    for (const sx of [-0.68, 0.68]) {
      const roundLight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), headlightMat);
      roundLight.rotation.x = Math.PI / 2;
      roundLight.position.set(sx, 0.72, spec.depth * 0.44);
      car.add(roundLight);
    }
    const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.84, 0.07, 0.08), taillightMat);
    tailStrip.position.set(0, 0.68, -spec.depth * 0.46);
    car.add(tailStrip);
  } else {
    // Jaguar F-Type aggressive grille, long GT hood, sculpted haunches & twin chrome exhausts
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.1), carbonMat);
    grille.position.set(0, 0.48, spec.depth * 0.47);
    const grilleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.28, 0.06), rimMat);
    grilleTrim.position.set(0, 0.48, spec.depth * 0.45);
    car.add(grille, grilleTrim);

    for (const sx of [-0.68, 0.68]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), headlightMat);
      lamp.position.set(sx, 0.66, spec.depth * 0.46);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10), rimMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(sx * 0.35, 0.28, -spec.depth * 0.47);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.08), taillightMat);
      tail.position.set(sx, 0.68, -spec.depth * 0.46);
      car.add(lamp, pipe, tail);
    }
  }

  // 4 alloy wheels + rubber tires
  const wheelZ = spec.depth * 0.31;
  const wheelX = spec.width * 0.47;
  for (const [wx, wz] of [
    [-wheelX, wheelZ],
    [wheelX, wheelZ],
    [-wheelX, -wheelZ],
    [wheelX, -wheelZ],
  ]) {
    const tire = new THREE.Mesh(tireGeo, mats.rubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.36, wz);
    const alloy = new THREE.Mesh(alloyGeo, rimMat);
    alloy.rotation.z = Math.PI / 2;
    alloy.position.set(wx, 0.36, wz);
    car.add(tire, alloy);
  }

  // Tag primary shadow casters so small trim/headlight meshes skip duplicate shadow draw calls
  lowerHull.userData.castsMainShadow = true;
  roofDeck.userData.castsMainShadow = true;
  cabinGlass.userData.castsMainShadow = true;

  // Optional front hood Climb Ramp (facing +Z toward incoming runner)
  const rampGroup = new THREE.Group();
  rampGroup.name = 'CarRamp';
  const rampSlope = new THREE.Mesh(
    new THREE.BoxGeometry(spec.width * 0.9, 0.12, 2.7),
    mats.hazardBoard,
  );
  rampSlope.rotation.x = Math.atan2(spec.roofHeight, 2.55);
  rampSlope.position.set(0, spec.roofHeight * 0.46, spec.depth * 0.5 + 1.25);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.7), mats.steel);
  railL.rotation.x = rampSlope.rotation.x;
  railL.position.set(-spec.width * 0.45, spec.roofHeight * 0.5, spec.depth * 0.5 + 1.25);
  const railR = railL.clone();
  railR.position.x = spec.width * 0.45;
  rampGroup.add(rampSlope, railL, railR);
  rampGroup.visible = false;
  car.add(rampGroup);

  car.userData = {
    bodyPaintMat,
    paints: spec.paints,
    rampGroup,
  };
  return car;
}

/**
 * Builds the 3D mesh group for a luxury sports car or highway obstacle variant.
 * @param {string} type
 * @param {object} mats
 * @returns {THREE.Group}
 */
function buildObstacleMesh(type, mats) {
  if (CAR_SPECS[type]) {
    const car = buildLuxurySportsCar(type, mats);
    car.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = Boolean(child.userData?.castsMainShadow);
        child.receiveShadow = true;
      }
    });
    return car;
  }

  const root = new THREE.Group();

  if (type === OBSTACLE_TYPES.LOW_BARRIER) {
    // Real 3D Street Construction Barricade + Safety Traffic Cones + Amber Strobe Lights
    for (const side of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.72), mats.rubber);
      foot.position.set(side * 0.92, 0.045, 0);
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.84, 8), mats.steel);
      legF.rotation.x = 0.26;
      legF.position.set(side * 0.92, 0.44, -0.14);
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.84, 8), mats.steel);
      legB.rotation.x = -0.26;
      legB.position.set(side * 0.92, 0.44, 0.14);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 10), mats.amberLight);
      beacon.position.set(side * 0.92, 0.9, 0);
      const cone = buildTrafficCone(mats);
      cone.position.set(side * 1.15, 0, 0.22);
      root.add(foot, legF, legB, beacon, cone);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.24, 0.09), mats.hazardBoard);
    topRail.position.set(0, 0.72, 0);
    const lowRail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.18, 0.08), mats.hazardBoard);
    lowRail.position.set(0, 0.38, 0);
    root.add(topRail, lowRail);
  } else if (type === OBSTACLE_TYPES.HIGH_BEAM) {
    // Real 3D Highway Overhead Clearance Sign Gantry (Slide under!)
    for (const side of [-1, 1]) {
      const concreteBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.3, 12), mats.concrete);
      concreteBase.position.set(side * 1.24, 0.15, 0);
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 2.35, 12), mats.steel);
      column.position.set(side * 1.24, 1.32, 0);
      const flange = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.26), mats.steel);
      flange.position.set(side * 1.24, 0.32, 0);
      root.add(concreteBase, column, flange);
    }

    const crossTruss = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.24, 0.28), mats.steel);
    crossTruss.position.set(0, 2.28, 0);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.88, 0.12), mats.highwaySign);
    signBoard.position.set(0, 1.72, 0);

    const clearanceBar = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.18, 0.18), mats.hazardBoard);
    clearanceBar.position.set(0, 1.18, 0);

    for (const lx of [-0.65, 0.65]) {
      const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.35), mats.steel);
      lampArm.position.set(lx, 2.25, 0.22);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mats.amberLight);
      lamp.position.set(lx, 2.22, 0.38);
      root.add(lampArm, lamp);
    }

    root.add(crossTruss, signBoard, clearanceBar);
  } else {
    // Tall 3D Urban Highway Signal Tower & Corrugated Cargo Barrier (Dodge Left/Right)
    const jerseyBase = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.72, 1.1), mats.concrete);
    jerseyBase.position.y = 0.36;

    const cargoBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.85, 0.92), mats.containerRed);
    cargoBody.position.y = 1.62;
    for (let ribX = -0.7; ribX <= 0.7; ribX += 0.28) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.75, 0.98), mats.containerRed);
      rib.position.set(ribX, 1.62, 0);
      root.add(rib);
    }

    const hazardBumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 1.14), mats.hazardBoard);
    hazardBumper.position.y = 0.76;

    const signalMast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.95, 10), mats.steel);
    signalMast.position.set(0, 2.95, 0);
    const signalHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.28), mats.rubber);
    signalHead.position.set(0, 3.05, 0.14);
    const topLight = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mats.amberLight);
    topLight.position.set(0, 3.16, 0.28);
    const botLight = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), mats.amberLight);
    botLight.position.set(0, 2.94, 0.28);

    root.add(jerseyBase, cargoBody, hazardBumper, signalMast, signalHead, topLight, botLight);
  }

  root.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return root;
}

/**
 * Pooled Temple Run obstacle supporting jumpable barriers, slideable arches, and tall pillars.
 */
export class Obstacle {
  /**
   * @param {string} [type=OBSTACLE_TYPES.LOW_BARRIER]
   */
  constructor(type = OBSTACLE_TYPES.LOW_BARRIER) {
    this.type = OBSTACLE_SPECS[type] ? type : OBSTACLE_TYPES.LOW_BARRIER;
    this.active = false;
    this.laneIndex = 1;
    this.isRideable = Boolean(CAR_SPECS[this.type]);
    this.roofHeight = CAR_SPECS[this.type]?.roofHeight ?? 0;
    this.hasRamp = false;
    this.extraSpeed = 0;
    this._customModel = null;

    this.group = new THREE.Group();
    this.group.name = `Obstacle_${this.type}`;
    this.group.visible = false;

    const mats = createObstacleMaterials();
    this.mesh = buildObstacleMesh(this.type, mats);
    this.group.add(this.mesh);
  }

  /**
   * Attaches a custom loaded `.glb` car mesh onto this car obstacle instance while preserving roofHeight & ramp.
   * @param {THREE.Object3D} model
   */
  setCustomCarModel(model) {
    if (!model || !this.isRideable) return;
    if (this._customModel && this._customModel.parent === this.group) {
      this.group.remove(this._customModel);
    }
    this.mesh.visible = false;
    this._customModel = model;
    this.group.add(this._customModel);
  }

  /**
   * @returns {THREE.Group}
   */
  getObject3D() {
    return this.group;
  }

  /**
   * Places and activates the obstacle at a given lane and Z coordinate.
   * Supports both `spawn(laneIndex, x, z)` and shorthand `spawn(x, z)`.
   * @param {number} laneIndex
   * @param {number} x
   * @param {number} [z]
   * @param {object} [options]
   * @param {boolean} [options.hasRamp=false]
   * @param {number} [options.extraSpeed=0]
   * @param {number} [options.paintIndex]
   */
  spawn(laneIndex, x, z, options = {}) {
    if (z === undefined) {
      // Shorthand spawn(x, z)
      this.laneIndex = 1;
      this.group.position.set(laneIndex, 0, x);
    } else {
      this.laneIndex = laneIndex;
      this.group.position.set(x, 0, z);
    }
    this.hasRamp = Boolean(options.hasRamp) && this.isRideable;
    this.extraSpeed = Number.isFinite(options.extraSpeed) ? options.extraSpeed : 0;

    if (this.mesh.userData?.rampGroup) {
      this.mesh.userData.rampGroup.visible = this.hasRamp;
    }
    if (this.mesh.userData?.bodyPaintMat && Array.isArray(this.mesh.userData?.paints)) {
      const paints = this.mesh.userData.paints;
      const idx =
        typeof options.paintIndex === 'number'
          ? Math.abs(options.paintIndex) % paints.length
          : Math.floor(Math.random() * paints.length);
      const nextPaintMat = getSharedCarPaintMat(paints[idx]);
      if (this.mesh.userData.bodyPaintMat !== nextPaintMat) {
        const prevMat = this.mesh.userData.bodyPaintMat;
        this.mesh.traverse((child) => {
          if (child.isMesh && child.material === prevMat) {
            child.material = nextPaintMat;
          }
        });
        this.mesh.userData.bodyPaintMat = nextPaintMat;
      }
    }

    this.group.visible = true;
    this.active = true;
  }

  /**
   * Moves the obstacle toward the player (+Z) along the scrolling track (plus extraSpeed for oncoming cars).
   * @param {number} dt
   * @param {number} speed
   */
  update(dt, speed) {
    if (!this.active) {
      return;
    }
    this.group.position.z += (speed + this.extraSpeed) * dt;
  }

  /**
   * Returns world-space AABB bounds tailored to the obstacle type.
   * @returns {{minX: number, maxX: number, minY: number, maxY: number, minZ: number, maxZ: number}}
   */
  getBounds() {
    const spec = OBSTACLE_SPECS[this.type];
    const { x, y, z } = this.group.position;
    const halfW = spec.width * 0.5;
    const halfD = spec.depth * 0.5;

    return {
      minX: x - halfW,
      maxX: x + halfW,
      minY: y + spec.minY,
      maxY: y + spec.maxY,
      minZ: z - halfD,
      maxZ: z + halfD,
    };
  }

  /**
   * Deactivates the obstacle for pool reuse.
   */
  reset() {
    this.active = false;
    this.hasRamp = false;
    this.extraSpeed = 0;
    if (this.mesh.userData?.rampGroup) {
      this.mesh.userData.rampGroup.visible = false;
    }
    this.group.visible = false;
    this.group.position.set(0, 0, -200);
  }
}

export default Obstacle;
