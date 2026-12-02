export const CALM_GAMES_12 = [
  { id: "firefly", name: "1. Firefly Lantern Jar", desc: "Tap glowing fireflies to send soft light & gentle chimes drifting around the jar." },
  { id: "popit", name: "2. Pop-It Chime Board", desc: "Tap soft pastel bubbles to ring gentle musical bell tones." },
  { id: "zen", name: "3. Rakeable Zen Sand Garden", desc: "Drag across the sand to rake calm waves and place smooth stones." },
  { id: "music", name: "4. Calming Music Station", desc: "Select a soothing ambient chord or nature bell pulse." },
  { id: "breath", name: "5. 4-4-4 Dino Breathing", desc: "Follow slow 4-second inhale, hold, and exhale cues." },
  { id: "stars", name: "6. Starlight Constellation", desc: "Connect stars 1 to 4 in a calm night sky." },
  { id: "ground", name: "7. 5-4-3-2-1 Grounding", desc: "Step gently through sight, touch, sound, scent, and breath." },
  { id: "bubbles", name: "8. Soft Bubble Drift", desc: "Pop floating bubbles softly with gentle notes." },
  { id: "echo", name: "9. Gentle Bell Echo", desc: "Tap the three chimes in order to hear a soft triad." },
  { id: "leaf", name: "10. Fern Leaf Sway", desc: "Tap ferns to watch calm breeze ripples." },
  { id: "cairn", name: "11. Balanced River Stones", desc: "Stack calm river stones one at a time." },
  { id: "cloud", name: "12. Slow Cloud Watch", desc: "Tap drifting clouds for a peaceful sky chime." }
];

let calmAudioCtx = null;
export function playCalmTone(freq = 523.25) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!calmAudioCtx) calmAudioCtx = new AC();
    if (calmAudioCtx.state === "suspended") calmAudioCtx.resume();
    const now = calmAudioCtx.currentTime;
    const osc = calmAudioCtx.createOscillator();
    const gain = calmAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    osc.connect(gain);
    gain.connect(calmAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  } catch {}
}

export function renderCalmGameStage(gameId, stageEl, onReward) {
  stageEl.innerHTML = "";
  if (gameId === "popit" || gameId === "echo") {
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-4 gap-3 max-w-xs mx-auto";
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 440.0];
    const colors = ["#ff8fab", "#ffb36b", "#ffe066", "#80ed99", "#72efdd", "#90e0ef", "#c77dff", "#ffd166"];
    notes.forEach((hz, i) => {
      const b = document.createElement("button");
      b.className = "h-14 rounded-full font-bold text-slate-950 shadow";
      b.style.background = colors[i];
      b.textContent = `🔔 ${i + 1}`;
      b.onclick = () => { playCalmTone(hz); if (onReward) onReward(2); };
      grid.appendChild(b);
    });
    stageEl.appendChild(grid);
    return;
  }

  if (gameId === "zen") {
    const cvs = document.createElement("canvas");
    cvs.width = 520;
    cvs.height = 175;
    cvs.className = "w-full h-44 rounded-xl border border-white/15 cursor-crosshair";
    const ctx = cvs.getContext("2d");
    ctx.fillStyle = "#f3e5c2";
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    let drawing = false;
    cvs.onpointerdown = (e) => {
      drawing = true;
      const r = cvs.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(((e.clientX - r.left) / r.width) * cvs.width, ((e.clientY - r.top) / r.height) * cvs.height);
    };
    cvs.onpointermove = (e) => {
      if (!drawing) return;
      const r = cvs.getBoundingClientRect();
      ctx.strokeStyle = "#c7ae7a";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineTo(((e.clientX - r.left) / r.width) * cvs.width, ((e.clientY - r.top) / r.height) * cvs.height);
      ctx.stroke();
    };
    window.addEventListener("pointerup", () => { drawing = false; });
    stageEl.appendChild(cvs);
    return;
  }

  const btn = document.createElement("button");
  btn.className = "btn-tactile bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm";
  btn.textContent = "🌿 Practice Calm Step (+3 Amber)";
  btn.onclick = () => {
    playCalmTone(659.25);
    if (onReward) onReward(3);
  };
  stageEl.appendChild(btn);
}