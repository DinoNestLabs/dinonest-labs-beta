export const LIMB_ROLE_KEYS = ["head", "jaw", "leftArm", "rightArm", "leftLeg", "rightLeg", "tail"];

export const DEFAULT_BONE_ASSIGNMENTS = {
  head: "Bone_020",
  jaw: "Bone_033",
  leftArm: "Bone_026",
  rightArm: "Bone_031",
  leftLeg: "Bone_008",
  rightLeg: "Bone_013",
  tail: "Bone_019"
};

export const EMOTION_MODES = [
  "idle",
  "walkLeft",
  "walkRight",
  "correctAnswer",
  "moduleComplete",
  "hintCurious",
  "encouragingTryAgain",
  "calmBreath",
  "excitedStreak",
  "shyPeek",
  "sleepyCozy",
  "happyDance"
];

export class DinoRigController {
  constructor(scene) {
    this.scene = scene;
    this.mesh = null;
    this.skeleton = null;
    this.nodes = [];
    this.rigEntries = [];
    this.baselineQuats = new Map();
    this.animMode = "idle";
    this.animClock = 0;
    this.platformX = 0;
    this.targetX = 0;
    this.facingYaw = 0;
    this.platformLimit = 0.85;
  }

  captureBase(node) {
    if (!node || this.baselineQuats.has(node)) return;
    if (node.rotationQuaternion) {
      this.baselineQuats.set(node, node.rotationQuaternion.clone());
    }
  }

  resetPose() {
    this.nodes.forEach(n => {
      if (!n) return;
      const base = this.baselineQuats.get(n);
      if (base) n.rotationQuaternion = base.clone();
    });
    if (this.mesh && this.mesh.position && this.mesh.rotation) {
      this.mesh.position.y = 0;
      this.mesh.rotation.x = 0;
      this.mesh.rotation.z = 0;
    }
  }

  setMode(mode) {
    this.animMode = EMOTION_MODES.includes(mode) ? mode : "idle";
    this.animClock = 0;
    this.resetPose();

    if (this.animMode === "walkLeft") {
      this.targetX = Math.max(-this.platformLimit, this.platformX - 0.55);
      this.facingYaw = -Math.PI * 0.45;
    } else if (this.animMode === "walkRight") {
      this.targetX = Math.min(this.platformLimit, this.platformX + 0.55);
      this.facingYaw = Math.PI * 0.45;
    } else if (this.animMode === "idle") {
      this.facingYaw = 0;
    }
  }

  stepHorizontal(dir) {
    const step = 0.45;
    this.targetX = Math.max(-this.platformLimit, Math.min(this.platformLimit, this.platformX + dir * step));
    this.setMode(dir < 0 ? "walkLeft" : "walkRight");
  }

  applyRoleOffset(boneOrNodeName, pitchX, yawY, rollZ) {
    if (!boneOrNodeName || !window.BABYLON) return;
    const node = this.nodes.find(n => n && n.name === boneOrNodeName);
    if (node) {
      this.captureBase(node);
      const base = this.baselineQuats.get(node);
      const delta = BABYLON.Quaternion.RotationYawPitchRoll(yawY, pitchX, rollZ);
      node.rotationQuaternion = base ? base.multiply(delta) : delta;
      return;
    }
    if (this.skeleton && Array.isArray(this.skeleton.bones)) {
      const bone = this.skeleton.bones.find(b => b && b.name === boneOrNodeName);
      if (bone && bone.getTransformNode && bone.getTransformNode()) {
        const linked = bone.getTransformNode();
        this.captureBase(linked);
        const base = this.baselineQuats.get(linked);
        const delta = BABYLON.Quaternion.RotationYawPitchRoll(yawY, pitchX, rollZ);
        linked.rotationQuaternion = base ? base.multiply(delta) : delta;
      }
    }
  }

