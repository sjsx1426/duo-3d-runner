import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { disposeObject3DResources } from '../core/SceneManager.js';

export const ALL_CHARACTER_IDS = [
  'alok',
  'chrono',
  'kelly',
  'hayato',
  'skyler',
  'k',
  'moco',
  'caroline',
  'maxim',
  'kla',
];

/**
 * Default asset paths for the 10 Free Fire characters (`public/assets/models/characters/<id>.glb`)
 * plus legacy char1/char2 aliases for backwards-compatible tests.
 */
export const CHARACTER_PATHS = {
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

/**
 * Resolves a public asset path cleanly against Vite's configured BASE_URL.
 * @param {string} relativePath
 * @returns {string}
 */
function resolveAssetUrl(relativePath) {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const base =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}

let cachedFabricBump = null;
function getFabricBumpTexture() {
  if (typeof document === 'undefined') {
    return null;
  }
  if (cachedFabricBump) {
    return cachedFabricBump;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? '#9c9c9c' : '#646464';
    ctx.fillRect(0, y, 128, 2);
  }
  for (let x = 0; x < 128; x += 4) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, 0, 2, 128);
  }
  cachedFabricBump = new THREE.CanvasTexture(canvas);
  cachedFabricBump.wrapS = THREE.RepeatWrapping;
  cachedFabricBump.wrapT = THREE.RepeatWrapping;
  cachedFabricBump.repeat.set(3, 3);
  return cachedFabricBump;
}

/**
 * Enables shadow casting/receiving and PBR RoomEnvironment reflections across all meshes.
 * @param {THREE.Object3D} root
 */
function enableShadows(root) {
  const fabricBump = getFabricBumpTexture();
  root.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material && child.material.isMeshStandardMaterial) {
        child.material.envMapIntensity = 1.2;
        if (
          fabricBump &&
          !child.material.bumpMap &&
          (child.material.name === 'cosmeticPrimary' || child.material.name === 'cosmeticSecondary')
        ) {
          child.material.bumpMap = fabricBump;
          child.material.bumpScale = 0.018;
        }
      }
    }
  });
}

/**
 * Normalizes a loaded character model so it stands upright at y = 0, centered on X/Z,
 * scaled uniformly to targetHeight, with shadows enabled on all meshes.
 * @param {THREE.Object3D} model
 * @param {number} [targetHeight=1.85]
 * @returns {THREE.Group}
 */
export function normalizeCharacterModel(model, targetHeight = 1.85) {
  const wrapper = new THREE.Group();
  wrapper.name = model.name ? `Normalized_${model.name}` : 'NormalizedCharacter';

  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  if (size.y > 0.0001 && Number.isFinite(size.y)) {
    const scaleFactor = targetHeight / size.y;
    model.scale.multiplyScalar(scaleFactor);
    model.updateMatrixWorld(true);
    box.setFromObject(model);
    box.getCenter(center);
  }

  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;

  wrapper.add(model);
  if (model.userData?.joints) {
    wrapper.userData.joints = model.userData.joints;
  }
  wrapper.userData.normalizedHeight = targetHeight;

  enableShadows(wrapper);
  return wrapper;
}

/**
 * Builds an articulated two-segment arm (shoulder sphere, tapered upper arm, elbow joint, forearm, hand).
 */
function createArmRig({
  side,
  shoulderY,
  shoulderX,
  upperLen,
  lowerLen,
  radiusTop,
  radiusMid,
  radiusWrist,
  sleeveMat,
  skinMat,
  accentMat,
  fullSleeve = false,
  cuffMat = null,
}) {
  const upper = new THREE.Group();
  upper.name = side === 'left' ? 'leftArm' : 'rightArm';
  upper.position.set(shoulderX, shoulderY, 0);

  const shoulder = new THREE.Mesh(
    new THREE.SphereGeometry(radiusTop * 1.12, 12, 10),
    sleeveMat,
  );
  const upperMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusMid, upperLen, 12),
    sleeveMat,
  );
  upperMesh.position.y = -upperLen * 0.5;

  const elbow = new THREE.Group();
  elbow.name = side === 'left' ? 'leftElbow' : 'rightElbow';
  elbow.position.y = -upperLen;

  const forearmMat = fullSleeve ? sleeveMat : skinMat;
  const elbowSphere = new THREE.Mesh(
    new THREE.SphereGeometry(radiusMid * 0.96, 10, 8),
    forearmMat,
  );
  const forearmMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusMid * 0.95, radiusWrist, lowerLen, 12),
    forearmMat,
  );
  forearmMesh.position.y = -lowerLen * 0.5;

  const bracer = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusWrist * 1.25, radiusWrist * 1.15, lowerLen * 0.36, 12),
    cuffMat || accentMat,
  );
  bracer.position.y = -lowerLen * 0.78;

  const hand = new THREE.Mesh(new THREE.SphereGeometry(radiusWrist * 1.25, 10, 8), skinMat);
  hand.scale.set(0.95, 1.15, 0.85);
  hand.position.y = -lowerLen - 0.03;

  elbow.add(elbowSphere, forearmMesh, bracer, hand);
  upper.add(shoulder, upperMesh, elbow);
  return { upper, elbow };
}

/**
 * Builds an articulated two-segment leg (hip, tapered thigh, knee joint, shin, sculpted boot/cleat).
 */
