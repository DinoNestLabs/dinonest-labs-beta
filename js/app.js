import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { WORLDS, WORLD_RADIUS, BUILDER_ELEMENTS, createWorldElementMesh, generateQuestionForWorld } from './worlds.js';
import { CHIBI_DINOS_12, DEFAULT_PIP_BONES, createDetailedChibiMesh, stepDinoMovementAnimation } from './dinos.js';
import { CALM_GAMES_12, playCalmTone, renderCalmGameStage } from './calmGames.js';

const STORAGE_KEY = "dinonest_labs_modular_v6";
const GLB_DB_NAME = "dinonest_glb_library_db";
const GLB_STORE_NAME = "dinos";

function openGlbDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(GLB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(GLB_STORE_NAME)) {
        db.createObjectStore(GLB_STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveGlbDinoRecord(record) {
  const db = await openGlbDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(GLB_STORE_NAME, "readwrite");
    tx.objectStore(GLB_STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

async function getAllGlbDinoRecords() {
  const db = await openGlbDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(GLB_STORE_NAME, "readonly");
    const req = tx.objectStore(GLB_STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function deleteGlbDinoRecord(id) {
  const db = await openGlbDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(GLB_STORE_NAME, "readwrite");
    tx.objectStore(GLB_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const appState = {
  gradeIndex: 0,
  birthMonth: new Date().getMonth() + 1,
  worldIndex: 0,
  amber: 50,
  activeDinoId: "pip",
  activeGlbDinoId: null,
  unlockedDinos: ["pip"],
  completedWorlds: [],
  worldEncounterSteps: {},
  customWorldProps: {},
  boneMap: { ...DEFAULT_PIP_BONES },
  adminPasscode: "dino-admin"
};

function byId(id) {
  return document.getElementById(id) || null;
}

function setText(id, val) {
  const el = byId(id);
  if (el) el.textContent = val;
}

function showModal(id) {
  const el = byId(id);
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("flex");
}

function hideModal(id) {
  const el = byId(id);
  if (!el) return;
  el.classList.add("hidden");
  el.classList.remove("flex");
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    Object.assign(appState, p, {
      unlockedDinos: Array.from(new Set(["pip", ...(p.unlockedDinos || [])])),
      customWorldProps: p.customWorldProps || {},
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

// Three.js Scene
const canvas = byId("game-canvas");
const renderer = canvas ? new THREE.WebGLRenderer({ canvas, antialias: true }) : null;
if (renderer) {
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
}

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

const customPropsGroup = new THREE.Group();
scene.add(customPropsGroup);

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

function rebuildCustomWorldProps() {
  while (customPropsGroup.children.length > 0) {
    customPropsGroup.remove(customPropsGroup.children[0]);
  }
  const w = getCurrentWorld();
  const list = appState.customWorldProps[w.id] || [];
  list.forEach(item => {
    customPropsGroup.add(createWorldElementMesh(item.type, item.x, item.z));
  });
  setText("builder-prop-count", `${list.length} Custom Elements in ${w.name}`);
}

let dinoRig = null;
let activeGlbMixer = null;
let savedGlbRecords = [];
const gltfLoader = new GLTFLoader();
const dinoPos = new THREE.Vector3(0, 0, 2);
let dinoRotY = 0;
let actionOverride = null;
let actionTimer = 0;

function triggerDinoAnim(mode, seconds = 1.6) {
  actionOverride = mode;
  actionTimer = seconds;
}

function normalizeAndGroundModel(model, targetHeight = 1.85) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxAxis = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetHeight / maxAxis;
  model.scale.setScalar(scale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y;
  model.traverse(c => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

async function rebuildDinoRig() {
  if (dinoRig) scene.remove(dinoRig);
  activeGlbMixer = null;

  if (appState.activeGlbDinoId) {
    const rec = savedGlbRecords.find(r => r.id === appState.activeGlbDinoId);
    if (rec && rec.buffer) {
      try {
        const gltf = await new Promise((resolve, reject) => {
          gltfLoader.parse(rec.buffer.slice(0), "", resolve, reject);
        });
        const wrap = new THREE.Group();
        normalizeAndGroundModel(gltf.scene, 1.85);
        wrap.add(gltf.scene);
        if (gltf.animations && gltf.animations.length > 0) {
          activeGlbMixer = new THREE.AnimationMixer(gltf.scene);
          activeGlbMixer.clipAction(gltf.animations[0]).play();
        }
        dinoRig = wrap;
        dinoRig.position.copy(dinoPos);
        scene.add(dinoRig);
        return;
      } catch {}
    }
  }

  dinoRig = createDetailedChibiMesh(getActiveDinoDef());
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
  rebuildCustomWorldProps();
}

let selectedBuilderElement = "river";
let placementModeActive = false;
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();

function setPlacementMode(active) {
  placementModeActive = active;
  const banner = byId("builder-placement-banner");
  const elInfo = BUILDER_ELEMENTS.find(e => e.id === selectedBuilderElement) || BUILDER_ELEMENTS[0];
  if (active) {
    hideModal("modal-admin");
    setText("builder-placement-label", `🛠️ Placing ${elInfo.icon} ${elInfo.label} — Click anywhere on the 3D ground!`);
    if (banner) {
      banner.classList.remove("hidden");
      banner.classList.add("flex");
    }
  } else if (banner) {
    banner.classList.add("hidden");
    banner.classList.remove("flex");
  }
}

if (canvas) {
  canvas.addEventListener("pointerdown", (e) => {
    if (!placementModeActive || !renderer) return;
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(groundDisc, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      const w = getCurrentWorld();
      if (!Array.isArray(appState.customWorldProps[w.id])) appState.customWorldProps[w.id] = [];
      appState.customWorldProps[w.id].push({
        type: selectedBuilderElement,
        x: Number(pt.x.toFixed(2)),
        z: Number(pt.z.toFixed(2))
      });
      playCalmTone(659.25);
      persist();
      rebuildCustomWorldProps();
    }
  });
}

function renderWorldBuilderUI() {
  const wSel = byId("builder-world-select");
  if (wSel) {
    wSel.innerHTML = WORLDS.map((w, idx) =>
      `<option value="${idx}" ${idx === appState.worldIndex ? "selected" : ""}>World ${w.id}: ${w.name}</option>`
    ).join("");
    wSel.onchange = () => {
      appState.worldIndex = Number(wSel.value);
      applyWorldVisuals();
      updateHUD();
      persist();
    };
  }

  const pal = byId("builder-palette");
  if (pal) {
    pal.innerHTML = BUILDER_ELEMENTS.map(el => `
      <button data-bel="${el.id}" type="button" class="bel-btn p-2 rounded-xl border text-left text-xs font-bold ${el.id === selectedBuilderElement ? "border-amber-400 bg-amber-500/20 text-amber-200" : "border-white/10 bg-slate-950 text-slate-300"}">
        <div class="text-base">${el.icon}</div>
        <div class="mt-0.5 truncate">${el.label}</div>
      </button>
    `).join("");
  }
  rebuildCustomWorldProps();
}

async function refreshSavedGlbLibraryUI() {
  try {
    savedGlbRecords = await getAllGlbDinoRecords();
  } catch {
    savedGlbRecords = [];
  }

  const adminList = byId("admin-glb-list");
  if (!adminList) return;
  adminList.innerHTML = savedGlbRecords.length
    ? savedGlbRecords.map(r => `
        <div class="bg-slate-950 border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
          <div>
            <div class="font-bold text-amber-300">📦 ${r.name}</div>
            <div class="text-slate-400">${r.role}</div>
          </div>
          <button data-del-glb="${r.id}" type="button" class="del-glb-btn bg-rose-500/80 text-white px-2 py-1 rounded-lg font-bold">✕</button>
        </div>
      `).join("")
    : `<div class="text-xs text-slate-400 col-span-full">No custom GLB dinos saved yet. Upload one above!</div>`;
}

let qLocked = false;
function openEncounterQuestion() {
  const w = getCurrentWorld();
  const curSteps = Number(appState.worldEncounterSteps[w.id] || 0);
  const stepNum = Math.min(5, curSteps + 1);
  const q = generateQuestionForWorld(w, appState.gradeIndex, stepNum);
  qLocked = false;

  setText("q-subject-pill", `${w.subject.toUpperCase()} • ${w.skill}`);
  setText("q-encounter-title", `${w.name} — ${w.relic}`);
  const bar = byId("q-progress-bar");
  if (bar) bar.style.width = `${(curSteps / 5) * 100}%`;
  setText("q-prompt", q.prompt);
  setText("q-status", `Answer ${5 - curSteps} more unique question(s) to finish this encounter.`);

  const box = byId("q-choices");
  if (!box) return;
  box.innerHTML = "";
  q.choices.forEach((choice, idx) => {
    const b = document.createElement("button");
    b.type = "button";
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
          if (!appState.completedWorlds.includes(w.id)) appState.completedWorlds.push(w.id);
          const nextLocked = CHIBI_DINOS_12.find(d => !appState.unlockedDinos.includes(d.id));
          let unlockMsg = "";
          if (nextLocked) {
            appState.unlockedDinos.push(nextLocked.id);
            unlockMsg = ` Unlocked ${nextLocked.name} (${nextLocked.species})!`;
          }
          setText("q-status", `🏆 5/5 Complete! Found ${w.relic} & gear (${w.gear})!${unlockMsg}`);
          persist();
          updateHUD();
          renderWorldsModal();
          renderCrewModal();
        } else {
          setText("q-status", `✨ Correct (${nextCount}/5 unique questions)! Advancing to next question...`);
          persist();
          updateHUD();
          setTimeout(() => {
            const qModal = byId("modal-quest");
            if (qModal && !qModal.classList.contains("hidden")) {
              openEncounterQuestion();
            }
          }, 650);
        }
      } else {
        setText("q-status", `Hint: ${q.hint}`);
      }
    };
    box.appendChild(b);
  });

  showModal("modal-quest");
}

function renderWorldsModal() {
  const list = byId("worlds-list");
  if (!list) return;
  list.innerHTML = WORLDS.map((w, i) => {
    const done = appState.completedWorlds.includes(w.id);
    const steps = appState.worldEncounterSteps[w.id] || 0;
    const customCount = (appState.customWorldProps[w.id] || []).length;
    return `
      <button data-wi="${i}" type="button" class="w-card text-left p-3 rounded-2xl border ${i === appState.worldIndex ? "border-amber-400 bg-amber-500/15" : "border-white/10 bg-slate-900/75"}">
        <div class="flex justify-between text-xs font-extrabold">
          <span class="text-sky-300">World ${w.id}/20</span>
          <span class="text-emerald-300">${done ? "🏅 Done" : `${steps}/5`}</span>
        </div>
        <div class="font-display font-bold text-sm text-white mt-1">${w.name}</div>
        <div class="text-[11px] text-amber-300 font-bold mt-0.5">${w.landmark.toUpperCase()} • ${w.relic}${customCount ? ` • +${customCount} Props` : ""}</div>
      </button>
    `;
  }).join("");
}

function renderCalmModal(activeId = "firefly") {
  const tabs = byId("calm-game-tabs");
  if (!tabs) return;
  tabs.innerHTML = CALM_GAMES_12.map(g =>
    `<button data-cg="${g.id}" type="button" class="cg-btn text-left px-2.5 py-2 rounded-xl text-xs font-bold border ${g.id === activeId ? "border-emerald-400 bg-emerald-500/20 text-emerald-200" : "border-white/10 bg-slate-900 text-slate-300"}">${g.name}</button>`
  ).join("");
  const info = CALM_GAMES_12.find(x => x.id === activeId) || CALM_GAMES_12[0];
  setText("calm-game-title", info.name);
  setText("calm-game-desc", info.desc);
  renderCalmGameStage(info.id, byId("calm-game-stage"), (amt) => {
    appState.amber += amt;
    triggerDinoAnim("calm", 2.0);
    persist();
    updateHUD();
  });
}

function renderCrewModal() {
  const glbGrid = byId("saved-glb-dinos-grid");
  if (glbGrid) {
    glbGrid.innerHTML = savedGlbRecords.length
      ? savedGlbRecords.map(r => {
          const active = appState.activeGlbDinoId === r.id;
          return `
            <div class="bg-slate-900/80 rounded-2xl p-3.5 border ${active ? "border-amber-400" : "border-white/10"}">
              <div class="text-2xl">📦🦖</div>
              <div class="font-display font-bold text-base text-white mt-1">${r.name}</div>
              <div class="text-xs text-sky-300 font-bold">${r.role}</div>
              <button data-pick-glb="${r.id}" type="button" class="pick-glb-btn btn-tactile mt-3 w-full py-1.5 rounded-xl text-xs font-bold ${active ? "bg-amber-400 text-slate-950" : "bg-sky-500 text-slate-950"}">
                ${active ? "Active GLB Dino" : "Select GLB Dino"}
              </button>
            </div>
          `;
        }).join("")
      : `<div class="text-xs text-slate-400 col-span-full bg-slate-900/60 p-3 rounded-xl">No custom GLB dinos saved yet. Open 🔐 Admin to upload &amp; save GLB dinos one by one!</div>`;
  }

  const grid = byId("dinos-12-grid");
  if (!grid) return;
  grid.innerHTML = CHIBI_DINOS_12.map(d => {
    const unlocked = appState.unlockedDinos.includes(d.id);
    const active = !appState.activeGlbDinoId && appState.activeDinoId === d.id;
    return `
      <div class="bg-slate-900/80 rounded-2xl p-3.5 border ${active ? "border-amber-400" : "border-white/10"} opacity-${unlocked ? "100" : "60"}">
        <div class="text-2xl">${unlocked ? d.emoji : "🔒"}</div>
        <div class="font-display font-bold text-base text-white mt-1">${unlocked ? d.name : "Locked Chibi Dino"}</div>
        <div class="text-xs text-emerald-300 font-bold">${d.species} • ${d.role}</div>
        ${unlocked ? `<button data-pick="${d.id}" type="button" class="btn-tactile mt-3 w-full py-1.5 rounded-xl text-xs font-bold ${active ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-white"}">${active ? "Active Dino" : "Choose Dino"}</button>` : ""}
      </div>
    `;
  }).join("");
}

function renderParentModal() {
  const gSel = byId("parent-grade-select");
  const mSel = byId("parent-bmonth-select");
  const box = byId("parent-report-box");
  if (gSel) gSel.value = String(appState.gradeIndex);
  if (mSel) mSel.value = String(appState.birthMonth);
  const w = getCurrentWorld();
  if (box) {
    box.value = [
      "DinoNest Labs — Parent Progress Summary",
      `Current World: ${w.id}/20 (${w.name}) • Subject: ${w.subject.toUpperCase()}`,
      `Completed Worlds: ${appState.completedWorlds.length}/20`,
      `Unlocked Chibi Dinos: ${appState.unlockedDinos.length}/12 • Saved GLB Dinos: ${savedGlbRecords.length}`,
      `Amber Shards: ${appState.amber}`
    ].join("\n");
  }
}

function updateHUD() {
  const glbRec = appState.activeGlbDinoId ? savedGlbRecords.find(r => r.id === appState.activeGlbDinoId) : null;
  const dino = getActiveDinoDef();
  const w = getCurrentWorld();
  const steps = appState.worldEncounterSteps[w.id] || 0;

  setText("hud-dino-badge", glbRec ? "📦" : dino.emoji);
  setText("hud-dino-name", glbRec ? glbRec.name : dino.name);
  setText("hud-dino-role", glbRec ? `${glbRec.role} (GLB)` : `${dino.species} • ${dino.role}`);
  setText("hud-gear-line", `Gear: ${w.gear}`);
  setText("hud-world-tag", `World ${w.id}/20`);
  setText("hud-amber", String(appState.amber));
  setText("hud-relics", `${appState.completedWorlds.length}/20`);
  setText("hud-dinos", `${appState.unlockedDinos.length}/12`);
  setText("hud-quest-title", `World ${w.id}: ${w.name} (${w.subject.toUpperCase()})`);
  setText("hud-q-counter", `Encounter: ${steps}/5`);
}

function bindDelegatedControls() {
  const held = {};
  window.addEventListener("keydown", e => { held[e.code] = true; });
  window.addEventListener("keyup", e => { held[e.code] = false; });

  document.addEventListener("submit", async (e) => {
    const form = e.target;
    if (form && form.id === "admin-lock-panel") {
      e.preventDefault();
      e.stopPropagation();
      const passInput = byId("admin-pass-input");
      const entered = passInput ? passInput.value : "";
      if (entered === appState.adminPasscode) {
        setText("admin-pass-error", "");
        form.classList.add("hidden");
        const mapper = byId("admin-mapper-panel");
        if (mapper) mapper.classList.remove("hidden");
        renderWorldBuilderUI();
        await refreshSavedGlbLibraryUI();
        const rolesForm = byId("admin-roles-form");
        if (rolesForm) {
          rolesForm.innerHTML = Object.keys(appState.boneMap).map(role =>
            `<div class="bg-slate-950 p-2 rounded-lg"><span class="text-slate-400">${role}:</span> <strong class="text-amber-300">${appState.boneMap[role]}</strong></div>`
          ).join("");
        }
      } else {
        setText("admin-pass-error", "Incorrect passcode. Try dino-admin.");
      }
    }
  });

  document.addEventListener("click", async (e) => {
    const target = e.target instanceof Element ? e.target.closest("button, [data-close]") : null;
    if (!target) return;

    if (target.hasAttribute("data-close")) {
      e.preventDefault();
      e.stopPropagation();
      const closeId = target.getAttribute("data-close");
      if (closeId === "modal-admin") setPlacementMode(false);
      hideModal(closeId);
      return;
    }

    const id = target.id || "";
    if (id === "btn-open-worlds") { renderWorldsModal(); showModal("modal-worlds"); }
    else if (id === "btn-open-quest") { openEncounterQuestion(); }
    else if (id === "btn-open-calm") { renderCalmModal("firefly"); showModal("modal-calm"); }
    else if (id === "btn-open-crew") { renderCrewModal(); showModal("modal-crew"); }
    else if (id === "btn-open-parent") { renderParentModal(); showModal("modal-parent"); }
    else if (id === "btn-open-admin") {
      e.preventDefault();
      e.stopPropagation();
      setText("admin-pass-error", "");
      const pInput = byId("admin-pass-input");
      if (pInput) pInput.value = "";
      const lockPanel = byId("admin-lock-panel");
      const mapperPanel = byId("admin-mapper-panel");
      if (lockPanel) lockPanel.classList.remove("hidden");
      if (mapperPanel) mapperPanel.classList.add("hidden");
      showModal("modal-admin");
      if (pInput) setTimeout(() => pInput.focus(), 40);
    } else if (id === "pad-hop") {
      triggerDinoAnim("celebrate", 1.2);
    } else if (id === "btn-builder-click-mode") {
      setPlacementMode(true);
    } else if (id === "btn-exit-placement") {
      setPlacementMode(false);
      showModal("modal-admin");
    } else if (id === "btn-builder-scatter") {
      const w = getCurrentWorld();
      if (!Array.isArray(appState.customWorldProps[w.id])) appState.customWorldProps[w.id] = [];
      const sampleTypes = ["river", "temple", "mountain", "volcano", "tree", "grass", "flowers", "rocks", "cave", "sun", "amber"];
      sampleTypes.forEach((t, i) => {
        const angle = (i / sampleTypes.length) * Math.PI * 2;
        const dist = 8 + (i % 3) * 5;
        appState.customWorldProps[w.id].push({
          type: t,
          x: Number((Math.cos(angle) * dist).toFixed(2)),
          z: Number((Math.sin(angle) * dist).toFixed(2))
        });
      });
      playCalmTone(783.99);
      persist();
      rebuildCustomWorldProps();
    } else if (id === "btn-builder-undo") {
      const w = getCurrentWorld();
      const arr = appState.customWorldProps[w.id];
      if (Array.isArray(arr) && arr.length > 0) {
        arr.pop();
        persist();
        rebuildCustomWorldProps();
      }
    } else if (id === "btn-builder-clear") {
      const w = getCurrentWorld();
      appState.customWorldProps[w.id] = [];
      persist();
      rebuildCustomWorldProps();
    } else if (id === "btn-save-glb-to-library") {
      const fileInput = byId("glb-library-file");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      if (!file) {
        setText("glb-upload-status", "Select a .glb file first.");
        return;
      }
      const nameInput = byId("glb-dino-name");
      const roleInput = byId("glb-dino-role");
      const cleanName = (nameInput && nameInput.value.trim()) || file.name.replace(/\.(glb|gltf)$/i, "");
      const cleanRole = (roleInput && roleInput.value.trim()) || "Custom GLB Companion";
      const buffer = await file.arrayBuffer();
      const rec = { id: `glb_${Date.now()}`, name: cleanName, role: cleanRole, fileName: file.name, buffer };
      await saveGlbDinoRecord(rec);
      appState.activeGlbDinoId = rec.id;
      persist();
      if (fileInput) fileInput.value = "";
      if (nameInput) nameInput.value = "";
      if (roleInput) roleInput.value = "";
      setText("glb-upload-status", `✓ Saved "${rec.name}" to Dinos Library!`);
      playCalmTone(880.0);
      await refreshSavedGlbLibraryUI();
      await rebuildDinoRig();
      renderCrewModal();
      updateHUD();
    } else if (target.hasAttribute("data-bel")) {
      selectedBuilderElement = target.getAttribute("data-bel");
      renderWorldBuilderUI();
    } else if (target.hasAttribute("data-wi")) {
      appState.worldIndex = Number(target.getAttribute("data-wi"));
      dinoPos.set(0, 0, 2);
      applyWorldVisuals();
      await rebuildDinoRig();
      persist();
      updateHUD();
      hideModal("modal-worlds");
    } else if (target.hasAttribute("data-cg")) {
      renderCalmModal(target.getAttribute("data-cg"));
    } else if (target.hasAttribute("data-pick-glb")) {
      appState.activeGlbDinoId = target.getAttribute("data-pick-glb");
      persist();
      await rebuildDinoRig();
      updateHUD();
      renderCrewModal();
    } else if (target.hasAttribute("data-pick")) {
      appState.activeDinoId = target.getAttribute("data-pick");
      appState.activeGlbDinoId = null;
      await rebuildDinoRig();
      persist();
      updateHUD();
      renderCrewModal();
    } else if (target.hasAttribute("data-del-glb")) {
      const delId = target.getAttribute("data-del-glb");
      await deleteGlbDinoRecord(delId);
      if (appState.activeGlbDinoId === delId) {
        appState.activeGlbDinoId = null;
        persist();
        await rebuildDinoRig();
      }
      await refreshSavedGlbLibraryUI();
      renderCrewModal();
      updateHUD();
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t || !(t instanceof Element)) return;
    if (t.id === "parent-grade-select") {
      appState.gradeIndex = Number(t.value);
      persist();
      renderParentModal();
    } else if (t.id === "parent-bmonth-select") {
      appState.birthMonth = Number(t.value);
      persist();
      renderParentModal();
    }
  });

  const padMap = { "pad-up": "KeyW", "pad-down": "KeyS", "pad-left": "KeyA", "pad-right": "KeyD" };
  Object.entries(padMap).forEach(([padId, keyCode]) => {
    const el = byId(padId);
    if (!el) return;
    el.addEventListener("pointerdown", () => { held[keyCode] = true; });
    el.addEventListener("pointerup", () => { held[keyCode] = false; });
    el.addEventListener("pointerleave", () => { held[keyCode] = false; });
  });

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!renderer) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    relicCrystal.rotation.y += dt * 1.6;

    if (actionTimer > 0) {
      actionTimer -= dt;
      if (actionTimer <= 0) actionOverride = null;
    }

    let mx = 0, mz = 0;
    if (!placementModeActive) {
      if (held["KeyW"] || held["ArrowUp"]) mz -= 1;
      if (held["KeyS"] || held["ArrowDown"]) mz += 1;
      if (held["KeyA"] || held["ArrowLeft"]) mx -= 1;
      if (held["KeyD"] || held["ArrowRight"]) mx += 1;
    }

    const moving = (mx !== 0 || mz !== 0);
    if (moving) {
      const len = Math.hypot(mx, mz);
      dinoPos.x += (mx / len) * 7.5 * dt;
      dinoPos.z += (mz / len) * 7.5 * dt;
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
      if (activeGlbMixer) {
        activeGlbMixer.update(dt);
      } else {
        stepDinoMovementAnimation(dinoRig, dt, moving, actionOverride || "idle");
      }
    }

    camera.position.lerp(new THREE.Vector3(dinoPos.x, 6.2, dinoPos.z + 9.5), Math.min(1, dt * 8));
    camera.lookAt(dinoPos.x, 1.0, dinoPos.z);

    if (!placementModeActive && Math.hypot(dinoPos.x - landmarkGroup.position.x, dinoPos.z - landmarkGroup.position.z) < 2.2) {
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

  tick();
}

(async function boot() {
  loadSaved();
  bindDelegatedControls();
  await refreshSavedGlbLibraryUI();
  applyWorldVisuals();
  await rebuildDinoRig();
  updateHUD();
})();
