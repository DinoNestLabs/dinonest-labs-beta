import { GRADES, generateAdaptedQuestion } from './curriculum.js';
import { playChime, playBubblePop, DEFAULT_MUSIC_TRACKS } from './audioAndMusic.js';
import { DinoRigController, LIMB_ROLE_KEYS, DEFAULT_BONE_ASSIGNMENTS, EMOTION_MODES } from './glbRig.js';
import { MINI_GAME_LIST, mountInteractiveMiniGame } from './miniGames.js';

const STORAGE_KEY = "dinonest_studio_v5";

const CREW_ROSTER = [
  { id: "pip", name: "Pip", role: "Jurassic Rex • Starter", bio: "Curious, expressive, and ready to explore.", unlocked: true, isCustomGlb: false },
  { id: "fernie", name: "Fernie", role: "Triceratops • Calm Scout", bio: "Steady, observant, and friendly.", unlocked: false, isCustomGlb: false },
  { id: "nova", name: "Nova", role: "Parasaur • Pattern Friend", bio: "Spots patterns across words and numbers.", unlocked: false, isCustomGlb: false },
  { id: "bree", name: "Bree", role: "Raptor • Rhythm Pal", bio: "Lively motion and joyful energy.", unlocked: false, isCustomGlb: false }
];

const GEAR_ITEMS = [
  { id: "scarf", icon: "🧣", name: "Explorer Scarf" },
  { id: "pack", icon: "🎒", name: "Trail Pack" },
  { id: "muffs", icon: "🎧", name: "Calm Ear Covers" },
  { id: "crown", icon: "👑", name: "Star Crown" }
];

const EMOTION_LABELS = {
  idle: "Calm & Level",
  walkLeft: "Stepping Left",
  walkRight: "Stepping Right",
  correctAnswer: "Joyful Hop!",
  moduleComplete: "Milestone Triumph!",
  hintCurious: "Curious Hint",
  encouragingTryAgain: "Gentle Nod",
  calmBreath: "Calm 4-4-4 Breath",
  excitedStreak: "Streak Bounce!",
  shyPeek: "Gentle Peek",
  sleepyCozy: "Cozy Rest",
  happyDance: "Happy Dance!"
};

const state = {
  gradeIndex: 0,
  xp: 0,
  amber: 50,
  streak: 0,
  eggProgress: 0,
  eggGoal: 50,
  bondHearts: 0,
  activeDinoId: "pip",
  crew: CREW_ROSTER.map(c => ({ ...c })),
  ownedGear: ["scarf", "pack"],
  equippedGear: ["scarf", "pack"],
  skillSteps: {},
  musicTracks: [...DEFAULT_MUSIC_TRACKS],
  dinoGlbUrls: { pip: "./dino_01.glb", fernie: null, nova: null, bree: null },
  dinoBoneAssignments: { pip: { ...DEFAULT_BONE_ASSIGNMENTS }, fernie: {}, nova: {}, bree: {} },
  adminPasscode: "dino-admin"
};

let adminEditingDinoId = "pip";
let rigCtrl = null;
let emotionCycleIdx = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    const mergedCrew = Array.isArray(p.crew) && p.crew.length
      ? p.crew.map(c => ({ ...c, unlocked: c.id === "pip" ? true : Boolean(c.unlocked) }))
      : CREW_ROSTER.map(c => ({ ...c }));

    Object.assign(state, p, {
      crew: mergedCrew,
      skillSteps: p.skillSteps || {},
      musicTracks: Array.isArray(p.musicTracks) && p.musicTracks.length ? p.musicTracks : [...DEFAULT_MUSIC_TRACKS],
      dinoGlbUrls: { pip: "./dino_01.glb", fernie: null, nova: null, bree: null, ...(p.dinoGlbUrls || {}) },
      dinoBoneAssignments: {
        pip: { ...DEFAULT_BONE_ASSIGNMENTS },
        fernie: {},
        nova: {},
        bree: {},
        ...(p.dinoBoneAssignments || {})
      }
    });
  } catch {}
}