function createLegRig({
  side,
  hipX,
  hipY,
  thighLen,
  shinLen,
  radiusHip,
  radiusKnee,
  radiusAnkle,
  pantsMat,
  bootMat,
  shinMat = null,
}) {
  const upper = new THREE.Group();
  upper.name = side === 'left' ? 'leftLeg' : 'rightLeg';
  upper.position.set(hipX, hipY, 0);

  const hipBall = new THREE.Mesh(new THREE.SphereGeometry(radiusHip * 1.02, 12, 10), pantsMat);
  const thighMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusHip, radiusKnee, thighLen, 12),
    pantsMat,
  );
  thighMesh.position.y = -thighLen * 0.5;

  const knee = new THREE.Group();
  knee.name = side === 'left' ? 'leftKnee' : 'rightKnee';
  knee.position.y = -thighLen;

  const lowerMat = shinMat || pantsMat;
  const kneeBall = new THREE.Mesh(new THREE.SphereGeometry(radiusKnee * 1.02, 10, 8), lowerMat);
  const shinMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusKnee * 0.96, radiusAnkle, shinLen, 12),
    lowerMat,
  );
  shinMesh.position.y = -shinLen * 0.5;

  const bootCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusAnkle * 1.28, radiusAnkle * 1.18, 0.16, 12),
    bootMat,
  );
  bootCuff.position.y = -shinLen + 0.05;

  const bootFoot = new THREE.Mesh(
    new THREE.CapsuleGeometry(radiusAnkle * 1.05, 0.14, 6, 10),
    bootMat,
  );
  bootFoot.rotation.x = Math.PI / 2;
  bootFoot.scale.set(1.05, 1.0, 0.72);
  bootFoot.position.set(0, -shinLen - 0.02, -0.05);

  knee.add(kneeBall, shinMesh, bootCuff, bootFoot);
  upper.add(hipBall, thighMesh, knee);
  return { upper, knee };
}

/**
 * Creates cosmetic prop meshes (golden crown, cyber visor, stealth cape) attached cleanly to a character rig.
 * @param {THREE.Group} head
 * @param {THREE.Group} torso
 * @param {THREE.Material} accentMat
 * @returns {{ crown: THREE.Group, visor: THREE.Mesh, cape: THREE.Mesh }}
 */
function attachCosmeticProps(head, torso, accentMat) {
  const crown = new THREE.Group();
  crown.name = 'Prop_crown';
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.85,
    roughness: 0.2,
  });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.028, 8, 18), crownMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.175;
  crown.add(band);
  for (let i = 0; i < 5; i += 1) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), crownMat);
    const angle = (i / 5) * Math.PI * 2;
    spike.position.set(Math.cos(angle) * 0.145, 0.24, Math.sin(angle) * 0.145);
    crown.add(spike);
  }
  crown.visible = false;
  head.add(crown);

  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.09, 16, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.2,
      side: THREE.DoubleSide,
    }),
  );
  visor.name = 'Prop_visor';
  visor.position.set(0, 0.03, -0.01);
  visor.visible = false;
  head.add(visor);

  const cape = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.88, 0.04),
    accentMat,
  );
  cape.name = 'Prop_cape';
  cape.position.set(0, -0.18, 0.22);
  cape.rotation.x = 0.18;
  cape.visible = false;
  torso.add(cape);

  return { crown, visor, cape };
}

/**
 * Builds a sculpted humanoid head with chin, nose, eyes, brows, and ears facing -Z.
 */
function buildSculptedHead(skinMat, hairMat, scaleX = 0.94) {
  const head = new THREE.Group();
  head.name = 'head';

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), skinMat);
  cranium.scale.set(scaleX, 1.06, 1.02);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), skinMat);
  jaw.scale.set(scaleX * 0.88, 0.78, 0.92);
  jaw.position.set(0, -0.08, -0.025);

  const nose = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.035, 4, 6), skinMat);
  nose.rotation.x = -0.35;
  nose.position.set(0, -0.01, -0.165);

  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), eyeWhiteMat);
    eye.scale.set(1.1, 0.85, 0.55);
    eye.position.set(side * 0.056, 0.025, -0.148);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), pupilMat);
    pupil.position.set(side * 0.056, 0.025, -0.16);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.04, 4, 6), hairMat);
    brow.rotation.z = Math.PI / 2 + side * 0.12;
    brow.position.set(side * 0.058, 0.06, -0.152);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
    ear.scale.set(0.5, 1.0, 0.75);
    ear.position.set(side * (0.16 * scaleX), 0.0, 0.0);

    head.add(eye, pupil, brow, ear);
  }

  head.add(cranium, jaw, nose);
  return head;
}

/**
 * Builds the smooth sculpted Male humanoid ("Arjun — Temple Explorer") when char1.glb is absent.
 * @returns {THREE.Group}
 */
function attachNorseArmorGear(torso, accentMat, secondaryMat, weaponColor = 0x38bdf8) {
  // Heavy Norse layered shoulder pauldrons
  const pauldronGeo = new THREE.SphereGeometry(0.115, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(pauldronGeo, secondaryMat);
    pad.scale.set(1.15, 0.9, 1.05);
    pad.position.set(side * 0.27, 0.28, 0);
    pad.rotation.z = -side * 0.35;
    torso.add(pad);
  }

  // Diagonal leather baldric strap across chest
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.56, 0.31), secondaryMat);
  strap.rotation.z = 0.52;
  strap.position.set(0, 0.02, 0);
  torso.add(strap);

  // Runic Leviathan Frost Axe / War Blade strapped diagonally across the back
  const weapon = new THREE.Group();
  weapon.position.set(0.04, 0.08, 0.23);
  weapon.rotation.z = -0.58;

  const haft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.92, 8),
    secondaryMat,
  );
  const axeHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.16, 0.04),
    accentMat,
  );
  axeHead.position.set(0.11, 0.32, 0);
  const frostEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.2, 0.048),
    new THREE.MeshBasicMaterial({ color: weaponColor }),
  );
  frostEdge.position.set(0.22, 0.32, 0);

  weapon.add(haft, axeHead, frostEdge);
  torso.add(weapon);
}

/**
 * Builds the smooth sculpted Norse Spartan Male humanoid ("Kratos / Arjun") when char1.glb is absent.
 * @returns {THREE.Group}
 */
