import * as THREE from 'three';

export const DEFAULT_PIP_BONES = {
  head: "Bone_020",
  jaw: "Bone_033",
  leftArm: "Bone_026",
  rightArm: "Bone_031",
  leftLeg: "Bone_008",
  rightLeg: "Bone_013",
  tail: "Bone_019",
  midTailA: "Bone_017",
  midTailB: "Bone_015"
};

export const CHIBI_DINOS_12 = [
  { id: "pip", name: "Pip", species: "Chibi T-Rex", emoji: "🦖", role: "Starter Explorer", color: 0x48c9b0, belly: 0xfef08a, crest: 0xf59e0b, style: "rex", unlocked: true },
  { id: "fernie", name: "Fernie", species: "Chibi Triceratops", emoji: "🦕", role: "Fern Garden Friend", color: 0x5dade2, belly: 0xe0f2fe, crest: 0xfacc15, style: "trike", unlocked: false },
  { id: "nova", name: "Nova", species: "Chibi Parasaur", emoji: "🐉", role: "Crest Harmony Scout", color: 0xc77dff, belly: 0xf3e8ff, crest: 0xff758f, style: "crest", unlocked: false },
  { id: "bree", name: "Bree", species: "Chibi Raptor", emoji: "🦎", role: "Swift Trail Buddy", color: 0xff758f, belly: 0xffe4e6, crest: 0xfbbf24, style: "raptor", unlocked: false },
  { id: "taro", name: "Taro", species: "Chibi Stegosaurus", emoji: "🐊", role: "Plate Keeper", color: 0x2ecc71, belly: 0xd1fae5, crest: 0xf59e0b, style: "stego", unlocked: false },
  { id: "milo", name: "Milo", species: "Chibi Brachiosaur", emoji: "🦒", role: "High-Canopy Watcher", color: 0xf5b041, belly: 0xfef9c3, crest: 0x48c9b0, style: "neck", unlocked: false },
  { id: "sunny", name: "Sunny", species: "Chibi Ankylosaur", emoji: "🐢", role: "Cozy Armor Pal", color: 0x82e0aa, belly: 0xecfdf5, crest: 0xf39c12, style: "stego", unlocked: false },
  { id: "zephyr", name: "Zephyr", species: "Chibi Pteranodon", emoji: "🦅", role: "Breeze Glider", color: 0x85c1e9, belly: 0xf0f9ff, crest: 0xf7dc6f, style: "crest", unlocked: false },
  { id: "coral", name: "Coral", species: "Chibi Plesiosaur", emoji: "🐬", role: "Lagoon Explorer", color: 0x76d7ea, belly: 0xe0f7fa, crest: 0xff8fab, style: "neck", unlocked: false },
  { id: "ember", name: "Ember", species: "Chibi Carnotaur", emoji: "🔥", role: "Warm Hearth Buddy", color: 0xff8c61, belly: 0xffedd5, crest: 0xfde047, style: "trike", unlocked: false },
  { id: "clover", name: "Clover", species: "Chibi Iguanodon", emoji: "🌿", role: "Meadow Helper", color: 0x52be80, belly: 0xf0fdf4, crest: 0xa3e635, style: "raptor", unlocked: false },
  { id: "astra", name: "Astra", species: "Chibi Starlight Dino", emoji: "✨", role: "Birthday Constellation Pal", color: 0xb5838d, belly: 0xfdf2f8, crest: 0xffd166, style: "crest", unlocked: false }
];

