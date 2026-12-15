const STORAGE_KEY = "raelene_peach_drop_v1";

const DEFAULTS = {
  name: "Raelene",
  start: new Date().toISOString().slice(0, 10),
  code: "CHECKERS-WICODE",
  canImg: "1000190423.png",
  notes: [
    "I wanted to give you something small to look forward to all week, starting with a fresh pour just for you.",
    "I always notice how much warmth and good energy you bring into everyday moments without even trying.",
    "Still smile thinking about the random laughs and easy conversations we end up having.",
    "Halfway through the week—hope things have been treating you well and your pace stays steady.",
    "You have a rare kind of vibe that makes ordinary days feel a lot lighter.",
    "One final pour left before the full reveal—almost time for your cold White Peach.",
    "All the way full. Go claim your White Peach Red Bull at Checkers—you earned it."
  ]
};

/* --- Haptics --- */
function haptic(pattern) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch (_) {}
}

/* --- Web Audio Sound Effects --- */
let audioCtx = null;

function ensureAudio() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioCtx) {
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (_) {
    return null;
  }
}

function playPourTick(progressPct) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    const baseFreq = 260 + (progressPct / 100) * 240 + (Math.random() * 45);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch (_) {}
}

function playDayComplete() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  } catch (_) {}
}

function playRevealFanfare() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  } catch (_) {}
}

function playClickSound() {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);

    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } catch (_) {}
}

/* --- White Confetti Animation --- */
const confettiCanvas = document.getElementById("confettiCanvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiRaf = null;
let confettiTriggeredForReveal = false;

function resizeConfetti() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = Math.floor(window.innerWidth * dpr);
  confettiCanvas.height = Math.floor(window.innerHeight * dpr);
  confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function triggerWhiteConfetti() {
  resizeConfetti();
  const w = window.innerWidth;
  const h = window.innerHeight;
  confettiPieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * w,
    y: -20 - Math.random() * h * 0.45,
    w: 5 + Math.random() * 6,
    h: 3 + Math.random() * 4.5,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 1.8 + Math.random() * 3.1,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.14,
    swayPhase: Math.random() * Math.PI * 2,
    alpha: 0.65 + Math.random() * 0.35
  }));

  if (!confettiRaf) {
    stepConfetti();
  }
}

function stepConfetti() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  confettiCtx.clearRect(0, 0, w, h);

  let alive = false;
  for (const p of confettiPieces) {
    if (p.y < h + 30) {
      alive = true;
      p.swayPhase += 0.06;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.65;
      p.y += p.vy;
      p.rot += p.vRot;

      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    }
  }

  if (alive) {
    confettiRaf = requestAnimationFrame(stepConfetti);
  } else {
    confettiCtx.clearRect(0, 0, w, h);
    confettiRaf = null;
  }
}

window.addEventListener("resize", resizeConfetti);

/* --- App State --- */
function loadConfig() {
  try {
    if (location.hash.startsWith("#p=")) {
      const parsed = JSON.parse(decodeURIComponent(atob(location.hash.slice(3))));
      return { ...DEFAULTS, ...parsed, notes: parsed.notes || DEFAULTS.notes };
    }
  } catch (_) {}
  return { ...DEFAULTS, notes: [...DEFAULTS.notes] };
}

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { done: [], offset: 0 };
  } catch (_) {
    return { done: [], offset: 0 };
  }
}

let cfg = loadConfig();
let state = loadState();
let viewDay = null;
let previewPourPct = null;
let bubblesBuilt = false;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function notify(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(notify._t);
  notify._t = setTimeout(() => el.classList.remove("show"), 2000);
}

function unlockedDay() {
  const start = new Date(cfg.start + "T00:00:00");
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.floor((today - start) / 86400000) + 1;
  return Math.min(7, Math.max(1, diff + (state.offset || 0)));
}

function getBasePercent() {
  return state.done.length >= 7 ? 100 : Math.round((state.done.length / 7) * 100);
}

function getEffectivePercent() {
  if (previewPourPct !== null) {
    const stepShare = 100 / 7;
    const prevPct = (state.done.length / 7) * 100;
    return Math.min(100, Math.round(prevPct + (previewPourPct / 100) * stepShare));
  }
  return getBasePercent();
}

function allSevenComplete() {
  return state.done.length >= 7;
}