export function createProceduralChar1() {
  const root = new THREE.Group();
  root.name = 'Procedural_char1';

  const primaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticPrimary',
    color: 0x3f2e26,
    roughness: 0.52,
    metalness: 0.28,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticSecondary',
    color: 0x1f242d,
    roughness: 0.58,
    metalness: 0.32,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticAccent',
    color: 0xb91c1c,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.55,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd1c4b8, // Ashen Spartan complexion
    roughness: 0.62,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1b1410,
    roughness: 0.78,
  });

  const pelvisGroup = new THREE.Group();
  pelvisGroup.name = 'pelvis';

  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.y = 1.08;

  // Broad muscular Norse warrior torso
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.195, 0.44, 16), primaryMat);
  chest.scale.set(1.16, 1, 0.76);
  chest.position.y = 0.11;

  // Iconic crimson Spartan war-paint diagonal slash
  const warPaint = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.32), accentMat);
  warPaint.rotation.z = -0.45;
  warPaint.position.set(-0.04, 0.12, -0.01);

  const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.2, 0.22, 16), primaryMat);
  abdomen.scale.set(1.08, 1, 0.75);
  abdomen.position.y = -0.18;

  const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 12), secondaryMat);
  pelvisMesh.scale.set(1.1, 0.68, 0.8);
  pelvisMesh.position.y = -0.29;

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.036, 8, 18), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.12, 0.84, 1);
  belt.position.y = -0.23;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 12), skinMat);
  neck.position.y = 0.36;

  torso.add(chest, warPaint, abdomen, pelvisMesh, belt, neck);
  attachNorseArmorGear(torso, accentMat, secondaryMat, 0x38bdf8);

  const head = buildSculptedHead(skinMat, hairMat, 0.96);
  head.position.y = 0.52;

  // Warrior beard + crimson brow tattoo
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), hairMat);
  beard.scale.set(0.88, 0.95, 0.85);
  beard.position.set(0, -0.1, -0.055);
  const browTat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.02), accentMat);
  browTat.position.set(-0.065, 0.05, -0.155);
  head.add(beard, browTat);
  torso.add(head);

  const { upper: leftArm, elbow: leftElbow } = createArmRig({
    side: 'left',
    shoulderY: 0.25,
    shoulderX: -0.29,
    upperLen: 0.28,
    lowerLen: 0.26,
    radiusTop: 0.072,
    radiusMid: 0.058,
    radiusWrist: 0.046,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
  });
  const { upper: rightArm, elbow: rightElbow } = createArmRig({
    side: 'right',
    shoulderY: 0.25,
    shoulderX: 0.29,
    upperLen: 0.28,
    lowerLen: 0.26,
    radiusTop: 0.072,
    radiusMid: 0.058,
    radiusWrist: 0.046,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
  });
  torso.add(leftArm, rightArm);

  const { upper: leftLeg, knee: leftKnee } = createLegRig({
    side: 'left',
    hipX: -0.115,
    hipY: 0.79,
    thighLen: 0.39,
    shinLen: 0.37,
    radiusHip: 0.095,
    radiusKnee: 0.074,
    radiusAnkle: 0.056,
    pantsMat: secondaryMat,
    bootMat: primaryMat,
  });
  const { upper: rightLeg, knee: rightKnee } = createLegRig({
    side: 'right',
    hipX: 0.115,
    hipY: 0.79,
    thighLen: 0.39,
    shinLen: 0.37,
    radiusHip: 0.095,
    radiusKnee: 0.074,
    radiusAnkle: 0.056,
    pantsMat: secondaryMat,
    bootMat: primaryMat,
  });

  const props = attachCosmeticProps(head, torso, accentMat);
  pelvisGroup.add(torso, leftLeg, rightLeg);
  root.add(pelvisGroup);
  root.userData.joints = {
    pelvis: pelvisGroup,
    torso,
    head,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
  };
  root.userData.cosmeticParts = { primaryMat, secondaryMat, accentMat, props };

  enableShadows(root);
  return root;
}

/**
 * Builds the smooth sculpted Female humanoid ("Maya — Relic Hunter") when char2.glb is absent.
 * @returns {THREE.Group}
 */