function saveState() {
  try {
    const safeUrls = {};
    Object.entries(state.dinoGlbUrls || {}).forEach(([k, v]) => {
      safeUrls[k] = (typeof v === "string" && v.startsWith("blob:")) ? null : v;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, dinoGlbUrls: safeUrls }));
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function getActiveDino() {
  return state.crew.find(c => c.id === state.activeDinoId) || state.crew[0];
}

function setDinoEmotion(mode, replyText = null) {
  if (rigCtrl) rigCtrl.setMode(mode);
  const pill = document.getElementById("companionMoodPill");
  if (pill) pill.textContent = EMOTION_LABELS[mode] || "Calm & Level";
  if (replyText) {
    const rep = document.getElementById("companionReply");
    if (rep) rep.textContent = `"${replyText}"`;
  }
}

function getBoneMapForDino(dinoId) {
  return {
    ...(dinoId === "pip" ? DEFAULT_BONE_ASSIGNMENTS : {}),
    ...(state.dinoBoneAssignments && state.dinoBoneAssignments[dinoId] ? state.dinoBoneAssignments[dinoId] : {})
  };
}

function formatCoords(v) {
  if (!v) return "(0.00, 0.00, 0.00)";
  const x = Number.isFinite(v.x) ? v.x.toFixed(2) : "0.00";
  const y = Number.isFinite(v.y) ? v.y.toFixed(2) : "0.00";
  const z = Number.isFinite(v.z) ? v.z.toFixed(2) : "0.00";
  return `(${x}, ${y}, ${z})`;
}

function populateBoneMapperUI(entries, dinoId = adminEditingDinoId) {
  const sel = document.getElementById("boneSelect");
  const dump = document.getElementById("boneDump");
  const roleGrid = document.getElementById("limbRoleAssignGrid");
  const dinoMap = getBoneMapForDino(dinoId);
  const dinoObj = state.crew.find(c => c.id === dinoId) || getActiveDino();
  const names = Array.from(new Set(entries.map(e => e.name)));

  if (sel) {
    sel.innerHTML = entries.length
      ? entries.map((e, i) => `<option value="${i}">[${e.kind.toUpperCase()}] ${e.name}</option>`).join("")
      : `<option value="">No bones or transform nodes found</option>`;
  }

  if (dump) {
    if (entries.length) {
      const lines = entries.map((e, i) => {
        const refPos = e.ref && (e.ref.getAbsolutePosition ? e.ref.getAbsolutePosition() : e.ref.position);
        return `[${i}] ${e.kind.toUpperCase()}: ${e.name} ${formatCoords(refPos)}`;
      });
      dump.textContent = `Analyzed ${dinoObj.name} — ${entries.length} bones/nodes:\n` + lines.join("\n");
    } else {
      dump.textContent = `Selected ${dinoObj.name} — upload a .glb file to analyze its skeleton bones & transform nodes.`;
    }
  }

  if (roleGrid) {
    roleGrid.innerHTML = LIMB_ROLE_KEYS.map(role => {
      const cur = dinoMap[role] || "";
      const inDetected = cur && names.includes(cur);
      const savedOpt = (!inDetected && cur) ? `<option value="${cur}" selected>${cur} (assigned)</option>` : "";
      const opts = [`<option value="">(Unassigned)</option>`, savedOpt]
        .concat(names.map(n => `<option value="${n}" ${n === cur ? "selected" : ""}>${n}</option>`))
        .join("");
      return `<div><label>${role}</label><select data-role="${role}">${opts}</select></div>`;
    }).join("");
  }
}

function syncAdminDinoSelector() {
  const targetSel = document.getElementById("adminTargetDinoSelect");
  if (!targetSel) return;
  targetSel.innerHTML = state.crew
    .map(c => `<option value="${c.id}" ${c.id === adminEditingDinoId ? "selected" : ""}>${c.name} (${c.role})</option>`)
    .join("");
  targetSel.value = adminEditingDinoId;
}

async function loadDinoIntoStageAndInspector(dinoId, explicitUrl = null) {
  adminEditingDinoId = dinoId || state.activeDinoId || "pip";
  state.activeDinoId = adminEditingDinoId;
  syncAdminDinoSelector();

  const dinoObj = getActiveDino();
  const glbUrl = explicitUrl || (state.dinoGlbUrls && state.dinoGlbUrls[adminEditingDinoId]);
  const statusEl = document.getElementById("stageStatus");

  let entries = [];
  if (rigCtrl && glbUrl) {
    try {
      entries = await rigCtrl.loadGlbFromUrl(glbUrl);
      if (statusEl) statusEl.textContent = `${dinoObj.name} level on platform (${entries.length} bones/nodes)`;
    } catch {
      if (statusEl) statusEl.textContent = `Could not load GLB for ${dinoObj.name}. Try another .glb file.`;
    }
  } else if (statusEl) {
    statusEl.textContent = `${dinoObj.name} active — upload a .glb in Admin to inspect bones.`;
  }

  populateBoneMapperUI(entries, adminEditingDinoId);
  updateHUD();
  saveState();
}

function init3DStage() {
  try {
    if (!window.BABYLON) return;
    const cvs = document.getElementById("babylonCanvas");
    const engine = new BABYLON.Engine(cvs, true, { alpha: true });
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);

    const cam = new BABYLON.ArcRotateCamera("cam", Math.PI / 2.6, Math.PI / 2.35, 3.6, new BABYLON.Vector3(0, 0.85, 0), scene);
    cam.attachControl(cvs, true);

    const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
    hemi.intensity = 1.25;

    const dir = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-0.5, -1, -0.4), scene);
    dir.position = new BABYLON.Vector3(2, 5, 2);
    dir.intensity = 1.0;

    const pad = BABYLON.MeshBuilder.CreateDisc("pad", { radius: 1.45, tessellation: 40 }, scene);
    pad.rotation.x = Math.PI / 2;
    const padMat = new BABYLON.StandardMaterial("padMat", scene);
    padMat.diffuseColor = new BABYLON.Color3(0.18, 0.48, 0.36);
    padMat.alpha = 0.42;
    pad.material = padMat;

    rigCtrl = new DinoRigController(scene);

    scene.onPointerDown = (_ev, pick) => {
      if (pick && pick.hit && rigCtrl && rigCtrl.mesh) {
        state.bondHearts += 1;
        playChime(659.25);
        emotionCycleIdx = (emotionCycleIdx + 1) % EMOTION_MODES.length;
        const nextMode = EMOTION_MODES[emotionCycleIdx];
        setDinoEmotion(nextMode, `${getActiveDino().name} shows "${EMOTION_LABELS[nextMode]}"! (+1 Heart)`);
        updateHUD();
        saveState();
      }
    };

    scene.registerBeforeRender(() => {
      const dt = Math.min(0.05, engine.getDeltaTime() * 0.001);
      if (rigCtrl) rigCtrl.stepAnimation(dt, getBoneMapForDino(state.activeDinoId));
    });

    engine.runRenderLoop(() => { if (scene.activeCamera) scene.render(); });
    window.addEventListener("resize", () => engine.resize());
  } catch {}
}