function finishDay(d) {
  previewPourPct = null;
  document.getElementById("canStage").classList.remove("pouring");
  const wasComplete = allSevenComplete();
  if (!state.done.includes(d)) {
    state.done.push(d);
    state.done.sort((a, b) => a - b);
    saveState();
    notify(`Day ${d} poured`);
  }
  if (!wasComplete && allSevenComplete()) {
    confettiTriggeredForReveal = true;
    playRevealFanfare();
    triggerWhiteConfetti();
    haptic([35, 50, 35, 50, 90]);
  } else {
    playDayComplete();
    haptic([25, 40, 45]);
  }
  render();
}

function ensureBubbles(hasLiquid) {
  const g = document.getElementById("bubblesGroup");
  if (!hasLiquid) {
    g.innerHTML = "";
    bubblesBuilt = false;
    return;
  }
  if (bubblesBuilt) return;

  g.innerHTML = "";
  for (let i = 0; i < 14; i++) {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    const cx = 28 + Math.random() * 94;
    const cy = 248 + Math.random() * 20;
    const r = 1.6 + Math.random() * 2.4;
    c.setAttribute("cx", cx.toFixed(1));
    c.setAttribute("cy", cy.toFixed(1));
    c.setAttribute("r", r.toFixed(1));
    c.setAttribute("fill", "rgba(255,255,255,0.55)");
    c.classList.add("fizz-bubble");
    c.style.setProperty("--b-dur", `${(1.8 + Math.random() * 1.8).toFixed(2)}s`);
    c.style.setProperty("--b-delay", `${(Math.random() * 1.8).toFixed(2)}s`);
    g.appendChild(c);
  }
  bubblesBuilt = true;
}

function updateCanVisual() {
  const pct = getEffectivePercent();
  const revealed = allSevenComplete();
  const maxH = 258;
  const h = Math.round((pct / 100) * maxH);
  const y = 14 + (maxH - h);

  document.getElementById("liqRect").setAttribute("y", y);
  document.getElementById("liqRect").setAttribute("height", h);
  document.getElementById("liqClipRect").setAttribute("y", y);
  document.getElementById("liqClipRect").setAttribute("height", h);

  document.getElementById("pctText").textContent = `${pct}%`;
  document.getElementById("mysteryName").textContent = (cfg.name || "RAELENE").toUpperCase();

  const revealImg = document.getElementById("canRevealImg");
  const mysterySvg = document.getElementById("canMysterySvg");
  revealImg.src = cfg.canImg || "1000190423.png";

  if (revealed) {
    revealImg.classList.add("show");
    mysterySvg.classList.add("hidden");
    document.getElementById("canGlow").style.opacity = "0.38";
    if (!confettiTriggeredForReveal) {
      confettiTriggeredForReveal = true;
      triggerWhiteConfetti();
    }
  } else {
    revealImg.classList.remove("show");
    mysterySvg.classList.remove("hidden");
    document.getElementById("canGlow").style.opacity = pct > 0 ? "0.28" : "0.12";
  }

  ensureBubbles(pct > 0 && !revealed);
}

function render() {
  const maxDay = unlockedDay();
  if (viewDay === null || viewDay > maxDay) {
    viewDay = maxDay;
  }

  const nav = document.getElementById("stepNav");
  nav.innerHTML = "";
  for (let d = 1; d <= 7; d++) {
    const b = document.createElement("button");
    b.className = "step-btn";
    if (d <= maxDay) b.classList.add("open");
    if (state.done.includes(d)) b.classList.add("done");
    if (d === viewDay) b.classList.add("current");
    b.textContent = `${d}`;
    b.onclick = () => {
      playClickSound();
      haptic(12);
      viewDay = d;
      render();
    };
    nav.appendChild(b);
  }

  updateCanVisual();

  document.getElementById("dayEyebrow").textContent = `Day ${viewDay} of 7`;

  const inter = document.getElementById("interaction");
  const note = document.getElementById("noteBox");
  inter.innerHTML = "";

  const isDone = state.done.includes(viewDay);

  if (viewDay > maxDay) {
    inter.classList.remove("done-state");
    inter.innerHTML = `<span style="color:var(--sub); font-weight:700; font-size:0.88rem;">Unlocks on Day ${viewDay}</span>`;
    note.style.display = "none";
  } else if (isDone) {
    inter.classList.add("done-state");
    note.style.display = "block";
    note.textContent = cfg.notes[viewDay - 1] || "";
  } else {
    inter.classList.remove("done-state");
    note.style.display = "none";
    mountGame(viewDay, inter);
  }

  const revealed = allSevenComplete();
  const claim = document.getElementById("claimSection");
  claim.classList.toggle("show", revealed);
  document.getElementById("voucherOut").textContent = cfg.code;
}