export function createProceduralChar2() {
  const root = new THREE.Group();
  root.name = 'Procedural_char2';

  const primaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticPrimary',
    color: 0x0e7490,
    roughness: 0.4,
    metalness: 0.22,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticSecondary',
    color: 0x334155,
    roughness: 0.58,
    metalness: 0.15,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticAccent',
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.3,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6ad82,
    roughness: 0.6,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x2a1810,
    roughness: 0.72,
  });

  const pelvisGroup = new THREE.Group();
  pelvisGroup.name = 'pelvis';

  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.y = 1.07;

  // Sleek sculpted female silhouette with waist taper & tunic skirt flare
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.38, 16), primaryMat);
  chest.scale.set(1.04, 1, 0.72);
  chest.position.y = 0.12;

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.185, 0.24, 16), primaryMat);
  waist.scale.set(1.02, 1, 0.74);
  waist.position.y = -0.17;

  const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.178, 14, 12), secondaryMat);
  pelvisMesh.scale.set(1.08, 0.68, 0.78);
  pelvisMesh.position.y = -0.29;

  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 8, 18), accentMat);
  sash.rotation.x = Math.PI / 2;
  sash.scale.set(1.06, 0.8, 1);
  sash.position.y = -0.15;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.065, 0.14, 12), skinMat);
  neck.position.y = 0.35;

  const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.42, 10), secondaryMat);
  quiver.position.set(0.11, 0.08, 0.16);
  quiver.rotation.z = -0.28;

  torso.add(chest, waist, pelvisMesh, sash, neck, quiver);
  attachNorseArmorGear(torso, accentMat, secondaryMat, 0x34d399);

  const head = buildSculptedHead(skinMat, hairMat, 0.9);
  head.position.y = 0.49;

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.168, 14, 12), hairMat);
  hairCap.scale.set(0.95, 0.94, 1.03);
  hairCap.position.set(0, 0.05, 0.02);

  const hairBand = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.02, 8, 18), accentMat);
  hairBand.rotation.x = Math.PI / 2 + 0.15;
  hairBand.position.set(0, 0.08, 0.01);

  // Flowing articulated ponytail
  const ponytail = new THREE.Group();
  ponytail.name = 'ponytail';
  ponytail.position.set(0, 0.08, 0.165);
  const ponyTie = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), accentMat);
  const ponyMid = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 10), hairMat);
  ponyMid.rotation.x = 0.45;
  ponyMid.position.set(0, -0.09, 0.08);
  const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 8), hairMat);
  ponyTip.rotation.x = Math.PI * 0.85;
  ponyTip.position.set(0, -0.24, 0.15);
  ponytail.add(ponyTie, ponyMid, ponyTip);

  head.add(hairCap, hairBand, ponytail);
  torso.add(head);

  const { upper: leftArm, elbow: leftElbow } = createArmRig({
    side: 'left',
    shoulderY: 0.24,
    shoulderX: -0.235,
    upperLen: 0.26,
    lowerLen: 0.24,
    radiusTop: 0.055,
    radiusMid: 0.046,
    radiusWrist: 0.038,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
  });
  const { upper: rightArm, elbow: rightElbow } = createArmRig({
    side: 'right',
    shoulderY: 0.24,
    shoulderX: 0.235,
    upperLen: 0.26,
    lowerLen: 0.24,
    radiusTop: 0.055,
    radiusMid: 0.046,
    radiusWrist: 0.038,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
  });
  torso.add(leftArm, rightArm);

  const { upper: leftLeg, knee: leftKnee } = createLegRig({
    side: 'left',
    hipX: -0.1,
    hipY: 0.78,
    thighLen: 0.39,
    shinLen: 0.36,
    radiusHip: 0.082,
    radiusKnee: 0.062,
    radiusAnkle: 0.048,
    pantsMat: secondaryMat,
    bootMat: primaryMat,
  });
  const { upper: rightLeg, knee: rightKnee } = createLegRig({
    side: 'right',
    hipX: 0.1,
    hipY: 0.78,
    thighLen: 0.39,
    shinLen: 0.36,
    radiusHip: 0.082,
    radiusKnee: 0.062,
    radiusAnkle: 0.048,
    pantsMat: secondaryMat,
    bootMat: primaryMat,
  });

  const props = attachCosmeticProps(head, torso, accentMat);
  pelvisGroup.add(torso, leftLeg, rightLeg);
  root.add(pelvisGroup);
  root.userData.joints = {
    pelvis: pelvisGroup,
    torso,
    head,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    ponytail,
  };
  root.userData.cosmeticParts = { primaryMat, secondaryMat, accentMat, props };

  enableShadows(root);
  return root;
}

export const SIGNATURE_CHARACTER_CONFIGS = {
  alok: {
    gender: 'male',
    primary: 0xb91c1c, // Red/black DJ jacket
    secondary: 0x111827, // Black trousers
    accent: 0xfacc15, // Gold trim
    innerColor: 0x18181b,
    bootColor: 0x111827,
    skin: 0xcf946b,
    hair: 0x181310,
    outfit: 'streetJacket',
    hairStyle: 'wavy',
    sunglasses: true,
    headphones: true,
    fullSleeve: true,
    roughness: 0.42,
  },
  chrono: {
    gender: 'male',
    primary: 0x0284c7, // Futuristic blue cyber armor
    secondary: 0xf8fafc, // Crisp white tech legs
    accent: 0x22d3ee, // Cyan core
    bootColor: 0x0f172a,
    skin: 0xd8a37e,
    hair: 0x1e140e,
    outfit: 'cyberArmor',
    hairStyle: 'sleek',
    fullSleeve: true,
    roughness: 0.34,
    metalness: 0.48,
  },
  kelly: {
    gender: 'female',
    primary: 0xfacc15, // Iconic bright yellow athletic tracksuit
    secondary: 0x18181b, // Black track pants
    accent: 0xfef08a,
    bootColor: 0xfacc15,
    skin: 0xe6b48e,
    hair: 0x3b2416,
    outfit: 'tracksuit',
    hairStyle: 'highPonytail',
    fullSleeve: true,
  },
  hayato: {
    gender: 'male',
    primary: 0x1d4ed8, // Royal blue samurai jacket
    secondary: 0x0f172a, // Dark samurai hakama trousers
    accent: 0xf8fafc, // White sash & trim
    innerColor: 0x0f172a,
    bootColor: 0x1e293b,
    skin: 0xdeb08c,
    hair: 0x181310,
    outfit: 'samurai',
    hairStyle: 'cropped',
    headband: 0xf8fafc,
    katana: true,
    fullSleeve: true,
  },
  skyler: {
    gender: 'male',
    primary: 0xf8fafc, // Crisp white celebrity suit jacket
    secondary: 0x111827, // Tailored black dress pants
    accent: 0xfbbf24, // Gold tie/lapels
    innerColor: 0x09090b,
    bootColor: 0x09090b,
    skin: 0xd69f78,
    hair: 0x1c1410,
    outfit: 'streetJacket',
    hairStyle: 'sleek',
    sunglasses: true,
    fullSleeve: true,
  },
  k: {
    gender: 'male',
    primary: 0x991b1b, // Crimson red martial arts vest
    secondary: 0x09090b, // Black martial arts trousers
    accent: 0xf59e0b, // Gold gi belt
    bootColor: 0x1c1917,
    skin: 0xc9916a,
    hair: 0x161210,
    outfit: 'jersey',
    hairStyle: 'styledBeard',
    headband: 0xdc2626,
    wristbands: 0x09090b,
    fullSleeve: false,
  },
  moco: {
    gender: 'female',
    primary: 0x6b21a8, // Cyberpunk purple jacket
    secondary: 0x09090b, // Black pants
    accent: 0x22d3ee, // Neon cyan accents
    innerColor: 0x111827,
    bootColor: 0x09090b,
    skin: 0xe2af8c,
    hair: 0x181312,
    hairHighlight: 0x22d3ee,
    outfit: 'tactical',
    hairStyle: 'sleek',
    utilityBelt: true,
    fullSleeve: true,
  },
  caroline: {
    gender: 'female',
    primary: 0xf1f5f9, // Pearl white blazer top
    secondary: 0x1e3a8a, // Navy school uniform skirt/pants
    accent: 0xdc2626, // Crimson tie & sash
    bootColor: 0x1e293b,
    skin: 0xebd0ba,
    hair: 0x22150e,
    outfit: 'traditional',
    hairStyle: 'longFlowing',
    headband: 0x1e3a8a,
    fullSleeve: true,
  },
  maxim: {
    gender: 'male',
    primary: 0xdc2626, // Bright red hoodie jacket
    secondary: 0x1e293b, // Dark jeans
    accent: 0xf8fafc, // White hoodie drawstrings & trim
    innerColor: 0x111827,
    bootColor: 0x991b1b,
    skin: 0xd8a886,
    hair: 0xe2e8f0, // Silver-white spiked hair
    outfit: 'hoodie',
    hairStyle: 'spiky',
    fullSleeve: true,
  },
  kla: {
    gender: 'male',
    primary: 0x111827, // Black sleeveless fighter vest
    secondary: 0x1c1917, // Black Muay Thai shorts/pants
    accent: 0xef4444, // Red Muay Thai waist & hand wraps
    bootColor: 0xef4444,
    skin: 0xc28a62,
    hair: 0x15110f,
    outfit: 'jersey',
    hairStyle: 'cropped',
    wristbands: 0xef4444,
    fullSleeve: false,
  },
};