let curQuestion = null;
let qLock = false;

function nextSkillQuestion() {
  qLock = false;
  const subj = document.getElementById("subjectSelect").value;
  const gIdx = parseInt(document.getElementById("gradeSelect").value, 10);
  state.gradeIndex = gIdx;
  const key = `${subj}_${gIdx}`;
  const done = Number(state.skillSteps[key] || 0);

  curQuestion = generateAdaptedQuestion(subj, gIdx, done, state.streak === 0 && done > 0);
  document.getElementById("qHeader").textContent = `${subj.toUpperCase()} • Grade ${GRADES[gIdx]} • ${curQuestion.skillName}`;
  document.getElementById("qStreakTag").textContent = `Streak: ${state.streak}`;
  document.getElementById("skillProgressLabel").textContent = `Skill Steps Completed: ${done} • Grade ${GRADES[gIdx]}`;
  document.getElementById("skillBar").style.width = `${Math.min(100, (done % 10) * 10)}%`;
  document.getElementById("qText").textContent = curQuestion.prompt;
  document.getElementById("qMsg").textContent = "";

  const box = document.getElementById("qOptions");
  box.innerHTML = "";
  curQuestion.choices.forEach((ch, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = ch;
    btn.onclick = () => {
      if (qLock) return;
      if (idx === curQuestion.ansIdx) {
        qLock = true;
        btn.classList.add("ok");
        state.skillSteps[key] = done + 1;
        state.streak += 1;
        state.xp += 15;
        state.amber += 10;
        state.eggProgress = Math.min(state.eggGoal, state.eggProgress + 10);
        playChime(783.99);

        const completedStep = state.skillSteps[key] % 5 === 0;
        if (completedStep) {
          setDinoEmotion("moduleComplete", `5 steps mastered! ${getActiveDino().name} celebrates!`);
          document.getElementById("qMsg").textContent = "🏆 5-step milestone complete! Advancing...";
        } else if (state.streak >= 3) {
          setDinoEmotion("excitedStreak", `${state.streak} in a row! ${getActiveDino().name} bounces with joy!`);
          document.getElementById("qMsg").textContent = `🌟 ${state.streak}-streak bounce! Advancing...`;
        } else {
          setDinoEmotion("correctAnswer", `Great job! ${getActiveDino().name} hops happily!`);
          document.getElementById("qMsg").textContent = "✨ Nice work! Moving to the next question...";
        }

        updateHUD();
        saveState();
        setTimeout(nextSkillQuestion, 650);
      } else {
        state.streak = 0;
        playChime(392.0, 0.35);
        setDinoEmotion("encouragingTryAgain", `No worries—let's try this clue together!`);
        document.getElementById("qMsg").textContent = `Hint: ${curQuestion.hint}`;
        saveState();
      }
    };
    box.appendChild(btn);
  });
}

