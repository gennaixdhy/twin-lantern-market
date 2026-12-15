// main.js — Twin Lantern Market game state and wiring.
// Two canvases show the same scene painted twice (paint.js): the Original
// and its Twin, where eight details differ (scenes.js). Click either
// picture on a difference to ring it on both; wrong guesses cost time,
// hints cost points, and finding things in a row builds a combo bell.

import { LEVELS } from "./scenes.js";
import { W, H } from "./paint.js";
import { playFound, playWrong, playHint, playWin, playLose, setSound, soundOn } from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $("panel-left"), variant: false },
  { canvas: $("panel-right"), variant: true },
];
panels.forEach((p) => { p.ctx = p.canvas.getContext("2d"); });

const params = new URLSearchParams(location.search);
const shot = params.get("shot"); // screenshot poses: play|harbour|garden|win

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  combo: 1,
  bestCombo: 1,
  mistakes: 0,
  hints: 3,
  hintIndex: -1,
  hintUntil: 0,
  secondsLeft: LEVELS[0].seconds,
  playing: true,
  finished: false,
  crosshair: { panel: 0, x: W / 2, y: H / 2, shown: false },
  flashes: [], // {x, y, ok, born}
  cleared: new Set(),
  lastTick: performance.now(),
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().differences.length - state.found.size; }

function say(text) { $("message").textContent = text; }

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function refreshHud() {
  $("remaining").textContent = remaining();
  $("clock").textContent = formatClock(state.secondsLeft);
  $("clock").classList.toggle("low", state.secondsLeft <= 30 && state.playing);
  const fill = $("time-fill");
  fill.style.width = `${Math.max(0, (state.secondsLeft / level().seconds) * 100)}%`;
  fill.classList.toggle("low", state.secondsLeft <= 30);
  $("score").textContent = state.score.toLocaleString("en-US");
  $("combo").textContent = state.combo > 1 ? `Combo ×${state.combo} — keep the bell climbing!` : "Combo ×1";
  $("hints-left").textContent = state.hints;
  $("hint-btn").disabled = state.hints <= 0 || !state.playing;
  const dots = $("dots");
  dots.innerHTML = "";
  level().differences.forEach((_, i) => {
    const dot = document.createElement("i");
    if (state.found.has(i)) dot.className = "found";
    dots.appendChild(dot);
  });
  document.querySelectorAll("#level-tabs button").forEach((btn, i) => {
    btn.classList.toggle("active", i === state.level);
    btn.querySelector(".done").textContent = state.cleared.has(i) ? " ✓" : "";
  });
}

function buildTabs() {
  const nav = $("level-tabs");
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `${i + 1}. ${lv.short}<span class="done"></span>`;
    btn.addEventListener("click", () => startLevel(i));
    nav.appendChild(btn);
  });
}

function startLevel(index, keepScore = false) {
  state.level = index;
  state.found = new Set();
  state.combo = 1;
  state.bestCombo = 1;
  state.mistakes = 0;
  state.hints = 3;
  state.hintIndex = -1;
  state.secondsLeft = level().seconds;
  state.playing = true;
  state.finished = false;
  state.flashes = [];
  if (!keepScore) state.score = 0;
  $("scene-name-left").textContent = level().name;
  $("scene-name-right").textContent = level().name;
  $("overlay").hidden = true;
  say(level().intro);
  refreshHud();
}

function ringDifference(ctx, diff, now, fresh) {
  const pulse = fresh ? 1 + Math.sin(now * 9) * 0.08 : 1;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.r * 0.92 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffe45c";
  ctx.lineWidth = 5;
  ctx.shadowColor = "rgba(255,190,40,.95)";
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, diff.r * 0.92 * pulse + 6, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // a small check badge on the ring
  const bx = diff.x + diff.r * 0.66, by = diff.y - diff.r * 0.66;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#19b8a6"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.5, by + 4); ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke();
}