function addSignatureOutfit(torso, cfg, primaryMat, secondaryMat, accentMat) {
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: cfg.innerColor ?? cfg.accent,
    roughness: 0.45,
    metalness: 0.15,
  });

  if (cfg.outfit === 'jersey') {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.024, 8, 16),
      new THREE.MeshStandardMaterial({ color: cfg.collarColor ?? cfg.accent, roughness: 0.35 }),
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.3, -0.02);
    const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.31), accentMat);
    chestStripe.position.set(0, 0.14, -0.01);
    torso.add(collar, chestStripe);
  } else if (cfg.outfit === 'biker' || cfg.outfit === 'streetJacket' || cfg.outfit === 'samurai') {
    const innerTee = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.29), darkMetalMat);
    innerTee.position.set(0, 0.04, -0.04);
    for (const side of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.42, 0.06), primaryMat);
      lapel.position.set(side * 0.12, 0.08, -0.155);
      lapel.rotation.z = side * 0.12;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.07), accentMat);
      trim.position.set(side * 0.1, 0.08, -0.16);
      torso.add(lapel, trim);
    }
    torso.add(innerTee);
  } else if (cfg.outfit === 'cyberArmor') {
    const armorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.34), secondaryMat);
    armorPlate.position.set(0, 0.12, 0);
    const arcCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.36, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
      }),
    );
    arcCore.rotation.x = Math.PI / 2;
    arcCore.position.set(0, 0.14, -0.02);
    torso.add(armorPlate, arcCore);
  } else if (cfg.outfit === 'hoodie') {
    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.055, 10, 18), primaryMat);
    hoodCollar.rotation.x = Math.PI / 2 + 0.28;
    hoodCollar.position.set(0, 0.33, 0.04);
    const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.29), primaryMat);
    frontPocket.position.set(0, -0.1, -0.03);
    torso.add(hoodCollar, frontPocket);
  } else if (cfg.outfit === 'tactical') {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.33), accentMat);
    vest.position.set(0, 0.1, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.11, 12, 1, true), primaryMat);
    collar.position.set(0, 0.34, 0);
    torso.add(vest, collar);
  } else if (cfg.outfit === 'traditional') {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.42, 18), secondaryMat);
    skirt.scale.set(1.06, 1, 0.8);
    skirt.position.set(0, -0.39, 0);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.28), accentMat);
    tie.position.set(0, 0.12, -0.02);
    torso.add(skirt, tie);
  } else if (cfg.outfit === 'tracksuit') {
    const zipLine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.26), accentMat);
    zipLine.position.set(0, 0.04, -0.02);
    const trackCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.1, 12), accentMat);
    trackCollar.position.set(0, 0.34, 0);
    torso.add(zipLine, trackCollar);
  }

  if (cfg.katana) {
    // Diagonal Hayato samurai katana scabbard on back
    const katanaGroup = new THREE.Group();
    katanaGroup.position.set(0.05, 0.06, 0.22);
    katanaGroup.rotation.z = -0.62;
    const scabbard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.02, 0.96, 8),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.6 }),
    );
    const guard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 }),
    );
    guard.position.y = 0.34;
    katanaGroup.add(scabbard, guard);
    torso.add(katanaGroup);
  }

  if (cfg.utilityBelt) {
    for (const side of [-1, 1]) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.07), accentMat);
      pouch.position.set(side * 0.18, -0.24, -0.08);
      torso.add(pouch);
    }
  }
}

