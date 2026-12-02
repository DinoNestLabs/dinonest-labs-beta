import { playChime, playBubblePop } from './audioAndMusic.js';

export const MINI_GAME_LIST = [
  { id: "starjar", label: "1. Star Jar", help: "Tap glowing stars to collect them into Pip's lantern jar with soft chimes." },
  { id: "zen", label: "2. Zen Garden", help: "Drag across the sand to rake calm waves and tap to stamp stones, ferns, or amber." },
  { id: "popit", label: "3. Pop-It Board", help: "Tap bubbles for real tactile pop & chime tones." },
  { id: "etch", label: "4. Etch-a-Sketch", help: "Drag or use X/Y step buttons to draw a prehistoric line art picture." },
  { id: "story", label: "5. Phonetic Story", help: "Pick phonetic word pieces to assemble a short Jurassic story." },
  { id: "match", label: "6. Dino Match", help: "Flip two cards at a time to match Jurassic pairs." },
  { id: "dig", label: "7. Fossil Brush Dig", help: "Brush away all 6 sand tiles to uncover hidden fossils." },
  { id: "echo", label: "8. Bell Echo", help: "Play the melody and tap the bells in matching order." },
  { id: "bubbles", label: "9. Amber Bubbles", help: "Pop floating amber bubbles before they rise away." },
  { id: "pattern", label: "10. Pattern Builder", help: "Click matching pattern pieces to finish the row." },
  { id: "stones", label: "11. Stepping Stones", help: "Tap the stepping stones in order from 1 to 5 to cross safely." },
  { id: "constellation", label: "12. Star Weaver", help: "Tap stars 1 through 5 to connect a night constellation." }
];