function drawPanel(panel, now) {
  const { ctx } = panel;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  level().paint(ctx, panel.variant, shot ? 2.4 : now);
  // rings on everything found so far, on both pictures
  state.found.forEach((i) => ringDifference(ctx, level().differences[i], now, false));
  // the hint: a breathing dashed ring around one unfound difference
  if (state.hintIndex >= 0 && (shot || now < state.hintUntil)) {
    const diff = level().differences[state.hintIndex];
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, diff.r + 12 + Math.sin(now * 5) * 5, 0, Math.PI * 2);
    ctx.strokeStyle = "#19e8d2";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -now * 30;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // fresh feedback flashes: a burst on a find, a red cross on a miss
  state.flashes = state.flashes.filter((f) => now - f.born < 0.7);
  state.flashes.forEach((f) => {
    const age = now - f.born;
    if (f.ok) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + age * 2;
        const d = 14 + age * 64;
        ctx.beginPath();
        ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 4 - age * 3, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? "#ffe45c" : "#ff9eb5";
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = `rgba(255,60,80,${1 - age / 0.7})`;
      ctx.lineWidth = 6; ctx.lineCap = "round";
      const s = 16;
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y - s); ctx.lineTo(f.x + s, f.y + s);
      ctx.moveTo(f.x + s, f.y - s); ctx.lineTo(f.x - s, f.y + s);
      ctx.stroke();
    }
  });
  // keyboard crosshair
  const ch = state.crosshair;
  if (ch.shown && panels[ch.panel] === panel && state.playing) {
    ctx.beginPath(); ctx.arc(ch.x, ch.y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(ch.x, ch.y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,179,64,.9)"; ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(ch.x, ch.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#ffb340"; ctx.fill();
  }
  ctx.restore();
}

function guess(x, y, panelIndex) {
  if (!state.playing || state.finished) return;
  const now = performance.now() / 1000;
  const diffs = level().differences;
  let best = -1, bestDist = Infinity;
  diffs.forEach((diff, i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  if (best >= 0 && bestDist <= diffs[best].r + 8) {
    state.found.add(best);
    if (state.hintIndex === best) state.hintIndex = -1;
    const points = 100 + (state.combo - 1) * 40;
    state.score += points;
    state.flashes.push({ x: diffs[best].x, y: diffs[best].y, ok: true, born: now });
    playFound(state.combo);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo - 1);
    say(`Found it! +${points}. ${diffs[best].label} ${remaining()} to go.`);
    if (remaining() === 0) finishLevel(true);
  } else {
    state.mistakes += 1;
    state.combo = 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.flashes.push({ x, y, ok: false, born: now });
    playWrong();
    const canvas = panels[panelIndex].canvas;
    canvas.classList.remove("shake");
    void canvas.offsetWidth;
    canvas.classList.add("shake");
    say("Not there — the twins are identical at that spot. −5 seconds.");
    if (state.secondsLeft <= 0) finishLevel(false);
  }
  refreshHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const unfound = level().differences
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() / 1000 + 2.6;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 150);
  state.combo = 1;
  playHint();
  say("The teal ring is breathing around one difference. −150 points.");
  refreshHud();
}

