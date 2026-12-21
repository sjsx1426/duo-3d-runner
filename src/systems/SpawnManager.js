import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Obstacle, OBSTACLE_TYPES } from '../entities/Obstacle.js';
import { Collectible } from '../entities/Collectible.js';
import { PowerUp, POWERUP_TYPES } from '../entities/PowerUp.js';

function mergeStaticGroupByMaterial(sourceGroup, { castShadow = false, receiveShadow = true } = {}) {
  sourceGroup.updateMatrixWorld(true);
  const buckets = new Map();
  sourceGroup.traverse((child) => {
    if (!child.isMesh || !child.geometry) return;
    let list = buckets.get(child.material);
    if (!list) {
      list = [];
      buckets.set(child.material, list);
    }
    const g = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    g.applyMatrix4(child.matrixWorld);
    list.push(g);
  });

  const mergedGroup = new THREE.Group();
  mergedGroup.name = sourceGroup.name || '';
  for (const [material, geoms] of buckets.entries()) {
    const mergedGeo = geoms.length === 1 ? geoms[0] : mergeGeometries(geoms, false);
    if (mergedGeo) {
      const mesh = new THREE.Mesh(mergedGeo, material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      mergedGroup.add(mesh);
    }
    if (geoms.length > 1) {
      for (const g of geoms) g.dispose();
    }
  }
  return mergedGroup;
}

const LANES = [-3, 0, 3];
const SEGMENT_LENGTH = 18;
const SEGMENT_COUNT = 8;
const DESPAWN_Z = 16;

export const BIOMES = [
  {
    id: 'forest',
    name: 'Ashfall City',
    preset: 'biomeForest',
    trackColor: 0x3f434a,
    curbColor: 0x64748b,
    terrainColor: 0x472d26,
    trimColor: 0xf97316,
    foliageDark: 0x450a0a,
    foliageBright: 0x991b1b,
    waterColor: 0xea580c,
    showSnow: false,
    showEmbers: true,
    showWaterPlane: false,
  },
  {
    id: 'snow',
    name: 'Nuclear Winter',
    preset: 'biomeSnow',
    trackColor: 0x475569,
    curbColor: 0x94a3b8,
    terrainColor: 0xdbe4ee,
    trimColor: 0x38bdf8,
    foliageDark: 0x1e293b,
    foliageBright: 0x94a3b8,
    waterColor: 0x0284c7,
    showSnow: true,
    showEmbers: false,
    showWaterPlane: false,
  },
  {
    id: 'desert',
    name: 'Scorched Wasteland',
    preset: 'biomeDesert',
    trackColor: 0x4a352c,
    curbColor: 0x9a3412,
    terrainColor: 0x92400e,
    trimColor: 0xf59e0b,
    foliageDark: 0x451a03,
    foliageBright: 0xb45309,
    waterColor: 0xdc2626,
    showSnow: false,
    showEmbers: true,
    showWaterPlane: false,
  },
  {
    id: 'river',
    name: 'Magma Chasm',
    preset: 'biomeRiver',
    trackColor: 0x363235,
    curbColor: 0xb91c1c,
    terrainColor: 0x292524,
    trimColor: 0xfacc15,
    foliageDark: 0x7f1d1d,
    foliageBright: 0xdc2626,
    waterColor: 0xf97316,
    showSnow: false,
    showEmbers: true,
    showWaterPlane: true,
  },
];

/**
 * Generates crisp GTA VI coastal asphalt highway, concrete sidewalk, tree bark,
 * and shimmering turquoise ocean/river wave textures. Returns nulls safely in Node/Vitest.
 * @returns {object}
 */
export function createProceduralTextures() {
  if (typeof document === 'undefined') {
    return {
      stoneTile: null,
      stoneBump: null,
      stoneWall: null,
      barkDiffuse: null,
      riverWater: null,
      waterfall: null,
    };
  }

  const makeCanvas = (w, h, drawFn, repX = 1, repY = 1) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    return tex;
  };

  // High-detail asphalt highway surface with 3-lane dashes & coastal shoulder markings
  const stoneTile = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b4b8bf';
    ctx.fillRect(0, 0, w, h);
    // Subtle asphalt grit & lane tire wear
    for (let i = 0; i < 1800; i += 1) {
      const gx = (i * 73) % w;
      const gy = (i * 139) % h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(gx, gy, 3, 3);
    }
    for (const laneCenter of [w * 0.22, w * 0.5, w * 0.78]) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(laneCenter - 26, 0, 52, h);
    }
    // Crisp solid outer shoulder lines
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(16, 0, 8, h);
    ctx.fillRect(w - 24, 0, 8, h);
    // Crisp dashed lane dividers separating the 3 lanes
    ctx.fillStyle = '#fde047';
    for (let y = 16; y < h; y += 96) {
      ctx.fillRect(Math.floor(w * 0.355), y, 8, 52);
      ctx.fillRect(Math.floor(w * 0.645), y, 8, 52);
    }
  }, 1, 2);

  const stoneBump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 53) % w;
      const y = (i * 97) % h;
      ctx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#585858';
      ctx.fillRect(x, y, 2, 2);
    }
  }, 3, 4);

  const stoneWall = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b4b8bf';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r += 1) {
      ctx.fillStyle = '#787e87';
      ctx.fillRect(0, (r * h) / 6, w, 3);
    }
  }, 1, 2);

  const barkDiffuse = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c3f28';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#422b18' : '#735136';
      ctx.fillRect(0, (i * 11) % h, w, 3);
    }
  }, 1, 3);

  const riverWater = makeCanvas(512, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#450a0a');
    grad.addColorStop(0.5, '#dc2626');
    grad.addColorStop(1, '#450a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 36; i += 1) {
      const x = (i * 47) % w;
      const y = (i * 71) % h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 18, y + 18, x - 6, y + 38);
      ctx.stroke();
    }
  }, 4, 12);

  const waterfall = makeCanvas(128, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#7f1d1d');
    grad.addColorStop(0.55, '#f97316');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 1, 2);

  return { stoneTile, stoneBump, stoneWall, barkDiffuse, riverWater, waterfall };
}

function createTropicalPalmTree(mats) {
  const palm = new THREE.Group();
  const rootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 0.55, 10), mats.bark);
  rootCollar.position.y = 0.25;
  palm.add(rootCollar);

  let curY = 0.45;
  let curX = 0;
  for (let i = 0; i < 7; i += 1) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 - i * 0.018, 0.29 - i * 0.018, 0.85, 10),
      mats.bark,
    );
    curY += 0.42;
    curX += i * 0.085;
    seg.position.set(curX, curY, 0);
    seg.rotation.z = -i * 0.065;
    seg.castShadow = true;
    palm.add(seg);
    curY += 0.36;
  }

  // Coconut cluster beneath the frond crown
  const nutMat = new THREE.MeshStandardMaterial({ color: 0x452715, roughness: 0.85 });
  for (let c = 0; c < 3; c += 1) {
    const ang = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), nutMat);
    nut.position.set(curX + Math.cos(ang) * 0.22, curY - 0.14, Math.sin(ang) * 0.22);
    palm.add(nut);
  }

  // 9 arched multi-segment 3D coconut fronds
  for (let f = 0; f < 9; f += 1) {
    const angle = (f / 9) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.position.set(curX, curY, 0);
    frondPivot.rotation.y = angle;
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.44), mats.foliageBright);
    seg1.position.set(0.68, 0.14, 0);
    seg1.rotation.z = 0.14;
    const seg2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 1.35, 4),
      f % 2 === 0 ? mats.foliageDark : mats.foliageBright,
    );
    seg2.scale.set(0.2, 1, 1.15);
    seg2.rotation.z = -Math.PI * 0.62;
    seg2.position.set(1.85, -0.06, 0);
    seg1.castShadow = true;
    frondPivot.add(seg1, seg2);
    palm.add(frondPivot);
  }
  return mergeStaticGroupByMaterial(palm, { castShadow: false, receiveShadow: false });
}