function mountGame(day, container) {
  container.innerHTML = `<button class="btn btn-go" id="holdBtn">Hold to Pour</button>`;
  const btn = container.querySelector("#holdBtn");
  const stage = document.getElementById("canStage");
  let v = 0, iv = null, lastPulse = 0, active = false;

  const start = (e) => {
    if (active) return;
    e.preventDefault();
    active = true;
    ensureAudio();
    clearInterval(iv);
    stage.classList.add("pouring");
    playPourTick(0);
    haptic(15);
    iv = setInterval(() => {
      v = Math.min(100, v + 3.5);
      previewPourPct = v;
      updateCanVisual();

      if (v - lastPulse >= 25) {
        lastPulse = v;
        playPourTick(v);
        haptic(10);
      }

      if (v >= 100) {
        active = false;
        clearInterval(iv);
        finishDay(day);
      }
    }, 40);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    clearInterval(iv);
    stage.classList.remove("pouring");
    if (v < 100) {
      v = 0;
      lastPulse = 0;
      previewPourPct = null;
      updateCanVisual();
    }
  };

  if (window.PointerEvent) {
    btn.onpointerdown = start;
    window.onpointerup = window.onpointercancel = stop;
  } else {
    btn.onmousedown = btn.ontouchstart = start;
    window.onmouseup = window.ontouchend = window.ontouchcancel = stop;
  }
}

function resetAll() {
  previewPourPct = null;
  bubblesBuilt = false;
  confettiTriggeredForReveal = false;
  confettiPieces = [];
  if (confettiRaf) {
    cancelAnimationFrame(confettiRaf);
    confettiRaf = null;
  }
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  document.getElementById("canStage").classList.remove("pouring");
  state = { done: [], offset: 0 };
  viewDay = null;
  saveState();
  playClickSound();
  haptic(20);
  render();
  notify("Reset to 0%");
}

document.getElementById("quickReset").onclick = resetAll;
document.getElementById("resetBtn").onclick = () => {
  resetAll();
  modal.classList.remove("open");
};

document.getElementById("prevBtn").onclick = () => {
  playClickSound();
  haptic(12);
  const currentUnlocked = unlockedDay();
  if (currentUnlocked > 1) {
    state.offset = (state.offset || 0) - 1;
    viewDay = null;
    saveState();
    render();
  }
};

document.getElementById("nextBtn").onclick = () => {
  playClickSound();
  haptic(12);
  const currentUnlocked = unlockedDay();
  if (currentUnlocked < 7) {
    state.offset = (state.offset || 0) + 1;
    viewDay = null;
    saveState();
    render();
  }
};

document.getElementById("copyVoucher").onclick = () => {
  playClickSound();
  haptic(15);
  navigator.clipboard?.writeText(cfg.code);
  notify("Code copied");
};

const modal = document.getElementById("modalBg");
document.getElementById("openSetup").onclick = () => {
  playClickSound();
  document.getElementById("iName").value = cfg.name;
  document.getElementById("iStart").value = cfg.start;
  document.getElementById("iCode").value = cfg.code;
  document.getElementById("iCanImg").value = cfg.canImg;
  document.getElementById("iNotes").innerHTML = cfg.notes
    .map((n, i) => `<div class="field"><label>Message ${i + 1}</label><textarea data-i="${i}">${n}</textarea></div>`)
    .join("");
  modal.classList.add("open");
};

document.getElementById("closeSetup").onclick = () => {
  playClickSound();
  modal.classList.remove("open");
};

document.getElementById("saveSetup").onclick = () => {
  playClickSound();
  cfg.name = document.getElementById("iName").value.trim() || DEFAULTS.name;
  cfg.start = document.getElementById("iStart").value || DEFAULTS.start;
  cfg.code = document.getElementById("iCode").value.trim() || DEFAULTS.code;
  cfg.canImg = document.getElementById("iCanImg").value.trim() || DEFAULTS.canImg;
  cfg.notes = Array.from(document.querySelectorAll("#iNotes textarea")).map((t) => t.value);

  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  location.hash = `p=${encoded}`;
  navigator.clipboard?.writeText(`${location.origin}${location.pathname}#p=${encoded}`);
  modal.classList.remove("open");
  viewDay = null;
  render();
  notify("Link copied");
};

render();
