const STORAGE_KEY = "raelene_peach_drop_v1";

const DEFAULTS = {
  name: "Raelene",
  start: new Date().toISOString().slice(0, 10),
  code: "CHECKERS-WICODE",
  cert: "certificate.png",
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

function haptic(pattern) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch (_) {}
}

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
    haptic([35, 50, 35, 50, 90]);
  } else {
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
    inter.innerHTML = `<span style="color:var(--sub); font-weight:700;">Unlocks on Day ${viewDay}</span>`;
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
  document.getElementById("dlCert").href = cfg.cert;
  document.getElementById("certImg").src = cfg.cert;
}

function mountGame(day, container) {
  container.innerHTML = `
    <div class="track"><div class="track-fill" id="trk"></div></div>
    <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap; justify-content:center;">
      <button class="btn btn-go" id="holdBtn">Hold to Pour</button>
      <span id="pourStatus" style="font-size:0.84rem; font-weight:700; color:var(--sub);">0%</span>
    </div>
  `;
  const fill = container.querySelector("#trk");
  const btn = container.querySelector("#holdBtn");
  const status = container.querySelector("#pourStatus");
  const stage = document.getElementById("canStage");
  let v = 0, iv = null, lastPulse = 0;

  const start = (e) => {
    e.preventDefault();
    clearInterval(iv);
    stage.classList.add("pouring");
    haptic(15);
    iv = setInterval(() => {
      v = Math.min(100, v + 3.5);
      fill.style.width = `${v}%`;
      status.textContent = `${Math.round(v)}%`;
      previewPourPct = v;
      updateCanVisual();

      if (v - lastPulse >= 25) {
        lastPulse = v;
        haptic(10);
      }

      if (v >= 100) {
        clearInterval(iv);
        finishDay(day);
      }
    }, 40);
  };

  const stop = () => {
    clearInterval(iv);
    stage.classList.remove("pouring");
    if (v < 100) {
      v = 0;
      lastPulse = 0;
      previewPourPct = null;
      fill.style.width = "0%";
      status.textContent = "0%";
      updateCanVisual();
    }
  };

  btn.onmousedown = btn.ontouchstart = start;
  window.onmouseup = window.ontouchend = stop;
}

function resetAll() {
  previewPourPct = null;
  bubblesBuilt = false;
  document.getElementById("canStage").classList.remove("pouring");
  state = { done: [], offset: 0 };
  viewDay = null;
  saveState();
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
  haptic(15);
  navigator.clipboard?.writeText(cfg.code);
  notify("Code copied");
};

document.getElementById("previewCert").onclick = () => {
  haptic(12);
  const img = document.getElementById("certImg");
  img.style.display = img.style.display === "block" ? "none" : "block";
};

const modal = document.getElementById("modalBg");
document.getElementById("openSetup").onclick = () => {
  document.getElementById("iName").value = cfg.name;
  document.getElementById("iStart").value = cfg.start;
  document.getElementById("iCode").value = cfg.code;
  document.getElementById("iCert").value = cfg.cert;
  document.getElementById("iCanImg").value = cfg.canImg;
  document.getElementById("iNotes").innerHTML = cfg.notes
    .map((n, i) => `<div class="field"><label>Message ${i + 1}</label><textarea data-i="${i}">${n}</textarea></div>`)
    .join("");
  modal.classList.add("open");
};

document.getElementById("closeSetup").onclick = () => modal.classList.remove("open");

document.getElementById("saveSetup").onclick = () => {
  cfg.name = document.getElementById("iName").value.trim() || DEFAULTS.name;
  cfg.start = document.getElementById("iStart").value || DEFAULTS.start;
  cfg.code = document.getElementById("iCode").value.trim() || DEFAULTS.code;
  cfg.cert = document.getElementById("iCert").value.trim() || DEFAULTS.cert;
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