function addSignatureHair(head, cfg, hairMat) {
  let ponytail = null;
  const beardMat = cfg.beardColor
    ? new THREE.MeshStandardMaterial({ color: cfg.beardColor, roughness: 0.78 })
    : hairMat;

  if (cfg.hairStyle === 'spiky') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 12), hairMat);
    cap.position.set(0, 0.055, 0.01);
    head.add(cap);
    for (let i = 0; i < 6; i += 1) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 6), hairMat);
      spike.position.set((i % 2 === 0 ? -1 : 1) * 0.04, 0.2 + (i % 3) * 0.02, -0.07 + i * 0.032);
      spike.rotation.x = -0.3 + i * 0.08;
      head.add(spike);
    }
  } else if (cfg.hairStyle === 'cropped' || cfg.hairStyle === 'sleek') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), hairMat);
    cap.scale.set(0.98, 0.94, 1.04);
    cap.position.set(0, 0.05, 0.015);
    head.add(cap);
    if (cfg.hairStyle === 'sleek') {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.22), hairMat);
      crest.position.set(0.02, 0.165, -0.01);
      head.add(crest);
    }
  } else if (cfg.hairStyle === 'saltPepper' || cfg.hairStyle === 'styledBeard' || cfg.hairStyle === 'wavy') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.172, 14, 12), hairMat);
    cap.scale.set(1.0, 0.98, 1.05);
    cap.position.set(0, 0.055, 0.015);
    const waveTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.15, 6, 10), hairMat);
    waveTop.rotation.x = Math.PI / 2 - 0.18;
    waveTop.position.set(0, 0.18, -0.01);
    head.add(cap, waveTop);
    if (cfg.hairStyle !== 'wavy') {
      const beard = new THREE.Mesh(new THREE.SphereGeometry(0.132, 12, 10), beardMat);
      beard.scale.set(0.88, 0.92, 0.85);
      beard.position.set(0, -0.098, -0.052);
      head.add(beard);
    }
  } else if (cfg.hairStyle === 'longFlowing' || cfg.hairStyle === 'longStraight') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), hairMat);
    cap.scale.set(0.96, 0.96, 1.04);
    cap.position.set(0, 0.055, 0.02);
    const backMane = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, cfg.hairStyle === 'longFlowing' ? 0.21 : 0.16, 0.56, 12),
      hairMat,
    );
    backMane.scale.set(1.05, 1, 0.58);
    backMane.position.set(0, -0.18, 0.13);
    head.add(cap, backMane);
  } else if (cfg.hairStyle === 'highPonytail' || cfg.hairStyle === 'sleekPonytail') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.168, 14, 12), hairMat);
    cap.scale.set(0.95, 0.94, 1.03);
    cap.position.set(0, 0.05, 0.02);
    ponytail = new THREE.Group();
    ponytail.name = 'ponytail';
    ponytail.position.set(0, cfg.hairStyle === 'highPonytail' ? 0.14 : 0.08, 0.16);
    const tie = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 10, 8),
      new THREE.MeshStandardMaterial({ color: cfg.accent, roughness: 0.35 }),
    );
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 10), hairMat);
    tail.rotation.x = 0.5;
    tail.position.set(0, -0.12, 0.09);
    ponytail.add(tie, tail);
    head.add(cap, ponytail);
  } else if (cfg.hairStyle === 'voluminousCurly') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 12), hairMat);
    cap.position.set(0, 0.05, 0.03);
    head.add(cap);
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 1.4 - Math.PI * 0.2;
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), hairMat);
      curl.position.set(Math.cos(ang) * 0.16, -0.02 - (i % 3) * 0.12, 0.09 + Math.abs(Math.sin(ang)) * 0.08);
      head.add(curl);
    }
  }

  if (cfg.headband) {
    const bandMat = new THREE.MeshStandardMaterial({ color: cfg.headband, roughness: 0.5 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.024, 8, 18), bandMat);
    band.rotation.x = Math.PI / 2 + 0.08;
    band.position.set(0, 0.075, -0.005);
    head.add(band);
  }

  if (cfg.sunglasses) {
    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0x050507,
      roughness: 0.12,
      metalness: 0.65,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.7 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.016, 0.025), frameMat);
    bridge.position.set(0, 0.035, -0.166);
    for (const side of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.052, 0.022), shadeMat);
      lens.position.set(side * 0.058, 0.028, -0.168);
      head.add(lens);
    }
    head.add(bridge);
  }

  if (cfg.headphones) {
    const hpMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.5 });
    const cupAccent = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 18, Math.PI), hpMat);
    arc.position.set(0, 0.04, 0);
    head.add(arc);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 12), hpMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.185, 0.01, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 6, 12), cupAccent);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(side * 0.21, 0.01, 0);
      head.add(cup, ring);
    }
  }

  if (cfg.hairHighlight) {
    const streakMat = new THREE.MeshStandardMaterial({
      color: cfg.hairHighlight,
      emissive: cfg.hairHighlight,
      emissiveIntensity: 0.55,
    });
    const streak = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.18), streakMat);
    streak.position.set(0.09, 0.11, -0.06);
    head.add(streak);
  }

  return ponytail;
}

/**
 * Builds one of the 12 signature Male/Female celebrity & sports star 3D rigs
 * with unique outfit layers, shorts/pants, hairstyles, and sunglasses/headbands/belts.
 * @param {string} characterId
 * @returns {THREE.Group}
 */