function createForestTree(mats) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 3.6, 10), mats.bark);
  trunk.position.y = 1.8;
  trunk.castShadow = true;
  tree.add(trunk);

  for (const [bx, by, bz, r] of [
    [0.55, 2.7, 0.35, -0.45],
    [-0.55, 2.8, -0.35, 0.45],
  ]) {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.6, 8), mats.bark);
    limb.position.set(bx, by, bz);
    limb.rotation.z = r;
    limb.castShadow = true;
    tree.add(limb);
  }

  for (const [fx, fy, fz, rad, mat] of [
    [0, 4.35, 0, 1.65, mats.foliageBright],
    [1.05, 3.7, 0.55, 1.25, mats.foliageDark],
    [-1.0, 3.85, -0.5, 1.2, mats.foliageBright],
    [0.2, 4.9, -0.4, 1.1, mats.foliageBright],
  ]) {
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 1), mat);
    foliage.scale.set(1.12, 0.86, 1.08);
    foliage.position.set(fx, fy, fz);
    foliage.castShadow = true;
    tree.add(foliage);
  }
  return mergeStaticGroupByMaterial(tree, { castShadow: false, receiveShadow: false });
}

function createSnowPineTree(mats) {
  const pine = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 3.2, 10), mats.bark);
  trunk.position.y = 1.6;
  trunk.castShadow = true;
  pine.add(trunk);

  for (let tier = 0; tier < 4; tier += 1) {
    const bough = new THREE.Mesh(
      new THREE.ConeGeometry(2.15 - tier * 0.38, 1.9 - tier * 0.15, 10),
      tier % 2 === 0 ? mats.foliageDark : mats.foliageBright,
    );
    bough.position.y = 2.4 + tier * 1.1;
    bough.castShadow = true;
    pine.add(bough);
  }
  return mergeStaticGroupByMaterial(pine, { castShadow: false, receiveShadow: false });
}

function createDesertPalmOrCactus(mats, isPalm) {
  if (isPalm) {
    return createTropicalPalmTree(mats);
  }
  const grp = new THREE.Group();
  const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 2.4, 6, 10), mats.foliageBright);
  main.position.y = 1.4;
  main.castShadow = true;
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 1.0, 6, 10), mats.foliageDark);
  armL.position.set(-0.55, 1.9, 0);
  armL.rotation.z = 0.55;
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.85, 6, 10), mats.foliageDark);
  armR.position.set(0.5, 1.5, 0);
  armR.rotation.z = -0.55;
  grp.add(main, armL, armR);
  return mergeStaticGroupByMaterial(grp, { castShadow: false, receiveShadow: false });
}

function createViceSportsCar(paintColor = 0xe11d48) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: paintColor,
    roughness: 0.18,
    metalness: 0.68,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.85,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0.9,
  });
  const tailLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.9,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.54, 4.1), bodyMat);
  chassis.position.y = 0.56;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 2.05), glassMat);
  cabin.position.set(0, 1.04, 0.12);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 1.45), bodyMat);
  roof.position.set(0, 1.3, 0.15);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 0.3), bodyMat);
  spoiler.position.set(0, 0.96, 1.86);

  for (const sx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), headLightMat);
    hl.position.set(sx, 0.6, -2.06);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), tailLightMat);
    tl.position.set(sx, 0.64, 2.06);
    car.add(hl, tl);
  }

  for (const [wx, wz] of [
    [-0.92, -1.3],
    [0.92, -1.3],
    [-0.92, 1.3],
    [0.92, 1.3],
  ]) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.34, wz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12), rimMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(wx, 0.34, wz);
    car.add(tire, hub);
  }

  car.add(chassis, cabin, roof, spoiler);
  return mergeStaticGroupByMaterial(car, { castShadow: false, receiveShadow: true });
}

function createSpeedBoat() {
  const boat = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.3 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 5.4), hullMat);
  hull.position.y = 0.42;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.1, 4), hullMat);
  bow.rotation.x = -Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.scale.set(1, 1, 0.4);
  bow.position.set(0, 0.42, -3.7);
  const deckStripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.18, 5.2), stripeMat);
  deckStripe.position.y = 0.72;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 2.0), glassMat);
  cabin.position.set(0, 1.15, -0.3);
  boat.add(hull, bow, deckStripe, cabin);
  return mergeStaticGroupByMaterial(boat, { castShadow: false, receiveShadow: true });
}

function createSuburbanHouse(wallColor = 0xf5ebe0, roofColor = 0x991b1b) {
  const house = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.65 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0xfef08a,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.55,
  });

  // 2-story realistic suburban house body + sloped roof + front porch & lit windows
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.2, 7.6), wallMat);
  body.position.y = 2.6;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.55, 7.9), trimMat);
  plinth.position.y = 0.27;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.8, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 6.55;

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.16), roofMat);
  door.position.set(0, 1.15, 3.84);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.4), trimMat);
  porch.position.set(0, 2.45, 4.35);

  for (const wx of [-2.0, 2.0]) {
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.18), glassMat);
    win1.position.set(wx, 1.7, 3.82);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.18), glassMat);
    win2.position.set(wx, 3.8, 3.82);
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 1.3), glassMat);
    sideWin.position.set(3.42, 3.6, wx * 0.8);
    const sideWinL = sideWin.clone();
    sideWinL.position.x = -3.42;
    house.add(win1, win2, sideWin, sideWinL);
  }

  house.add(plinth, body, roof, door, porch);
  return mergeStaticGroupByMaterial(house, { castShadow: false, receiveShadow: true });
}

function createModernShopHouse(accentColor = 0xe11d48) {
  const shop = new THREE.Group();
  const stuccoMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  const awningMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.75,
  });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.4, 7.2), stuccoMat);
  lower.position.y = 1.7;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 7.6), stuccoMat);
  upper.position.y = 5.0;
  const awning = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 1.6), awningMat);
  awning.rotation.x = 0.22;
  awning.position.set(0, 2.95, 4.15);
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.45, 0.14), glassMat);
  balcony.position.set(0, 3.9, 4.05);
  const windowBand = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.6, 0.18), glassMat);
  windowBand.position.set(0, 5.1, 3.82);

  shop.add(lower, upper, awning, balcony, windowBand);
  return mergeStaticGroupByMaterial(shop, { castShadow: false, receiveShadow: true });
}

function createBushAndFlowers(mats) {
  const bush = new THREE.Group();
  const shrubMat = mats.foliageBright;
  for (const [bx, by, bz, r] of [
    [0, 0.45, 0, 0.55],
    [-0.45, 0.35, 0.2, 0.4],
    [0.45, 0.38, -0.15, 0.42],
  ]) {
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), shrubMat);
    mound.position.set(bx, by, bz);
    mound.castShadow = true;
    bush.add(mound);
  }
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 });
  for (let i = 0; i < 4; i += 1) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), flowerMat);
    fl.position.set((i - 1.5) * 0.28, 0.62 + (i % 2) * 0.14, (i % 2 === 0 ? 1 : -1) * 0.24);
    bush.add(fl);
  }
  return mergeStaticGroupByMaterial(bush, { castShadow: false, receiveShadow: false });
}

