import * as THREE from 'three';
import { GoshalaMaterialLibrary } from './materials';

export type CowCoatVariant = 'gir' | 'sahiwal' | 'holstein' | 'cream';

export interface CowActor {
  root: THREE.Group;
  headGroup: THREE.Group;
  tailGroup: THREE.Group;
  animate: (elapsedSec: number, isEating: boolean, phaseOffset: number) => void;
}

const COAT_PALETTES: Record<CowCoatVariant, { body: number; accent: number; muzzle: number }> = {
  gir: { body: 0x7c3f23, accent: 0x5c2b16, muzzle: 0xc89e8c },
  sahiwal: { body: 0xa66738, accent: 0x7c4823, muzzle: 0xd1a492 },
  holstein: { body: 0xebebe6, accent: 0x262928, muzzle: 0xd9a7a0 },
  cream: { body: 0xd9cbb3, accent: 0xa89274, muzzle: 0xd4a498 },
};

/**
 * Builds a realistic multi-part 3D dairy cow grounded at bottom-center (Y = 0),
 * facing +Z locally. Includes torso, Gir/zebu shoulder hump, dewlap, neck, head,
 * curved horns, ears, 4 articulated legs with hooves, udder, and swishing tail.
 */
export function createCowModel(
  variant: CowCoatVariant,
  mats: GoshalaMaterialLibrary,
): CowActor {
  const palette = COAT_PALETTES[variant];
  const coatMat = new THREE.MeshStandardMaterial({
    color: palette.body,
    roughness: 0.84,
    metalness: 0.02,
  });
  const patchMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    roughness: 0.86,
    metalness: 0.02,
  });
  const muzzleMat = new THREE.MeshStandardMaterial({
    color: palette.muzzle,
    roughness: 0.65,
    metalness: 0.02,
  });
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfb8,
    roughness: 0.42,
    metalness: 0.08,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x22201e,
    roughness: 0.55,
    metalness: 0.05,
  });

  const root = new THREE.Group();

  // Soft contact shadow under cow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 24),
    mats.contactShadowMat,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.85, 1.35, 1);
  shadow.position.set(0, 0.015, 0);
  root.add(shadow);

  // Main barrel torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.96, 8, 16),
    coatMat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.92, 1.0, 1.08);
  torso.position.set(0, 1.05, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Coat markings / patches for realism
  const patch1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    patchMat,
  );
  patch1.scale.set(0.88, 0.9, 1.1);
  patch1.position.set(0.1, 1.12, -0.18);
  root.add(patch1);

  // Characteristic Zebu/Gir shoulder hump
  const hump = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12),
    patchMat,
  );
  hump.scale.set(0.78, 1.05, 0.95);
  hump.position.set(0, 1.48, 0.42);
  hump.castShadow = true;
  root.add(hump);

  // Udder
  const udder = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    muzzleMat,
  );
  udder.scale.set(1.0, 0.72, 1.15);
  udder.position.set(0, 0.64, -0.34);
  root.add(udder);

  // Four legs with dark hooves
  const legOffsets: [number, number][] = [
    [-0.22, 0.48],
    [0.22, 0.48],
    [-0.22, -0.48],
    [0.22, -0.48],
  ];
  for (const [lx, lz] of legOffsets) {
    const upperLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.068, 0.5, 10),
      coatMat,
    );
    upperLeg.position.set(lx, 0.62, lz);
    upperLeg.castShadow = true;
    root.add(upperLeg);

    const lowerLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.052, 0.42, 10),
      coatMat,
    );
    lowerLeg.position.set(lx, 0.24, lz);
    lowerLeg.castShadow = true;
    root.add(lowerLeg);

    const hoof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.068, 0.07, 10),
      hoofMat,
    );
    hoof.position.set(lx, 0.035, lz);
    root.add(hoof);
  }

  // Articulated Neck + Head Group (pivots at shoulders so cow can lower head to eat!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.22, 0.64);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.27, 0.54, 12),
    coatMat,
  );
  neck.rotation.x = Math.PI / 3.1;
  neck.position.set(0, -0.02, 0.16);
  neck.castShadow = true;
  headGroup.add(neck);

  // Dewlap fold under neck
  const dewlap = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.28, 0.34),
    patchMat,
  );
  dewlap.rotation.x = 0.4;
  dewlap.position.set(0, -0.18, 0.18);
  headGroup.add(dewlap);

  // Head cranium
  const cranium = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.27, 0.38),
    coatMat,
  );
  cranium.position.set(0, 0.06, 0.44);
  cranium.rotation.x = 0.32;
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Muzzle
  const muzzle = new THREE.Mesh(
    new THREE.BoxGeometry(0.21, 0.16, 0.18),
    muzzleMat,
  );
  muzzle.position.set(0, -0.03, 0.62);
  muzzle.rotation.x = 0.32;
  headGroup.add(muzzle);

  // Eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 8, 8),
      hoofMat,
    );
    eye.position.set(side * 0.135, 0.12, 0.48);
    headGroup.add(eye);

    // Drooping Gir-style ears
    const ear = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.24, 0.1),
      patchMat,
    );
    ear.position.set(side * 0.18, 0.06, 0.36);
    ear.rotation.z = side * 0.48;
    ear.rotation.x = 0.2;
    headGroup.add(ear);

    // Curved horns
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.034, 0.24, 10),
      hornMat,
    );
    horn.position.set(side * 0.14, 0.24, 0.34);
    horn.rotation.z = -side * 0.52;
    horn.rotation.x = -0.35;
    headGroup.add(horn);
  }

  // Yellow cattle ID ear tag
  const earTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.015, 0.065, 0.045),
    mats.safetyYellow,
  );
  earTag.position.set(-0.22, -0.02, 0.36);
  headGroup.add(earTag);

  root.add(headGroup);

  // Tail Group
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 1.24, -0.68);
  const tailStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.016, 0.68, 8),
    coatMat,
  );
  tailStem.position.set(0, -0.32, -0.04);
  tailStem.rotation.x = 0.12;
  tailGroup.add(tailStem);

  const tailTuft = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    patchMat,
  );
  tailTuft.scale.set(0.7, 1.6, 0.7);
  tailTuft.position.set(0, -0.66, -0.08);
  tailGroup.add(tailTuft);
  root.add(tailGroup);

  return {
    root,
    headGroup,
    tailGroup,
    animate: (elapsedSec, isEating, phaseOffset) => {
      const t = elapsedSec + phaseOffset;
      // Gentle head-lowering to graze from trough when feed is present
      const targetPitch = isEating
        ? 0.42 + Math.sin(t * 2.4) * 0.09
        : 0.05 + Math.sin(t * 1.1) * 0.04;
      headGroup.rotation.x += (targetPitch - headGroup.rotation.x) * 0.08;
      headGroup.rotation.y = Math.sin(t * 0.7) * 0.06;

      // Natural tail swish
      tailGroup.rotation.z = Math.sin(t * 2.2) * 0.16;
    },
  };
}