let activeMiniId = "starjar";
let unmountMiniGame = null;

function renderMiniGamesTab() {
  const grid = document.getElementById("miniGameButtons");
  grid.innerHTML = MINI_GAME_LIST.map(g =>
    `<button type="button" class="choice-btn ${g.id === activeMiniId ? "active" : ""}" data-mg="${g.id}"><strong>${g.label}</strong></button>`
  ).join("");
  grid.querySelectorAll("[data-mg]").forEach(btn => {
    btn.onclick = () => {
      activeMiniId = btn.dataset.mg;
      openMiniGame(activeMiniId);
      renderMiniGamesTab();
    };
  });
}

function openMiniGame(id) {
  if (typeof unmountMiniGame === "function") unmountMiniGame();
  const meta = MINI_GAME_LIST.find(g => g.id === id) || MINI_GAME_LIST[0];
  document.getElementById("activeGameTitle").textContent = meta.label;
  document.getElementById("activeGameHelp").textContent = meta.help;
  unmountMiniGame = mountInteractiveMiniGame(id, document.getElementById("activeGameMount"), (mode, line) => {
    setDinoEmotion(mode === "celebrate" ? "happyDance" : mode === "hint" ? "hintCurious" : "calmBreath", line);
  });
}

function renderMusicLibrary() {
  const list = document.getElementById("musicTracksList");
  const player = document.getElementById("sensoryAudioPlayer");
  list.innerHTML = state.musicTracks.map((tr, i) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:#0b1915; padding:9px 12px; border-radius:9px;">
      <strong style="font-size:0.88rem;">🎵 ${tr.title}</strong>
      <button type="button" class="btn sky" data-play-track="${i}">Play</button>
    </div>
  `).join("");
  list.querySelectorAll("[data-play-track]").forEach(btn => {
    btn.onclick = () => {
      const tr = state.musicTracks[Number(btn.dataset.playTrack)];
      if (!tr) return;
      if (tr.type === "url" && tr.url && player) {
        player.style.display = "block";
        player.src = tr.url;
        player.play().catch(() => {});
      } else {
        (tr.notes || [523.25, 659.25]).forEach((hz, idx) => setTimeout(() => playChime(hz, 0.7), idx * 320));
        setDinoEmotion("calmBreath", `Listening to "${tr.title}" peacefully...`);
      }
    };
  });
}

function updateHUD() {
  const dino = getActiveDino();
  document.getElementById("hudGrade").textContent = `Grade: ${GRADES[state.gradeIndex] || "K"}`;
  document.getElementById("hudSkillLvl").textContent = `Skill Tier: ${Math.floor(state.xp / 60) + 1}`;
  document.getElementById("hudXp").textContent = `XP: ${state.xp}`;
  document.getElementById("hudAmber").textContent = `Amber: ${state.amber}`;
  document.getElementById("stageDinoName").textContent = dino.name;
  document.getElementById("companionHeading").textContent = `${dino.name} • ${dino.role}`;
  document.getElementById("nestHeartsLabel").textContent = `Nest Bond: ${state.bondHearts} Hearts`;

  const eqNames = GEAR_ITEMS.filter(g => state.equippedGear.includes(g.id)).map(g => `${g.icon} ${g.name}`);
  document.getElementById("equippedSummary").textContent = `Equipped: ${eqNames.join(" • ") || "None"}`;

  document.getElementById("btnHatchEgg").disabled = state.eggProgress < state.eggGoal;

  document.getElementById("crewCards").innerHTML = state.crew.map(c => `
    <div class="card">
      <h3>${c.unlocked ? c.name : "🥚 Locked Dino"}</h3>
      <p><strong>${c.role}</strong></p>
      <p style="margin-top:4px;">${c.bio}</p>
      ${c.unlocked ? `<button type="button" class="btn ${c.id === state.activeDinoId ? "secondary" : ""}" style="margin-top:8px;" data-pick-crew="${c.id}">${c.id === state.activeDinoId ? "Active" : "Select"}</button>` : ""}
    </div>
  `).join("");

  document.querySelectorAll("[data-pick-crew]").forEach(b => {
    b.onclick = async () => {
      await loadDinoIntoStageAndInspector(b.dataset.pickCrew);
      setDinoEmotion("shyPeek", `${getActiveDino().name} steps onto the platform!`);
    };
  });

  document.getElementById("accessoriesCards").innerHTML = GEAR_ITEMS.map(g => {
    const owned = state.ownedGear.includes(g.id);
    const eq = state.equippedGear.includes(g.id);
    return `
      <div class="card" style="text-align:center;">
        <div style="font-size:1.5rem;">${owned ? g.icon : "🔒"}</div>
        <div style="font-weight:700; margin-top:4px;">${g.name}</div>
        ${owned ? `<button type="button" class="btn ${eq ? "amber" : "secondary"}" style="margin-top:8px;" data-eq-gear="${g.id}">${eq ? "Equipped" : "Equip"}</button>` : ""}
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-eq-gear]").forEach(b => {
    b.onclick = () => {
      const id = b.dataset.eqGear;
      if (state.equippedGear.includes(id)) state.equippedGear = state.equippedGear.filter(x => x !== id);
      else state.equippedGear.push(id);
      playBubblePop(420);
      setDinoEmotion("happyDance", `Checking out the new gear!`);
      updateHUD();
      saveState();
    };
  });
}