export function createSignatureCharacter(characterId) {
  const cfg = SIGNATURE_CHARACTER_CONFIGS[characterId];
  if (!cfg) {
    return characterId === 'char2' ? createProceduralChar2() : createProceduralChar1();
  }

  const isFemale = cfg.gender === 'female';
  const root = new THREE.Group();
  root.name = `Procedural_${characterId}`;

  const primaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticPrimary',
    color: cfg.primary,
    roughness: cfg.roughness ?? 0.48,
    metalness: cfg.metalness ?? 0.18,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticSecondary',
    color: cfg.secondary,
    roughness: 0.6,
    metalness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    name: 'cosmeticAccent',
    color: cfg.accent,
    roughness: 0.36,
    metalness: 0.32,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: cfg.bootColor ?? cfg.primary,
    roughness: 0.42,
    metalness: 0.22,
  });
  const shinMat = cfg.shinColor
    ? new THREE.MeshStandardMaterial({ color: cfg.shinColor, roughness: 0.6, metalness: 0.04 })
    : null;
  const wristMat = cfg.wristbands
    ? new THREE.MeshStandardMaterial({ color: cfg.wristbands, roughness: 0.35 })
    : null;
  const skinMat = new THREE.MeshStandardMaterial({
    color: cfg.skin,
    roughness: 0.6,
    metalness: 0.04,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: cfg.hair,
    roughness: 0.72,
    metalness: cfg.hairStyle === 'saltPepper' ? 0.15 : 0.02,
  });

  const pelvisGroup = new THREE.Group();
  pelvisGroup.name = 'pelvis';

  const torso = new THREE.Group();
  torso.name = 'torso';
  torso.position.y = isFemale ? 1.07 : 1.08;

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.195 : 0.245, isFemale ? 0.145 : 0.19, isFemale ? 0.38 : 0.42, 22),
    primaryMat,
  );
  chest.scale.set(isFemale ? 1.04 : 1.12, 1, 0.74);
  chest.position.y = 0.11;

  const waist = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.145 : 0.185, isFemale ? 0.18 : 0.195, 0.22, 22),
    primaryMat,
  );
  waist.scale.set(1.04, 1, 0.74);
  waist.position.y = -0.17;

  const pelvisMesh = new THREE.Mesh(
    new THREE.SphereGeometry(isFemale ? 0.176 : 0.19, 18, 16),
    secondaryMat,
  );
  pelvisMesh.scale.set(1.08, 0.68, 0.78);
  pelvisMesh.position.y = -0.28;

  const belt = new THREE.Mesh(new THREE.TorusGeometry(isFemale ? 0.16 : 0.188, 0.03, 8, 18), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.1, 0.82, 1);
  belt.position.y = -0.21;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.072, 0.14, 12), skinMat);
  neck.position.y = 0.35;

  torso.add(chest, waist, pelvisMesh, belt, neck);
  addSignatureOutfit(torso, cfg, primaryMat, secondaryMat, accentMat);

  const head = buildSculptedHead(skinMat, hairMat, isFemale ? 0.9 : 0.95);
  head.position.y = isFemale ? 0.49 : 0.51;
  const ponytail = addSignatureHair(head, cfg, hairMat);
  torso.add(head);

  const shoulderX = isFemale ? 0.235 : 0.28;
  const { upper: leftArm, elbow: leftElbow } = createArmRig({
    side: 'left',
    shoulderY: 0.24,
    shoulderX: -shoulderX,
    upperLen: isFemale ? 0.26 : 0.28,
    lowerLen: isFemale ? 0.24 : 0.26,
    radiusTop: isFemale ? 0.054 : 0.068,
    radiusMid: isFemale ? 0.045 : 0.056,
    radiusWrist: isFemale ? 0.038 : 0.045,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
    fullSleeve: Boolean(cfg.fullSleeve),
    cuffMat: wristMat || (cfg.fullSleeve ? primaryMat : accentMat),
  });
  const { upper: rightArm, elbow: rightElbow } = createArmRig({
    side: 'right',
    shoulderY: 0.24,
    shoulderX,
    upperLen: isFemale ? 0.26 : 0.28,
    lowerLen: isFemale ? 0.24 : 0.26,
    radiusTop: isFemale ? 0.054 : 0.068,
    radiusMid: isFemale ? 0.045 : 0.056,
    radiusWrist: isFemale ? 0.038 : 0.045,
    sleeveMat: primaryMat,
    skinMat,
    accentMat,
    fullSleeve: Boolean(cfg.fullSleeve),
    cuffMat: wristMat || (cfg.fullSleeve ? primaryMat : accentMat),
  });
  torso.add(leftArm, rightArm);

  const hipX = isFemale ? 0.1 : 0.112;
  const hipY = isFemale ? 0.78 : 0.79;
  const { upper: leftLeg, knee: leftKnee } = createLegRig({
    side: 'left',
    hipX: -hipX,
    hipY,
    thighLen: 0.39,
    shinLen: isFemale ? 0.36 : 0.37,
    radiusHip: isFemale ? 0.082 : 0.092,
    radiusKnee: isFemale ? 0.062 : 0.072,
    radiusAnkle: isFemale ? 0.048 : 0.055,
    pantsMat: secondaryMat,
    bootMat,
    shinMat,
  });
  const { upper: rightLeg, knee: rightKnee } = createLegRig({
    side: 'right',
    hipX,
    hipY,
    thighLen: 0.39,
    shinLen: isFemale ? 0.36 : 0.37,
    radiusHip: isFemale ? 0.082 : 0.092,
    radiusKnee: isFemale ? 0.062 : 0.072,
    radiusAnkle: isFemale ? 0.048 : 0.055,
    pantsMat: secondaryMat,
    bootMat,
    shinMat,
  });

  if (cfg.sockColor) {
    const sockMat = new THREE.MeshStandardMaterial({ color: cfg.sockColor, roughness: 0.55 });
    for (const knee of [leftKnee, rightKnee]) {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.18, 12), sockMat);
      sock.position.y = -0.25;
      knee.add(sock);
    }
  }

  const props = attachCosmeticProps(head, torso, accentMat);
  pelvisGroup.add(torso, leftLeg, rightLeg);
  root.add(pelvisGroup);
  root.userData.joints = {
    pelvis: pelvisGroup,
    torso,
    head,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    ...(ponytail ? { ponytail } : {}),
  };
  root.userData.cosmeticParts = { primaryMat, secondaryMat, accentMat, props };
  root.userData.signaturePalette = {
    primary: cfg.primary,
    secondary: cfg.secondary,
    accent: cfg.accent,
  };

  enableShadows(root);
  return root;
}

/**
 * Minimal neutral fallback mesh used when an unknown character ID is requested.
 * @param {string} characterId
 * @returns {THREE.Group}
 */
function createMinimalFallback(characterId) {
  if (characterId === 'char1') {
    return createProceduralChar1();
  }
  if (characterId === 'char2') {
    return createProceduralChar2();
  }
  if (SIGNATURE_CHARACTER_CONFIGS[characterId]) {
    return createSignatureCharacter(characterId);
  }

  const group = new THREE.Group();
  group.name = `Fallback_${characterId}`;

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 0.9, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.25 }),
  );
  body.position.y = 0.85;
  group.add(body);

  enableShadows(group);
  return group;
}

/**
 * Re-binds named procedural joints after cloning a character template.
 * @param {THREE.Object3D} root
 */
