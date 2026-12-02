import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { WORLDS, WORLD_RADIUS, generateQuestionForWorld } from './worlds.js';
import { CHIBI_DINOS_12, DEFAULT_PIP_BONES, createDetailedChibiMesh, stepDinoMovementAnimation } from './dinos.js';
import { CALM_GAMES_12, playCalmTone, renderCalmGameStage } from './calmGames.js';

const STORAGE_KEY = "dinonest_labs_modular_v1";

const appState = {
  gradeIndex: 0,
  birthMonth: new Date().getMonth() + 1,
  worldIndex: 0,
  amber: 50,
  activeDinoId: "pip",
  unlockedDinos: ["pip"],
  completedWorlds: [],
  worldEncounterSteps: {}, // worldId -> number of unique correct answers in current/completed encounter (target: 5)
  boneMap: { ...DEFAULT_PIP_BONES },
  adminPasscode: "dino-admin"
};

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    Object.assign(appState, p, {
      unlockedDinos: Array.from(new Set(["pip", ...(p.unlockedDinos || [])])),
      boneMap: { ...DEFAULT_PIP_BONES, ...(p.boneMap || {}) }
    });
  } catch {}
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); } catch {}
}

function getCurrentWorld() {
  return WORLDS[appState.worldIndex] || WORLDS[0];
}

function getActiveDinoDef() {
  return CHIBI_DINOS_12.find(d => d.id === appState.activeDinoId) || CHIBI_DINOS_12[0];
}

// Three.js Setup with Strict Terrain Bounds
const canvas = document.getElementById("game-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
scene.fog = new THREE.FogExp2(0x93c5fd, 0.012);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xfef9c3, 0x166534, 0.95));
const sun = new THREE.DirectionalLight(0xfffbeb, 1.4);
sun.position.set(18, 30, 16);
sun.castShadow = true;
scene.add(sun);

const groundMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 });
const groundDisc = new THREE.Mesh(new THREE.CylinderGeometry(WORLD_RADIUS + 1.5, WORLD_RADIUS + 2.2, 0.8, 48), groundMat);
groundDisc.position.y = -0.4;
groundDisc.receiveShadow = true;
scene.add(groundDisc);

// World Landmark (Temple or Cave + Artifact Pedestal)
const landmarkGroup = new THREE.Group();
landmarkGroup.position.set(7, 0, -6);
const landmarkMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 });
const archPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 0.9), landmarkMat);
archPillarL.position.set(-1.6, 1.6, 0);
const archPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.2, 0.9), landmarkMat);
archPillarR.position.set(1.6, 1.6, 0);
const archTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.7, 1.1), landmarkMat);
archTop.position.set(0, 3.4, 0);
const relicCrystal = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.65, 0),
  new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.45 })
);
relicCrystal.position.set(0, 1.1, 0);
landmarkGroup.add(archPillarL, archPillarR, archTop, relicCrystal);
scene.add(landmarkGroup);

let dinoRig = null;
let customGlbUrl = null;
const gltfLoader = new GLTFLoader();
const dinoPos = new THREE.Vector3(0, 0, 2);
let dinoRotY = 0;
let actionOverride = null;
let actionTimer = 0;

function triggerDinoAnim(mode, seconds = 1.6) {
  actionOverride = mode;
  actionTimer = seconds;
}

async function rebuildDinoRig() {
  if (dinoRig) scene.remove(dinoRig);
  const def = getActiveDinoDef();
  if (customGlbUrl) {
    try {
      const gltf = await gltfLoader.loadAsync(customGlbUrl);
      const wrap = new THREE.Group();
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = 2.0 / (Math.max(size.x, size.y, size.z) || 1);
      gltf.scene.scale.setScalar(scale);
      gltf.scene.position.y = -box.min.y * scale;
      wrap.add(gltf.scene);
      dinoRig = wrap;
      dinoRig.position.copy(dinoPos);
      scene.add(dinoRig);
      return;
    } catch {}
  }
  dinoRig = createDetailedChibiMesh(def);
  dinoRig.position.copy(dinoPos);
  scene.add(dinoRig);
}

function applyWorldVisuals() {
  const w = getCurrentWorld();
  scene.background = new THREE.Color(w.sky);
  scene.fog = new THREE.FogExp2(w.sky, 0.012);
  groundMat.color.setHex(w.ground);
  landmarkMat.color.setHex(w.cave);
  relicCrystal.material.color.setHex(w.accent);
}