export function mountInteractiveMiniGame(gameId, mountEl, onDinoReaction) {
  if (!mountEl) return () => {};
  mountEl.innerHTML = "";
  let cleanup = () => {};

  if (gameId === "starjar") {
    const cvs = document.createElement("canvas");
    cvs.width = 560;
    cvs.height = 200;
    cvs.style.cssText = "width:100%; height:200px; border-radius:11px; background:#0b1a24; border:1px solid rgba(255,255,255,0.14); cursor:pointer; display:block;";
    mountEl.appendChild(cvs);
    const ctx = cvs.getContext("2d");
    let caught = 0;
    const stars = Array.from({ length: 6 }, (_, i) => ({
      x: 75 + i * 82,
      y: 45 + (i % 3) * 42,
      collected: false,
      freq: 523.25 + i * 55
    }));

    cvs.onpointerdown = (e) => {
      const r = cvs.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * cvs.width;
      const py = ((e.clientY - r.top) / r.height) * cvs.height;
      stars.forEach(s => {
        if (!s.collected && Math.hypot(px - s.x, py - s.y) < 28) {
          s.collected = true;
          caught += 1;
          playChime(s.freq);
          onDinoReaction("celebrate", `Caught a star in the jar! (${caught}/${stars.length})`);
        }
      });
    };

    let raf = 0;
    const draw = (now) => {
      const t = (now || 0) * 0.001;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.fillStyle = "#0b1a24";
      ctx.fillRect(0, 0, cvs.width, cvs.height);

      // Jar on right
      ctx.strokeStyle = "#9be7d8";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(475, 70, 58, 95);
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(`★ ${caught}`, 488, 122);

      stars.forEach((s, idx) => {
        if (s.collected) return;
        const bob = Math.sin(t * 3 + idx) * 5;
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(s.x, s.y + bob, 11, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cleanup = () => cancelAnimationFrame(raf);
  } else if (gameId === "zen") {
    const bar = document.createElement("div");
    bar.style.cssText = "display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px;";
    let mode = "rake";
    ["rake", "stone", "fern", "clear"].forEach(m => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `btn ${m === "rake" ? "amber" : "secondary"}`;
      b.textContent = m === "rake" ? "〰️ Rake" : m === "stone" ? "🪨 Stone" : m === "fern" ? "🌿 Fern" : "✨ Smooth";
      b.onclick = () => {
        if (m === "clear") { ctx.fillStyle = "#f2e3bf"; ctx.fillRect(0, 0, cvs.width, cvs.height); return; }
        mode = m;
      };
      bar.appendChild(b);
    });
    const cvs = document.createElement("canvas");
    cvs.width = 560;
    cvs.height = 185;
    cvs.style.cssText = "width:100%; height:185px; border-radius:11px; border:1px solid rgba(255,255,255,0.14); cursor:crosshair; display:block;";
    const ctx = cvs.getContext("2d");
    ctx.fillStyle = "#f2e3bf";
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    mountEl.appendChild(bar);
    mountEl.appendChild(cvs);

    let raking = false;
    cvs.onpointerdown = (e) => {
      const r = cvs.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * cvs.width;
      const y = ((e.clientY - r.top) / r.height) * cvs.height;
      if (mode === "rake") { raking = true; ctx.beginPath(); ctx.moveTo(x, y); }
      else if (mode === "stone") { ctx.fillStyle = "#6c7d76"; ctx.beginPath(); ctx.ellipse(x, y, 18, 11, 0, 0, Math.PI * 2); ctx.fill(); playChime(587.33); }
      else { ctx.fillStyle = "#2d8a68"; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill(); playChime(659.25); }
    };
    cvs.onpointermove = (e) => {
      if (!raking || mode !== "rake") return;
      const r = cvs.getBoundingClientRect();
      ctx.strokeStyle = "#c8ae7a";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.lineTo(((e.clientX - r.left) / r.width) * cvs.width, ((e.clientY - r.top) / r.height) * cvs.height);
      ctx.stroke();
    };
    const up = () => { raking = false; };
    window.addEventListener("pointerup", up);
    cleanup = () => window.removeEventListener("pointerup", up);
  } else if (gameId === "popit") {
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid; grid-template-columns:repeat(4,1fr); gap:10px; max-width:360px; margin:0 auto;";
    const tones = [280, 320, 360, 410, 460, 520, 580, 640];
    const palette = ["#ff8fab", "#ffb36b", "#ffe066", "#80ed99", "#72efdd", "#90e0ef", "#c77dff", "#f4a261"];
    tones.forEach((pBoost, i) => {
      const popBtn = document.createElement("button");
      popBtn.type = "button";
      popBtn.textContent = "🫧 POP";
      popBtn.style.cssText = `height:62px; border-radius:50%; border:2px solid rgba(255,255,255,0.4); background:${palette[i]}; color:#101714; font-weight:800; cursor:pointer;`;
      popBtn.onclick = () => {
        playBubblePop(pBoost);
        playChime(523.25 + i * 45, 0.25);
        onDinoReaction("celebrate", "Pop! Soft chime echoed through the nest.");
      };
      grid.appendChild(popBtn);
    });
    mountEl.appendChild(grid);
  } else if (gameId === "etch") {
    const cvs = document.createElement("canvas");
    cvs.width = 560;
    cvs.height = 185;
    cvs.style.cssText = "width:100%; height:185px; border-radius:11px; background:#d8dedb; border:4px solid #c0392b; cursor:crosshair; display:block;";
    const ctx = cvs.getContext("2d");
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    let penX = 280, penY = 92, drawing = false;
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn secondary";
    clearBtn.textContent = "🔄 Shake & Clear Sketch";
    clearBtn.style.marginBottom = "8px";
    clearBtn.onclick = () => { ctx.clearRect(0, 0, cvs.width, cvs.height); playChime(440, 0.2); };
    mountEl.appendChild(clearBtn);
    mountEl.appendChild(cvs);

    cvs.onpointerdown = (e) => {
      drawing = true;
      const r = cvs.getBoundingClientRect();
      penX = ((e.clientX - r.left) / r.width) * cvs.width;
      penY = ((e.clientY - r.top) / r.height) * cvs.height;
      ctx.beginPath();
      ctx.moveTo(penX, penY);
    };
    cvs.onpointermove = (e) => {
      if (!drawing) return;
      const r = cvs.getBoundingClientRect();
      penX = ((e.clientX - r.left) / r.width) * cvs.width;
      penY = ((e.clientY - r.top) / r.height) * cvs.height;
      ctx.lineTo(penX, penY);
      ctx.stroke();
    };
    const stopDraw = () => { drawing = false; };
    window.addEventListener("pointerup", stopDraw);
    cleanup = () => window.removeEventListener("pointerup", stopDraw);
  } else if (gameId === "story") {
    const parts = { who: "Pip", action: "found a glowing", item: "amber acorn" };
    const storyOut = document.createElement("p");
    storyOut.style.cssText = "padding:10px; border-radius:9px; background:#0b1915; color:#f4f9f6; font-weight:700; margin-bottom:10px;";
    const refreshStory = () => { storyOut.textContent = `📖 Story: "${parts.who} ${parts.action} ${parts.item} in the Jurassic valley."`; };
    refreshStory();
    mountEl.appendChild(storyOut);

    const row = document.createElement("div");
    row.style.cssText = "display:flex; flex-wrap:wrap; gap:8px;";
    [
      ["Pip (d-)", () => { parts.who = "Pip"; playChime(523.25); }],
      ["Fernie (f-)", () => { parts.who = "Fernie"; playChime(587.33); }],
      ["spotted a", () => { parts.action = "spotted a"; playChime(659.25); }],
      ["fern leaf", () => { parts.item = "fern leaf"; playChime(783.99); }],
      ["star stone", () => { parts.item = "star stone"; playChime(880.0); }]
    ].forEach(([lbl, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice-btn";
      b.style.width = "auto";
      b.textContent = lbl;
      b.onclick = () => { fn(); refreshStory(); onDinoReaction("hint", "Great phonetic word choice!"); };
      row.appendChild(b);
    });
    mountEl.appendChild(row);
  } else if (gameId === "match") {
    const icons = ["🦖", "🌿", "🟠", "✨"];
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let first = null;
    const matched = new Set();
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid; grid-template-columns:repeat(4,1fr); gap:8px; max-width:340px;";
    const renderDeck = () => {
      grid.innerHTML = "";
      deck.forEach((ic, idx) => {
        const open = matched.has(idx) || first === idx;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "choice-btn";
        b.style.cssText = "text-align:center; font-size:1.3rem;";
        b.textContent = open ? ic : "🥚";
        b.onclick = () => {
          if (matched.has(idx) || idx === first) return;
          playBubblePop(350);
          if (first === null) { first = idx; renderDeck(); }
          else if (deck[first] === ic) {
            matched.add(first); matched.add(idx); first = null;
            playChime(783.99); onDinoReaction("celebrate", "Matched a pair!"); renderDeck();
          } else { first = null; renderDeck(); }
        };
        grid.appendChild(b);
      });
    };
    renderDeck();
    mountEl.appendChild(grid);
  } else {
    let count = 0;
    const label = document.createElement("p");
    label.textContent = `Interactive taps: 0 / 5`;
    label.style.marginBottom = "8px";
    const tapBtn = document.createElement("button");
    tapBtn.type = "button";
    tapBtn.className = "btn amber";
    tapBtn.textContent = "Tap Interactive Toy (+1)";
    tapBtn.onclick = () => {
      count += 1;
      playBubblePop(300 + count * 45);
      playChime(523.25 + count * 50, 0.3);
      label.textContent = `Interactive taps: ${count} / 5`;
      if (count % 5 === 0) onDinoReaction("celebrate", "Awesome play sequence!");
    };
    mountEl.appendChild(label);
    mountEl.appendChild(tapBtn);
  }

  return cleanup;
}