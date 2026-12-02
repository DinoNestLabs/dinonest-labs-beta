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
      this.mesh.rotation.set(0, this.mesh.rotation.y || 0, 0);
    }
  }

  setMode(mode) {
    this.animMode = mode;
    this.animClock = 0;
    this.resetPose();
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

    if (this.mesh) {
      this.mesh.rotationQuaternion = null;
      this.mesh.position = new BABYLON.Vector3(0, 0, 0);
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
    if (!this.mesh || !this.mesh.position) return;
    this.animClock += dt;
    const t = this.animClock;

    if (this.animMode === "idle") {
      const sway = Math.sin(t * 2.2);
      const wag = Math.sin(t * 2.6);
      this.mesh.position.y = sway * 0.02;
      this.applyRoleOffset(roleMap.head, sway * 0.06, Math.sin(t * 1.1) * 0.14, 0);
      this.applyRoleOffset(roleMap.jaw, -0.05 - Math.max(0, sway) * 0.05, 0, 0);
      this.applyRoleOffset(roleMap.leftArm, sway * 0.08, 0, -0.06);
      this.applyRoleOffset(roleMap.rightArm, -sway * 0.08, 0, 0.06);
      this.applyRoleOffset(roleMap.tail, 0.08, wag * 0.36, wag * 0.22);
      this.applyRoleOffset("Bone_017", 0.05, wag * 0.28, wag * 0.16);
    } else if (this.animMode === "celebrate") {
      const leap = Math.abs(Math.sin(t * 5.2));
      const wag = Math.sin(t * 14);
      this.mesh.position.y = leap * 0.45;
      this.applyRoleOffset(roleMap.head, -0.22 - leap * 0.2, wag * 0.14, 0);
      this.applyRoleOffset(roleMap.jaw, -0.32 - leap * 0.2, 0, 0);
      this.applyRoleOffset(roleMap.leftArm, -0.82 - leap * 0.3, 0, -0.5);
      this.applyRoleOffset(roleMap.rightArm, -0.82 - leap * 0.3, 0, 0.5);
      this.applyRoleOffset(roleMap.leftLeg, wag * 0.4, 0, 0);
      this.applyRoleOffset(roleMap.rightLeg, -wag * 0.4, 0, 0);
      this.applyRoleOffset(roleMap.tail, 0.16, wag * 0.72, wag * 0.45);
      if (t > 2.4) this.setMode("idle");
    } else if (this.animMode === "hint") {
      const tilt = Math.sin(t * 4.5);
      this.applyRoleOffset(roleMap.head, -0.1, tilt * 0.16, tilt * 0.25);
      this.applyRoleOffset(roleMap.rightArm, -0.6, 0, 0.32);
      if (t > 1.7) this.setMode("idle");
    } else if (this.animMode === "calm") {
      const breath = Math.sin(t * (Math.PI / 3));
      this.mesh.position.y = breath * 0.03;
      this.applyRoleOffset(roleMap.head, -breath * 0.07, 0, 0);
      this.applyRoleOffset(roleMap.tail, 0.04, breath * 0.16, 0);
    }
  }
}