function switchView(tab) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".view-pane").forEach(p => p.classList.toggle("active", p.id === `view-${tab}`));
  if (tab === "parent") {
    document.getElementById("parentReportBox").value =
      `DinoNest Labs Report\nGrade: ${GRADES[state.gradeIndex]} • XP: ${state.xp} • Amber: ${state.amber} • Bond Hearts: ${state.bondHearts}`;
  } else if (tab === "admin") {
    loadDinoIntoStageAndInspector(adminEditingDinoId);
  }
}

function bindApp() {
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.onclick = () => switchView(b.dataset.tab);
  });

  document.getElementById("subjectSelect").onchange = nextSkillQuestion;
  document.getElementById("gradeSelect").onchange = nextSkillQuestion;

  document.getElementById("btnStepLeft").onclick = () => {
    if (!rigCtrl) return;
    playBubblePop(320);
    rigCtrl.stepHorizontal(-1);
    setDinoEmotion("walkLeft", `${getActiveDino().name} steps left across the platform.`);
  };
  document.getElementById("btnStepRight").onclick = () => {
    if (!rigCtrl) return;
    playBubblePop(380);
    rigCtrl.stepHorizontal(1);
    setDinoEmotion("walkRight", `${getActiveDino().name} steps right across the platform.`);
  };

  document.getElementById("btnPetDino").onclick = () => {
    state.bondHearts += 1;
    playChime(659.25);
    setDinoEmotion("correctAnswer", `${getActiveDino().name} wags happily! (+1 Heart)`);
    updateHUD(); saveState();
  };

  document.getElementById("btnHintDino").onclick = () => {
    playChime(587.33);
    setDinoEmotion("hintCurious", `Hmm... let's look closely at the clue!`);
    if (curQuestion) document.getElementById("qMsg").textContent = `Hint: ${curQuestion.hint}`;
  };

  document.getElementById("btnRewardGame").onclick = () => {
    state.amber += 10; state.xp += 10; playChime(783.99);
    setDinoEmotion("moduleComplete", `Awesome play! +10 Amber & +10 XP!`);
    updateHUD(); saveState(); showToast("+10 Amber & +10 XP!");
  };

  document.getElementById("btnIncubateEgg").onclick = () => {
    if (state.amber < 25) return showToast("Need 25 Amber!");
    state.amber -= 25; state.eggProgress = Math.min(state.eggGoal, state.eggProgress + 25);
    updateHUD(); saveState();
  };
  document.getElementById("btnHatchEgg").onclick = () => {
    if (state.eggProgress < state.eggGoal) return;
    state.eggProgress = 0;
    const next = state.crew.find(c => !c.unlocked);
    if (next) { next.unlocked = true; state.activeDinoId = next.id; showToast(`Hatched ${next.name}!`); }
    setDinoEmotion("moduleComplete", `A new dino friend arrived!`);
    updateHUD(); saveState();
  };

  document.getElementById("btnUnlockAcc").onclick = () => {
    if (state.amber < 15) return showToast("Need 15 Amber!");
    const locked = GEAR_ITEMS.filter(g => !state.ownedGear.includes(g.id));
    if (!locked.length) return showToast("All accessories unlocked!");
    state.amber -= 15;
    const pick = locked[0];
    state.ownedGear.push(pick.id); state.equippedGear.push(pick.id);
    playChime(880.0); updateHUD(); saveState(); showToast(`Equipped ${pick.name}!`);
  };

  document.querySelectorAll("[data-coping]").forEach(btn => {
    btn.onclick = () => {
      const m = btn.dataset.coping;
      if (m === "breathe") {
        playChime(523.25, 0.9);
        setDinoEmotion("calmBreath", "Breathe in for 4s... hold for 4s... breathe out slowly for 4s.");
        document.getElementById("copingOutput").textContent = "Breathe in for 4s... hold for 4s... breathe out slowly for 4s.";
      } else if (m === "ground") {
        playChime(587.33, 0.7);
        setDinoEmotion("sleepyCozy", "Notice 5 things you see, 4 things you feel, 3 sounds, 2 scents, and 1 calm breath.");
        document.getElementById("copingOutput").textContent = "Name 5 things you see, 4 things you feel, 3 sounds, 2 scents, and 1 calm breath.";
      } else {
        playChime(783.99, 1.1);
        setDinoEmotion("calmBreath", "Listen to the soft bell fade out all the way.");
        document.getElementById("copingOutput").textContent = "Listen to the soft bell fade out all the way.";
      }
    };
  });

  document.getElementById("btnAdminGate").onclick = () => {
    document.getElementById("adminPassInput").value = "";
    document.getElementById("adminPassModal").classList.add("open");
  };
  document.getElementById("btnClosePassModal").onclick = () => {
    document.getElementById("adminPassModal").classList.remove("open");
  };
  document.getElementById("adminPassForm").onsubmit = async (e) => {
    e.preventDefault();
    if (document.getElementById("adminPassInput").value === state.adminPasscode) {
      document.getElementById("adminPassModal").classList.remove("open");
      document.getElementById("adminTabBtn").style.display = "inline-block";
      switchView("admin");
      await loadDinoIntoStageAndInspector(state.activeDinoId);
      showToast("Admin unlocked!");
    } else {
      showToast("Incorrect passcode");
    }
  };
  document.getElementById("btnLockAdmin").onclick = () => {
    document.getElementById("adminTabBtn").style.display = "none";
    switchView("learn");
  };

  const targetDinoSel = document.getElementById("adminTargetDinoSelect");
  if (targetDinoSel) {
    targetDinoSel.onchange = () => loadDinoIntoStageAndInspector(targetDinoSel.value);
  }

  const adminGlbInput = document.getElementById("adminUploadGlbInput");
  if (adminGlbInput) {
    adminGlbInput.onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f || !rigCtrl) return;
      const url = URL.createObjectURL(f);
      const baseName = f.name.replace(/\.(glb|gltf)$/i, "").trim() || "Custom Dino";

      let targetEntry = state.crew.find(c => c.id === adminEditingDinoId);
      if (targetEntry && targetEntry.id !== "pip") {
        targetEntry.name = baseName;
        targetEntry.role = "Uploaded GLB Dino";
        targetEntry.unlocked = true;
      } else {
        const newId = `glb_${Date.now()}`;
        targetEntry = {
          id: newId,
          name: baseName,
          role: "Uploaded GLB Dino",
          bio: `Custom GLB model (${f.name})`,
          unlocked: true,
          isCustomGlb: true
        };
        state.crew.push(targetEntry);
        adminEditingDinoId = newId;
      }

      state.dinoGlbUrls = state.dinoGlbUrls || {};
      state.dinoGlbUrls[adminEditingDinoId] = url;
      state.activeDinoId = adminEditingDinoId;

      await loadDinoIntoStageAndInspector(adminEditingDinoId, url);
      adminGlbInput.value = "";
      showToast(`Added "${targetEntry.name}" & analyzed bones!`);
    };
  }

  document.getElementById("btnNudgeX").onclick = () => {
    const idx = parseInt(document.getElementById("boneSelect").value, 10);
    if (rigCtrl) {
      const n = rigCtrl.nudgeEntry(idx, "x", 0.4);
      if (n) showToast(`Nudged ${n} (X)`);
    }
  };
  document.getElementById("btnNudgeY").onclick = () => {
    const idx = parseInt(document.getElementById("boneSelect").value, 10);
    if (rigCtrl) {
      const n = rigCtrl.nudgeEntry(idx, "y", 0.4);
      if (n) showToast(`Nudged ${n} (Y)`);
    }
  };
  document.getElementById("btnResetBones").onclick = () => { if (rigCtrl) rigCtrl.resetPose(); };
  document.getElementById("btnSaveBoneRoles").onclick = () => {
    const nextMap = {};
    document.querySelectorAll("#limbRoleAssignGrid select").forEach(sel => {
      nextMap[sel.dataset.role] = sel.value;
    });
    state.dinoBoneAssignments = state.dinoBoneAssignments || {};
    state.dinoBoneAssignments[adminEditingDinoId] = nextMap;
    saveState();
    showToast(`Saved bone assignments for ${getActiveDino().name}!`);
  };
  document.getElementById("btnTestBoneAnim").onclick = () => {
    playChime(783.99);
    setDinoEmotion("moduleComplete", `Testing leap animation on ${getActiveDino().name}!`);
  };

  document.getElementById("btnAddMusicTrack").onclick = () => {
    const title = document.getElementById("newTrackTitle").value.trim();
    const url = document.getElementById("newTrackUrl").value.trim();
    if (!title) return showToast("Enter a track title");
    state.musicTracks.push({
      id: `trk_${Date.now()}`,
      title,
      type: url ? "url" : "synth",
      url,
      notes: [523.25, 659.25, 783.99]
    });
    document.getElementById("newTrackTitle").value = "";
    document.getElementById("newTrackUrl").value = "";
    renderMusicLibrary(); saveState(); showToast("Added music track!");
  };

  document.getElementById("btnAdvanceGrade").onclick = () => {
    if (state.gradeIndex < GRADES.length - 1) {
      state.gradeIndex += 1; updateHUD(); nextSkillQuestion(); saveState();
    }
  };
  document.getElementById("btnRefreshParent").onclick = () => switchView("parent");
}

(async function start() {
  loadState();
  bindApp();
  init3DStage();
  syncAdminDinoSelector();
  populateBoneMapperUI([], adminEditingDinoId);
  renderMiniGamesTab();
  openMiniGame(activeMiniId);
  renderMusicLibrary();
  nextSkillQuestion();
  updateHUD();
  if (rigCtrl && state.dinoGlbUrls && state.dinoGlbUrls[state.activeDinoId]) {
    try {
      const entries = await rigCtrl.loadGlbFromUrl(state.dinoGlbUrls[state.activeDinoId]);
      populateBoneMapperUI(entries, state.activeDinoId);
    } catch {}
  }
})();