export function createDetailedChibiMesh(dinoDef) {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: dinoDef.color, roughness: 0.42, metalness: 0.05 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: dinoDef.belly, roughness: 0.55 });
  const crestMat = new THREE.MeshStandardMaterial({ color: dinoDef.crest, roughness: 0.35 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.1 });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.85;
  root.add(bodyPivot);

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 22, 22), bodyMat);
  torso.scale.set(0.98, 1.04, 1.12);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 18), bellyMat);
  belly.position.set(0, -0.06, 0.32);
  bodyPivot.add(belly);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0.42);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 22, 22), bodyMat);
  head.scale.set(1.06, 0.96, 1.15);
  head.castShadow = true;
  headGroup.add(head);

  // Rosy cheeks & shiny chibi eyes
  [-1, 1].forEach(side => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), eyeWhite);
    eye.position.set(side * 0.33, 0.1, 0.48);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), pupilMat);
    pupil.position.set(0, 0, 0.09);
    eye.add(pupil);
    headGroup.add(eye);

    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff8fab })
    );
    cheek.position.set(side * 0.42, -0.06, 0.42);
    headGroup.add(cheek);
  });

  if (dinoDef.style === "trike") {
    const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.58, 0.12, 20), crestMat);
    frill.rotation.x = Math.PI * 0.38;
    frill.position.set(0, 0.24, -0.34);
    headGroup.add(frill);
  } else if (dinoDef.style === "crest") {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.52, 12), crestMat);
    crest.rotation.x = -Math.PI * 0.35;
    crest.position.set(0, 0.55, -0.15);
    headGroup.add(crest);
  } else {
    for (let i = 0; i < 3; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 10), crestMat);
      spike.position.set(0, 0.64 - i * 0.12, -0.1 - i * 0.24);
      bodyPivot.add(spike);
    }
  }

  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, -0.1, -0.62);
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.0, 14), bodyMat);
  tailMesh.rotation.x = -Math.PI * 0.42;
  tailMesh.position.set(0, 0.04, -0.44);
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);
  bodyPivot.add(tailGroup);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.46, 12), bodyMat);
  leftLeg.position.set(-0.34, 0.26, 0.04);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.46, 12), bodyMat);
  rightLeg.position.set(0.34, 0.26, 0.04);
  rightLeg.castShadow = true;
  root.add(leftLeg, rightLeg);

  root.userData = {
    bodyPivot,
    headGroup,
    tailGroup,
    leftLeg,
    rightLeg,
    animTime: 0,
    mode: "idle"
  };

  return root;
}

export function stepDinoMovementAnimation(rig, dt, isMoving, mode = "idle") {
  if (!rig || !rig.userData || !rig.userData.bodyPivot) return;
  rig.userData.animTime += dt;
  const t = rig.userData.animTime;
  const { bodyPivot, headGroup, tailGroup, leftLeg, rightLeg } = rig.userData;

  if (mode === "celebrate") {
    bodyPivot.position.y = 0.85 + Math.abs(Math.sin(t * 7)) * 0.35;
    headGroup.rotation.x = -0.22;
    tailGroup.rotation.y = Math.sin(t * 15) * 0.65;
  } else if (mode === "calm") {
    bodyPivot.position.y = 0.85 + Math.sin(t * 1.4) * 0.04;
    headGroup.rotation.x = -Math.sin(t * 1.4) * 0.06;
    tailGroup.rotation.y = Math.sin(t * 1.8) * 0.2;
  } else if (isMoving) {
    bodyPivot.position.y = 0.85 + Math.abs(Math.sin(t * 12)) * 0.12;
    bodyPivot.rotation.z = Math.sin(t * 12) * 0.07;
    leftLeg.rotation.x = Math.sin(t * 12) * 0.6;
    rightLeg.rotation.x = -Math.sin(t * 12) * 0.6;
    tailGroup.rotation.y = Math.sin(t * 12) * 0.38;
  } else {
    bodyPivot.position.y = 0.85 + Math.sin(t * 2.4) * 0.025;
    bodyPivot.rotation.z = 0;
    leftLeg.rotation.x = 0;
    rightLeg.rotation.x = 0;
    headGroup.rotation.x = Math.sin(t * 1.6) * 0.05;
    tailGroup.rotation.y = Math.sin(t * 2.5) * 0.32;
  }
}