function finishLevel(won) {
  state.playing = false;
  state.finished = true;
  const overlay = $("overlay");
  if (won) {
    const timeBonus = Math.round(state.secondsLeft) * 5;
    state.score += timeBonus;
    state.cleared.add(state.level);
    playWin();
    const stars = state.mistakes === 0 && state.hints === 3 ? 3
      : state.mistakes <= 3 ? 2 : 1;
    $("overlay-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    $("overlay-title").textContent = state.level === LEVELS.length - 1
      ? "Every twin, untangled!" : "Every difference found!";
    $("overlay-text").textContent =
      `${level().name} cleared with ${formatClock(state.secondsLeft)} to spare ` +
      `(+${timeBonus} time bonus), ${state.mistakes} wrong guess${state.mistakes === 1 ? "" : "es"}, ` +
      `best combo ×${state.bestCombo}. Score ${state.score.toLocaleString("en-US")}.`;
    $("overlay-primary").textContent = state.level === LEVELS.length - 1
      ? "Back to the Night Market" : "Next scene";
    try {
      const key = `twin-lantern-best-${level().id}`;
      const best = Number(localStorage.getItem(key) || 0);
      if (state.score > best) localStorage.setItem(key, String(state.score));
    } catch { /* private mode: no best score, no problem */ }
  } else {
    playLose();
    $("overlay-stars").textContent = "☆☆☆";
    $("overlay-title").textContent = "The lanterns went out…";
    $("overlay-text").textContent =
      `Time ran out in ${level().name} with ${remaining()} difference${remaining() === 1 ? "" : "s"} ` +
      `still hiding. The twins are patient — try again.`;
    $("overlay-primary").textContent = "Try this scene again";
  }
  overlay.hidden = false;
  refreshHud();
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

panels.forEach((panel, i) => {
  panel.canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(event, panel.canvas);
    state.crosshair = { panel: i, x: p.x, y: p.y, shown: false };
    guess(p.x, p.y, i);
  });
  panel.canvas.addEventListener("focus", () => {
    state.crosshair.panel = i;
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const ch = state.crosshair;
  const step = event.shiftKey ? 26 : 13;
  if (key.startsWith("arrow")) {
    event.preventDefault();
    ch.shown = true;
    if (key === "arrowleft") ch.x = Math.max(16, ch.x - step);
    if (key === "arrowright") ch.x = Math.min(W - 16, ch.x + step);
    if (key === "arrowup") ch.y = Math.max(16, ch.y - step);
    if (key === "arrowdown") ch.y = Math.min(H - 16, ch.y + step);
  } else if (key === "enter" || key === " ") {
    if (ch.shown) { event.preventDefault(); guess(ch.x, ch.y, ch.panel); }
  } else if (key === "tab") {
    ch.panel = 1 - ch.panel;
    ch.shown = true;
    panels[ch.panel].canvas.focus();
    event.preventDefault();
  } else if (key === "h") useHint();
  else if (key === "r") startLevel(state.level);
  else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
});

$("hint-btn").addEventListener("click", useHint);
$("restart-btn").addEventListener("click", () => startLevel(state.level));
$("sound-btn").addEventListener("click", () => {
  setSound(!soundOn());
  $("sound-btn").textContent = soundOn() ? "Sound on" : "Sound off";
  $("sound-btn").setAttribute("aria-pressed", String(soundOn()));
});
$("overlay-primary").addEventListener("click", () => {
  if (!state.cleared.has(state.level)) startLevel(state.level);
  else startLevel((state.level + 1) % LEVELS.length, true);
});
$("overlay-replay").addEventListener("click", () => startLevel(state.level));

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.1, (nowMs - state.lastTick) / 1000);
  state.lastTick = nowMs;
  if (state.playing && !shot) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishLevel(false);
    }
    if (Math.floor(state.secondsLeft * 4) !== Math.floor((state.secondsLeft + dt) * 4)) {
      refreshHud();
    }
  }
  panels.forEach((panel) => drawPanel(panel, now));
  requestAnimationFrame(frame);
}

// Screenshot poses: a real game state, frozen mid-hunt, so the cover shows
// two near-identical pictures, gold rings on finds, several still hiding,
// and the big counter of how many remain.
function poseForShot() {
  if (shot === "play") {
    startLevel(0);
    [0, 2, 4].forEach((i) => state.found.add(i));
    state.score = 340; state.combo = 4; state.bestCombo = 3;
    state.secondsLeft = 96;
    say("Found it! +220. The hanging sign sells a different supper. 5 to go.");
  } else if (shot === "harbour") {
    startLevel(1);
    [0, 3].forEach((i) => state.found.add(i));
    state.score = 260; state.combo = 3; state.hints = 2;
    state.hintIndex = 2;
    state.secondsLeft = 121;
    say("The teal ring is breathing around one difference. −150 points.");
  } else if (shot === "garden") {
    startLevel(2);
    [1, 3, 4, 7].forEach((i) => state.found.add(i));
    state.score = 720; state.combo = 5; state.bestCombo = 4;
    state.secondsLeft = 74;
    say("Found it! +260. The sun hat's ribbon changed colour. 4 to go.");
  } else if (shot === "win") {
    startLevel(0);
    level().differences.forEach((_, i) => state.found.add(i));
    state.score = 1240; state.secondsLeft = 68; state.mistakes = 1;
    state.bestCombo = 6;
    finishLevel(true);
  }
  refreshHud();
}

buildTabs();
if (shot) poseForShot();
else startLevel(0);
requestAnimationFrame(frame);