function createCityTower(height, width, tint = 0x94a3b8) {
  const tower = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 0.35,
    metalness: 0.45,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.14,
    metalness: 0.75,
  });
  const main = new THREE.Mesh(new THREE.BoxGeometry(width, height, width), bodyMat);
  main.position.y = height * 0.5;
  const facade = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, height * 0.92, width * 1.03), glassMat);
  facade.position.y = height * 0.5;
  const crown = new THREE.Mesh(new THREE.BoxGeometry(width * 0.65, 2.2, width * 0.65), bodyMat);
  crown.position.y = height + 1.1;
  tower.add(main, facade, crown);
  return mergeStaticGroupByMaterial(tower, { castShadow: false, receiveShadow: false });
}

function createTorchPillar(mats) {
  // Real 3D Coastal Boulevard Streetlamp
  const lampGroup = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.75 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.55, 10), poleMat);
  base.position.y = 0.27;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.85, 10), poleMat);
  post.position.y = 2.15;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.1), poleMat);
  arm.position.set(-0.42, 4.02, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.22), poleMat);
  head.position.set(-0.82, 3.98, 0);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.16), mats.flame);
  bulb.position.set(-0.82, 3.9, 0);

  lampGroup.add(base, post, arm, head);
  const mergedLamp = mergeStaticGroupByMaterial(lampGroup, { castShadow: false, receiveShadow: true });
  mergedLamp.add(bulb);
  return { pillar: mergedLamp, flame: bulb };
}

function createTempleArchway(mats) {
  // High-clearance 3D Steel Highway Sign Gantry Portal (never occludes chase camera lens)
  const arch = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.72 });
  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.9, 10), mats.stoneWall);
    pier.position.set(side * 5.8, 0.45, 0);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 9.0, 10), steelMat);
    col.position.set(side * 5.8, 4.95, 0);
    arch.add(pier, col);
  }

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.42, 0.5), steelMat);
  topBeam.position.set(0, 9.35, 0);
  const lowerBeam = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.22, 0.44), steelMat);
  lowerBeam.position.set(0, 8.75, 0);
  const signPanel = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 1.15, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.35, metalness: 0.2 }),
  );
  signPanel.position.set(0, 9.1, 0.26);
  const signTrim = new THREE.Mesh(
    new THREE.BoxGeometry(6.55, 1.28, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }),
  );
  signTrim.position.set(0, 9.1, 0.2);

  arch.add(topBeam, lowerBeam, signTrim, signPanel);
  return mergeStaticGroupByMaterial(arch, { castShadow: false, receiveShadow: false });
}

function createTurnArrowSign(sign, mats) {
  const grp = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.45), mats.turnArrow);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.9, 4), mats.turnArrow);
  head.rotation.z = sign < 0 ? Math.PI / 2 : -Math.PI / 2;
  head.position.x = sign * 1.05;
  grp.add(bar, head);
  return grp;
}

/**
 * Manages open-horizon 3D natural runner scenery with NO solid side walls,
 * seamless 100m dynamic biome transitions (Forest -> Snow -> Desert -> River),
 * overhead Zipline Ropes, 90-degree turns, water gaps, obstacles, coins, and power-ups.
 */