// 5-Unique-Question Encounter Gate
let qLocked = false;
function openEncounterQuestion() {
  const w = getCurrentWorld();
  const curSteps = Number(appState.worldEncounterSteps[w.id] || 0);
  const stepNum = Math.min(5, curSteps + 1);
  const q = generateQuestionForWorld(w, appState.gradeIndex, stepNum);
  qLocked = false;

  document.getElementById("q-subject-pill").textContent = `${w.subject.toUpperCase()} • ${w.skill}`;
  document.getElementById("q-encounter-title").textContent = `${w.name} — ${w.relic}`;
  document.getElementById("q-progress-bar").style.width = `${(curSteps / 5) * 100}%`;
  document.getElementById("q-prompt").textContent = q.prompt;
  document.getElementById("q-status").textContent = `Answer ${5 - curSteps} more unique question(s) to finish this encounter.`;

  const box = document.getElementById("q-choices");
  box.innerHTML = "";
  q.choices.forEach((choice, idx) => {
    const b = document.createElement("button");
    b.className = "btn-tactile w-full text-left bg-slate-800 hover:bg-slate-700 border border-white/15 px-4 py-2.5 rounded-xl text-sm font-bold";
    b.textContent = choice;
    b.onclick = () => {
      if (qLocked) return;
      if (idx === q.ansIdx) {
        qLocked = true;
        const nextCount = curSteps + 1;
        appState.worldEncounterSteps[w.id] = nextCount;
        appState.amber += 10;
        playCalmTone(659.25);
        triggerDinoAnim("celebrate", 1.8);

        if (nextCount >= 5) {
          if (!appState.completedWorlds.includes(w.id)) {
            appState.completedWorlds.push(w.id);
          }
          // Unlock next chibi dino after completing a quest
          const nextLocked = CHIBI_DINOS_12.find(d => !appState.unlockedDinos.includes(d.id));
          let unlockMsg = "";
          if (nextLocked) {
            appState.unlockedDinos.push(nextLocked.id);
            unlockMsg = ` Unlocked ${nextLocked.name} (${nextLocked.species})!`;
          }
          document.getElementById("q-status").textContent =
            `🏆 5/5 Complete! Found ${w.relic} & gear (${w.gear})!${unlockMsg}`;
          persist();
          updateHUD();
          renderWorldsModal();
          renderCrewModal();
        } else {
          document.getElementById("q-status").textContent =
            `✨ Correct (${nextCount}/5 unique questions)! Advancing to next question...`;
          persist();
          updateHUD();
          setTimeout(() => {
            if (!document.getElementById("modal-quest").classList.contains("hidden")) {
              openEncounterQuestion();
            }
          }, 650);
        }
      } else {
        document.getElementById("q-status").textContent = `Hint: ${q.hint}`;
      }
    };
    box.appendChild(b);
  });

  document.getElementById("modal-quest").classList.remove("hidden");
  document.getElementById("modal-quest").classList.add("flex");
}

function renderWorldsModal() {
  const list = document.getElementById("worlds-list");
  list.innerHTML = WORLDS.map((w, i) => {
    const done = appState.completedWorlds.includes(w.id);
    const steps = appState.worldEncounterSteps[w.id] || 0;
    return `
      <button data-wi="${i}" class="w-card text-left p-3 rounded-2xl border ${i === appState.worldIndex ? "border-amber-400 bg-amber-500/15" : "border-white/10 bg-slate-900/75"}">
        <div class="flex justify-between text-xs font-extrabold">
          <span class="text-sky-300">World ${w.id}/20</span>
          <span class="text-emerald-300">${done ? "🏅 Done" : `${steps}/5`}</span>
        </div>
        <div class="font-display font-bold text-sm text-white mt-1">${w.name}</div>
        <div class="text-[11px] text-amber-300 font-bold mt-0.5">${w.landmark.toUpperCase()} • ${w.relic}</div>
      </button>
    `;
  }).join("");
  list.querySelectorAll(".w-card").forEach(btn => {
    btn.onclick = async () => {
      appState.worldIndex = Number(btn.dataset.wi);
      dinoPos.set(0, 0, 2);
      applyWorldVisuals();
      await rebuildDinoRig();
      persist();
      updateHUD();
      document.getElementById("modal-worlds").classList.add("hidden");
    };
  });
}