function rebindJoints(root) {
  const jointNames = [
    'pelvis',
    'torso',
    'head',
    'leftArm',
    'rightArm',
    'leftElbow',
    'rightElbow',
    'leftLeg',
    'rightLeg',
    'leftKnee',
    'rightKnee',
    'ponytail',
  ];
  const joints = {};
  for (const name of jointNames) {
    const node = root.getObjectByName(name);
    if (node) {
      joints[name] = node;
    }
  }
  if (Object.keys(joints).length > 0) {
    root.userData.joints = joints;
  }

  // Rebind cosmetic prop nodes and clone named cosmetic materials per instance
  const props = {
    crown: root.getObjectByName('Prop_crown') || null,
    visor: root.getObjectByName('Prop_visor') || null,
    cape: root.getObjectByName('Prop_cape') || null,
  };
  const matClones = {};
  root.traverse((child) => {
    if (!child.isMesh || !child.material || !child.material.name) {
      return;
    }
    const matName = child.material.name;
    if (
      matName === 'cosmeticPrimary' ||
      matName === 'cosmeticSecondary' ||
      matName === 'cosmeticAccent'
    ) {
      if (!matClones[matName]) {
        matClones[matName] = child.material.clone();
      }
      child.material = matClones[matName];
    }
  });

  if (matClones.cosmeticPrimary || props.crown || props.visor || props.cape) {
    root.userData.cosmeticParts = {
      primaryMat: matClones.cosmeticPrimary || null,
      secondaryMat: matClones.cosmeticSecondary || null,
      accentMat: matClones.cosmeticAccent || null,
      props,
    };
  }
}

/**
 * Loads selectable .glb character models with graceful procedural fallback support.
 */
export class CharacterLoader {
  /**
   * @param {object} [options]
   * @param {GLTFLoader} [options.loader]
   * @param {Record<string, string>} [options.paths]
   * @param {(characterId: string) => THREE.Object3D} [options.fallbackBuilder]
   * @param {number} [options.targetHeight=1.85]
   */
  constructor(options = {}) {
    const {
      loader = new GLTFLoader(),
      paths = CHARACTER_PATHS,
      fallbackBuilder = null,
      targetHeight = 1.85,
    } = options;

    this.loader = loader;
    this.paths = { ...paths };
    this.fallbackBuilder = fallbackBuilder;
    this.targetHeight = targetHeight;
    this._cache = new Map();
    this._pendingLoads = new Map();
    this._disposed = false;
  }

  /**
   * Registers or overrides the procedural fallback builder function.
   * @param {(characterId: string) => THREE.Object3D} builder
   */
  setFallbackBuilder(builder) {
    this.fallbackBuilder = builder;
  }

  /**
   * Clones a cached character entry safely (preserving skeletons and procedural joints).
   * @param {{id: string, template: THREE.Object3D, animations: THREE.AnimationClip[], isFallback: boolean}} entry
   * @returns {{id: string, model: THREE.Object3D, animations: THREE.AnimationClip[], isFallback: boolean}}
   */
  cloneCharacter(entry) {
    const clonedModel = cloneSkeleton(entry.template);
    if (entry.template.userData?.signaturePalette) {
      clonedModel.userData.signaturePalette = { ...entry.template.userData.signaturePalette };
    }
    rebindJoints(clonedModel);
    enableShadows(clonedModel);

    return {
      id: entry.id,
      model: clonedModel,
      animations: entry.animations,
      isFallback: entry.isFallback,
    };
  }

  /**
   * Returns true when a character template is already cached.
   * @param {string} characterId
   * @returns {boolean}
   */
  hasCached(characterId) {
    return this._cache.has(characterId);
  }

  /**
   * Clears cached character templates.
   */
  clearCache() {
    this._cache.clear();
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
    this._pendingLoads.clear();
  }

  /**
   * Preloads a list of character IDs into the template cache.
   * @param {string[]} [characterIds=['char1', 'char2']]
   * @returns {Promise<Array>}
   */
  async preloadAll(characterIds = ['char1', 'char2']) {
    return Promise.all(characterIds.map((id) => this.load(id)));
  }

  /**
   * Loads a character's GLB model or procedural fallback, using cache and returning a fresh clone.
   * @param {string} [characterId='char1']
   * @returns {Promise<{id: string, model: THREE.Object3D, animations: THREE.AnimationClip[], isFallback: boolean} | null>}
   */
  async load(characterId = 'char1') {
    if (this._disposed) {
      return null;
    }

    if (this._cache.has(characterId)) {
      return this.cloneCharacter(this._cache.get(characterId));
    }

    if (!this._pendingLoads.has(characterId)) {
      const loadPromise = this._fetchOrBuildTemplate(characterId)
        .then((entry) => {
          if (this._disposed) {
            disposeObject3DResources(entry.template);
            return null;
          }
          this._cache.set(characterId, entry);
          return entry;
        })
        .finally(() => {
          this._pendingLoads.delete(characterId);
        });
      this._pendingLoads.set(characterId, loadPromise);
    }

    const entry = await this._pendingLoads.get(characterId);
    if (!entry || this._disposed) {
      return null;
    }
    return this.cloneCharacter(entry);
  }

  /**
   * Resolves the template model from GLB or procedural fallback.
   * @param {string} characterId
   * @returns {Promise<{id: string, template: THREE.Object3D, animations: THREE.AnimationClip[], isFallback: boolean}>}
   * @private
   */
  async _fetchOrBuildTemplate(characterId) {
    const relativePath = this.paths[characterId];
    if (relativePath && typeof fetch === 'function') {
      const url = resolveAssetUrl(relativePath);
      try {
        const response = await fetch(url, { method: 'HEAD' });
        const contentType = response.headers?.get('content-type') || '';
        const looksLikeHtmlFallback = contentType.includes('text/html');
        if (response.ok && !looksLikeHtmlFallback) {
          const gltf = await this.loader.loadAsync(url);
          const normalized = normalizeCharacterModel(gltf.scene, this.targetHeight);
          return {
            id: characterId,
            template: normalized,
            animations: gltf.animations || [],
            isFallback: false,
          };
        }
      } catch {
        // Fall through to procedural fallback avatar when .glb is absent or network is offline.
      }
    }

    const fallbackModel =
      typeof this.fallbackBuilder === 'function'
        ? this.fallbackBuilder(characterId)
        : createMinimalFallback(characterId);

    enableShadows(fallbackModel);

    return {
      id: characterId,
      template: fallbackModel,
      animations: [],
      isFallback: true,
    };
  }
}

export default CharacterLoader;