  async loadGlbFromUrl(url) {
    if (!this.scene || !window.BABYLON || !BABYLON.SceneLoader) return [];
    if (this.mesh) {
      this.mesh.dispose();
      this.mesh = null;
    }
    const res = await BABYLON.SceneLoader.ImportMeshAsync("", "", url, this.scene);
    if (Array.isArray(res.animationGroups)) {
      res.animationGroups.forEach(ag => { try { ag.stop(); } catch {} });
    }
    this.mesh = (Array.isArray(res.meshes) && res.meshes[0]) ? res.meshes[0] : null;
    this.skeleton = (Array.isArray(res.skeletons) && res.skeletons[0]) ? res.skeletons[0] : null;
    this.nodes = Array.isArray(res.transformNodes) ? res.transformNodes : (this.scene.transformNodes || []);

    this.platformX = 0;
    this.targetX = 0;
    this.facingYaw = 0;
    this.baselineQuats.clear();

    if (this.mesh) {
      this.mesh.rotationQuaternion = null;
      this.mesh.position = new BABYLON.Vector3(0, 0, 0);
      this.mesh.rotation = new BABYLON.Vector3(0, 0, 0);
      this.mesh.scaling = new BABYLON.Vector3(1, 1, 1);
    }

    this.rigEntries = [];
    this.skeleton?.bones?.forEach((b, i) => {
      if (b) this.rigEntries.push({ kind: "bone", name: b.name || `bone_${i}`, ref: b });
    });
    this.nodes.forEach((n, i) => {
      if (n) {
        this.captureBase(n);
        this.rigEntries.push({ kind: "node", name: n.name || `node_${i}`, ref: n });
      }
    });

    return this.rigEntries;
  }

  nudgeEntry(index, axis, amount = 0.4) {
    const item = this.rigEntries[index];
    if (!item || !window.BABYLON) return null;
    const target = (item.kind === "bone" && item.ref.getTransformNode && item.ref.getTransformNode()) || item.ref;
    if (!target) return null;
    this.captureBase(target);
    const dq = axis === "x"
      ? BABYLON.Quaternion.RotationAxis(BABYLON.Axis.X, amount)
      : BABYLON.Quaternion.RotationAxis(BABYLON.Axis.Y, amount);
    target.rotationQuaternion = (target.rotationQuaternion || BABYLON.Quaternion.Identity()).multiply(dq);
    return item.name;
  }