export class SpawnManager {
  /**
   * @param {THREE.Scene} scene
   * @param {object} [options]
   */
  constructor(scene, options = {}) {
    const {
      baseSpeed = 14.5,
      maxSpeed = 28,
      acceleration = 0.18,
      enableTurns = true,
      onBiomeChange = null,
    } = options;

    this.scene = scene;
    this.baseSpeed = baseSpeed;
    this.maxSpeed = maxSpeed;
    this.acceleration = acceleration;
    this.currentSpeed = baseSpeed;
    this.distanceTraveled = 0;
    this.obstacleRate = 1.0;
    this.doubleObstacleChance = 0.35;
    this.waterGapChance = 0.24;
    this.turnInterval = 68;
    this.enableTurns = enableTurns;
    this.onBiomeChange = onBiomeChange;

    this.currentBiomeIndex = 0;
    this._targetBiome = BIOMES[0];
    this._lerpTargets = {
      stoneLight: new THREE.Color(BIOMES[0].trackColor),
      stoneDark: new THREE.Color(BIOMES[0].curbColor),
      terrain: new THREE.Color(BIOMES[0].terrainColor),
      trim: new THREE.Color(BIOMES[0].trimColor),
      foliageDark: new THREE.Color(BIOMES[0].foliageDark),
      foliageBright: new THREE.Color(BIOMES[0].foliageBright),
      chasmWater: new THREE.Color(BIOMES[0].waterColor),
    };
    this._lerpedBiomeId = BIOMES[0].id;

    this.root = new THREE.Group();
    this.root.name = 'TempleWorldRoot';
    this.scene.add(this.root);

    this.turnSwingPivot = new THREE.Group();
    this.turnSwingPivot.name = 'TurnSwingPivot';
    this.root.add(this.turnSwingPivot);

    this.segments = [];
    this._flames = [];
    this._snowflakes = [];
    this._embers = [];
    this._turnMarkers = [];
    this._obstaclePool = [];
    this._coinPool = [];
    this._powerUpPool = [];
    this._spawnCooldown = 0.9;
    this._nextTurnDistance = 68;
    this._activeTurnSegment = null;
    this._activeTurnMeta = null;
    this._swingAngle = 0;
    this._gapCooldownSegments = 2;

    this._textures = createProceduralTextures();

    // Matte realistic natural PBR materials (roughness 0.78 - 0.94, zero bloom/glare)
    this._mats = {
      stoneLight: new THREE.MeshStandardMaterial({
        color: BIOMES[0].trackColor,
        map: this._textures.stoneTile || null,
        bumpMap: this._textures.stoneBump || null,
        bumpScale: 0.04,
        roughness: 0.88,
        metalness: 0.03,
      }),
      stoneWall: new THREE.MeshStandardMaterial({
        color: 0x857a67,
        map: this._textures.stoneWall || null,
        roughness: 0.88,
        metalness: 0.04,
      }),
      stoneDark: new THREE.MeshStandardMaterial({
        color: BIOMES[0].curbColor,
        roughness: 0.9,
        metalness: 0.04,
      }),
      terrain: new THREE.MeshStandardMaterial({
        color: BIOMES[0].terrainColor,
        roughness: 0.94,
        metalness: 0.02,
      }),
      bark: new THREE.MeshStandardMaterial({
        color: 0x5c3e24,
        map: this._textures.barkDiffuse || null,
        roughness: 0.92,
        metalness: 0.02,
      }),
      foliageDark: new THREE.MeshStandardMaterial({
        color: BIOMES[0].foliageDark,
        roughness: 0.88,
        metalness: 0.02,
      }),
      foliageBright: new THREE.MeshStandardMaterial({
        color: BIOMES[0].foliageBright,
        roughness: 0.85,
        metalness: 0.02,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: BIOMES[0].trimColor,
        roughness: 0.72,
        metalness: 0.15,
      }),
      flame: new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.1,
      }),
      chasmWater: new THREE.MeshStandardMaterial({
        color: BIOMES[0].waterColor,
        map: this._textures.riverWater || null,
        emissive: 0x991b1b,
        emissiveIntensity: 0.65,
        roughness: 0.24,
        metalness: 0.15,
      }),
      waterfall: new THREE.MeshBasicMaterial({
        color: 0xffedd5,
        map: this._textures.waterfall || null,
        transparent: true,
        opacity: 0.88,
      }),
      turnArrow: new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xdc2626,
        emissiveIntensity: 0.72,
        roughness: 0.45,
      }),
    };

    this._initEnvironment();
    this._initPools();
  }

  _buildTurnBranch(dirSign) {
    const branch = new THREE.Group();
    const branchLen = 28;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(branchLen, 0.9, 10.4),
      this._mats.stoneLight,
    );
    deck.position.set(dirSign * (5.2 + branchLen * 0.5), -0.45, 0);
    deck.receiveShadow = true;

    for (const zEdge of [-5.0, 5.0]) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(branchLen, 0.45, 0.7),
        this._mats.stoneDark,
      );
      curb.position.set(dirSign * (5.2 + branchLen * 0.5), 0.2, zEdge);
      branch.add(curb);
    }

    const tree = createForestTree(this._mats);
    tree.position.set(dirSign * 14, -0.4, 7.2);
    branch.add(deck, tree);
    return branch;
  }

  _initEnvironment() {
    this.menuArchway = createTempleArchway(this._mats);
    this.menuArchway.position.set(0, 0, -5.5);
    this.turnSwingPivot.add(this.menuArchway);

    // Wide open rolling horizon terrain on BOTH sides (ZERO solid side walls!)
    this.openTerrainGroup = new THREE.Group();
    for (const side of [-1, 1]) {
      const grassPlain = new THREE.Mesh(
        new THREE.PlaneGeometry(140, 260),
        this._mats.terrain,
      );
      grassPlain.rotation.x = -Math.PI / 2;
      grassPlain.position.set(side * 75.3, -0.45, -60);
      grassPlain.receiveShadow = true;
      this.openTerrainGroup.add(grassPlain);
    }
    this.root.add(this.openTerrainGroup);

    // Open flowing river valley beneath bridges & gaps
    this.riverPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 260),
      this._mats.chasmWater,
    );
    this.riverPlane.rotation.x = -Math.PI / 2;
    this.riverPlane.position.set(0, -3.8, -60);
    this.root.add(this.riverPlane);

    // Light falling snowflakes (visible cleanly during Snowy Mountains biome)
    this._snowGroup = new THREE.Group();
    this._snowGroup.visible = false;
    const flakeGeo = new THREE.SphereGeometry(0.055, 5, 5);
    const flakeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 });
    for (let s = 0; s < 42; s += 1) {
      const flake = new THREE.Mesh(flakeGeo, flakeMat);
      flake.position.set(((s * 17) % 24) - 12, 0.5 + ((s * 11) % 7), 8 - ((s * 19) % 64));
      this._snowGroup.add(flake);
      this._snowflakes.push({ mesh: flake, speed: 1.2 + (s % 4) * 0.4, phase: s });
    }
    this.root.add(this._snowGroup);

    // Rising Doomsday Volcanic Ember Sparks (Ashfall City, Scorched Wasteland & Magma Chasm)
    this._emberGroup = new THREE.Group();
    this._emberGroup.visible = true;
    const emberGeo = new THREE.SphereGeometry(0.065, 5, 5);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.9 });
    for (let e = 0; e < 32; e += 1) {
      const spark = new THREE.Mesh(emberGeo, emberMat);
      spark.position.set(((e * 19) % 24) - 12, (e * 7) % 8, 8 - ((e * 17) % 68));
      this._emberGroup.add(spark);
      this._embers.push({ mesh: spark, speed: 1.5 + (e % 4) * 0.45, phase: e * 0.7 });
    }
    this.root.add(this._emberGroup);

    // Animated Doomsday Solar Eclipse & Molten Vortex Ring high on distant horizon
    this._doomBeacon = new THREE.Group();
    this._doomBeacon.position.set(0, 26, -128);
    const eclipseCore = new THREE.Mesh(
      new THREE.CircleGeometry(7.2, 28),
      new THREE.MeshBasicMaterial({ color: 0x090406 }),
    );
    const eclipseCorona = new THREE.Mesh(
      new THREE.RingGeometry(7.35, 9.4, 36),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide }),
    );
    this._doomOuterRing = new THREE.Mesh(
      new THREE.TorusGeometry(11.4, 0.35, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xdc2626 }),
    );
    this._doomInnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(9.8, 0.24, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    this._doomBeacon.add(eclipseCore, eclipseCorona, this._doomOuterRing, this._doomInnerRing);
    this.root.add(this._doomBeacon);

    for (let i = 0; i < SEGMENT_COUNT; i += 1) {
      const seg = new THREE.Group();
      seg.position.z = DESPAWN_Z - i * SEGMENT_LENGTH - SEGMENT_LENGTH * 0.5;

      // Solid deck
      const solidDeckGroup = new THREE.Group();
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.9, SEGMENT_LENGTH - 0.08),
        this._mats.stoneLight,
      );
      deck.position.y = -0.45;
      deck.receiveShadow = true;
      solidDeckGroup.add(deck);

      // Wide Zipline / Jump Water Gap bridge halves
      const gapDeckGroup = new THREE.Group();
      gapDeckGroup.visible = false;
      const halfLen = (SEGMENT_LENGTH - 5.2) * 0.5;
      const frontHalf = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.9, halfLen),
        this._mats.stoneLight,
      );
      frontHalf.position.set(0, -0.45, (SEGMENT_LENGTH - halfLen) * 0.5);
      frontHalf.receiveShadow = true;
      const backHalf = new THREE.Mesh(
        new THREE.BoxGeometry(10.6, 0.9, halfLen),
        this._mats.stoneLight,
      );
      backHalf.position.set(0, -0.45, -(SEGMENT_LENGTH - halfLen) * 0.5);
      backHalf.receiveShadow = true;
      const warnA = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.1, 0.3), this._mats.trim);
      warnA.position.set(0, 0.02, 2.6);
      const warnB = warnA.clone();
      warnB.position.z = -2.6;
      gapDeckGroup.add(frontHalf, backHalf, warnA, warnB);

      seg.add(solidDeckGroup, gapDeckGroup);

      // Natural track edge curbs
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.35, SEGMENT_LENGTH),
          this._mats.stoneDark,
        );
        curb.position.set(side * 5.05, 0.14, 0);
        curb.receiveShadow = true;
        seg.add(curb);

        const { pillar, flame } = createTorchPillar(this._mats);
        pillar.position.set(side * 5.35, 0, -SEGMENT_LENGTH * 0.25);
        seg.add(pillar);
        this._flames.push(flame);
      }

      // Per-biome modular scenery groups (swapped dynamically every 100m!)
      const forestProps = new THREE.Group();
      const snowProps = new THREE.Group();
      const desertProps = new THREE.Group();
      const riverProps = new THREE.Group();

      const housePalettes = [
        [0xfef3c7, 0x991b1b],
        [0xe0f2fe, 0x1e3a8a],
        [0xfce7f3, 0xbe185d],
        [0xf1f5f9, 0x334155],
      ];
      const towerColors = [0xdbeafe, 0xfde68a, 0xcbd5e1, 0xfecdd3];

      for (const side of [-1, 1]) {
        // Vibrant 3D Houses, Shops, Multi-branch Trees, Bushes & Flower Plants on concrete sidewalks
        const fPalm = createTropicalPalmTree(this._mats);
        fPalm.position.set(side * 6.8, -0.45, side > 0 ? 4.4 : -4.4);
        fPalm.rotation.y = side * 0.4;
        const fTree = createForestTree(this._mats);
        fTree.position.set(side * 9.5, -0.45, side > 0 ? -4.2 : 4.2);
        fTree.scale.setScalar(0.95 + (i % 2) * 0.18);
        const plant = createBushAndFlowers(this._mats);
        plant.position.set(side * 6.4, -0.42, 0);
        forestProps.add(fPalm, fTree, plant);

        if (i % 2 === 0) {
          const [wallC, roofC] = housePalettes[(i + (side > 0 ? 1 : 0)) % housePalettes.length];
          const house = createSuburbanHouse(wallC, roofC);
          house.position.set(side * 16.5, -0.45, 0);
          house.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
          const drivewayCar = createViceSportsCar(side > 0 ? 0xe11d48 : 0x0284c7);
          drivewayCar.position.set(side * 10.6, -0.42, side > 0 ? 5.2 : -5.2);
          drivewayCar.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
          forestProps.add(house, drivewayCar);
        } else {
          const shop = createModernShopHouse(side > 0 ? 0xe11d48 : 0x0284c7);
          shop.position.set(side * 16.2, -0.45, 0);
          shop.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
          forestProps.add(shop);
        }

        if (i % 3 === 0) {
          const tower = createCityTower(
            20 + ((i * 7 + (side > 0 ? 5 : 2)) % 18),
            7.2 + (i % 3) * 1.8,
            towerColors[(i + (side > 0 ? 1 : 0)) % towerColors.length],
          );
          tower.position.set(side * (40 + (i % 2) * 8), -0.5, side * 2);
          forestProps.add(tower);
        }

        const sPine = createSnowPineTree(this._mats);
        sPine.position.set(side * (9.6 + (i % 2) * 2.5), -0.45, side > 0 ? 2.5 : -3.8);
        sPine.scale.setScalar(1.05 + (i % 2) * 0.2);
        const snowMound = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), this._mats.terrain);
        snowMound.scale.set(1.9, 0.55, 1.5);
        snowMound.position.set(side * 12, -0.5, 4);
        snowProps.add(sPine, snowMound);

        const dProp = createDesertPalmOrCactus(this._mats, (i + (side > 0 ? 1 : 0)) % 2 === 0);
        dProp.position.set(side * (9.4 + (i % 2) * 3.0), -0.45, side > 0 ? 3 : -4);
        const mesa = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.8, 2.2, 7), this._mats.stoneDark);
        mesa.scale.set(1.8, 0.75, 1.4);
        mesa.position.set(side * 16.5, 0.4, -2);
        desertProps.add(dProp, mesa);

        const rPalm = createTropicalPalmTree(this._mats);
        rPalm.position.set(side * 13.5, -3.5, 2.5);
        rPalm.scale.setScalar(1.25);
        const wf = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 14), this._mats.waterfall);
        wf.position.set(side * 24, 3.2, -3);
        wf.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        riverProps.add(rPalm, wf);
        if ((i + (side > 0 ? 1 : 0)) % 3 === 0) {
          const yacht = createSpeedBoat();
          yacht.position.set(side * 14.5, -3.75, -1.5);
          yacht.rotation.y = side * 0.15;
          riverProps.add(yacht);
        }
      }

      snowProps.visible = false;
      desertProps.visible = false;
      riverProps.visible = false;
      seg.add(forestProps, snowProps, desertProps, riverProps);

      // Optional overhead stone archway (tracked to hide cleanly before camera Z)
      let archway = null;
      if (i > 1 && i % 3 === 2) {
        archway = createTempleArchway(this._mats);
        archway.position.set(0, 0, -SEGMENT_LENGTH * 0.35);
        seg.add(archway);
      }

      // 90° Turn Visual Branches
      const leftBranch = this._buildTurnBranch(-1);
      leftBranch.visible = false;
      const rightBranch = this._buildTurnBranch(1);
      rightBranch.visible = false;
      const endStopWall = new THREE.Group();
      const jerseyEnd = new THREE.Mesh(
        new THREE.BoxGeometry(11.4, 2.2, 1.3),
        this._mats.stoneWall,
      );
      jerseyEnd.position.set(0, 1.1, 0);
      const chevronSign = new THREE.Mesh(
        new THREE.BoxGeometry(9.8, 1.4, 0.25),
        this._mats.turnArrow,
      );
      chevronSign.position.set(0, 2.65, 0.58);
      endStopWall.add(jerseyEnd, chevronSign);
      endStopWall.position.set(0, 0, -5.8);
      endStopWall.visible = false;

      const leftArrow = createTurnArrowSign(-1, this._mats);
      leftArrow.position.set(-1.8, 0.32, 3.4);
      leftArrow.visible = false;
      const rightArrow = createTurnArrowSign(1, this._mats);
      rightArrow.position.set(1.8, 0.32, 3.4);
      rightArrow.visible = false;

      seg.add(leftBranch, rightBranch, endStopWall, leftArrow, rightArrow);
      this._turnMarkers.push(leftArrow, rightArrow);

      seg.userData = {
        solidDeckGroup,
        gapDeckGroup,
        biomeGroups: {
          forest: forestProps,
          snow: snowProps,
          desert: desertProps,
          river: riverProps,
        },
        leftBranch,
        rightBranch,
        endStopWall,
        leftArrow,
        rightArrow,
        archway,
        hasWaterGap: false,
        turnMode: null,
        turnResolved: false,
      };

      this.turnSwingPivot.add(seg);
      this.segments.push(seg);
    }
  }

  _initPools() {
    const typeCounts = [
      [OBSTACLE_TYPES.CAR_LAMBORGHINI, 6],
      [OBSTACLE_TYPES.CAR_PORSCHE, 6],
      [OBSTACLE_TYPES.CAR_JAGUAR, 6],
      [OBSTACLE_TYPES.HIGH_BEAM, 4],
      [OBSTACLE_TYPES.LOW_BARRIER, 4],
    ];
    for (const [type, count] of typeCounts) {
      for (let i = 0; i < count; i += 1) {
        const obs = new Obstacle(type);
        this.turnSwingPivot.add(obs.getObject3D());
        this._obstaclePool.push(obs);
      }
    }

    for (let i = 0; i < 64; i += 1) {
      const coin = new Collectible({ value: 25 });
      this.turnSwingPivot.add(coin.getObject3D());
      this._coinPool.push(coin);
    }

    const puTypes = [
      POWERUP_TYPES.LIGHTNING,
      POWERUP_TYPES.MAGNET,
      POWERUP_TYPES.SHIELD,
      POWERUP_TYPES.BOOST_PAD,
      POWERUP_TYPES.HOVERBOARD,
      POWERUP_TYPES.JETPACK,
      POWERUP_TYPES.SUPER_SNEAKERS,
    ];
    for (const pType of puTypes) {
      for (let i = 0; i < 2; i += 1) {
        const pu = new PowerUp(pType);
        this.turnSwingPivot.add(pu.getObject3D());
        this._powerUpPool.push(pu);
      }
    }
  }

  _acquireObstacle(type) {
    return this._obstaclePool.find((o) => !o.active && o.type === type) || null;
  }

  _acquireCoin() {
    return this._coinPool.find((c) => !c.active) || null;
  }

  _acquirePowerUp(type) {
    return this._powerUpPool.find((p) => !p.active && p.type === type) || null;
  }

  _applySegmentBiomeProps(seg, biomeId) {
    const groups = seg.userData.biomeGroups;
    if (!groups) return;
    for (const key of Object.keys(groups)) {
      groups[key].visible = key === biomeId;
    }
  }

  _clearSegmentTurnProps(seg) {
    const ud = seg.userData;
    ud.turnMode = null;
    ud.turnResolved = false;
    ud.leftBranch.visible = false;
    ud.rightBranch.visible = false;
    ud.endStopWall.visible = false;
    ud.leftArrow.visible = false;
    ud.rightArrow.visible = false;
    if (this._activeTurnSegment === seg) {
      this._activeTurnSegment = null;
      this._activeTurnMeta = null;
    }
  }

  _configureSegmentFeature(seg) {
    this._clearSegmentTurnProps(seg);
    const activeBiome = BIOMES[this.currentBiomeIndex] || BIOMES[0];
    this._applySegmentBiomeProps(seg, activeBiome.id);

    const ud = seg.userData;

    // 1. Check 90-degree Temple Turn
    if (this.enableTurns && !this._activeTurnSegment && this.distanceTraveled >= this._nextTurnDistance) {
      const modes = ['left', 'right', 'both'];
      const mode = modes[Math.floor(Math.random() * modes.length)];
      ud.hasWaterGap = false;
      ud.solidDeckGroup.visible = true;
      ud.gapDeckGroup.visible = false;

      ud.turnMode = mode;
      ud.turnResolved = false;
      ud.leftBranch.visible = mode === 'left' || mode === 'both';
      ud.rightBranch.visible = mode === 'right' || mode === 'both';
      ud.endStopWall.visible = true;
      ud.leftArrow.visible = mode === 'left' || mode === 'both';
      ud.rightArrow.visible = mode === 'right' || mode === 'both';

      this._activeTurnSegment = seg;
      this._activeTurnMeta = {
        mode,
        allowedDirs: mode === 'both' ? ['left', 'right'] : [mode],
        defaultDir: mode === 'both' ? (Math.random() < 0.5 ? 'left' : 'right') : mode,
        segment: seg,
      };
      this._nextTurnDistance = this.distanceTraveled + this.turnInterval + Math.random() * 22;
      this._gapCooldownSegments = 2;
      return;
    }

    // 2. Clean bridge water gap (passable cleanly by Jump, Super Sneakers, Hoverboard or Jetpack — ZERO Ziplines!)
    if (this._gapCooldownSegments <= 0 && this.distanceTraveled > 36 && Math.random() < this.waterGapChance) {
      ud.hasWaterGap = true;
      ud.solidDeckGroup.visible = false;
      ud.gapDeckGroup.visible = true;
      this._gapCooldownSegments = 2;

      for (let c = -1; c <= 1; c += 1) {
        const coin = this._acquireCoin();
        if (coin) {
          coin.spawn(0, c === 0 ? 2.15 : 1.55, seg.position.z + c * 1.9);
        }
      }
      return;
    }

    ud.hasWaterGap = false;
    ud.solidDeckGroup.visible = true;
    ud.gapDeckGroup.visible = false;
    if (this._gapCooldownSegments > 0) {
      this._gapCooldownSegments -= 1;
    }
  }

  _spawnWave() {
    if (this._activeTurnSegment && Math.abs(this._activeTurnSegment.position.z - (-96)) < 16) {
      return;
    }

    const spawnZ = -96;
    const laneIndices = [0, 1, 2];
    const openLane = laneIndices[Math.floor(Math.random() * laneIndices.length)];

    const blockedLanes = [];
    const spawnTwo = Math.random() < this.doubleObstacleChance;
    for (const idx of laneIndices) {
      if (idx === openLane) continue;
      if (blockedLanes.length === 0 || spawnTwo) {
        blockedLanes.push(idx);
      }
    }

    const carTypes = [
      OBSTACLE_TYPES.CAR_LAMBORGHINI,
      OBSTACLE_TYPES.CAR_PORSCHE,
      OBSTACLE_TYPES.CAR_JAGUAR,
    ];
    const allTypes = [
      OBSTACLE_TYPES.CAR_LAMBORGHINI,
      OBSTACLE_TYPES.CAR_PORSCHE,
      OBSTACLE_TYPES.CAR_JAGUAR,
      OBSTACLE_TYPES.CAR_LAMBORGHINI,
      OBSTACLE_TYPES.CAR_PORSCHE,
      OBSTACLE_TYPES.HIGH_BEAM,
      OBSTACLE_TYPES.LOW_BARRIER,
    ];

    let roofCoinTarget = null;
    for (const laneIdx of blockedLanes) {
      const type = allTypes[Math.floor(Math.random() * allTypes.length)];
      const obs = this._acquireObstacle(type);
      if (obs) {
        const isCar = carTypes.includes(type);
        const hasRamp = isCar && Math.random() < 0.35;
        const extraSpeed = isCar && !hasRamp && Math.random() < 0.28 ? 5.5 + Math.random() * 2.5 : 0;
        obs.spawn(laneIdx, LANES[laneIdx], spawnZ, { hasRamp, extraSpeed });
        if (isCar && extraSpeed === 0 && !roofCoinTarget) {
          roofCoinTarget = { laneX: LANES[laneIdx], roofHeight: obs.roofHeight };
        }
      }
    }

    if (Math.random() < 0.28) {
      const puPoolTypes = [
        POWERUP_TYPES.HOVERBOARD,
        POWERUP_TYPES.JETPACK,
        POWERUP_TYPES.SUPER_SNEAKERS,
        POWERUP_TYPES.SHIELD,
        POWERUP_TYPES.MAGNET,
        POWERUP_TYPES.LIGHTNING,
        POWERUP_TYPES.BOOST_PAD,
      ];
      const chosenType = puPoolTypes[Math.floor(Math.random() * puPoolTypes.length)];
      const pu = this._acquirePowerUp(chosenType);
      if (pu) {
        pu.spawn(LANES[openLane], spawnZ - 4);
      }
    }

    // Spawn rooftop Gold Coins on luxury cars (Subway Surfers roof reward!) OR open-lane coins
    if (roofCoinTarget && Math.random() < 0.65) {
      for (let c = 0; c < 4; c += 1) {
        const coin = this._acquireCoin();
        if (!coin) break;
        coin.spawn(roofCoinTarget.laneX, roofCoinTarget.roofHeight + 0.72, spawnZ + 1.5 - 1.15 * c);
      }
    } else {
      const coinLaneX = LANES[openLane];
      const isArcJump = Math.random() < 0.35;
      for (let c = 0; c < 4; c += 1) {
        const coin = this._acquireCoin();
        if (!coin) break;
        const zPos = spawnZ - 2.4 * c;
        const yPos = isArcJump ? 0.9 + Math.sin((c / 3) * Math.PI) * 1.45 : 0.88;
        coin.spawn(coinLaneX, yPos, zPos);
      }
    }
  }

  getTurnZoneState(options = {}) {
    if (!this._activeTurnSegment || !this._activeTurnMeta) {
      return { inZone: false, missed: false, allowedDirs: [], defaultDir: 'left', cornerZ: -999 };
    }
    const z = this._activeTurnSegment.position.z;
    const resolved = this._activeTurnSegment.userData.turnResolved;
    if (resolved) {
      return { inZone: false, missed: false, allowedDirs: [], defaultDir: 'left', cornerZ: z };
    }
    const minZ = options.wideWindow ? -8.4 : -5.8;
    const maxZ = options.wideWindow ? 3.2 : 2.4;
    return {
      inZone: z >= minZ && z <= maxZ,
      missed: z > maxZ,
      allowedDirs: this._activeTurnMeta.allowedDirs,
      defaultDir: this._activeTurnMeta.defaultDir,
      cornerZ: z,
    };
  }

  commitTurn(dir) {
    if (!this._activeTurnSegment || !this._activeTurnMeta) {
      return false;
    }
    if (!this._activeTurnMeta.allowedDirs.includes(dir)) {
      return false;
    }

    const cornerSeg = this._activeTurnSegment;
    this._clearSegmentTurnProps(cornerSeg);

    for (const obs of this._obstaclePool) {
      if (obs.active && obs.getObject3D().position.z > -28) obs.reset();
    }
    for (const coin of this._coinPool) {
      if (coin.active && coin.getObject3D().position.z > -24) coin.reset();
    }

    for (let i = 0; i < this.segments.length; i += 1) {
      const seg = this.segments[i];
      seg.position.z = DESPAWN_Z - i * SEGMENT_LENGTH - SEGMENT_LENGTH * 0.5;
      seg.userData.hasWaterGap = false;
      seg.userData.solidDeckGroup.visible = true;
      seg.userData.gapDeckGroup.visible = false;
      this._clearSegmentTurnProps(seg);
    }

    this._swingAngle = dir === 'left' ? Math.PI / 2 : -Math.PI / 2;
    this.turnSwingPivot.rotation.y = this._swingAngle;
    this._spawnCooldown = 0.75;
    return true;
  }

  getActiveWaterGaps() {
    const gaps = [];
    for (const seg of this.segments) {
      if (seg.userData.hasWaterGap) {
        gaps.push({
          minZ: seg.position.z - 2.3,
          maxZ: seg.position.z + 2.3,
        });
      }
    }
    return gaps;
  }

  getActiveObstacles() {
    return this._obstaclePool;
  }

  getActiveCollectibles() {
    return this._coinPool;
  }

  getActivePowerUps() {
    return this._powerUpPool;
  }

  getCurrentBiome() {
    return BIOMES[this.currentBiomeIndex] || BIOMES[0];
  }

  /**
   * Spawns an elevated highway of Gold Coins (`y = 7.4`) during Jetpack sky flight.
   * @param {number} [count=16]
   * @param {number} [startZ=-24]
   */
  spawnJetpackSkyCoins(count = 16, startZ = -24) {
    let lane = 1;
    for (let i = 0; i < count; i += 1) {
      if (i % 5 === 0) {
        lane = Math.floor(Math.random() * 3);
      }
      const coin = this._acquireCoin();
      if (!coin) break;
      coin.spawn(LANES[lane], 7.45, startZ - i * 3.8);
    }
  }

  /**
   * Injects optional custom `.glb` houses/trees/plants from `public/assets/models/env/`.
   * @param {'house1'|'house2'|'tree1'|'plant1'} envKey
   * @param {THREE.Object3D|null} envModel
   */
  setCustomEnvModel(envKey, envModel) {
    if (!envModel) return;
    const xPos = envKey === 'house1' || envKey === 'house2' ? 16.4 : envKey === 'tree1' ? 9.5 : 6.4;
    for (let i = 0; i < this.segments.length; i += 1) {
      if ((envKey === 'house1' && i % 2 !== 0) || (envKey === 'house2' && i % 2 === 0)) continue;
      const group = this.segments[i].userData?.biomeGroups?.forest;
      if (!group) continue;
      for (const side of [-1, 1]) {
        const clone = envModel.clone();
        clone.position.set(side * xPos, -0.45, 0);
        if (envKey === 'house1' || envKey === 'house2') {
          clone.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        group.add(clone);
      }
    }
  }

  /**
   * Swaps custom `.glb` luxury car models from `public/assets/models/cars/` onto pooled car obstacles.
   * @param {'lamborghini'|'porsche'|'jaguar'} brandKey
   * @param {THREE.Object3D|null} carModel
   */
  setCustomCarModel(brandKey, carModel) {
    if (!carModel) return;
    const typeMap = {
      lamborghini: OBSTACLE_TYPES.CAR_LAMBORGHINI,
      porsche: OBSTACLE_TYPES.CAR_PORSCHE,
      jaguar: OBSTACLE_TYPES.CAR_JAGUAR,
    };
    const targetType = typeMap[brandKey];
    if (!targetType) return;
    for (const obs of this._obstaclePool) {
      if (obs.type === targetType) {
        obs.setCustomCarModel(carModel.clone());
      }
    }
  }

  /**
   * Swaps custom `.glb` tree meshes onto biome prop slots if loaded via AssetManager.
   * @param {string} biomeId
   * @param {THREE.Object3D|null} treeModel
   */
  setCustomBiomeTree(biomeId, treeModel) {
    if (!treeModel) return;
    for (const seg of this.segments) {
      const group = seg.userData?.biomeGroups?.[biomeId];
      if (!group) continue;
      // Place custom tree right beside the bridge cleanly
      for (const side of [-1, 1]) {
        const clone = treeModel.clone();
        clone.position.set(side * 10.5, -0.45, side * 1.5);
        group.add(clone);
      }
    }
  }

  updateSceneryIdle(elapsed = 0) {
    if (this._textures.riverWater) {
      this._textures.riverWater.offset.y = -(elapsed * 0.16) % 1;
    }
    if (this._textures.waterfall) {
      this._textures.waterfall.offset.y = -(elapsed * 0.55) % 1;
    }

    for (let i = 0; i < this._flames.length; i += 1) {
      const f = this._flames[i];
      const glowPulse = 0.96 + Math.sin(elapsed * 3 + i) * 0.04;
      f.scale.setScalar(glowPulse);
    }

    if (this._snowGroup && this._snowGroup.visible) {
      for (let i = 0; i < this._snowflakes.length; i += 1) {
        const sf = this._snowflakes[i];
        sf.mesh.position.y -= sf.speed * 0.016;
        sf.mesh.position.x += Math.sin(elapsed * 1.5 + sf.phase) * 0.01;
        if (sf.mesh.position.y < -0.2) sf.mesh.position.y = 7.2;
      }
    }

    if (this._emberGroup && this._emberGroup.visible) {
      for (let i = 0; i < this._embers.length; i += 1) {
        const em = this._embers[i];
        em.mesh.position.y += em.speed * 0.022;
        em.mesh.position.x += Math.sin(elapsed * 2.2 + em.phase) * 0.018;
        if (em.mesh.position.y > 8.2) em.mesh.position.y = 0.2;
      }
    }

    if (this._doomBeacon) {
      this._doomOuterRing.rotation.z = elapsed * 0.45;
      this._doomInnerRing.rotation.z = -elapsed * 0.72;
      const pulse = 1 + Math.sin(elapsed * 2.8) * 0.045;
      this._doomBeacon.scale.setScalar(pulse);
    }

    for (let i = 0; i < this._turnMarkers.length; i += 1) {
      const arrow = this._turnMarkers[i];
      if (arrow.visible) {
        arrow.position.y = 0.38 + Math.sin(elapsed * 8) * 0.14;
      }
    }
  }

  _lerpBiomeMaterials(dt) {
    const b = this._targetBiome;
    if (this._lerpedBiomeId !== b.id) {
      this._lerpedBiomeId = b.id;
      this._lerpTargets.stoneLight.setHex(b.trackColor);
      this._lerpTargets.stoneDark.setHex(b.curbColor);
      this._lerpTargets.terrain.setHex(b.terrainColor);
      this._lerpTargets.trim.setHex(b.trimColor);
      this._lerpTargets.foliageDark.setHex(b.foliageDark);
      this._lerpTargets.foliageBright.setHex(b.foliageBright);
      this._lerpTargets.chasmWater.setHex(b.waterColor);
    }

    const alpha = Math.min(1, dt * 1.4);
    this._mats.stoneLight.color.lerp(this._lerpTargets.stoneLight, alpha);
    this._mats.stoneDark.color.lerp(this._lerpTargets.stoneDark, alpha);
    this._mats.terrain.color.lerp(this._lerpTargets.terrain, alpha);
    this._mats.trim.color.lerp(this._lerpTargets.trim, alpha);
    this._mats.foliageDark.color.lerp(this._lerpTargets.foliageDark, alpha);
    this._mats.foliageBright.color.lerp(this._lerpTargets.foliageBright, alpha);
    this._mats.chasmWater.color.lerp(this._lerpTargets.chasmWater, alpha);

    this.openTerrainGroup.visible = !b.showWaterPlane;
    if (this._snowGroup) {
      this._snowGroup.visible = Boolean(b.showSnow);
    }
    if (this._emberGroup) {
      this._emberGroup.visible = Boolean(b.showEmbers);
    }
  }

  update(dt, elapsed = 0, speedMultiplier = 1) {
    const safeDt = Math.min(dt, 0.1);
    this.currentSpeed = Math.min(this.maxSpeed, this.currentSpeed + this.acceleration * safeDt);
    const frameSpeed = this.currentSpeed * speedMultiplier;
    this.distanceTraveled += frameSpeed * safeDt;

    // Seamless 100m dynamic biome transition: Forest -> Snow -> Desert -> River (loops)
    const nextBiomeIdx = Math.floor(this.distanceTraveled / 100) % BIOMES.length;
    if (nextBiomeIdx !== this.currentBiomeIndex) {
      this.currentBiomeIndex = nextBiomeIdx;
      this._targetBiome = BIOMES[nextBiomeIdx];
      if (typeof this.onBiomeChange === 'function') {
        this.onBiomeChange(this._targetBiome);
      }
    }
    this._lerpBiomeMaterials(safeDt);

    if (Math.abs(this._swingAngle) > 0.001) {
      this._swingAngle *= Math.exp(-12 * safeDt);
      if (Math.abs(this._swingAngle) < 0.004) {
        this._swingAngle = 0;
      }
      this.turnSwingPivot.rotation.y = this._swingAngle;
    }

    this.updateSceneryIdle(elapsed + this.distanceTraveled * 0.03);

    if (this.menuArchway.visible) {
      this.menuArchway.position.z += frameSpeed * safeDt;
      if (this.menuArchway.position.z > 2.0) {
        this.menuArchway.visible = false;
      }
    }

    let minZ = Infinity;
    for (const seg of this.segments) {
      if (seg.position.z < minZ) minZ = seg.position.z;
    }

    for (const seg of this.segments) {
      seg.position.z += frameSpeed * safeDt;
      if (seg.userData.archway) {
        seg.userData.archway.visible = seg.position.z + seg.userData.archway.position.z <= 2.0;
      }
      if (seg.position.z - SEGMENT_LENGTH * 0.5 > DESPAWN_Z) {
        seg.position.z = minZ - SEGMENT_LENGTH;
        minZ = seg.position.z;
        this._configureSegmentFeature(seg);
        if (seg.userData.archway) {
          seg.userData.archway.visible = true;
        }
      }
    }

    for (const obs of this._obstaclePool) {
      if (!obs.active) continue;
      obs.update(safeDt, frameSpeed);
      if (obs.getObject3D().position.z > 3.5) obs.reset();
    }

    for (const coin of this._coinPool) {
      if (!coin.active) continue;
      coin.update(safeDt, frameSpeed, elapsed);
      if (coin.getObject3D().position.z > DESPAWN_Z) coin.reset();
    }

    for (const pu of this._powerUpPool) {
      if (!pu.active) continue;
      pu.update(safeDt, frameSpeed, elapsed);
      if (pu.getObject3D().position.z > DESPAWN_Z) pu.reset();
    }

    this._spawnCooldown -= safeDt;
    if (this._spawnCooldown <= 0) {
      this._spawnWave();
      const speedRatio = Math.max(0, (this.currentSpeed - this.baseSpeed) / 10);
      const baseInterval = Math.max(0.54, (0.98 - speedRatio * 0.25) / Math.max(0.5, this.obstacleRate));
      this._spawnCooldown = baseInterval + Math.random() * 0.25;
    }
  }

  applyHeatDifficulty(heatLevel = 1) {
    const h = Math.max(1, Math.min(5, heatLevel || 1));
    this.maxSpeed = 24 + (h - 1) * 2.5;
    this.obstacleRate = 1.0 + (h - 1) * 0.24;
    this.doubleObstacleChance = Math.min(0.9, 0.28 + (h - 1) * 0.16);
    this.waterGapChance = Math.min(0.42, 0.18 + (h - 1) * 0.05);
    this.turnInterval = Math.round(Math.max(38, 70 - (h - 1) * 7));
  }

  configureLevel(levelConfig = {}) {
    const {
      baseSpeed = 14.5,
      maxSpeed = 26,
      obstacleRate = 1.0,
      doubleObstacleChance = 0.35,
      waterGapChance = 0.24,
      turnInterval = 68,
    } = levelConfig;

    this.baseSpeed = baseSpeed;
    this.maxSpeed = maxSpeed;
    this.currentSpeed = baseSpeed;
    this.obstacleRate = obstacleRate;
    this.doubleObstacleChance = doubleObstacleChance;
    this.waterGapChance = waterGapChance;
    this.turnInterval = turnInterval;
  }

  applyMapStyle(mapConfig) {
    if (!mapConfig) return;
    if (typeof mapConfig.trackRoughness === 'number') {
      this._mats.stoneLight.roughness = Math.max(0.75, mapConfig.trackRoughness);
    }
  }

  reset() {
    this.currentSpeed = this.baseSpeed;
    this.distanceTraveled = 0;
    this.currentBiomeIndex = 0;
    this._targetBiome = BIOMES[0];
    this._lerpTargets = {
      stoneLight: new THREE.Color(BIOMES[0].trackColor),
      stoneDark: new THREE.Color(BIOMES[0].curbColor),
      terrain: new THREE.Color(BIOMES[0].terrainColor),
      trim: new THREE.Color(BIOMES[0].trimColor),
      foliageDark: new THREE.Color(BIOMES[0].foliageDark),
      foliageBright: new THREE.Color(BIOMES[0].foliageBright),
      chasmWater: new THREE.Color(BIOMES[0].waterColor),
    };
    this._lerpedBiomeId = BIOMES[0].id;
    this._spawnCooldown = 0.9;
    this._nextTurnDistance = this.turnInterval;
    this._gapCooldownSegments = 2;
    this._swingAngle = 0;
    this.turnSwingPivot.rotation.y = 0;
    this._activeTurnSegment = null;
    this._activeTurnMeta = null;

    // Immediately snap materials back to Forest biome
    this._mats.stoneLight.color.setHex(BIOMES[0].trackColor);
    this._mats.stoneDark.color.setHex(BIOMES[0].curbColor);
    this._mats.terrain.color.setHex(BIOMES[0].terrainColor);
    this._mats.trim.color.setHex(BIOMES[0].trimColor);
    this._mats.foliageDark.color.setHex(BIOMES[0].foliageDark);
    this._mats.foliageBright.color.setHex(BIOMES[0].foliageBright);
    this._mats.chasmWater.color.setHex(BIOMES[0].waterColor);
    this.openTerrainGroup.visible = true;
    if (this._snowGroup) this._snowGroup.visible = false;
    if (this._emberGroup) this._emberGroup.visible = true;

    this.menuArchway.position.set(0, 0, -5.5);
    this.menuArchway.visible = true;

    for (let i = 0; i < this.segments.length; i += 1) {
      const seg = this.segments[i];
      seg.position.z = DESPAWN_Z - i * SEGMENT_LENGTH - SEGMENT_LENGTH * 0.5;
      seg.userData.hasWaterGap = false;
      seg.userData.solidDeckGroup.visible = true;
      seg.userData.gapDeckGroup.visible = false;
      if (seg.userData.archway) {
        seg.userData.archway.visible = true;
      }
      this._applySegmentBiomeProps(seg, BIOMES[0].id);
      this._clearSegmentTurnProps(seg);
    }

    for (const obs of this._obstaclePool) obs.reset();
    for (const coin of this._coinPool) coin.reset();
    for (const pu of this._powerUpPool) pu.reset();
  }
}

export default SpawnManager;