function renderCalmModal(activeId = "firefly") {
  const tabs = document.getElementById("calm-game-tabs");
  tabs.innerHTML = CALM_GAMES_12.map(g =>
    `<button data-cg="${g.id}" class="cg-btn text-left px-2.5 py-2 rounded-xl text-xs font-bold border ${g.id === activeId ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-white/10 bg-slate-900 text-slate-300"}">${g.name}</button>`
  ).join("");
  const info = CALM_GAMES_12.find(x => x.id === activeId) || CALM_GAMES_12[0];
  document.getElementById("calm-game-title").textContent = info.name;
  document.getElementById("calm-game-desc").textContent = info.desc;
  renderCalmGameStage(info.id, document.getElementById("calm-game-stage"), (amt) => {
    appState.amber += amt;
    triggerDinoAnim("calm", 2.0);
    persist();
    updateHUD();
  });
  tabs.querySelectorAll(".cg-btn").forEach(b => {
    b.onclick = () => renderCalmModal(b.dataset.cg);
  });
}

function renderCrewModal() {
  const grid = document.getElementById("dinos-12-grid");
  grid.innerHTML = CHIBI_DINOS_12.map(d => {
    const unlocked = appState.unlockedDinos.includes(d.id);
    const active = appState.activeDinoId === d.id;
    return `
      <div class="bg-slate-900/80 rounded-2xl p-3.5 border ${active ? "border-amber-400" : "border-white/10"} opacity-${unlocked ? "100" : "60"}">
        <div class="text-2xl">${unlocked ? d.emoji : "🔒"}</div>
        <div class="font-display font-bold text-base text-white mt-1">${unlocked ? d.name : "Locked Chibi Dino"}</div>
        <div class="text-xs text-emerald-300 font-bold">${d.species} • ${d.role}</div>
        ${unlocked ? `<button data-pick="${d.id}" class="btn-tactile mt-3 w-full py-1.5 rounded-xl text-xs font-bold ${active ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-white"}">${active ? "Active Dino" : "Choose Dino"}</button>` : ""}
      </div>
    `;
  }).join("");
  grid.querySelectorAll("[data-pick]").forEach(btn => {
    btn.onclick = async () => {
      appState.activeDinoId = btn.dataset.pick;
      customGlbUrl = null;
      await rebuildDinoRig();
      persist();
      updateHUD();
      renderCrewModal();
    };
  });
}

function renderParentModal() {
  document.getElementById("parent-grade-select").value = String(appState.gradeIndex);
  document.getElementById("parent-bmonth-select").value = String(appState.birthMonth);
  const w = getCurrentWorld();
  document.getElementById("parent-report-box").value = [
    "DinoNest Labs — Parent Progress Summary",
    `Current World: ${w.id}/20 (${w.name}) • Subject: ${w.subject.toUpperCase()}`,
    `Completed Worlds: ${appState.completedWorlds.length}/20`,
    `Unlocked Chibi Dinos: ${appState.unlockedDinos.length}/12`,
    `Amber Shards: ${appState.amber}`
  ].join("\n");
}

function updateHUD() {
  const dino = getActiveDinoDef();
  const w = getCurrentWorld();
  const steps = appState.worldEncounterSteps[w.id] || 0;
  document.getElementById("hud-dino-badge").textContent = dino.emoji;
  document.getElementById("hud-dino-name").textContent = dino.name;
  document.getElementById("hud-dino-role").textContent = `${dino.species} • ${dino.role}`;
  document.getElementById("hud-gear-line").textContent = `Gear: ${w.gear}`;
  document.getElementById("hud-world-tag").textContent = `World ${w.id}/20`;
  document.getElementById("hud-amber").textContent = appState.amber;
  document.getElementById("hud-relics").textContent = `${appState.completedWorlds.length}/20`;
  document.getElementById("hud-dinos").textContent = `${appState.unlockedDinos.length}/12`;
  document.getElementById("hud-quest-title").textContent = `World ${w.id}: ${w.name} (${w.subject.toUpperCase()})`;
  document.getElementById("hud-q-counter").textContent = `Encounter: ${steps}/5`;
}

// Controls & Modals
const held = {};
window.addEventListener("keydown", e => { held[e.code] = true; });
window.addEventListener("keyup", e => { held[e.code] = false; });

const bindHold = (id, code) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.onpointerdown = () => { held[code] = true; };
  el.onpointerup = el.onpointerleave = () => { held[code] = false; };
};
bindHold("pad-up", "KeyW");
bindHold("pad-down", "KeyS");
bindHold("pad-left", "KeyA");
bindHold("pad-right", "KeyD");
document.getElementById("pad-hop").onclick = () => triggerDinoAnim("celebrate", 1.2);

document.getElementById("btn-open-worlds").onclick = () => { renderWorldsModal(); document.getElementById("modal-worlds").classList.remove("hidden"); document.getElementById("modal-worlds").classList.add("flex"); };
document.getElementById("btn-open-quest").onclick = openEncounterQuestion;
document.getElementById("btn-open-calm").onclick = () => { renderCalmModal("firefly"); document.getElementById("modal-calm").classList.remove("hidden"); document.getElementById("modal-calm").classList.add("flex"); };
document.getElementById("btn-open-crew").onclick = () => { renderCrewModal(); document.getElementById("modal-crew").classList.remove("hidden"); document.getElementById("modal-crew").classList.add("flex"); };
document.getElementById("btn-open-parent").onclick = () => { renderParentModal(); document.getElementById("modal-parent").classList.remove("hidden"); document.getElementById("modal-parent").classList.add("flex"); };

document.getElementById("btn-open-admin").onclick = () => {
  document.getElementById("admin-lock-panel").classList.remove("hidden");
  document.getElementById("admin-mapper-panel").classList.add("hidden");
  document.getElementById("modal-admin").classList.remove("hidden");
  document.getElementById("modal-admin").classList.add("flex");
};
document.getElementById("btn-admin-unlock").onclick = () => {
  if (document.getElementById("admin-pass-input").value === appState.adminPasscode) {
    document.getElementById("admin-lock-panel").classList.add("hidden");
    document.getElementById("admin-mapper-panel").classList.remove("hidden");
    document.getElementById("admin-bone-readout").textContent = JSON.stringify(appState.boneMap, null, 2);
    document.getElementById("admin-roles-form").innerHTML = Object.keys(appState.boneMap).map(role =>
      `<div class="bg-slate-900 p-2 rounded-lg"><span class="text-slate-400">${role}:</span> <strong class="text-amber-300">${appState.boneMap[role]}</strong></div>`
    ).join("");
  }
};
document.getElementById("btn-save-bone-map").onclick = () => { persist(); };

document.getElementById("glb-file-input").onchange = async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  customGlbUrl = URL.createObjectURL(f);
  await rebuildDinoRig();
};

document.querySelectorAll("[data-close]").forEach(btn => {
  btn.onclick = () => {
    const m = document.getElementById(btn.dataset.close);
    if (m) { m.classList.add("hidden"); m.classList.remove("flex"); }
  };
});

const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  relicCrystal.rotation.y += dt * 1.6;

  if (actionTimer > 0) {
    actionTimer -= dt;
    if (actionTimer <= 0) actionOverride = null;
  }

  let mx = 0, mz = 0;
  if (held["KeyW"] || held["ArrowUp"]) mz -= 1;
  if (held["KeyS"] || held["ArrowDown"]) mz += 1;
  if (held["KeyA"] || held["ArrowLeft"]) mx -= 1;
  if (held["KeyD"] || held["ArrowRight"]) mx += 1;

  const moving = (mx !== 0 || mz !== 0);
  if (moving) {
    const len = Math.hypot(mx, mz);
    dinoPos.x += (mx / len) * 7.5 * dt;
    dinoPos.z += (mz / len) * 7.5 * dt;
    // Strict terrain clamp so the dino cannot float off the world edge
    const r = Math.hypot(dinoPos.x, dinoPos.z);
    if (r > WORLD_RADIUS) {
      dinoPos.x = (dinoPos.x / r) * WORLD_RADIUS;
      dinoPos.z = (dinoPos.z / r) * WORLD_RADIUS;
    }
    dinoRotY = Math.atan2(mx / len, mz / len);
  }

  if (dinoRig) {
    dinoRig.position.copy(dinoPos);
    dinoRig.rotation.y = dinoRotY;
    stepDinoMovementAnimation(dinoRig, dt, moving, actionOverride || "idle");
  }

  camera.position.lerp(new THREE.Vector3(dinoPos.x, 6.2, dinoPos.z + 9.5), Math.min(1, dt * 8));
  camera.lookAt(dinoPos.x, 1.0, dinoPos.z);

  if (Math.hypot(dinoPos.x - landmarkGroup.position.x, dinoPos.z - landmarkGroup.position.z) < 2.2) {
    dinoPos.set(0, 0, 2);
    openEncounterQuestion();
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

loadSaved();
applyWorldVisuals();
rebuildDinoRig();
updateHUD();
tick();