  stepAnimation(dt, roleMap) {
    if (!this.mesh || !this.mesh.position || !this.mesh.rotation) return;
    this.animClock += dt;
    const t = this.animClock;

    const dx = this.targetX - this.platformX;
    if (Math.abs(dx) > 0.005) {
      this.platformX += dx * Math.min(1, dt * 5.5);
    } else {
      this.platformX = this.targetX;
      if (this.animMode === "walkLeft" || this.animMode === "walkRight") {
        this.setMode("idle");
      }
    }

    this.mesh.position.x = this.platformX;
    this.mesh.rotation.x = 0;
    this.mesh.rotation.z = 0;
    this.mesh.rotation.y = this.facingYaw;

    const stride = Math.sin(t * 9.5);
    const wag = Math.sin(t * 6.5);

    if (this.animMode === "walkLeft" || this.animMode === "walkRight") {
      this.mesh.position.y = Math.abs(Math.sin(t * 9.5)) * 0.04;
      this.applyRoleOffset(roleMap.leftLeg, stride * 0.35, 0, 0);
      this.applyRoleOffset(roleMap.rightLeg, -stride * 0.35, 0, 0);
      this.applyRoleOffset(roleMap.head, -0.05, wag * 0.08, 0);
      this.applyRoleOffset(roleMap.tail, 0.06, wag * 0.42, wag * 0.22);
    } else if (this.animMode === "correctAnswer") {
      const hop = Math.abs(Math.sin(t * 6.2));
      this.mesh.position.y = hop * 0.16;
      this.applyRoleOffset(roleMap.head, -0.14 - hop * 0.12, wag * 0.1, 0);
      this.applyRoleOffset(roleMap.jaw, -0.22, 0, 0);
      this.applyRoleOffset(roleMap.leftArm, -0.45, 0, -0.25);
      this.applyRoleOffset(roleMap.rightArm, -0.45, 0, 0.25);
      this.applyRoleOffset(roleMap.tail, 0.1, wag * 0.55, wag * 0.3);
      if (t > 1.5) this.setMode("idle");
    } else if (this.animMode === "moduleComplete") {
      const leap = Math.abs(Math.sin(t * 5.4));
      this.mesh.position.y = leap * 0.28;
      this.applyRoleOffset(roleMap.head, -0.2, wag * 0.14, 0);
      this.applyRoleOffset(roleMap.jaw, -0.3, 0, 0);
      this.applyRoleOffset(roleMap.leftArm, -0.78, 0, -0.45);
      this.applyRoleOffset(roleMap.rightArm, -0.78, 0, 0.45);
      this.applyRoleOffset(roleMap.leftLeg, stride * 0.35, 0, 0);
      this.applyRoleOffset(roleMap.rightLeg, -stride * 0.35, 0, 0);
      this.applyRoleOffset(roleMap.tail, 0.14, wag * 0.68, wag * 0.4);
      if (t > 2.4) this.setMode("idle");
    } else if (this.animMode === "hintCurious") {
      const tilt = Math.sin(t * 4.2);
      this.mesh.position.y = 0;
      this.applyRoleOffset(roleMap.head, -0.08, tilt * 0.14, tilt * 0.22);
      this.applyRoleOffset(roleMap.rightArm, -0.55, 0, 0.28);
      this.applyRoleOffset(roleMap.tail, 0.05, tilt * 0.28, 0);
      if (t > 1.8) this.setMode("idle");
    } else if (this.animMode === "encouragingTryAgain") {
      const nod = Math.sin(t * 5.5);
      this.mesh.position.y = 0;
      this.applyRoleOffset(roleMap.head, nod * 0.18, 0, 0);
      this.applyRoleOffset(roleMap.tail, 0.04, nod * 0.2, 0);
      if (t > 1.5) this.setMode("idle");
    } else if (this.animMode === "calmBreath") {
      const breath = Math.sin(t * (Math.PI / 3));
      this.mesh.position.y = Math.max(0, breath) * 0.025;
      this.applyRoleOffset(roleMap.head, -breath * 0.06, 0, 0);
      this.applyRoleOffset(roleMap.tail, 0.03, breath * 0.15, 0);
    } else if (this.animMode === "excitedStreak") {
      const bounce = Math.abs(Math.sin(t * 7.5));
      this.mesh.position.y = bounce * 0.2;
      this.applyRoleOffset(roleMap.head, -0.15, wag * 0.12, 0);
      this.applyRoleOffset(roleMap.leftArm, -0.6, 0, -0.35);
      this.applyRoleOffset(roleMap.rightArm, -0.6, 0, 0.35);
      this.applyRoleOffset(roleMap.tail, 0.1, wag * 0.62, 0);
      if (t > 1.8) this.setMode("idle");
    } else if (this.animMode === "shyPeek") {
      this.mesh.position.y = 0;
      this.applyRoleOffset(roleMap.head, 0.12, Math.sin(t * 2.5) * 0.18, 0.08);
      this.applyRoleOffset(roleMap.tail, -0.04, Math.sin(t * 2.5) * 0.2, 0);
      if (t > 2.0) this.setMode("idle");
    } else if (this.animMode === "sleepyCozy") {
      const drift = Math.sin(t * 1.4);
      this.mesh.position.y = 0;
      this.applyRoleOffset(roleMap.head, 0.08 - drift * 0.05, 0, 0.06);
      this.applyRoleOffset(roleMap.tail, 0.02, drift * 0.1, 0);
    } else if (this.animMode === "happyDance") {
      const groove = Math.sin(t * 6.0);
      this.mesh.position.y = Math.abs(groove) * 0.12;
      this.applyRoleOffset(roleMap.head, -0.1, groove * 0.16, 0);
      this.applyRoleOffset(roleMap.leftArm, groove * 0.5, 0, -0.3);
      this.applyRoleOffset(roleMap.rightArm, -groove * 0.5, 0, 0.3);
      this.applyRoleOffset(roleMap.tail, 0.08, groove * 0.6, groove * 0.3);
      if (t > 2.2) this.setMode("idle");
    } else {
      const idleWave = Math.sin(t * 2.1);
      this.mesh.position.y = Math.max(0, idleWave) * 0.015;
      this.applyRoleOffset(roleMap.head, idleWave * 0.05, Math.sin(t * 1.1) * 0.12, 0);
      this.applyRoleOffset(roleMap.jaw, -0.04 - Math.max(0, idleWave) * 0.04, 0, 0);
      this.applyRoleOffset(roleMap.leftArm, idleWave * 0.06, 0, -0.05);
      this.applyRoleOffset(roleMap.rightArm, -idleWave * 0.06, 0, 0.05);
      this.applyRoleOffset(roleMap.tail, 0.06, Math.sin(t * 2.4) * 0.32, Math.sin(t * 2.4) * 0.18);
    }
  }
}
